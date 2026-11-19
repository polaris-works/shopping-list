// The client of the Bodega API (ACC-16, ACC-17), with the methods of the PocketBase client that the
// syncer and the account screens use. `fetch`, `EventSource`, `crypto` and the timer are injected, so
// a test runs with no network. No SDK.
import { PocketBaseError } from '#pocketbase';
import { recordKey } from '#records';

const GOOGLE_AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
// The stored schema version of the state (02-data-model.md).
const SCHEMA_VERSION = 10;
const PAGE = 500;
// ACC-17: a ticket of the stream works once, so a stream that fails connects again with a new one.
const RECONNECT_MS = 5_000;
// ACC-17: a revision as a text of fixed length sorts as a number, so `cursorOf` and the age of a
// record (SYNC-7) work as they do with the `updated` time of PocketBase.
const DIGITS = 16;

// The syncer and the screens know the errors of the PocketBase client: this one has the same types.
export class BodegaError extends PocketBaseError {
  constructor(type, status = 0, fields = {}) {
    super(type, status, fields);
    this.message = `Bodega ${type} (${status})`;
  }
}

export const revisionOf = (revision) => String(revision).padStart(DIGITS, '0');

const isRevision = (cursor) => typeof cursor === 'string' && /^\d+$/.test(cursor);

// ACC-17: a cursor that is not a revision (a PocketBase time, or empty) pulls from revision 0.
export const sinceOf = (cursor) => (isRevision(cursor) ? Number(cursor) : 0);

const typeOf = (status) => {
  if (status === 401 || status === 403) return 'auth';
  if ([400, 404, 409, 413].includes(status)) return 'invalid';
  if (status === 429) return 'rate';
  return 'server';
};

const fieldMap = (fields) => Object.fromEntries((Array.isArray(fields) ? fields : []).map(({ field, code }) => [field, { code }]));

// The field errors in the shape of PocketBase. A share refusal names its code as the email field
// (SHARE-3); a body too large names the data, so the change stays local (SYNC-4).
const fieldsOf = (status, problem) => {
  if (status === 409) return { email: { code: problem?.code } };
  if (status === 413) return { data: { code: problem?.code ?? 'too_large' } };
  if (status === 400) {
    const fields = fieldMap(problem?.fields);
    return Object.keys(fields).length > 0 ? fields : { request: { code: problem?.code ?? 'validation' } };
  }
  return {};
};

const sessionOf = ({ accessToken, refreshToken, user }) => ({
  backend: 'bodega',
  token: accessToken,
  refreshToken,
  user: { id: user.id, email: user.email, name: user.name ?? '', approved: user.access === 'approved' },
});

const recOf = ({ kind, key, data, deleted, revision }) => ({
  id: recordKey(kind, key), kind, key, data, deleted: deleted === true, updated: revisionOf(revision),
});

const shareOf = ({ id, ownerId, email, ownerEmail, ownerName, memberId, scope, cancelled }) => ({
  id, owner: ownerId, email, ownerEmail: ownerEmail ?? '', ownerName: ownerName ?? '', member: memberId ?? '',
  scope: scope || 'all', cancelled: cancelled ?? false,
});

const base64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// SHARE-6: a member can read two spaces, so every request for records names the space.
const spacePath = (space) => {
  if (!space) throw new BodegaError('auth');
  return `/v1/spaces/${encodeURIComponent(space)}/sync`;
};

export const createBodegaApi = ({
  fetch, EventSource, baseUrl, crypto = globalThis.crypto, setTimer = setTimeout, clearTimer = clearTimeout,
}) => {
  const base = baseUrl.replace(/\/+$/, '');

  const call = async (method, path, { token, body, query } = {}) => {
    let response;
    try {
      response = await fetch(`${base}${path}${query ? `?${new URLSearchParams(query)}` : ''}`, {
        method,
        cache: 'no-store',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch {
      throw new BodegaError('network');
    }
    let json = null;
    try {
      json = await response.json();
    } catch {
      // An empty body (204) or a body that is not JSON.
    }
    if (!response.ok) throw new BodegaError(typeOf(response.status), response.status, fieldsOf(response.status, json));
    if (json === null && response.status !== 204) throw new BodegaError('server', response.status);
    return json;
  };

  const random = (size) => base64url(crypto.getRandomValues(new Uint8Array(size)));

  const share = async (method, path, token, body) => shareOf(await call(method, `/v1/shares${path}`, { token, body }));

  return {
    backend: 'bodega',

    // ACC-17: the base of the next cursor. A PocketBase time sorts after every revision, so it gives
    // way to the empty cursor, and the revisions of the pull then move the cursor.
    cursor: (cursor) => (isRevision(cursor) ? cursor : ''),

    // ACC-5: the app sends the browser to Google with a PKCE challenge, and the server exchanges the code.
    oauthStart: async (redirectUrl) => {
      const { googleClientId } = await call('GET', '/v1/meta');
      const state = random(16);
      const codeVerifier = random(32);
      const challenge = base64url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codeVerifier))));
      const params = new URLSearchParams({
        client_id: googleClientId,
        redirect_uri: redirectUrl,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        code_challenge: challenge,
        code_challenge_method: 'S256',
      });
      return { url: `${GOOGLE_AUTH}?${params}`, pending: { provider: 'google', state, codeVerifier } };
    },

    oauthFinish: async ({ code, state }, pending, redirectUrl) => {
      if (state !== pending.state) throw new BodegaError('state');
      return sessionOf(await call('POST', '/v1/auth/google/code', { body: { code, codeVerifier: pending.codeVerifier, redirectUri: redirectUrl } }));
    },

    // ACC-17: the refresh token rotates at each use; the session stores the new pair.
    refresh: async (token, refreshToken) => {
      if (!refreshToken) throw new BodegaError('auth', 401);
      return sessionOf(await call('POST', '/v1/auth/refresh', { body: { refreshToken } }));
    },

    // ACC-17: the records after the revision of the cursor, in revision order, page by page.
    pull: async (token, cursor, space) => {
      const path = `${spacePath(space)}/pull`;
      const all = [];
      let since = sinceOf(cursor);
      for (;;) {
        const page = await call('GET', path, { token, query: { since: String(since), limit: String(PAGE) } });
        all.push(...page.records.map(recOf));
        if (!page.hasMore || !(page.nextSince > since)) return all;
        since = page.nextSince;
      }
    },

    // ACC-17: one change for each request, with the `changeId` that the syncer keeps across retries.
    // `server` holds the records that the device knows, so a delete keeps the data (SYNC-6).
    push: async (token, change, ids, space, server = new Map()) => {
      const path = `${spacePath(space)}/push`;
      const deleted = change.op === 'delete';
      const data = (deleted ? server.get(recordKey(change.kind, change.key))?.data : change.data) ?? {};
      const changeId = change.changeId ?? crypto.randomUUID();
      const { results } = await call('POST', path, {
        token,
        body: { changes: [{ changeId, kind: change.kind, key: change.key, data, deleted, schemaVersion: SCHEMA_VERSION }] },
      });
      const result = results?.[0];
      if (!result) throw new BodegaError('server', 200);
      if (result.status === 'rejected') {
        const fields = fieldMap(result.fields);
        throw new BodegaError('invalid', 400, Object.keys(fields).length > 0 ? fields : { change: { code: 'rejected' } });
      }
      return recOf({ kind: change.kind, key: change.key, data, deleted, revision: result.revision });
    },

    // SHARE-6: the shares where the user is the owner, the member or the invitee.
    listShares: async (token) => (await call('GET', '/v1/shares', { token })).map(shareOf),

    invite: (token, owner, email, scope = 'all') => share('POST', '', token, { email, scope }),

    acceptShare: (token, id) => share('POST', `/${encodeURIComponent(id)}/accept`, token),

    cancelShare: (token, id) => share('POST', `/${encodeURIComponent(id)}/cancel`, token),

    reinvite: (token, id) => share('POST', `/${encodeURIComponent(id)}/reinvite`, token),

    setShareScope: (token, id, scope) => share('PATCH', `/${encodeURIComponent(id)}`, token, { scope }),

    removeShare: async (token, id) => {
      await call('DELETE', `/v1/shares/${encodeURIComponent(id)}`, { token });
    },

    // ACC-14: the server deletes the user, the spaces, the shares and the tokens.
    deleteUser: async (token) => {
      await call('DELETE', '/v1/account', { token });
    },

    // SYNC-3, ACC-17: the returned function closes the stream. Each connect asks for a ticket with
    // the token of that time; a failed ticket or a stream error tries again after RECONNECT_MS.
    // A `changed` or `share` event carries no record: `onChange(null)` starts a sync.
    subscribe: (token, onChange, { onReconnect = () => {} } = {}) => {
      const tokenOf = typeof token === 'function' ? token : () => token;
      let source = null;
      let timer = null;
      let closed = false;
      let opens = 0;
      const retry = () => {
        if (closed) return;
        timer = setTimer(() => {
          timer = null;
          connect();
        }, RECONNECT_MS);
      };
      const connect = async () => {
        let ticket;
        try {
          ({ ticket } = await call('POST', '/v1/sync/events/ticket', { token: tokenOf() }));
        } catch {
          retry();
          return;
        }
        if (closed) return;
        source = new EventSource(`${base}/v1/sync/events?${new URLSearchParams({ ticket })}`);
        source.addEventListener('open', () => {
          opens += 1;
          if (opens > 1) onReconnect();
        });
        source.addEventListener('changed', () => onChange(null));
        source.addEventListener('share', () => onChange(null));
        source.addEventListener('error', () => {
          source?.close();
          source = null;
          retry();
        });
      };
      connect();
      return () => {
        closed = true;
        if (timer !== null) clearTimer(timer);
        timer = null;
        source?.close();
        source = null;
      };
    },
  };
};
