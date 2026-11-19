import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBodegaApi, BodegaError, revisionOf, sinceOf } from '#bodega-api';
import { PocketBaseError } from '#pocketbase';

const BASE = 'https://bodega.test';
const TOKEN = 'h.p.s';
const reply = (status, body) => ({ ok: status < 400, status, json: async () => (body === undefined ? Promise.reject(new SyntaxError('empty')) : body) });
const auth = (access = 'approved', n = 1) => reply(200, {
  accessToken: `A${n}`, refreshToken: `R${n}`, user: { id: 'ana1', email: 'ana@example.test', name: 'Ana', access },
});
const problem = (status, code, fields) => reply(status, { type: 'about:blank', title: 'x', status, code, ...(fields ? { fields } : {}) });

// A fake fetch that records each request and answers from a list of replies, in order.
const fake = (...replies) => {
  const calls = [];
  const fetch = async (url, init) => {
    calls.push({ url: new URL(url), method: init.method, headers: init.headers, body: init.body ? JSON.parse(init.body) : undefined });
    const next = replies.shift();
    if (next instanceof Error) throw next;
    return next;
  };
  return { calls, client: createBodegaApi({ fetch, baseUrl: `${BASE}/` }) };
};

const record = (revision, over = {}) => ({
  kind: 'item', key: 'a', data: { id: 'a', name: 'Leche' }, deleted: false, schemaVersion: 10, revision, updatedBy: 'ana1', ...over,
});

test('a Bodega error is a client error of the syncer, with its type', () => {
  const error = new BodegaError('auth', 401);
  assert.ok(error instanceof PocketBaseError);
  assert.equal(error.type, 'auth');
  assert.match(error.message, /Bodega auth \(401\)/);
});

test('the client names its backend (ACC-16)', () => {
  assert.equal(fake().client.backend, 'bodega');
});

test('revisionOf writes a revision that sorts as text, and sinceOf reads it back (ACC-17)', () => {
  assert.ok(revisionOf(9) < revisionOf(10));
  assert.equal(sinceOf(revisionOf(42)), 42);
});

test('sinceOf gives 0 for a cursor that is not a revision (ACC-17)', () => {
  for (const cursor of ['', '2026-10-24 07:00:00.001Z', undefined, null, '-3', '1e3']) assert.equal(sinceOf(cursor), 0, String(cursor));
});

test('oauthStart reads the client id and sends a PKCE challenge to Google (ACC-5)', async () => {
  const { calls, client } = fake(reply(200, { schemaVersion: 10, minSchemaVersion: 10, googleClientId: 'cid' }));
  const { url, pending } = await client.oauthStart('https://app.test/x');
  assert.equal(calls[0].method, 'GET');
  assert.equal(calls[0].url.href, `${BASE}/v1/meta`);
  const google = new URL(url);
  assert.equal(google.origin + google.pathname, 'https://accounts.google.com/o/oauth2/v2/auth');
  const params = Object.fromEntries(google.searchParams);
  assert.equal(params.client_id, 'cid');
  assert.equal(params.redirect_uri, 'https://app.test/x');
  assert.equal(params.response_type, 'code');
  assert.equal(params.code_challenge_method, 'S256');
  assert.equal(params.state, pending.state);
  assert.equal(pending.provider, 'google');
  assert.ok(pending.codeVerifier.length >= 43 && pending.codeVerifier.length <= 128);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pending.codeVerifier)));
  assert.equal(params.code_challenge, Buffer.from(digest).toString('base64url'));
});

test('oauthStart gives a new state and verifier each time', async () => {
  const meta = () => reply(200, { googleClientId: 'cid' });
  const { client } = fake(meta(), meta());
  const a = await client.oauthStart('u');
  const b = await client.oauthStart('u');
  assert.notEqual(a.pending.state, b.pending.state);
  assert.notEqual(a.pending.codeVerifier, b.pending.codeVerifier);
});

test('oauthFinish rejects a state that does not match, with no request', async () => {
  const { calls, client } = fake();
  await assert.rejects(client.oauthFinish({ code: 'c', state: 'X' }, { state: 'S', codeVerifier: 'V' }, 'u'), { type: 'state' });
  assert.equal(calls.length, 0);
});

test('oauthFinish exchanges the code and gives a Bodega session (ACC-17)', async () => {
  const { calls, client } = fake(auth());
  const session = await client.oauthFinish({ code: 'c', state: 'S' }, { state: 'S', codeVerifier: 'V' }, 'https://app.test/');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].url.pathname, '/v1/auth/google/code');
  assert.deepEqual(calls[0].body, { code: 'c', codeVerifier: 'V', redirectUri: 'https://app.test/' });
  assert.equal(calls[0].headers.Authorization, undefined);
  assert.deepEqual(session, {
    backend: 'bodega', token: 'A1', refreshToken: 'R1', user: { id: 'ana1', email: 'ana@example.test', name: 'Ana', approved: true },
  });
});

test('a revoked account is not approved (ACC-4)', async () => {
  const { client } = fake(auth('revoked'));
  assert.equal((await client.refresh(TOKEN, 'R0')).user.approved, false);
});

test('refresh sends the refresh token and gives the new pair (ACC-17)', async () => {
  const { calls, client } = fake(auth('approved', 2));
  const session = await client.refresh(TOKEN, 'R1');
  assert.equal(calls[0].url.pathname, '/v1/auth/refresh');
  assert.deepEqual(calls[0].body, { refreshToken: 'R1' });
  assert.equal(session.token, 'A2');
  assert.equal(session.refreshToken, 'R2');
});

test('refresh with no refresh token is an auth error, with no request (ACC-16)', async () => {
  const { calls, client } = fake();
  await assert.rejects(client.refresh(TOKEN), { type: 'auth' });
  assert.equal(calls.length, 0);
});

test('a request for data sends the token as a bearer token', async () => {
  const { calls, client } = fake(reply(200, []));
  await client.listShares(TOKEN);
  assert.equal(calls[0].headers.Authorization, `Bearer ${TOKEN}`);
  assert.equal(calls[0].url.pathname, '/v1/shares');
});

test('the status of an answer gives the type of the error (ACC-7, SYNC-3)', async () => {
  const cases = [[401, 'auth'], [403, 'auth'], [404, 'invalid'], [409, 'invalid'], [413, 'invalid'], [429, 'rate'], [426, 'server'], [500, 'server'], [503, 'server']];
  for (const [status, type] of cases) {
    const { client } = fake(problem(status, 'x'));
    await assert.rejects(client.listShares(TOKEN), (error) => error instanceof BodegaError && error.type === type && error.status === status, String(status));
  }
});

test('a fetch that throws is a network error', async () => {
  const { client } = fake(new TypeError('Failed to fetch'));
  await assert.rejects(client.listShares(TOKEN), { type: 'network' });
});

test('an answer that is not JSON is a server error', async () => {
  const { client } = fake(reply(200));
  await assert.rejects(client.listShares(TOKEN), { type: 'server' });
});

test('a 400 carries its field errors, so the syncer counts it as bad data (SYNC-4)', async () => {
  const { client } = fake(problem(400, 'validation', [{ field: 'changes[0].key', code: 'too_long' }]));
  await assert.rejects(client.listShares(TOKEN), { fields: { 'changes[0].key': { code: 'too_long' } } });
});

test('a 409 of a share names its code as the email field (SHARE-3)', async () => {
  for (const code of ['share_self', 'share_member', 'share_taken', 'share_owner']) {
    const { client } = fake(problem(409, code));
    await assert.rejects(client.invite(TOKEN, 'ana1', 'luis@example.test'), { type: 'invalid', fields: { email: { code } } });
  }
});

test('pull walks the pages after the cursor and gives revision cursors (ACC-17)', async () => {
  const { calls, client } = fake(
    reply(200, { records: [record(4), record(5, { key: 'b', deleted: true })], nextSince: 5, hasMore: true }),
    reply(200, { records: [record(6, { kind: 'settings', key: 'settings', data: { group: 'none' } })], nextSince: 6, hasMore: false }),
  );
  const pulled = await client.pull(TOKEN, revisionOf(3), 'ana1');
  assert.deepEqual(calls.map(({ url }) => `${url.pathname}?${url.searchParams}`), [
    '/v1/spaces/ana1/sync/pull?since=3&limit=500',
    '/v1/spaces/ana1/sync/pull?since=5&limit=500',
  ]);
  assert.deepEqual(pulled, [
    { id: 'item:a', kind: 'item', key: 'a', data: { id: 'a', name: 'Leche' }, deleted: false, updated: revisionOf(4) },
    { id: 'item:b', kind: 'item', key: 'b', data: { id: 'a', name: 'Leche' }, deleted: true, updated: revisionOf(5) },
    { id: 'settings:settings', kind: 'settings', key: 'settings', data: { group: 'none' }, deleted: false, updated: revisionOf(6) },
  ]);
});

test('pull with a PocketBase cursor asks for the records after revision 0 (ACC-17)', async () => {
  const { calls, client } = fake(reply(200, { records: [], nextSince: 0, hasMore: false }));
  assert.deepEqual(await client.pull(TOKEN, '2026-10-24 07:00:00.001Z', 'ana1'), []);
  assert.equal(calls[0].url.searchParams.get('since'), '0');
});

test('pull stops when the server does not move the cursor', async () => {
  const { calls, client } = fake(reply(200, { records: [], nextSince: 3, hasMore: true }));
  assert.deepEqual(await client.pull(TOKEN, revisionOf(3), 'ana1'), []);
  assert.equal(calls.length, 1);
});

test('pull of no space is an auth error, with no request (SHARE-6)', async () => {
  const { calls, client } = fake();
  await assert.rejects(client.pull(TOKEN, '', null), { type: 'auth' });
  assert.equal(calls.length, 0);
});

test('push sends one change with its changeId and gives the record at its revision (ACC-17)', async () => {
  const { calls, client } = fake(reply(200, { results: [{ changeId: 'c1', status: 'applied', revision: 7 }] }));
  const change = { kind: 'item', key: 'a', op: 'upsert', data: { id: 'a', name: 'Leche' }, changeId: 'c1' };
  const rec = await client.push(TOKEN, change, new Map(), 'owner1');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[0].url.pathname, '/v1/spaces/owner1/sync/push');
  assert.deepEqual(calls[0].body, {
    changes: [{ changeId: 'c1', kind: 'item', key: 'a', data: { id: 'a', name: 'Leche' }, deleted: false, schemaVersion: 10 }],
  });
  assert.deepEqual(rec, { id: 'item:a', kind: 'item', key: 'a', data: { id: 'a', name: 'Leche' }, deleted: false, updated: revisionOf(7) });
});

test('a duplicate is a push that the server took (SYNC-15)', async () => {
  const { client } = fake(reply(200, { results: [{ changeId: 'c1', status: 'duplicate', revision: 7 }] }));
  const rec = await client.push(TOKEN, { kind: 'item', key: 'a', op: 'upsert', data: {}, changeId: 'c1' }, new Map(), 'ana1');
  assert.equal(rec.updated, revisionOf(7));
});

test('a delete sends the last data that the device knows (SYNC-6)', async () => {
  const { calls, client } = fake(reply(200, { results: [{ changeId: 'c2', status: 'applied', revision: 8 }] }));
  const server = new Map([['item:a', { kind: 'item', key: 'a', data: { id: 'a', name: 'Leche' } }]]);
  const rec = await client.push(TOKEN, { kind: 'item', key: 'a', op: 'delete', changeId: 'c2' }, new Map(), 'ana1', server);
  assert.deepEqual(calls[0].body.changes[0], { changeId: 'c2', kind: 'item', key: 'a', data: { id: 'a', name: 'Leche' }, deleted: true, schemaVersion: 10 });
  assert.equal(rec.deleted, true);
});

test('a delete of a record that the device never saw sends empty data', async () => {
  const { calls, client } = fake(reply(200, { results: [{ changeId: 'c3', status: 'applied', revision: 9 }] }));
  await client.push(TOKEN, { kind: 'item', key: 'z', op: 'delete', changeId: 'c3' }, new Map(), 'ana1');
  assert.deepEqual(calls[0].body.changes[0].data, {});
});

test('a change with no changeId gets one', async () => {
  const { calls, client } = fake(reply(200, { results: [{ status: 'applied', revision: 1 }] }));
  await client.push(TOKEN, { kind: 'item', key: 'a', op: 'upsert', data: {} }, new Map(), 'ana1');
  assert.match(calls[0].body.changes[0].changeId, /^[0-9a-f-]{36}$/);
});

test('a rejected change is bad data with its field errors (SYNC-4, SYNC-16)', async () => {
  const { client } = fake(reply(200, { results: [{ changeId: 'c1', status: 'rejected', fields: [{ field: 'schemaVersion', code: 'schema_older' }] }] }));
  await assert.rejects(
    client.push(TOKEN, { kind: 'item', key: 'a', op: 'upsert', data: {}, changeId: 'c1' }, new Map(), 'ana1'),
    { type: 'invalid', fields: { schemaVersion: { code: 'schema_older' } } },
  );
});

test('a rejected change with no field error is still bad data, never an auth error', async () => {
  const { client } = fake(reply(200, { results: [{ changeId: 'c1', status: 'rejected' }] }));
  await assert.rejects(
    client.push(TOKEN, { kind: 'item', key: 'a', op: 'upsert', data: {}, changeId: 'c1' }, new Map(), 'ana1'),
    (error) => error.type === 'invalid' && Object.keys(error.fields).length > 0,
  );
});

test('a push to a space that the user cannot write is an auth error (SHARE-7)', async () => {
  const { client } = fake(problem(403, 'forbidden'));
  await assert.rejects(client.push(TOKEN, { kind: 'item', key: 'a', op: 'upsert', data: {}, changeId: 'c1' }, new Map(), 'owner1'), { type: 'auth' });
});

const share = (over = {}) => ({
  id: 's1', ownerId: 'ana1', email: 'luis@example.test', ownerEmail: 'ana@example.test', ownerName: 'Ana', memberId: null, scope: 'list', cancelled: false, state: 'pending', ...over,
});
const shareOfClient = { id: 's1', owner: 'ana1', email: 'luis@example.test', ownerEmail: 'ana@example.test', ownerName: 'Ana', member: '', scope: 'list', cancelled: false };

test('listShares gives the shares in the shape of the syncer (SHARE-6)', async () => {
  const { client } = fake(reply(200, [share(), share({ id: 's2', memberId: 'luis1', scope: 'all', state: 'joined', ownerName: null })]));
  assert.deepEqual(await client.listShares(TOKEN), [
    shareOfClient,
    { ...shareOfClient, id: 's2', member: 'luis1', scope: 'all', ownerName: '' },
  ]);
});

test('each share request uses its endpoint (SHARE-3, SHARE-5, SHARE-8, SHARE-11)', async () => {
  const cases = [
    ['invite', (c) => c.invite(TOKEN, 'ana1', 'luis@example.test', 'list'), 'POST', '/v1/shares', { email: 'luis@example.test', scope: 'list' }],
    ['accept', (c) => c.acceptShare(TOKEN, 's1', 'luis1'), 'POST', '/v1/shares/s1/accept', undefined],
    ['cancel', (c) => c.cancelShare(TOKEN, 's1'), 'POST', '/v1/shares/s1/cancel', undefined],
    ['reinvite', (c) => c.reinvite(TOKEN, 's1'), 'POST', '/v1/shares/s1/reinvite', undefined],
    ['scope', (c) => c.setShareScope(TOKEN, 's1', 'all'), 'PATCH', '/v1/shares/s1', { scope: 'all' }],
  ];
  for (const [name, call, method, path, body] of cases) {
    const { calls, client } = fake(reply(200, share()));
    assert.deepEqual(await call(client), shareOfClient, name);
    assert.deepEqual([calls[0].method, calls[0].url.pathname, calls[0].body], [method, path, body], name);
  }
});

test('removeShare deletes the share, and deleteUser deletes the account (SHARE-8, ACC-14)', async () => {
  const { calls, client } = fake(reply(204), reply(204));
  await client.removeShare(TOKEN, 's1');
  await client.deleteUser(TOKEN, 'ana1');
  assert.deepEqual(calls.map(({ method, url }) => `${method} ${url.pathname}`), ['DELETE /v1/shares/s1', 'DELETE /v1/account']);
});

// A fake EventSource that a test drives.
const fakeSources = () => {
  const sources = [];
  class Source {
    constructor(url) {
      this.url = new URL(url);
      this.listeners = new Map();
      this.closed = false;
      sources.push(this);
    }

    addEventListener(type, fn) {
      this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
    }

    emit(type, data = '{}') {
      (this.listeners.get(type) ?? []).forEach((fn) => fn({ data }));
    }

    close() {
      this.closed = true;
    }
  }
  return { sources, Source };
};

const streamClient = (replies) => {
  const calls = [];
  const timers = [];
  const { sources, Source } = fakeSources();
  const fetch = async (url, init) => {
    calls.push({ url: new URL(url), headers: init.headers });
    return replies.shift();
  };
  const client = createBodegaApi({
    fetch, EventSource: Source, baseUrl: BASE,
    setTimer: (fn, ms) => {
      const timer = { fn, ms, due: true };
      timers.push(timer);
      return timer;
    },
    clearTimer: (timer) => {
      timer.due = false;
    },
  });
  return { calls, timers, sources, client };
};

const tick = () => new Promise((resolve) => setImmediate(resolve));

test('subscribe opens the stream with a ticket, and each event starts a sync (SYNC-3, ACC-17)', async () => {
  const { calls, sources, client } = streamClient([reply(200, { ticket: 'tk1', expiresIn: 60 })]);
  const changes = [];
  const close = client.subscribe(() => 'T1', (rec) => changes.push(rec));
  await tick();
  assert.equal(calls[0].url.pathname, '/v1/sync/events/ticket');
  assert.equal(calls[0].headers.Authorization, 'Bearer T1');
  assert.equal(sources[0].url.href, `${BASE}/v1/sync/events?ticket=tk1`);
  sources[0].emit('changed', '{"spaceId":"ana1","revision":4}');
  sources[0].emit('share');
  assert.deepEqual(changes, [null, null]);
  close();
  assert.equal(sources[0].closed, true);
});

test('an error of the stream asks for a new ticket 5 s later, and the reconnect starts a sync (SYNC-3)', async () => {
  const { calls, timers, sources, client } = streamClient([reply(200, { ticket: 'tk1' }), reply(200, { ticket: 'tk2' })]);
  let reconnects = 0;
  let token = 'T1';
  client.subscribe(() => token, () => {}, { onReconnect: () => (reconnects += 1) });
  await tick();
  sources[0].emit('open');
  assert.equal(reconnects, 0);
  sources[0].emit('error');
  assert.equal(sources[0].closed, true);
  assert.equal(timers.at(-1).ms, 5000);
  token = 'T2';
  timers.at(-1).fn();
  await tick();
  assert.equal(calls[1].headers.Authorization, 'Bearer T2');
  assert.equal(sources[1].url.searchParams.get('ticket'), 'tk2');
  sources[1].emit('open');
  assert.equal(reconnects, 1);
});

test('a failed ticket is silent and tries again 5 s later', async () => {
  const { timers, sources, client } = streamClient([problem(401, 'unauthorized')]);
  client.subscribe('T1', () => {});
  await tick();
  assert.equal(sources.length, 0);
  assert.equal(timers.at(-1).ms, 5000);
});

test('a closed stream opens nothing more', async () => {
  const { timers, sources, client } = streamClient([reply(200, { ticket: 'tk1' })]);
  const close = client.subscribe('T1', () => {});
  close();
  await tick();
  assert.equal(sources.length, 0);
  assert.equal(timers.filter((timer) => timer.due).length, 0);
});

test('cursor keeps a revision and resets a PocketBase time, which sorts after every revision (ACC-17)', () => {
  const { client } = fake();
  assert.equal(client.cursor(revisionOf(4)), revisionOf(4));
  assert.equal(client.cursor('2026-10-24 07:00:00.001Z'), '');
  assert.equal(client.cursor(''), '');
  assert.ok('2026-10-24 07:00:00.001Z' > revisionOf(4));
});
