// Fakes that several tests share. Not a test file: `node --test` runs only `*.test.js`.

import { PocketBaseError } from '#pocketbase';
import { recordKey } from '#records';

// A `localStorage` in memory, with `length` and `key` for the code that walks the keys, and
// `keys()` for a test that reads them all.
export const fakeStorage = (initial = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
    get length() {
      return data.size;
    },
    key: (index) => [...data.keys()][index] ?? null,
    keys: () => [...data.keys()],
  };
};

// A storage that the browser denies: each access throws.
export const brokenStorage = () => {
  const deny = () => {
    throw new Error('denied');
  };
  return {
    getItem: deny,
    setItem: deny,
    removeItem: deny,
    get length() {
      return deny();
    },
    key: deny,
  };
};

export const base64url = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
// A JWT whose `exp` is far in the future; the fake server reads the user id from it.
export const tokenOf = (id, n = 0) => `${base64url({ alg: 'none' })}.${base64url({ id, exp: 4_000_000_000, n })}.sig`;
export const sessionOf = (id, approved = true) => ({ token: tokenOf(id), user: { id, email: `${id}@example.test`, name: id, approved } });


// An in-memory server: it assigns ids and increasing `updated` strings. A push with no id creates a
// new row, as a POST does, so a resent change shows up as a duplicate.
export const fakeServer = () => {
  let clock = 0;
  const rows = [];
  const stamp = () => {
    clock += 1;
    return `2026-10-24 07:00:00.${String(clock).padStart(3, '0')}Z`;
  };
  const copy = (row) => ({ ...row });
  return {
    rows,
    stamp,
    // SHARE-1, SHARE-11: the shares of the server, `{ id, owner, email, ownerEmail, member, ownerName, scope, cancelled }`.
    shares: [],
    // ACC-14: the ids of the users that deleted their account.
    deletedUsers: [],
    live: (owner) => rows.filter((row) => row.owner === owner && !row.deleted),
    add: (owner, kind, key, data) => rows.push({ id: `pb${rows.length + 1}`, owner, kind, key, data, deleted: false, updated: stamp() }),
    copy,
  };
};

const ownerOf = (token) => JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).id;

export const emailOf = (id) => `${id}@example.test`;

// The rule of the server (SHARE-1, SHARE-11): a user acts on their own space, and on the space of a
// share whose member they are and that is not cancelled; with scope `list` on items and settings only.
const mayAct = (server, user, space, kind) =>
  space === user ||
  server.shares.some((s) => s.owner === space && s.member === user && !s.cancelled && (s.scope === 'all' || kind === 'item' || kind === 'settings'));

// PocketBase answers a refused rule as it answers a guest: a 400 with no field error.
export const refusedRule = () => new PocketBaseError('invalid', 400, {});

export const addShare = (server, owner, member = '', email = emailOf(member), patch = {}) => {
  const share = { id: `sh${server.shares.length + 1}`, owner, email, ownerEmail: emailOf(owner), member, ownerName: '', scope: 'all', cancelled: false, ...patch };
  server.shares.push(share);
  return share;
};

export const fakeClient = (server, { approved = true } = {}) => {
  const calls = [];
  const client = {
    calls,
    failPush: null,
    failPull: null,
    failRefresh: null,
    approved,
    pushes: 0,
    // Each push that the server took: `{ space, kind, key, op }`.
    pushed: [],
    refresh: async (token) => {
      calls.push('refresh');
      if (client.failRefresh) throw client.failRefresh;
      const id = ownerOf(token);
      return { token: tokenOf(id, calls.length), user: { id, email: `${id}@example.test`, name: id, approved: client.approved } };
    },
    failShares: null,
    listShares: async (token) => {
      calls.push('shares');
      if (client.failShares) throw client.failShares;
      const user = ownerOf(token);
      return server.shares.filter((s) => s.owner === user || s.member === user || s.email === emailOf(user)).map((s) => ({ ...s }));
    },
    failShareCall: null,
    invite: async (token, owner, email, scope = 'all') => {
      calls.push('invite');
      if (client.failShareCall) throw client.failShareCall;
      return { ...addShare(server, owner, '', email.toLowerCase(), { scope }) };
    },
    cancelShare: async (token, id) => {
      calls.push('cancel');
      if (client.failShareCall) throw client.failShareCall;
      const share = server.shares.find((s) => s.id === id);
      share.cancelled = true;
      return { ...share };
    },
    setShareScope: async (token, id, scope) => {
      calls.push('scope');
      if (client.failShareCall) throw client.failShareCall;
      const share = server.shares.find((s) => s.id === id);
      share.scope = scope;
      return { ...share };
    },
    reinvite: async (token, id) => {
      calls.push('reinvite');
      if (client.failShareCall) throw client.failShareCall;
      const share = server.shares.find((s) => s.id === id);
      Object.assign(share, { cancelled: false, member: '' });
      return { ...share };
    },
    acceptShare: async (token, id, userId) => {
      calls.push('accept');
      if (client.failShareCall) throw client.failShareCall;
      const share = server.shares.find((s) => s.id === id);
      share.member = userId;
      return { ...share };
    },
    removeShare: async (token, id) => {
      calls.push('remove');
      if (client.failShareCall) throw client.failShareCall;
      server.shares.splice(server.shares.findIndex((s) => s.id === id), 1);
    },
    // ACC-14: the server deletes the user, and with it the records and the shares of the user.
    failDeleteUser: null,
    deleteUser: async (token, id) => {
      calls.push('delete-user');
      if (client.failDeleteUser) throw client.failDeleteUser;
      if (ownerOf(token) !== id) throw refusedRule();
      server.deletedUsers.push(id);
      const keep = (list, gone) => list.splice(0, list.length, ...list.filter((row) => !gone(row)));
      keep(server.rows, (row) => row.owner === id);
      keep(server.shares, (s) => s.owner === id || s.member === id);
    },
    pull: async (token, since, space) => {
      calls.push('pull');
      if (client.hold) await client.hold('pull');
      if (client.failPull) throw client.failPull;
      // Fails the pull of one space only.
      if (client.failPullOf?.space === space) throw client.failPullOf.error;
      return server.rows
        .filter((row) => row.owner === space && mayAct(server, ownerOf(token), space, row.kind) && (!since || row.updated >= since))
        .sort((a, b) => (a.updated < b.updated ? -1 : 1))
        .map(({ owner: _, ...row }) => ({ ...row }));
    },
    push: async (token, change, ids, space) => {
      calls.push('push');
      if (client.hold) await client.hold('push');
      client.pushes += 1;
      const failure = client.failPush?.(client.pushes, change, token);
      if (failure) throw failure;
      if (!mayAct(server, ownerOf(token), space, change.kind)) throw refusedRule();
      client.pushed.push({ space, kind: change.kind, key: change.key, op: change.op });
      const owner = space;
      // SYNC-6: a tombstone keeps its data, as the server does.
      const body = change.op === 'delete' ? { deleted: true } : { deleted: false, data: change.data };
      const id = ids.get(recordKey(change.kind, change.key));
      let row = id ? server.rows.find((r) => r.id === id && r.owner === owner) : null;
      if (!row && change.op === 'delete') {
        row = server.rows.find((r) => r.owner === owner && r.kind === change.kind && r.key === change.key);
        if (!row) return null;
      }
      if (!row) {
        row = { id: `pb${server.rows.length + 1}`, owner, kind: change.kind, key: change.key };
        server.rows.push(row);
      }
      Object.assign(row, body, { updated: server.stamp() });
      const { owner: _, ...rec } = row;
      return { ...rec };
    },
  };
  return client;
};

// A `navigator.serviceWorker` for the update of the shell (VER-8). `old` is the worker in control,
// or none with `controlled: false`. `next` says what the `sw.js` of the host does at
// `registration.update()`: `same` (no new worker), `installs` (a new worker that takes control),
// `fails` (a new worker that goes redundant), `stalls` (a new worker that never takes control) or
// `offline` (the check throws) or `hangs` (the check never ends, as with no server). `answer` is the reply of the old worker to `refresh`: `ok`,
// `fail` or `none`.
export const fakeServiceWorkers = ({ controlled = true, next = 'same', answer = 'ok' } = {}) => {
  const listeners = (target) => {
    const map = new Map();
    target.addEventListener = (type, fn) => map.set(fn, type);
    target.removeEventListener = (type, fn) => map.delete(fn);
    target.dispatch = (type) => [...map].filter(([, kind]) => kind === type).forEach(([fn]) => fn());
    return target;
  };
  const refreshes = [];
  const old = {
    state: 'activated',
    postMessage: (message, [port] = []) => {
      refreshes.push(message);
      if (answer !== 'none') port.postMessage({ ok: answer === 'ok' });
    },
  };
  const container = listeners({ controller: controlled ? old : null });
  const fresh = listeners({ state: 'installing' });
  const registration = {
    installing: null,
    waiting: null,
    active: container.controller,
    update: async () => {
      if (next === 'offline') throw new TypeError('Failed to fetch');
      if (next === 'hangs') return new Promise(() => {});
      if (next === 'same') return;
      registration.installing = fresh;
      setTimeout(() => {
        if (next === 'installs') {
          fresh.state = 'activated';
          Object.assign(registration, { installing: null, active: fresh });
          container.controller = fresh;
          container.dispatch('controllerchange');
        } else if (next === 'fails') {
          fresh.state = 'redundant';
          registration.installing = null;
          fresh.dispatch('statechange');
        }
      }, 1);
    },
  };
  container.getRegistration = async () => registration;
  return { container, refreshes };
};

// ACC-16, ACC-17: an in-memory Bodega API behind a fake `fetch`. Each space has its own revisions,
// a push remembers its `changeId` (SYNC-15), and a refresh rotates the refresh token. `loseNext`
// applies the next push and then fails its answer, as a lost connection does.
export const bodegaSessionOf = (id, n = 0) => ({
  backend: 'bodega', token: tokenOf(id, n), refreshToken: `rt-${id}-${n}`, user: { id, email: emailOf(id), name: id, approved: true },
});

export const fakeBodega = () => {
  const records = [];
  const revisions = new Map();
  const applied = new Map();
  const answer = (status, body) => ({ ok: status < 400, status, json: async () => (body === undefined ? Promise.reject(new SyntaxError('empty')) : body) });
  const problem = (status, code) => answer(status, { type: 'about:blank', title: code, status, code });
  const bodega = {
    records,
    revisions,
    // The refresh tokens that a refresh sent, the issued pairs and the result of each pushed change.
    refreshed: [],
    issued: 0,
    results: [],
    loseNext: false,
    // The migration of pb-migrate: the rows of the PocketBase server, in `updated` order, with the same ids.
    migrate: (rows) => {
      [...rows].sort((a, b) => (a.updated < b.updated ? -1 : 1)).forEach((row) => bodega.write(row.owner, row));
    },
    write: (space, { kind, key, data, deleted }) => {
      const revision = (revisions.get(space) ?? 0) + 1;
      revisions.set(space, revision);
      const found = records.find((rec) => rec.space === space && rec.kind === kind && rec.key === key);
      if (found) Object.assign(found, { data, deleted, revision });
      else records.push({ space, kind, key, data, deleted, revision });
      return revision;
    },
    live: (space) => records.filter((rec) => rec.space === space && !rec.deleted),
    fetch: async (url, init = {}) => {
      const { pathname, searchParams } = new URL(url);
      const body = init.body ? JSON.parse(init.body) : undefined;
      if (init.method === 'POST' && pathname === '/v1/auth/refresh') {
        bodega.refreshed.push(body.refreshToken);
        const [, id] = /^rt-(.+)-\d+$/.exec(body.refreshToken) ?? [];
        if (!id) return problem(401, 'invalid_token');
        bodega.issued += 1;
        const session = bodegaSessionOf(id, bodega.issued);
        return answer(200, { accessToken: session.token, refreshToken: session.refreshToken, user: { ...session.user, access: 'approved' } });
      }
      const user = ownerOf(init.headers?.Authorization?.replace(/^Bearer /, '') ?? '');
      if (init.method === 'GET' && pathname === '/v1/shares') return answer(200, []);
      const [, space, op] = /^\/v1\/spaces\/([^/]+)\/sync\/(push|pull)$/.exec(pathname) ?? [];
      if (!space) return problem(404, 'not_found');
      if (space !== user) return problem(403, 'forbidden');
      if (op === 'pull') {
        const since = Number(searchParams.get('since'));
        const limit = Number(searchParams.get('limit'));
        const after = records.filter((rec) => rec.space === space && rec.revision > since).sort((a, b) => a.revision - b.revision);
        const page = after.slice(0, limit).map(({ space: _, ...rec }) => ({ ...rec, schemaVersion: 10, updatedBy: space }));
        return answer(200, { records: page, nextSince: page.at(-1)?.revision ?? since, hasMore: after.length > limit });
      }
      const results = body.changes.map((change) => {
        const id = `${space}|${change.changeId}`;
        if (applied.has(id)) return { changeId: change.changeId, status: 'duplicate', revision: applied.get(id) };
        const revision = bodega.write(space, change);
        applied.set(id, revision);
        return { changeId: change.changeId, status: 'applied', revision };
      });
      bodega.results.push(...results.map((result, n) => ({ ...result, kind: body.changes[n].kind, key: body.changes[n].key })));
      if (bodega.loseNext) {
        bodega.loseNext = false;
        throw new TypeError('Failed to fetch');
      }
      return answer(200, { results });
    },
  };
  return bodega;
};
