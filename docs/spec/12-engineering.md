# Engineering

## Modules

| Module | Responsibility | May import |
|---|---|---|
| `src/store.js` | Pure state operations and derived views | nothing |
| `src/lists.js` | The combined state of a member: the own list and the shared list in one state, the split back into two, the list of an add, the manual move in one list, the fill of each list from its menu and the counts of the list chips | `store`, `menu` |
| `src/recipes.js` | Pure recipe operations; resolves product names against the items | `store` |
| `src/shops.js` | Pure shop operations and the list by shop | `store` |
| `src/aisles.js` | Pure aisle operations and the list by aisle | `store` |
| `src/menu.js` | Pure menu operations and the fill of `Compra` | `store`, `recipes` |
| `src/swipe.js` | The rule that settles the slide of an item row | nothing |
| `src/device.js` | The width classes of DSV-9, the parts of each class (NAV-28), the pointers that slide and what a click on a row does (ROW-1) | nothing |
| `src/sections.js` | The order of the sections, the address of each one (NAV-30), the rule of the slide between them, the start of a shortcut and what an empty section says and offers, the collapse of the `+` button on a scroll | nothing |
| `src/layers.js` | The layers over a section: whether a sheet is open, and the top layer that `Escape` and the back close (`closeTop`) | nothing |
| `src/onboarding.js` | The pages of the walkthrough, the rule that shows it and the step between pages | nothing |
| `src/reorder.js` | The geometry of a row move: drop place, gap, new order | nothing |
| `src/sheets.js` | The rules of a sheet: when a field save shows `Guardado`, and for how long | nothing |
| `src/suggest.js` | The rows above the add input: create first, then the matching items, and which are in the list | `store` |
| `src/storage.js` | Load, save, export, import, validation, the language key and the device preferences | `store`, `recipes`, `menu` |
| `src/records.js` | The state as one record for each item, recipe, meal and the settings, and the diff of two sets of records (SYNC-1, SYNC-2) | nothing |
| `src/sync.js` | The queue of record changes, the merge of pulled records and the duplicates (SYNC-5, SYNC-6, SYNC-7) | `records` |
| `src/pocketbase.js` | The client of the PocketBase server: sign-in, token refresh, pull, push and the realtime stream (ACC-12, SYNC-4, SYNC-6) | `records` |
| `src/bodega-api.js` | The client of the Bodega API, with the methods of the PocketBase client: sign-in with PKCE, the refresh token, the pull by revision, the push with a `changeId`, the shares and the stream with a ticket (ACC-16, ACC-17) | `pocketbase`, `records` |
| `src/session.js` | The session, the sync state and the queue in the storage, the token expiry, the start route and the login rules (ACC-1, ACC-7, ACC-8, SYNC-8) | `storage` |
| `src/shares.js` | The rules of a shared space: the space to sync, the case of the sheet **Compartir lista** and the pending invite (SHARE-5, SHARE-6, SHARE-9, SHARE-11) | nothing |
| `src/syncer.js` | The sync driver: it queues each save, sends the queue, pulls and merges the account, in an own lane and a shared lane, runs the login and the logout of the account, and the share requests (ACC-4, ACC-7 to ACC-9, SYNC-2 to SYNC-9, SHARE-6 to SHARE-8, SHARE-13) | `records`, `sync`, `pocketbase`, `session`, `shares`, `storage`, `store` |
| `src/config.js` | The API URL for the host that serves the app and the backend of `backend.json` (ACC-12, ACC-16) | nothing |
| `src/version.js` | Pure version rules | nothing |
| `src/update.js` | Actualizar: a new worker of the host takes control, or the worker in control loads its shell again (VER-8) | nothing |
| `src/whatsnew.js` | The parse of the release notes and the versions that a user has not seen | `version` |
| `src/install.js` | The install offer state machine | nothing |
| `src/i18n.js` | The language to show and the translator | `locales/*` |
| `src/locales/<lang>.js` | The text of one language | nothing |
| `src/ui/context.js` | The values that the views share, their setters, the toast, the save, the function called after a save (`setAfterCommit`), the state that the sync puts in place (`replaceState`), the combined state of a member (`setSharing`, `ownState`, `onOwn`, SHARE-12), the download of a file, the week of today and the week in view of `Menú` (`thisWeek`, `shownWeek`) and `render` | `store`, `storage`, `session`, `lists`, `menu`, `i18n`, `onboarding` |
| `src/ui/view.js` | What the screen shows of the state: the list chip and the list in view, the tag of a row, the target of an add, the search, the open row, the grouping | `store`, `recipes`, `shops`, `lists`, `shares`, `ui/context` |
| `src/ui/motion.js` | The motion of rows: close, open, slide to a new place | `ui/context` |
| `src/ui/controls.js` | The controls that several views use: icons, icon buttons, the save of a sheet field and the `Guardado` of a sheet save | `sheets`, `ui/context` |
| `src/ui/edit.js` | The edit sheet `Editar` | `store`, `lists`, `shops`, `aisles`, `ui/context`, `ui/controls` |
| `src/ui/drag.js` | The manual order: the lift of a row, its move and its drop | `device`, `reorder`, `ui/context`, `ui/view`, `ui/motion` |
| `src/ui/rows.js` | The item rows, their side menus, their swipe and the hint of the swipe | `device`, `store`, `swipe`, `storage`, `lists`, `ui/context`, `ui/view`, `ui/motion`, `ui/controls`, `ui/edit`, `ui/drag` |
| `src/ui/recipes.js` | The section `Recetas` and the recipe sheet | `recipes`, `menu`, `lists`, `ui/context`, `ui/controls`, `ui/motion`, `ui/rows`, `ui/view` |
| `src/ui/panels.js` | The panels of `Compra` and `Menú` from 600px: Recetas en la lista, Almacenamiento local, Semanas anteriores, Generación automática de cesta | `store`, `recipes`, `menu`, `storage`, `ui/context`, `ui/view`, `ui/controls`, `ui/nav`, `ui/recipes`, `ui/rows`, `ui/menu` |
| `src/ui/menu.js` | The section `Menú` and its meal sheet | `recipes`, `menu`, `lists`, `i18n`, `ui/context`, `ui/controls`, `ui/recipes`, `ui/nav`, `ui/rows`, `ui/view` |
| `src/ui/arrange.js` | The arrange sheet: the grouping, the order, the row of shop lists | `store`, `shops`, `ui/context`, `ui/view`, `ui/motion` |
| `src/ui/list.js` | The list `Compra`: rows, search, list chips, shop lists, the dock and its shop picker, header, trip sheet | `store`, `recipes`, `shops`, `lists`, `shares`, `aisles`, `menu`, `sections`, `device`, `ui/context`, `ui/view`, `ui/controls`, `ui/motion`, `ui/rows`, `ui/recipes`, `ui/menu`, `ui/add`, `ui/nav` |
| `src/ui/add.js` | The add sheet | `store`, `recipes`, `shops`, `suggest`, `ui/context`, `ui/view` |
| `src/ui/onboarding.js` | The walkthrough and the load of the sample recipe | `onboarding`, `recipes`, `sections`, `storage`, `ui/context`, `ui/controls` |
| `src/ui/whatsnew.js` | The release notes sheet, its row in `Ajustes` and the seen version (VER-20 to VER-22) | `whatsnew`, `onboarding`, `i18n`, `storage`, `ds/sheet`, `ui/context` |
| `src/ui/account.js` | The account screens `Iniciar sesión` and `Sin acceso`, the offline flag, the start of the sync and its realtime stream, the offline note, the banner of a device with no session, the row `Cuenta` of `Ajustes`, the row `Compartir lista` and the banner of an invite (ACC-1 to ACC-13, ACC-16, SYNC-3, SYNC-11, SHARE-7, SHARE-9) | `pocketbase`, `bodega-api`, `syncer`, `session`, `shares`, `config`, `storage`, `store`, `records`, `i18n`, `ui/context`, `ui/view` |
| `src/ui/aisles.js` | The sheet of the aisles of `Ajustes` | `aisles`, `ui/context`, `ui/controls` |
| `src/ui/share.js` | The sheet `Compartir lista` of `Ajustes`: the people and the invite, the accept and the decline, the leave (SHARE-5, SHARE-8, SHARE-9) | `shares`, `ui/context`, `ui/account` |
| `src/ui/install.js` | The Install button of `Ajustes` | `install`, `ui/context` |
| `src/ui/device.js` | The width class of the window in `ui.device` (NAV-28) | `device`, `ui/context` |
| `src/ui/settings.js` | `Ajustes`: version and update, language, hand, theme, density, **Al terminar la compra**, **Artículo en las dos listas**, export and import, **Borrar todos los datos**, the delete of the sample recipe | `recipes`, `sections`, `storage`, `version`, `update`, `i18n`, `ui/context`, `ui/onboarding`, `ui/account` |
| `src/ui/nav.js` | The bottom bar and the change of section | `sections`, `device`, `layers`, `ui/context`, `ui/drag`, `ui/settings` |
| `src/app.js` | The start of the app: the render of the screen, the bind of each view, the listeners of the document. With `src/ui/`, the only code that touches the page | all of the above |
| `sw.js` | Offline cache of the app shell. Not a module of the app | nothing |

## Code rules

- **ENG-1** A state operation is a pure function `(state, …) → { state }`. It never changes its
  input.
- **ENG-2** A rejected operation returns `{ state, error }` with the same state object. Nothing
  throws for a user error. `error` is a message `{ key, params }`; with no params it is `{ key }`.
- **ENG-3** An operation that changes nothing returns the same state object, where a caller needs
  to know that (`reorderItems`, `sendRecipe`, `addItemShop`, `removeItemShop`, `bringToList` with
  `changed`).
- **ENG-4** The screen applies an operation, saves, then builds the page again from the state
  (`apply` of `src/ui/context.js`). A rejection shows its message and saves nothing. A failed save
  shows `error.notSaved`. A success with an undo text shows that text with `Deshacer`; any other
  success hides the message.
- **ENG-5** A module with a side effect takes the object of that effect as a parameter (the
  storage object), so that a test passes a fake.
- **ENG-6** No module imports `src/app.js`. A view of `src/ui/` renders the screen through
  `render` of `src/ui/context.js`.
- **ENG-7** A module of `src/` is imported by its alias, `from '#store'`, never by a relative
  path. Node resolves `#name` through `imports` of `package.json`; the browser resolves it through
  the import map of `index.html`. `tests/aliases.test.js` checks that the two agree.
- **ENG-8** A new id comes from `crypto.randomUUID()`. An operation that creates a record takes
  the id function as a parameter, for the tests.
- **ENG-16** The screen code is `src/app.js` and the views of `src/ui/`. A view never imports
  `src/app.js`, a pure module never imports a view, and the imports among the views have no
  cycle. `src/ui/context.js` owns the values that the views share; another module reads them
  through its import and changes them only through a setter. `tests/layers.test.js` checks this.
- **ENG-17** On the dev server (`localhost`, `127.0.0.1` or `[::1]`, as `npm run serve` gives) the
  app writes a debug log to the console: the state at the start, each change of section, each change
  of the state as a list of item changes, each message and each `Deshacer`. Each line starts with
  `[shopping]`, and `copy(shoppingLog.join('\n'))` in the console copies the full log. On any other
  host, such as the deploy, it writes nothing and compares nothing.

## Change guide

| Change | Do |
|---|---|
| A new list rule | An operation in `src/store.js` with its tests, then a control in its view of `src/ui/` |
| A new view | A module of `src/ui/` with a `bind()` that `src/app.js` calls, its alias, its file in `SHELL` and its row in the module table |
| A new recipe, shop or aisle rule | The same, in `src/recipes.js`, `src/shops.js` or `src/aisles.js` |
| A change of the shape of an item | `normalizeItem` in `src/storage.js`, a new `version` and its migration |
| A new text | A key in each of the seven catalogs, with the same placeholders |
| A new module of `src/` | Its alias in the import map of `index.html`, and its file in `SHELL` of `sw.js` |
| A new file that the app loads | Its path in `SHELL` of `sw.js` |
| A stored state that an old module cannot read | A new cache name in `sw.js` |
| A change of behaviour | The rule in this specification, then its scenario in `tests/features/` that fails, then the code, in the same commit (ENG-19) |

## Tests

`npm test` runs `node --test` (Node 20 or later).

| Test file | Covers |
|---|---|
| `tests/store.test.js` | Items, the trip, the order, the search, the figures, the bring back of a saved item |
| `tests/lists.test.js` | The combined state of the own list and the shared list: combine, split, the view of one list, an operation in one list (SHARE-12), the twins of Todas (SHARE-14, SHARE-16) |
| `tests/recipes.test.js` | Recipes, the send, the groups, the search, the sample recipe |
| `tests/shops.test.js` | Shops and the list by shop |
| `tests/aisles.test.js` | Aisles, the aisle of an item and the list by aisle |
| `tests/menu.test.js` | The meals of the week and the fill |
| `tests/storage.test.js` | Load, save, validation, migration, export, import, the language key and the device preferences |
| `tests/records.test.js` | The state to records and back, the diff of two sets of records |
| `tests/pocketbase.test.js` | The PocketBase client against a fake `fetch` and a fake `EventSource` |
| `tests/bodega-api.test.js` | The Bodega API client against a fake `fetch` and a fake `EventSource`: PKCE, refresh, the pull by revision, the push with a `changeId`, the errors, the shares and the stream (ACC-17) |
| `tests/session.test.js` | The session storage, the token expiry, the start route and the login rules |
| `tests/shares.test.js` | The space to sync, the case of the sheet and the pending invite |
| `tests/syncer.test.js` | The sync driver against a fake server: the queue, the push and the pull, two devices, the errors, the token refresh, the login and the logout, the import, the own lane and the shared lane of a member (start, end, scope, upgrade of v1.5.0) |
| `tests/context.test.js` | The save of `commit` and the function that it calls after a save |
| `tests/config.test.js` | The API URL for each host and backend, and the backend of `backend.json` (ACC-16) |
| `tests/sync.test.js` | The queue, the merge of pulled records, the duplicates and the cursor |
| `tests/swipe.test.js` | The settle rule of a row slide |
| `tests/sw.test.js` | The manifest text that the worker puts in place, with the names of the shortcuts (SW-13); the release notes of each language in `SHELL` (VER-20) |
| `tests/layer-order.test.js` | The open sheet and the order of the layers that `Escape` and the back close (NAV-25) |
| `tests/breakpoints.test.js` | The widths of the media queries of the CSS against the breakpoints of DSV-9; the class that `src/ui/device.js` reads (NAV-28) |
| `tests/device.test.js` | The width classes of DSV-9 and the parts of each class (NAV-28); the pointers that slide |
| `tests/rows.test.js` | The open of the actions of a row for a right click and the button of more actions (ROW-15, ROW-16) |
| `tests/sections.test.js` | The slide between sections; the start of each shortcut and its place in the manifest (SHORT-1, SHORT-2) |
| `tests/onboarding.test.js` | The show rule and the page steps of the walkthrough |
| `tests/reorder.test.js` | The geometry of a row move |
| `tests/sheets.test.js` | When a save of a sheet shows `Guardado` (NAV-22) |
| `tests/suggest.test.js` | The rows above the add input: create first, the cap of 6, which are in the list (ADD-2) |
| `tests/version.test.js` | Version rules |
| `tests/update.test.js` | Actualizar: the wait for a new worker, its failed install, the refresh of the worker in control (VER-8) |
| `tests/whatsnew.test.js` | The parse of the release notes and the unseen versions |
| `tests/release-notes-files.test.js` | One release-notes file for each language, with the same versions (VER-18) |
| `tests/install.test.js` | The install offer states (INS-1) |
| `tests/apk.test.js` | The file names, the signing secrets, the signing arguments and the two version names of `scripts/apk.mjs` (INS-7, INS-8) |
| `tests/twa.test.js` | The Android wrapper `twa/twa-manifest.json` against `manifest.webmanifest`, and `.well-known/assetlinks.json` against the wrapper (INS-5 to INS-7) |
| `tests/i18n.test.js` | The language choice, the translator, the parity of the catalogs |
| `tests/markup.test.js` | `index.html` holds no text of its own; the sheets, `Ajustes` and the walkthrough markup, also the **Novedades** sheet and its row (VER-21, VER-22) |
| `tests/controls.test.js` | Each call of `bindField` in `src/ui/` passes `read` and `write` as one object (AISLE-12) |
| `tests/aliases.test.js` | The import map against `package.json`; each `#ds/` alias names a vendored module |
| `tests/layers.test.js` | The layer rules: no import of `src/app.js`, no view in a pure module, no cycle among `src/ui/`, one owner for each shared value, `SHELL` (ENG-16) |
| `tests/design.test.js` | Each rule of `design-system/rules.js` over the two stylesheets, `index.html`, `icons.svg`, `src/ui/` and `designs/` (DSV-8); the classes of the item rows |
| `tests/look.test.js` | The look of the Stitch screens of Bodega as facts of `styles.css`: the palette in both themes (DSV-11) and the parts of the screens |
| `tests/design-files.test.js` | The base sheet `design-system/`: its files, its place in `index.html`, `designs/index.html` and `SHELL`, no copied rule in `styles.css` (DSV-1 to DSV-3) |
| `tests/png.test.js` | The PNG encoder and decoder of `scripts/png.mjs`, which `npm run icons` uses |
| `tests/glyph.test.js` | The segments of a line icon of `scripts/glyph.mjs`, which `npm run icons` draws for the shortcut icons |
| `tests/release.test.js` | The release of `scripts/release.mjs`: the bump commit, the tag and the refusals, also a `main` behind `origin` and release notes that differ between languages (VER-10 to VER-12, VER-19) |
| `tests/serve.test.js` | The dev server of `scripts/serve.mjs`: the pidfile, `npm run stop`, a second `serve` while one runs, a stale pidfile and a port taken by another process |
| `tests/changelog.test.js` | The release of `CHANGELOG.md` and of the release notes by `scripts/changelog.mjs`, which the version bump uses (VER-17, VER-19) |
| `tests/pair.test.js` | The users, origins and options of `scripts/pair.mjs`, which `npm run pair` runs for a local test between two people |
| `tests/spec.test.js` | The facts of this specification that the code can prove (ENG-12) |
| `tests/features.test.js` | The scenarios of `tests/features/**/*.feature`, one folder for each area, with the steps of `tests/bdd/steps/`; each live rule of this specification has a scenario or an exempt line, and each tag names a rule (ENG-18) |
| `tests/gherkin.test.js` | The Gherkin parser, the step registry, the scenario run and the rule coverage check of `tests/bdd/` (ENG-18) |

A unit test uses `node:test` with `node:assert/strict`, one behaviour for each test, and checks
that the input state does not change.

- **ENG-18** A behaviour test is a scenario of a `.feature` file in a folder of its area under `tests/features/`, in English
  Gherkin: `Feature`, `Rule`, `Background`, `Scenario`, `Scenario Outline` with `Examples`, data
  tables and doc strings. `npm test` runs it through `tests/features.test.js`, as one test for each
  scenario, with no dependency: `tests/bdd/gherkin.js` parses it, `tests/bdd/steps.js` matches each
  step to its definition (`{string}`, `{int}`, `{float}`, `{word}`, optional text in parentheses), and
  `tests/bdd/run.js` runs it with a new world for each scenario. The step definitions of a module are
  in `tests/bdd/steps/<module>.js`. A scenario names the rules it proves as tags, such as `@TRIP-2`,
  and each such tag must name a rule of this specification. A step with no definition, or with two,
  fails the scenario, and so does a Then step that meets a Given or When definition, or the
  reverse. `@skip` skips a scenario and `@todo` marks it as to do. Each live rule of this
  specification has a scenario, or a line in `tests/features/exempt.txt` with its kind (`screen`,
  `static` or `prose`) and its reason (`tests/bdd/coverage.js`). A new rule thus needs one of the
  two before `npm test` passes.
- **ENG-19** A change of behaviour starts with its acceptance scenario: the rule changes first, then
  its scenario, which fails, then the code with its unit tests. A bug fix starts with a scenario that
  shows the bug. A rule that only the screen proves gets no scenario; its browser check (ENG-9) stays.

## Checks with no test

- **ENG-9** `src/app.js`, the views of `src/ui/`, `styles.css` and `sw.js` have no unit test. A change to one of them is
  checked in a browser at a phone viewport, with `npm run serve`. The offline check runs with the
  server stopped.
- **ENG-10** `.githooks/pre-push` and `.githooks/pre-commit` have no test. They are checked in a
  scratch clone, the first one with a bare remote.
- **ENG-11** A task is done when `npm test` passes and, for a change of the screen or of `sw.js`,
  the browser check ran.

## Upkeep of this specification

Three mechanisms keep the specification and the code together. No one of them proves that the text
of a rule is correct; that stays a review by the author.

- **ENG-12** `tests/spec.test.js` compares the specification with the code: each rule identifier is
  defined one time and each named rule exists; each link has its file and the index lists each
  document; each rule prefix against the prefix table of the index; the state version, the groups
  and the orders; the storage keys and the cache name; the keys that **Borrar todos los datos**
  removes against the key table; the files of `design-system/` (DSV-1); the manifest `id`
  (VER-14) and `orientation` (INS-4); the languages; each `error.*` and `toast.*` key that a
  document names; the module table against `src/` and against the imports of each module; the
  test table against `tests/`.
- **ENG-13** `.githooks/pre-commit`, enabled with `npm run hooks`, stops a commit that stages a
  change of the app with no staged change of `docs/spec/`. The app is `src/`, `sw.js`,
  `index.html` and `manifest.webmanifest`. Of the catalogs of `src/locales/`, only `es.js` counts.
- **ENG-14** A commit that changes no rule, such as a refactor, passes with
  `git commit --no-verify`, and its body says that no rule changed.
- **ENG-15** A change of behaviour changes its rule in the same commit as the code. This is part
  of the definition of done.

## Commands

```sh
npm test         # unit tests
npm run test:features  # the Gherkin scenarios of tests/features/, as a tree
npm run serve    # http://localhost:8080
npm run pair     # user A on :8081 and user B on :8082, on the local pwa-server
npm run icons    # write the PNG icons again
npm run hooks    # enable .githooks/ in this clone
npm run release  # bump the version, commit it and tag it vX.Y.Z
npm run apk      # build the signed APK and AAB of the Android wrapper in twa/out/ (INS-7)
```
