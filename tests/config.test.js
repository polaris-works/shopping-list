import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { apiUrl, backendOf, loadBackend, PRODUCTION_API, PRODUCTION_BODEGA_API, DEFAULT_BACKEND } from '#config';

test('apiUrl gives the local server on localhost and the production one elsewhere (ACC-12)', () => {
  for (const host of ['localhost', '127.0.0.1', '[::1]', '::1']) assert.equal(apiUrl(host), 'http://localhost:8090', host);
  // The legacy host serves the same app until its retirement, and talks to the same API.
  for (const host of ['bodega.polarisworks.duckdns.org', 'bodega.artisandevs.duckdns.org', 'polaris-works.github.io']) {
    assert.equal(apiUrl(host), 'https://api.polarisworks.duckdns.org', host);
  }
  assert.equal(PRODUCTION_API, 'https://api.polarisworks.duckdns.org');
});

test('apiUrl gives the local Bodega API with the backend bodega (ACC-16)', () => {
  assert.equal(apiUrl('localhost', 'bodega'), 'http://localhost:8080');
  assert.equal(apiUrl('localhost', 'pocketbase'), 'http://localhost:8090');
  assert.equal(apiUrl('localhost', 'other'), 'http://localhost:8090');
});

test('apiUrl gives the production Bodega API elsewhere, on the origin of PocketBase (ACC-16)', () => {
  // The reverse proxy sends `/v1` to Bodega and `/api` to PocketBase on one host.
  assert.equal(PRODUCTION_BODEGA_API, 'https://api.polarisworks.duckdns.org');
  for (const host of ['bodega.polarisworks.duckdns.org', 'bodega.artisandevs.duckdns.org', 'polaris-works.github.io']) {
    assert.equal(apiUrl(host, 'bodega'), PRODUCTION_BODEGA_API, host);
  }
});

test('backendOf takes only a known backend (ACC-16)', () => {
  assert.equal(backendOf({ backend: 'bodega' }), 'bodega');
  assert.equal(backendOf({ backend: 'pocketbase' }), 'pocketbase');
  for (const json of [null, undefined, {}, { backend: 'other' }, { backend: 1 }, 'bodega', []]) assert.equal(backendOf(json), DEFAULT_BACKEND);
  assert.equal(DEFAULT_BACKEND, 'pocketbase');
});

test('loadBackend reads backend.json, and falls back to the default (ACC-16)', async () => {
  const answer = (ok, json) => async (url) => {
    assert.equal(url, './backend.json');
    return { ok, json: async () => (json instanceof Error ? Promise.reject(json) : json) };
  };
  assert.equal(await loadBackend(answer(true, { backend: 'bodega' })), 'bodega');
  assert.equal(await loadBackend(answer(false, { backend: 'bodega' })), 'pocketbase');
  assert.equal(await loadBackend(answer(true, new SyntaxError('x'))), 'pocketbase');
  assert.equal(await loadBackend(async () => Promise.reject(new TypeError('offline'))), 'pocketbase');
});

test('the backend.json of the repository keeps PocketBase (ACC-16)', () => {
  assert.deepEqual(JSON.parse(readFileSync(new URL('../backend.json', import.meta.url), 'utf8')), { backend: 'pocketbase' });
});
