import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { LANGUAGES } from '#i18n';

// sw.js is a classic script: run it with a stub `self` and return its pure functions.
const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const { localizeManifest, staleCaches, keyOf, SHELL, CACHE } = vm.runInNewContext(`${source}\n;({ localizeManifest, staleCaches, keyOf, SHELL, CACHE })`, {
  self: { addEventListener: () => {} },
  URL,
});

// An object of the vm realm has another Object.prototype: compare a plain copy.
const plain = (value) => JSON.parse(JSON.stringify(value));

const build = () => ({
  name: 'Lista de la compra - Bodega',
  short_name: 'Bodega',
  description: 'Lista de la compra',
  lang: 'es',
  id: './',
  icons: [{ src: 'icons/icon-192.png' }],
});

test('localizeManifest takes the language, the name and the description of the text', () => {
  const manifest = localizeManifest(build(), { lang: 'en', name: 'Shopping list - Bodega', description: 'Shopping list' });
  assert.equal(manifest.lang, 'en');
  assert.equal(manifest.name, 'Shopping list - Bodega');
  assert.equal(manifest.description, 'Shopping list');
});

test('localizeManifest keeps the short name and the other members', () => {
  const manifest = localizeManifest(build(), { lang: 'en', name: 'Shopping list - Bodega', description: 'Shopping list' });
  assert.equal(manifest.short_name, 'Bodega');
  assert.equal(manifest.id, build().id);
  assert.deepEqual(manifest.icons, build().icons);
});

test('localizeManifest with no text returns the manifest as it is', () => {
  assert.deepEqual(plain(localizeManifest(build(), null)), build());
});

test('localizeManifest ignores a member of the text that is not a non-empty string', () => {
  const manifest = localizeManifest(build(), { lang: 'en', name: '', description: 42, short_name: 'Other' });
  assert.equal(manifest.lang, 'en');
  assert.equal(manifest.name, build().name);
  assert.equal(manifest.description, build().description);
  assert.equal(manifest.short_name, 'Bodega');
});

test('localizeManifest does not change its input', () => {
  const input = build();
  localizeManifest(input, { lang: 'en', name: 'Shopping list - Bodega', description: 'Shopping list' });
  assert.deepEqual(input, build());
});

const withShortcuts = () => ({
  ...build(),
  shortcuts: [
    { name: 'Añadir artículo', url: './?open=add', icons: [{ src: 'icons/shortcut-add.png' }] },
    { name: 'Compra', url: './?open=active' },
    { name: 'Otro', url: './?other=1' },
  ],
});

test('localizeManifest takes the name of each shortcut from the text, by its open parameter', () => {
  const manifest = localizeManifest(withShortcuts(), { shortcuts: { add: 'Add item', active: 'Shopping' } });
  assert.deepEqual(plain(manifest.shortcuts.map(({ name }) => name)), ['Add item', 'Shopping', 'Otro']);
  assert.deepEqual(plain(manifest.shortcuts[0].icons), withShortcuts().shortcuts[0].icons);
  assert.equal(manifest.shortcuts[0].url, './?open=add');
});

test('localizeManifest keeps the name of a shortcut that the text has not as a non-empty string', () => {
  const manifest = localizeManifest(withShortcuts(), { shortcuts: { add: '', active: 7 } });
  assert.deepEqual(plain(manifest.shortcuts.map(({ name }) => name)), ['Añadir artículo', 'Compra', 'Otro']);
});

test('localizeManifest ignores shortcuts of the text that are not an object', () => {
  for (const shortcuts of [null, 'add', ['Add item']]) {
    const manifest = localizeManifest(withShortcuts(), { shortcuts });
    assert.deepEqual(plain(manifest.shortcuts), withShortcuts().shortcuts);
  }
});

test('localizeManifest does not change the shortcuts of its input', () => {
  const input = withShortcuts();
  localizeManifest(input, { shortcuts: { add: 'Add item' } });
  assert.deepEqual(input, withShortcuts());
});

test('the activate keeps the caches of another app', () => {
  const keys = ['shopping-shell-v21', CACHE, 'shopping-manifest', 'lists-shell-v1', 'lists-manifest'];
  assert.deepEqual(plain(staleCaches(keys)), ['shopping-shell-v21']);
});

test('SHELL has the release notes of each language, so they show offline (VER-20)', () => {
  for (const lang of LANGUAGES) assert.ok(SHELL.includes(`./release-notes/${lang}.md`), lang);
});

test('keyOf drops the query, so a start from a shortcut refreshes the cached page (SW-6)', () => {
  const page = 'https://example.github.io/shopping-list/';
  assert.equal(keyOf(`${page}?open=active`), page);
  assert.equal(keyOf(page), page);
  assert.equal(keyOf(`${page}src/app.js?v=1#top`), `${page}src/app.js#top`);
});

// The Bodega API is the origin of the app (ACC-16): the worker must leave `/v1` to the network, or
// its `fetch(request.url)` drops the Authorization header and caches account data.
const handledBy = (href) => {
  const listeners = {};
  vm.runInNewContext(source, {
    self: { addEventListener: (type, fn) => { listeners[type] = fn; }, location: new URL('https://app.example/') },
    caches: { open: () => new Promise(() => {}) }, // never settles: the test reads only respondWith
    URL,
  });
  let answered = false;
  listeners.fetch({ request: { url: href, method: 'GET', mode: 'cors' }, respondWith: () => { answered = true; } });
  return answered;
};

test('the worker leaves the requests to the API under /v1 to the network', () => {
  assert.equal(handledBy('https://app.example/v1/shares'), false);
  assert.equal(handledBy('https://app.example/v1/spaces/abc/sync/pull?cursor=1'), false);
});

test('the worker still answers the files of the app', () => {
  assert.equal(handledBy('https://app.example/index.html'), true);
  assert.equal(handledBy('https://app.example/v1.png'), true);
});
