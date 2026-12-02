# Changelog

Technical changes of the app, by deployed version. The newest version is first. What a user sees
of a version goes to [`release-notes/`](release-notes/), in each language of the app. The names of
the screen are the Spanish ones, as in [`docs/spec/`](docs/spec/README.md).

A change that is not deployed goes under `Unreleased`, in the commit that makes the change. The
commit `Bump version to X.Y.Z` gives its version and its date to those changes. A version with
no change has no entry.

## Unreleased

No change.

## 1.14.2 - 2026-12-02

- ACC-16: the service worker leaves the requests under `/v1` to the network. Its refetch by URL dropped the `Authorization` header, so each authenticated GET to the Bodega API at the origin of the app got 401 and the sign-in did not hold.

## 1.14.1 - 2026-12-02

- ACC-16: `backend.json` is `bodega`: the account signs in and syncs through the Bodega API at the origin of the app. This is the switch stage of the production cutover (`deploy/CUTOVER.md` of Bodega). A PocketBase session is stale, so the app shows **Iniciar sesión** and keeps the list, the sync state and the queue.

## 1.14.0 - 2026-12-02

- ACC-16: `backend.json` names the server of the account, `pocketbase` (the default of the
  repository) or `bodega`. `loadBackend` and `backendOf` of `src/config.js` read it, and
  `src/ui/account.js` creates the client of that backend. A session keeps its backend
  (`loadSession(storage, backend)`); a PocketBase session after the switch is stale
  (`staleSession`), and the start route `relogin` shows **Iniciar sesión** over the list. The local
  state, the sync state and the queue stay, so a login of the same user sends the queue to Bodega.
  Local Bodega API: `http://localhost:8080`. In production the Bodega API is the origin of the app:
  the reverse proxy of each app host sends `/v1` to Bodega, so the browser sends no CORS preflight.
- ACC-17: `src/bodega-api.js`, `createBodegaApi({ fetch, EventSource, baseUrl })`, with the methods
  of `src/pocketbase.js`: Google sign-in with PKCE through `/v1/auth/google/code`, the rotated
  refresh token, the pull by revision page by page, one push for each change with its `changeId`,
  the shares of `/v1/shares` and the stream with a single-use ticket. A PocketBase cursor pulls
  from revision 0. The syncer stamps a `changeId` on a queued change before its first push, passes
  the refresh token to `refresh` and the known records to `push`, so a delete keeps its data.
- `sw.js`: cache `shopping-shell-v57`, with `backend.json` and `src/bodega-api.js` in `SHELL`.

## 1.13.11 - 2026-11-16

- ACC-14: **Eliminar cuenta** in the group **Cuenta** of `Ajustes`. It asks `account.deleteAsk`, offers
  an export, refreshes the token and sends `DELETE /api/collections/users/records/<id>`
  (`deleteUser` of `src/pocketbase.js`); the server cascades to the records, the shares and the
  access rows. Only a delete that the server took clears the device, as a logout with the queue
  dropped (`deleteAccount` of `src/syncer.js` and of `src/ui/account.js`).
- ACC-15: **Privacidad** in the group **Cuenta** opens
  `https://polaris-works.github.io/bodega/privacy.html` in a new tab; the Play listing needs a link
  to the policy inside the app.

## 1.13.10 - 2026-11-15

- MENU-28: a meal can be outside, a menu entry `{ week, day, meal, out: true }` with no `recipe`
  and no `dish` (`setOut` of `src/menu.js`; DATA-13). It counts as planned (MENU-10, MENU-26),
  `Llenar cesta` skips it, a repeat copies it, `menuDishes` and `pastWeeks` give no name for it;
  storage drops an entry with `out` and also a `recipe` or a `dish`. The meal sheet has **Fuera**
  (`menu.out`, tonal, `aria-pressed`) before **Quitar**; **Crear receta** of a dish takes its own
  row (MENU-19). The slot shows `Fuera`, the icon `log-out` and `Sin compra` (`menu.statusOut`,
  MENU-25, MENU-26), drawn as a dish. A device on 1.13.9 or before drops an outside meal at its
  validation, and its sync deletes it on the server.
- REC-40: the count of a pressed `chip` is in `--on-ink`, as its label (`--muted` on the `--ink`
  fill was 1.83:1 light, 1.51:1 dark; now 17.11:1 and 15.10:1). Shell cache `shopping-shell-v56`.

## 1.13.9 - 2026-11-15

- DSV-33, DSV-13, DSV-15: below 600px the rows of `Compra` run from edge to edge with no card
  (`--row-edge` and `--row-corner` are 0 there; the cards of `Recetas` keep theirs and their 16px
  gutter). A row is 48px: a 24px tick (`--tick`), the name at 16px, and the quantity as plain
  `--muted` text in place of the chip. A meta line with only the recurrent mark is hidden, and the
  mark shows as `↻` after the name, with its words still read by a screen reader. From 600px the
  rows are as before. Shell cache `shopping-shell-v54`.
- **Posponer** is removed (LIST-39 to LIST-42): the slide action and the button of the foot of
  `Editar`, the panel **Próxima compra**, the closed head `Pospuestos (N)` below 600px, the row of
  postponed items of the trip sheet and the add sheet text `pospuesto · añadir`. `postpone`,
  `postponedItems`, `bringAllBack` and the unused `comingBack` leave `src/store.js`;
  `tripOutcome` loses `postponed`. `list: 'postponed'` is now an old list: a stored, imported or
  synced postponed item goes to `Compra`, not ticked, as the old `next` does (STORE-8). Thirteen
  text keys, the icons `clock` and `list-add`, and the CSS of the postponed rows go. The state
  stays version 10. Shell cache `shopping-shell-v55`.

## 1.13.8 - 2026-11-14

- ACC-3: Bodega is an open app of the server (pwa-server migration 20): the own `pending` row of a
  sign-in is saved and answered as `approved`, so a Google sign-in gets in at once. Only a `revoked`
  row reaches the screen, now **Sin acceso**. No client code change: the app already reads the
  status from the answer of its POST.
- ACC-5: drop "the account of an OAuth sign-up is not approved".
- SHARE-4: an invitee signs in with Google and has access at once; a `revoked` account sees no
  invite.
- `account.waiting.*` texts in 7 locales speak of an account with no access, not of an approval to
  come. README FAQ and `privacy.html` drop the approval and its mails.

## 1.13.7 - 2026-11-14

- A meal whose recipe is gone (deleted on another device, then synced) is not planned (MENU-10): `plannedOf` in `src/menu.js` keeps the meals with a dish or an existing recipe, and `mealCount` and `plannedSlots` use it. The header, the week summary (MENU-26), **Vaciar menú** (MENU-13) and **Llenar cesta** (`error.menuEmpty`, MENU-6) follow the screen.
- `privacy.html` describes sharing (the shares the server stores, who sees a shared space, the invite email) and keeps the password hash only for accounts made before Google sign-in.
- Documentation: `README.md` is for users and `CONTRIBUTING.md` holds the developer guide; `docs/spec/` and the conventions match the code; `docs/port/` is removed; the Spanish living spec of `docs/specs/` is updated, with new pages for account and sync, sharing and the address.

## 1.13.6 - 2026-11-13

- The app moves to `https://bodega.polarisworks.duckdns.org/` and calls the API at
  `https://api.polarisworks.duckdns.org` (`PRODUCTION_API`, ACC-12, VER-9). pwa-server serves the
  legacy `bodega.artisandevs.duckdns.org` in parallel, with no redirect, and its migration 18 moves
  `apps.url`.
- The Android wrapper 1.1.0 (code 2) opens `https://bodega.polarisworks.duckdns.org/` (INS-5): host,
  icons, shortcuts and scope of `twa/twa-manifest.json`. Same package id and key, so it installs
  over 1.0.0; the Play listing draft names the new host.

## 1.13.5 - 2026-11-13

- The repository is `polaris-works/shopping-list`: GitHub Pages serves it from
  `https://polaris-works.github.io/shopping-list/`, the path of the manifest `id` (VER-9, VER-14).

## 1.13.4 - 2026-11-13

- The repository moves to the organization `polaris-works`: GitHub Pages serves it from
  `https://polaris-works.github.io/pwa-shopping-list/`, and Caddy proxies the address from there (VER-9).
- The Android app id is `io.github.polarisworks.bodega` (INS-5, INS-6), and the wrapper names its
  key from the home folder (`~/…`).
- The move screen of the old address and the import of a moved backup are removed (ADDR-1 to
  ADDR-8), because the old address no longer serves the app.
- The Android app 1.0.0 (`twa-v1.0.0`): a Trusted Web Activity built by `npm run apk`, released
  on GitHub with its signed APK (INS-5, INS-7, INS-8).

## 1.13.3 - 2026-11-13

- `.well-known/assetlinks.json` grants the site to the Android app `io.github.polarisworks.bodega`
  with the SHA-256 of its upload key, so the Trusted Web Activity opens with no URL bar (INS-6).

## 1.13.2 - 2026-11-09

- **Actualizar** no longer asks the worker in control to load its own file list again: that list can name a file that the new deploy moved, as v1.13.1 moved `vendor/design-system/` to `design-system/`, and `cache.addAll` then failed with `No se pudo actualizar.` `updateShell` of the new module `src/update.js` first calls `registration.update()` and waits for the new worker, which installs with the list of its own deploy, to take control; only with no new worker does it send `refresh` (VER-8). One deadline of 15 seconds covers the whole update, the check of `sw.js` too: with no server Chrome leaves `registration.update()` pending, and the button stayed off. Tested in `tests/update.test.js` and the VER-8 scenarios. `REFRESH_MS` of `src/ui/context.js` is gone (`UPDATE_MS` of `src/update.js`). The stale-cache checks read the cache name of `sw.js`. Cache `shopping-shell-v53`.

## 1.13.1 - 2026-11-09

- Every live rule of `docs/spec/` now has a Gherkin scenario or an exempt line (ENG-18): 350 scenarios (653 tests with the examples) tag 255 rules; `tests/features/exempt.txt` lists the other 234 by kind: 154 screen, 48 static and 32 prose. The coverage check reads every document. VOICE-1 to VOICE-8 are exempt as not built: `src/voice-commands.js` does not exist.
- The features check their coverage of `docs/spec/` (ENG-18): each live rule of a checked document has a scenario or a line in `tests/features/exempt.txt` (`screen`, `static` or `prose`). The step files share one world (`tests/bdd/world.js`) and the common steps (`tests/bdd/steps/common.js`).
- Behaviour tests in Gherkin (ENG-18): `tests/features/*.feature` run under `npm test` through `tests/features.test.js`, with a parser, a step registry and a runner on `node:test` in `tests/bdd/` and no dependency. The first features cover the item rules (LIST-1 to LIST-5, LIST-8, LIST-10) and **Terminar compra** (TRIP-1 to TRIP-3, TRIP-6) of `src/store.js`; a rule tag such as `@TRIP-2` must name a rule of `docs/spec/`. Tested in `tests/gherkin.test.js`.
- `Compra` follows its phone screen below 600px (DSV-33). A bar (`app-bar`) above the title shows `basket` and `app.name`, and **Terminar compra** (`bar-finish`), which opens the trip sheet in place of the three dots; with `Izquierda` it is mirrored (NAV-9, NAV-13). The toast stands at the top below 600px (`top`, reset from 600px), and a toast with `Deshacer` starts with `check-circle` (state `done`, DSV-17). The dock loses its shop arrows (`dock-prev`, `dock-next`, keys `dock.previous` and `dock.next`, and `previousShop` of `src/shops.js`): the shop chip is a round pill at its start with the new icon `store` (SHOP-26). Below 1024px a row is 60px, the quantity chip 15px with 4px corners (DSV-15), the grip an 18px mark in `--struck`, and a bought row has no grip and fades to 65% with only its name struck (DSV-16); a new 1024px block keeps the desktop bought row. `Comprados (N)` is open at first (`ui.boughtOpen`, LIST-12). Not built: the search tile of the header, a drag by the grip. Cache `shopping-shell-v52`.
- From 1024px the recipe cards of `Recetas` fill as many columns as fit, each 288px at least (`repeat(auto-fill, minmax(min(100%, 18rem), 1fr))`), as the cards of the desktop screen are about 310px wide; the grid had two columns of up to 630px (REC-7, REC-39, DSV-31). Cache `shopping-shell-v51`.
- The header of `Recetas` follows its desktop screen from 1024px (DSV-32). A flex break (`.app-header::after`) puts the search field on a second line with the new button **Filtros** (`filter-button`, outlined, DSV-23), which shows or hides the chips of REC-40 (`ui.recipeFiltersOpen`, class `folded`) and shows `1` while a filter other than Todas is on. The subtitle ends with `· guardadas localmente` or `· sincronizadas` by `signedIn()` (`headerOf(summary, { signedIn })`, `app-header-note`), cut with an ellipsis when narrow. The print button is not built. Cache `shopping-shell-v50`.
- `Recetas` follows its desktop screen from 1024px (DSV-31, REC-42). A card ends with a foot below a `--line`: the link button and the send with its text `Añadir` (`recipe-send-text`); its meta line starts with a dot, emerald for a recipe in the list, and `en la lista` is plain text. The cards keep two columns beside the pane while each has 280px (REC-39), and the open card has an emerald edge. The pane hides its head title, draws the name field as the title, puts **Abrir enlace** beside **Enlace**, and starts its foot with **Añadir a Compra** and a hint from `sendCount` of `src/recipes.js`; **Eliminar** stays. At every width the products head shows its count and `N en la lista` (`listedProducts`), and each product a dot (REC-9). The search button of the header names what the section searches (REC-23); it said `Buscar artículo o tienda` in `Recetas`. Not built: the category, the recipe code, **Filtros**, print, quantities, the pane pills and expand button, and the storage strip. Cache `shopping-shell-v49`.
- `Menú` follows the right column of its desktop screen (MENU-21, MENU-27, DSV-30). The panel **Para la cesta** is replaced by the card **Generación automática de cesta**: what **Llenar cesta** adds (`basketPreview`) and from how many recipes (`filledRecipes`), with **Almacenamiento local** as its foot from 1024px. The new panel **Semanas anteriores** lists the 3 latest past weeks with a meal (`pastWeeks`), on any week, each with its planned slots, the first 3 names and **Repetir esta semana**, which copies into the week in view, or into this week from a past week (`repeatMenus(from, to)`). New `history` icon. Cache `shopping-shell-v48`.
- `Menú` follows its desktop screen from 1024px (DSV-30): each day is a `--surface` card with a 6px emerald pill before its name, a meal has 4px corners, an 11px label, a 16px name on two lines at most and its status as an 11px pill. A container query on `.meals` (480px) lays a meal out as a row, its kind in a 28px `--surface-high` tile and the pill at the end; narrower meals (about 1024px) keep the stacked tile. The summary and the actions stand on a `--surface-2` card, the summary with a bar of the planned slots (`--planned`, set in `renderMenuActions`). Cache `shopping-shell-v47`.
- `Menú` plans ahead (MENU-23): from this week `›` steps one week at a time up to `FUTURE_WEEKS` (4) after it, and `‹` steps back to this week. `weekSteps` of `src/menu.js` gives both targets, tested in `tests/menu.test.js`. A later week is edited as this week: the meal sheet, **Vaciar menú**, **Llenar cesta**, **Para la cesta** and **Crear receta** act on the week in view (`shownWeek`). `ui.pastWeek` is now `ui.week`, with `pastShown()` in `src/ui/context.js`. New key `menu.comingWeek` (`Semana que viene`). Cache `shopping-shell-v46`.
- `Ajustes` follows its desktop screen from 1024px (DSV-29): `--settings-max` is `720px` (it was `100%`, DSV-28), the groups are one flex column 24px apart with no line, each head above its rows with its 16px icon (`--icon-xs`) first, the hint at 13px, row names at 600, values at 15px, chevrons in `--struck`, a 20px icon in the 32px tile, danger tiles and the tag on the new `--danger-soft`, and the header with no line. 600-1023px keeps the two-column groups of NAV-27. Cache `shopping-shell-v45`.
- An open sheet hides only the floating add (`fab`, `dock-add`); `header-add` and `nav-add` stay under the veil, so the header tools and the sidebar no longer shift when a sheet opens (NAV-8). The rule is `addHidden` in `src/layers.js`, tested in `tests/layer-order.test.js`. Cache `shopping-shell-v44`.
- The shop and list chips of the header are a 30px pill from 1024px, as in the desktop screen of `Compra` (DSV-27): a `::before` draws the edge and the fill `--chip-inset` (9px) inside the 48px hit area, which stays (TAP-1), and the row moves up by that inset. Below 1024px nothing changes. Cache `shopping-shell-v43`.
- `Recetas`, `Menú` and `Ajustes` fill the content area from 1024px, as `Compra` does (DSV-28): the 1024px `:root` block sets `--page-max` and `--settings-max` to `100%`, so the header and main stand `--gutter` (32px) from the rail and the frame. They were held to 640px (`--content-max`) and 960px (NAV-27). Below 1024px nothing changes. Cache `shopping-shell-v42`.
- The card **Almacenamiento local** stands below the panels of `Compra` from 1024px (LIST-43, DSV-26): the prototype's **Almacenamiento IndexedDB**, with a truthful name, as the app stores in `localStorage`. `storedBytes` of `src/storage.js` sums the UTF-8 bytes of each `shopping.` key and its value; `kilobytes` rounds up. `renderPanels` updates it on each render, after the save. New icon `database`, new keys `panels.storage` and `panels.storageUsed` in the seven catalogs; `ui/panels` may import `storage`. Cache `shopping-shell-v41`.
- The panels of `Compra` from 1024px follow the desktop prototype of Bodega more closely (DSV-26): **Ver** of a recipe tile ends with the new icon `arrow-right` (was `chevron-right`), the name of a row of **Próxima compra** is at weight 500 (new token `--weight-book`, was `--weight-row`, 600 from 1024px), and **Mover todos a la compra actual** has the new icon `list-add` (was `cart-add`), also in the closed `Pospuestos` head below 600px. Cache `shopping-shell-v40`.
- The header of `Compra` from 1024px follows the desktop prototype of Bodega (DSV-27): on `--bg` with 20px block padding, a 32px title (`--text-headline-l`), tools 12px apart with `--radius-s`, the search field and arrange button on `--surface-2`, 11px bold header chips with the pressed count on `--done-fixed`. Heights stay at `--tap` (TAP-1). The header add shows the new key `add.short` (**Añadir**) outside `Recetas`; its `aria-label` keeps `add.item` (NAV-24). Cache `shopping-shell-v39`.
- The button of more actions (`row-more`, ROW-16) no longer covers the quantity chip on hover. The end slot of a Compra row was one button wide (ROW-1), so the second button spilled over the name. On `(hover: hover) and (pointer: fine)` the slot is now two 32px buttons wide and `row-more` keeps its place with `visibility: hidden`, so nothing moves when it shows; the left-hand divider follows. From 1024px its icon is 18px, as the grip. Cache `shopping-shell-v38`.
- A mouse click on the body of an item row of `Compra` opens **Editar**; a mouse click beside the name, on the side of the check mark, ticks (ROW-1, LIST-11). `rowClick` of `src/device.js` decides: a finger, a pen, the keyboard (`detail` 0) and a click with no pointer type tick, as before. The check mark keeps `pointer-events: none`, so the row reads the side from the box of the name. `swipeBox` passes the click event to `tap`. A mouse drag still moves the row (MOVE-1). `tests/device.test.js`. Cache `shopping-shell-v37`.
- The header from 1024px no longer cuts its title (NAV-9): `app-header-text` is `flex: 1 1 auto` with `min-width: min-content`, and the search field is `flex: 10 1 0` up to `--search-field`, so the header does not wrap before the field shrinks. The field is an inline-size container: below 180px of content `header-search-key` goes, below 100px `header-search-text` too. Cache `shopping-shell-v36`.
- The main area of `Compra` from 1024px follows the desktop prototype of Bodega (DSV-26): `--gutter` 32px, `--panel-width` a third of the content (at least 240px), the list 32px below the header, cards 24px apart, the group head with no inner padding of its own (icon 16px from the edge) and its count an edgeless `--secondary` pill, rows with a meta line padded 10px, the meta pill 11px bold on `--surface-2`, the quantity chip 13px on `--surface-2` with 2px corners, the grip 18px in `--control`, the recurrent pill on `--warning-soft` with a `--warning-line` edge (new tokens). The panels: 20px padding, a line below the head, 11px second texts, tinted recipe tiles with an 8px `--done` bar on `--surface-high` (LIST-38), a `--control` edge on **Mover todos a la compra actual**. Cache `shopping-shell-v35`.
- Each section has its own address (NAV-30): `#/compra`, `#/recetas`, `#/menu`, `#/ajustes` (`ROUTES`, `hashOfView`, `viewOfHash` of `src/sections.js`). `syncHistory` of `src/app.js` replaces `holdBack`: the history holds one entry for a section other than Compra and one for an open layer (`historyDepth`, `state.depth`), so the back closes the layer, then goes to Compra, then leaves the app (NAV-25). A start reads the section from the hash; `?open=` wins over it (SHORT-2). The hash `#import=` of a move stays until the move reads it. Cache `shopping-shell-v34`.
- The sidebar from 1024px follows the desktop prototype of Bodega (NAV-26, DSV-22, DSV-25): `--sidebar-width` 256px with 20px padding; 40px section rows (`min-height: 0` over the base button) with 2px corners and 14px names; the current one on the new token `--surface-high` (surface-container-highest) with a 4px bar (`--shadow-current`); the count a padded 11px pill (`--text-label-sm`), and `--shadow-count` goes; an empty count is hidden (`.nav-count:empty`), which ends the green square of an empty `Compra`; the brand name 18px and the status line 11px in `--control`; the foot `nav-foot boxed` is a tonal chip on `--secondary` below a `--line` (`::before`). Cache `shopping-shell-v33`.
- Fixes of the review of NAV-29 and ROW-15: an item row keeps the group of its slide in `data-swipe-group` (`rowGroup`), as `data-group` is the card of `groupNodes`, so `Shift+F10` opens a row of `Otros`, `Sin tienda` or `Sin pasillo`; the recipe pane from 840px no longer blocks the keys (`keysBlocked` of `src/layers.js`); `mouseMenu` of `src/device.js` takes the right click of Safari, a `MouseEvent` with no pointer type; the `contextmenu` that the menu key or `Shift+F10` sends after it opened a row (`keyMenuEcho`) does not open the menu of the browser.
- Keys of NAV-29 through `keyAction` of `src/sections.js`: `1` to `4` for the sections, `N` for the add, `/` for the search, and on a focused item row `ContextMenu` or `Shift+F10` for its actions (focus on the first action) and `Delete` for **Eliminar** with the undo. No key acts in a text field, over a sheet, during a lift or with Ctrl, ⌘ or Alt. An item row of a group carries `data-group`. `aria-keyshortcuts` on the section and add buttons. The keyboard limit of the side menu goes from the Limits of `07-screen.md`.
- A mouse gets its own way to the actions of an item row: a right click (ROW-15) and the button `row-more` with the icon `more`, shown on `(hover: hover) and (pointer: fine)` over the row or with the focus in it (ROW-16, `row.more`). Both call `openRowMenu` of `src/ui/rows.js`. The section slide skips a mouse (`gesturePointer`, NAV-3), so a drag on the header selects text. `tests/rows.test.js`.
- `src/ui/device.js` keeps `ui.device` and `data-device` of `<html>` on the width class (NAV-28) and renders again on a change of class. `src/app.js` (the recipe pane, REC-39) and `src/ui/list.js` (the dock search) read `features(ui.device)` instead of their own `matchMedia`. `tests/breakpoints.test.js` checks that the CSS uses only the three breakpoints (DSV-9).
- `src/device.js` gives the code the four width classes of DSV-9 (`BREAKPOINTS`, `deviceClass`), the parts of each class (`FEATURES`, NAV-28) and `gesturePointer`. Cache `shopping-shell-v32`.
- `addRecipeProduct` writes the first letter of a new product in capitals, the rest as typed (REC-8): `arroz` becomes `Arroz`. Stored products do not change.
- The app owns its design system: `vendor/design-system/` moves to `design-system/`, and `npm run ds`, `SOURCE.json` and its hash checks go. `pwa-design-system` is no longer needed; a change of a base part is made in `design-system/` directly (DSV-1, DSV-4). `tests/vendor.test.js` becomes `tests/design-files.test.js`. Cache `shopping-shell-v31`.
- Design system 0.9.0. The sidebar from 1024px (NAV-26, DSV-25): the frame fills the width (`--frame-max: 100vw`), the sidebar is tinted `--surface-2` with an end line (`--shadow-sidebar`), the brand has the status line `nav-brand-note` (`nav.offlineMode`, `nav.synced`), the add of the view is the `nav-action` button `#nav-add`, and the foot is `nav-foot boxed` with `nav.sync` and its value `nav.syncOk` or `nav.syncOffline`; it shows also with a session.
- The rows and group cards of `Compra` from 1024px (DSV-24): `--tick` 28px, `--text-row` 1rem, `--weight-row` 600, the quantity chip in `--font-mono`, the recurrence as a pill beside the name (`item-row-title`; the meta copy `item-row-repeat-meta` and a `repeat-only` meta line go), the group title at `--text-label-lg` with its count beside it. The count of a group head is `N art.` (`count.articles`; `count.ticked` goes, GROUP-8). The edit button of a row is the new icon `grip` (`row-handle`), named `Editar «name»` (`row.editName`, ROW-1).
- The header of `Compra`: title `Compra` (`list.active`), subtitle `N por comprar · M comprados` with the count in bold `--done` (`header.toBuy`, `header.boughtCount`; `header.today` and `header.bought` go), and no progress bar. From 1024px the search button is a field with `⌘K` (`header-search`, `search.key`; Ctrl/⌘+K opens the search), the arrange icon is `sort` (new), **Terminar compra** (`header-finish`) replaces the three dots and the add beside it is outlined (NAV-9, LIST-20). The list chips and shop chips move into the header (SHOP-16, SHARE-14), which ends the 17 px clip of `#shop-chips` from 1024px: the chips row was the first row of the grid of `main` beside the panels and collapsed to its min-content.
- An item can be postponed: `list: 'postponed'` (LIST-40 to LIST-42), from the slide actions of a row (ROW-3) and the foot of `Editar`. **Terminar compra** brings postponed items back. The panel **Por tienda** becomes **Recetas en la lista** (`recipeProgress`, REC-41) and **Próxima compra** lists the postponed items with a bring back and **Mover todos a la compra actual** (LIST-38, LIST-39); below 600px they close the list as `Pospuestos (N)`. New icon `clock`. The state stays version 10.
- The end slot of a row of `Compra` is one button wide (`--tap`), not two: the name gets 48 px more, and the divider of the left hand starts after one button (ROW-1).
- The palette is the one of the Stitch screens of Bodega (DSV-11): canvas `#fff8f5`, borders `#bec9c0` and `#6f7a71`, muted ink `#3f4942`, terracotta `#a23e18`; dark is derived from the same roles. `DESIGN.md` holds the Stitch outline values again.
- The name of a row of `Compra` keeps one line, then ends with an ellipsis; its quantity is a tonal chip on `--secondary` with no edge, and a bought quantity is drawn with a `--line` edge (DSV-15, ROW-1).
- `Comprados (N)` is a card of its own: the head `bought-head` on `--surface-2` with a `check-circle` in `--done`, and the bought rows close the box; a bought tick is filled at 70% (DSV-16).
- The dock floats: no bar, each control a level 2 tile; the header tools are tiles on `--secondary`; the toast is the inverse surface with its action in `--inverse-primary` (DSV-17).
- `Editar`: the fields are `field boxed` (name inside the box), the recurrence switch a `toggle-card` with the hint `edit.repeatHint`, the shop chips `cluster assign` (× on a shop of the item, a dashed + on the others), the aisle chips `cluster pick`, `Eliminar` a text button; an idle switch is a light track (DSV-18, ROW-7).
- A recipe card holds its actions at its top end, beside the name, and its products full width below; the count of `Recetas` in the header is an emerald pill (DSV-19).
- `Menú`: a summary of the planned and free slots of the week above its actions (`menu.summary`, `plannedSlots` and `SLOTS` of `src/menu.js`, MENU-26); a `calendar` icon in the week bar (new in `icons.svg`), the kind of a planned meal as an icon, a free meal with its call first, a bin on **Vaciar menú**, the header count as a neutral pill (DSV-20).
- `Ajustes`: an icon at the end of each group head, the tag `settings.irreversible` on **Borrar todos los datos**, the aisle count as a pill, the hint `settings.installHint`, a tonal update banner, and from 1024px a tile behind each row icon (DSV-21).
- From 1024px: the current section has an emerald bar and an emerald count (`--shadow-current`, `--shadow-count`), a group head of `Compra` is the tinted top of its card, the meta of a row an outlined pill, the quantity an outlined chip (DSV-22).

## 1.13.0 - 2026-11-05

- The API is `https://api.artisandevs.duckdns.org` (ACC-12); the old name stays an alias on the server.
- The move to `bodega.artisandevs.duckdns.org` (ADDR-1 to ADDR-8): `src/move.js`, `src/ui/move.js`, the screen `#move` of the old address; shell cache `shopping-shell-v29`.

## 1.12.1 - 2026-11-03

- Font Hanken Grotesk (DSV-10), the font of `DESIGN.md`: `styles.css` declares it from `fonts/hanken-grotesk-latin.woff2` and `fonts/hanken-grotesk-latin-ext.woff2` (variable, SIL OFL, `fonts/OFL.txt`) and sets `--font` to it in its `tokens` layer; the shared sheet keeps Geist. Both files are in `SHELL` of `sw.js`, cache `shopping-shell-v28`.
- Palette and type of `DESIGN.md` (DSV-11), set in the `tokens` layer of `styles.css` over the shared tokens: warm stone grounds and inks in light and dark, emerald `--done`/`--primary` `#13734b` (dark `#4fbf88`), terracotta `--danger`/`--warning` `#b34a24` (dark `#f0906a`), the new `--struck`, 6px `--radius-m`/`--radius-l`, 12px `--radius-xl`, warm shadows, body 16px with tabular figures, title 26px. New tokens `--text-row`, `--text-group` and `--weight-row` for the component versions.
- Components of `DESIGN.md` (DSV-12) as versions in `styles.css`: `item-row` (name 18px/500, a 32px round tick with a snap, bought rows on `--surface-2` struck in `--struck`, the quantity on one line), a new version of `input` (1.5px border, 2px `--done` on focus, `--struck` placeholder) and `group-head` (18px, count in `group-head-end`, which `groupHead` of `src/ui/rows.js` now also sets on the count of a plain head).
- The screens of the Stitch project `Shopping` (DSV-13), with no change of behaviour: the rows of a group stand in a card (a 1px `--line` edge and 6px corners, inset 16px below 600px), each row of `Recetas` is a card of its own, and a group head stands on the canvas with its count as a pill (`group-head-count`, set by `groupHead`). The quantity of a row is a chip in its own column of the name button (ROW-1), and `↻ cada compra` is its own span `item-row-repeat` in terracotta. The bar has a colour-only version of `nav-bar`: `--surface`, the current section emerald with no pill (DSV-5, DSV-8; `tests/design.test.js` now forbids layout properties in it instead of any version). The header is `--surface` with bordered tool tiles, the groups of `Ajustes` are `list-group card` under small-capital heads (NAV-6), and the name of a day of `Menú` is 18px after an emerald bar.
- The detail of the Stitch screens (DSV-14), with no change of behaviour: the quantity chip `item-row-qty` has a 1px `--line` border; a recipe card has its name at 18px/600, its link button as a bordered tile and its send button as an emerald tile, both drawn 40px by a `::before` inside the 48px target; from 840px a recipe or dish card fills its grid row (the grey strip under a short card is gone); `week-bar` is a bordered bar on `--surface`; a `meal` is a tile of at least `--meal-min` (88px, none in Compacta) with a 13px label and an 18px name, a free meal centred and a dish on `--surface-2`; `.button.outline.danger` is drawn in `--danger` on `--surface`; the chevron of `settings-row` is a drawn 24px mark (the `›` glyph stays in the markup, hidden). New tokens: `--text-label-lg`, `--text-label-md`, `--meal-min`, `--chevron-box`, `--chevron-mark`.
- Error red for `--danger` (DSV-11): `#ba1a1a` (dark `#ffb4ab`), the `error` of `DESIGN.md`, as the Stitch screens draw a destructive action. `--warning` keeps terracotta `#b34a24` (dark `#f0906a`) and is no longer an alias of `--danger`; `item-row-repeat` now uses `--warning`. The bar draws `Recetas` with the new symbol `utensils` and `Menú` with `menu` redrawn as an open book (DSV-14).
- Icons in rows. The head of an aisle has the icon of its kind (GROUP-22): `aisleKind` of `src/aisles.js` reads the kind from the first known word of the name (stems for the usual aisles of each catalog, any case, no accents), and `groupHead` takes a `lead` icon in a `group-head-title`. New symbols `aisle-produce`, `aisle-bakery`, `aisle-meat`, `aisle-fish`, `aisle-dairy`, `aisle-pantry`, `aisle-drinks`, `aisle-frozen`, `aisle-cleaning` and the fallback `aisle`. Each row of `Ajustes` starts with a `settings-row-icon` (DSV-14), with the new symbols `users`, `log-out`, `log-in`, `globe`, `hand`, `contrast`, `rows`, `sections`, `info` and `sparkles`. The chevron mark of a settings row is now out of the flow, so the hidden glyph no longer pushes it up.
- Dates in `Menú` (MENU-25): the week bar adds `week-bar-range` (`formatRange` of its Monday and Sunday), each `day-title` ends with `day-date` (it is now a flex box, so the capital moved to `day-long`/`day-short`), a free meal has the new symbol `plus-circle` (`meal-add`), and a slot with one meal ends with `meal-status`: the new keys `menu.statusRecipe` and `menu.statusDish` in the seven catalogs. `src/ui/menu.js` now imports `ui/controls` (the module table of `docs/spec/12-engineering.md`).
- Recipe card detail and filters (REC-40): `recipeNode` draws `recipe-in-list` as a badge instead of the meta text, and `recipe-products` (the products on one line); `RECIPE_FILTERS`, `filterRecipes` and `filterCounts` in `src/recipes.js`; `renderRecipeChips` in `src/ui/list.js` fills the new `#recipe-chips` from `ui.recipeFilter`; new keys `recipes.filters`, `recipes.filterAll`, `recipes.filterInList` and `recipes.filterLink` in the seven catalogs.

## 1.12.0 - 2026-11-03

- Repetir esta semana (MENU-24): `repeatWeek` of `src/menu.js` puts the meals of a past week in place of the meals of the target week, and `repeatLists` of `src/lists.js` runs it on each list, as `fillLists` does. In a past week the action bar of `Menú` shows the new button `#menu-repeat` (icon `repeat`) in place of the split `#menu-split`; a repeat shows this week with `Deshacer`. The catalogs add `menu.repeat` and `toast.weekRepeated`.

## 1.11.0 - 2026-11-03

- Menu history (MENU-1, MENU-22, MENU-23): each meal holds `week`, the Monday of its week (`YYYY-MM-DD`, local time), and every operation of `src/menu.js` takes the week after the state. This week comes from the clock (`thisWeek` of `src/ui/context.js`), so a new week starts empty with no write and no sync change. A put drops the weeks before the last 26. `Menú` gets a week bar (`‹`, `Esta semana` or `Semana del 26 oct`, `›`) that shows a past week read only, with no action bar and no **Para la cesta**. A deleted recipe leaves its meals of past weeks as dishes of its name (REC-6). State version 10: a meal of version 1 to 9 gets the week of the load (STORE-8); the meal record key is `<week>-<day>-<meal>`, and an old key `<day>-<meal>` is dated and sent again at the next merge (SYNC-1). Cache `shopping-shell-v27`. The catalogs add `menu.thisWeek`, `menu.weekOf`, `menu.prevWeek`, `menu.nextWeek` and `menu.noMeal`.

## 1.10.3 - 2026-11-02

- The pull pages by keyset (SYNC-4): each request asks for the records after the last one received, by `updated` then `id`, instead of a numbered page. A record edited on another device during the pull no longer shifts the others, so the record at a page border is no longer skipped for good.

## 1.10.2 - 2026-10-31

- Bold in the release notes (VER-21): `textParts` of `src/onboarding.js` also cuts a text at each paired `**` and marks those parts `strong: true`, keys in them too; a `**` with no pair stays as text. `noteItem` of `src/ui/whatsnew.js` puts such a part in a `<strong>`.

## 1.10.1 - 2026-10-30

- Design system 0.8.1 (`npm run ds`): the four width classes, the frame and the sidebar of DSV-9 now come from LAY-1 to LAY-5. `styles.css` drops its version of `nav-bar`, the header add, the toast and `fab` positions, the 600px sheet and `--panel-pad`; `tests/design.test.js` runs DS-8 again with no skip. The header and `main` share the design system's side padding: with the panels, `--page-max` is `100%` and the list, the panels and the side sheet stand `--gutter` (24px) from the rail and from the frame's end; `Ajustes` sets `--page-max` to `--settings-max`; the recipe pane and the content beside it use `--gutter` in place of 32px.

## 1.10.0 - 2026-10-30

- Recipe link (REC-4, REC-15): the meta line drops `con enlace`. A recipe row with a link gets an icon link button before its send button, and the recipe sheet gets a `link-card` above the field **Enlace** in place of the icon button beside it. `linkInfo` of `src/recipes.js` gives the host with no `www.` and whether it is a video site; a video gets the new `play` icon and `Ver vídeo`, another page the chain and `Abrir enlace`. The catalogs drop `recipe.hasLink` and add `recipe.watch`, `recipe.watchLink` and `recipe.openSite`. `icons.svg` adds `play` and `external`.

## 1.9.1 - 2026-10-27

- Shell cache key (SW-6): `refresh` of `sw.js` stored a fresh copy under the full URL while `respond` matched with `ignoreSearch`, so a start from a shortcut (`./?open=active`) kept the cached `./` of the install for ever. With 1.9.0 the old `index.html` had no `twin-reach-group`, and `renderTwinReach` stopped the start. `keyOf` now drops the query for the match and for the store. The cache is `shopping-shell-v26`, so each phone loads the full shell again.

## 1.9.0 - 2026-10-27

- Twins in Todas (SHARE-14, SHARE-16): `mergeTwins` of `src/lists.js` folds a not-bought shared item into the not-bought own item of the same name and trip list (no case, trimmed), marked `twin` in the view only; `listState` uses it in Todas, and `listCounts().all` counts a pair once. A tick or a delete of a merged row runs `acrossTwins` over `twinIds(item, twinReach)`: the own item, or both with the new device setting `shopping.twinReach` = `both` (section `twin-reach-group` of Ajustes, members only). Delete toasts `toast.deletedOwn` and `toast.deletedBoth`; text keys `settings.twinReach`, `settings.twinReachHint`, `settings.twinBoth` in the 7 locales.
- List tags (SHARE-14): the `pill ghost` of a list becomes `pill list-tag own|shared`, an outline in `--list-own` (blue) or `--list-shared` (amber), in Compra, Recetas and Menú.

## 1.8.0 - 2026-10-26

- Settings from 600px: one scrollbar again. The screen-reader text of `.version-status` was `position: absolute` with no positioned ancestor, so it sat below the scrolling `main` and made the page scroll too, which moved the rail. `.version-status` is now `position: relative`.
- Layout by four width classes (DSV-9, NAV-26): phone < 600px unchanged; from 600px the rail stands at the left with either hand (`--frame-side`, 0 until 1024px); from 1024px a centred frame of at most 1280px with a 232px labelled sidebar, the app mark (`nav-brand`) and the count of items left in Compra (`nav-count`). `--rail-width` is the frame margin plus the rail, so the toast, the `+` and the side sheets clear both. App-only exception to LAY-1/LAY-2 and DS-8. New text key `app.name`.
- Panels of Compra and Menú from 600px (LIST-38, LIST-39, MENU-21): `src/ui/panels.js` renders Por tienda (`shopCounts`), Próxima compra (`comingBack`) and Para la cesta (`basketPreview`) in `side-panels`, the last child of `main`: below the content until 840px, a sticky grid column of `--panel-width` from 840px. Nine text keys `panels.*`.
- The page title and the manifest name put the purpose first: `Lista de la compra - Bodega` (LANG-16, `app.title` in the 7 locales), as the other apps do.
- Recipe pane from 840px (REC-39): the recipe sheet (`sheet-layer side-pane`) stands at the end of the frame with no veil; the recipe list takes one column beside it and the open row gets `current`.
- Sheets with a head from 840px (DSV-6): they take the column of the panels (`--panel-width`, `--panel-pad`), as high as their content, from 16px below the header (`--header-height`, written by a ResizeObserver in `app.js`), over the veil, with either hand; a view with no panels makes room for that column while a sheet is open. A short slide and a fade replace the side slide.
- Add of the header from 600px (NAV-24): `header-add` (Añadir artículo, Crear receta) with the conditions of the fab; the fab shows below 600px only.
- Ajustes from 840px (NAV-27): each group is a `settings-section` row, head and hint at the left, rows at the right, in a column of `--settings-max`; new hints `settings.backupHint` and `settings.preferencesHint`.
- Foot of the rail with no session (NAV-26): `nav-foot`, the offline icon, and from 1024px `nav.local`.

## 1.7.1 - 2026-10-26

- Search of the dock (LIST-37): the list keeps its place at the top while the field is open. The rule that ended the list at the dock (`main` as a flex column, `margin-top: auto` on `.item-list`) is removed from `styles.css`.
- Share sheet of a blocked invitee (SHARE-5, SHARE-9): `shareCase` gives the invited case the own people too, and the sheet lists them in `share-invited-people` with their ✕. Before, an invitee who owned a share saw `share.blocked` with no way to remove the own people, since the owner case was hidden.

## 1.7.0 - 2026-10-25

- Usar sin cuenta on Iniciar sesión: the device works with no account (ACC-1, ACC-2, ACC-11, ACC-13). Key `shopping.offline` = `1`, in `APP_KEYS`; `routeAtStart` gives `offline`, which shows no screen and starts no sync. A login that opens the list removes the flag; the banner of ACC-11 does not show while it is set.
- Email and password sign-in removed: no fields on Iniciar sesión, no Solicitar acceso, no password reset (ACC-2, ACC-3). `authWithPassword`, `requestAccess` and `requestPasswordReset` leave `src/pocketbase.js`, with 17 texts in each locale. The server keeps password accounts; a Google sign-in with the same email links to them. `npm run pair` now signs the two users in through the API and writes `.pair/<user>.html`, which stores the session (`docs/two-users.md`).

## 1.6.1 - 2026-10-25

- Access per app (ACC-3, ACC-4, ACC-7): the server serves several apps with one account
  (`pwa-server` migration 5, `apps` and `app_access`). Each sign-in and each refresh reads the
  access row of `shopping`; with no row the app creates a `pending` one. `user.approved` of the
  session is that row, approved. `users.approved` of the server only mirrors the row for 1.6.0
  and goes away later. Deploy order: the server first (done 2026-10-25), then the app.
  `npm run pair` approves the pair through the access row.

## 1.6.0 - 2026-10-25

- Deploy order of separate shared lists: the `pwa-server` migration 4 (`scope`, `cancelled` and
  `ownerName` of `shopping_shares`) deploys first, then the app. An app that runs before the
  migration sends `scope` and `cancelled` to a server that has no such field. `docs/two-users.md`
  holds the two-user check of the feature, with the offline check.
- Namespaced shared ids in the combined state (SHARE-12): `combine` gives each id of the shared
  part, and each reference to one (a meal's `recipe`, `sent`), the prefix `shared:`; `split`
  takes it away. Before, an id of both lists (the walkthrough sample `sample-pasta`, an item of
  an imported backup) sent a `sent` id to both parts, opened the own recipe for a tap on the
  shared one and ticked or deleted the item in both lists. `onList` gives its operation the shared
  part with the ids of the screen and gives a combined `id` back.
- Manual reorder in one list (SHARE-15): `reorderList(state, ids, sharedBase, scope)` of
  `src/lists.js` (`reorderOf` of `ui/context`) runs `reorderItems` in the list of the moved rows,
  in the order of the screen (the own `sort`). Before, `ui/drag` ran it on the combined state: in
  the name order it sorted the items of both lists and wrote a new order of the shared list. A
  move of the shared list in the name order also switches the own order to custom.
- `Llenar cesta` of a member (MENU-20): `fillLists(state, sharedBase, scope, newId)` of
  `src/lists.js` (`fillMenus` of `ui/context`) runs `fillMenu` in the own list, then in the
  shared list under scope `all`, and sums `added` and `already`. Before, it filled the own list
  only, so a member with an empty own menu got `error.menuEmpty` with the shared meals on the
  screen. `error.menuEmpty` now comes only when both menus are empty.
- Review fixes of the member's screen: the `Compartir lista` count of `Ajustes` counts the pending
  and joined people only (SHARE-9); the scope button of a person has the label
  `share.scopeChange` (`{current} — …{email}`), which starts with its text (SHARE-9, WCAG 2.5.3);
  while the list chips show, the entry of all shops is `shops.allShops` (new key) in the shop
  chips, the dock and its picker (SHARE-14), and the dock chip is a flex chip, so a long name ends
  in an ellipsis; the list tag is `pill ghost` (`tagNode` of `ui/rows`); the foot of the meal
  sheet hides with neither a dish nor one meal (MENU-20); the rename and the link of a recipe
  sheet do nothing when the recipe is gone.
- Scope and states in the sheet `Compartir lista` (SHARE-5, SHARE-8, SHARE-9): the invite form
  has two chips `#share-scope` (`list` chosen at each open) and `invite(email, scope)` sends the
  chosen one. Each person row shows the state of `personState` (`share.cancelled` new) and
  `share.scopeOf`; the scope of an active person is a button that calls `setScope` with
  `otherScope` (new in `src/shares.js`, with `scopeOf`); a cancelled row has `share.reinvite`
  (`reinvite`) beside ✕. The invitee and the member see the scope (`#share-invited-scope`,
  `#share-member-scope`); new accept texts `share.acceptWarning` and `share.acceptAsk`. The
  syncer status gets `narrowed` beside `left`: a narrowed scope counts there and `ui/account`
  shows `share.narrowed` instead of `share.left` (SHARE-7). New keys `share.scopeLabel`,
  `share.scope.list`, `share.scope.all`, `share.scopeOf`, `share.scopeChange`,
  `share.cancelled`, `share.reinvite`, `share.narrowed`; `share.text` names the choice.
- Tags and list routing in `Recetas` and `Menú` (REC-38, MENU-20): with scope `all` the recipe
  rows, the dish rows, the meals and the chips of the meal sheet show the `pill` tag of their list
  (`recipeTag` of `ui/view`, one `tagNode` of `ui/rows` for the whole app). New `listPart(state,
  which)` in `src/lists.js` gives the entities of one list; each list has its own week, so a slot
  shows up to two meals and the meal sheet lists both in `#meal-planned`, each with its own
  Quitar (`menu.removeMeal`). A send, an edit and a delete of a recipe run through
  `onListOf(listOf(recipe))`; a new recipe and a dish through `onOwn`; a dish turns into a recipe
  of the list of its menu; `setMeal` runs in the list of the recipe, `clearMeal` in the list of the meal;
  `clearMenu` on the own list. `onList` gives back the same combined state when its
  operation changes nothing (REC-21).
- List chips of a member in `Compra` (SHARE-14, SHARE-15): `ui.listChoice` (`null` | `'own'` |
  `'shared'`, not stored, reset by `setSharing(null, null)`) filters the combined state through
  `listView` before the shop list, so the shop chips, the dock and its picker show the shops of
  that list. New `#list-chips` row (`list-chips` component) with the counts of `listCounts`; in
  **Todas** a `pill` tag in the end slot of each row and no manual reorder. Adds run through
  `onListOf(targetList(choice))` and a rename through the list of its item (`listOf`); the
  suggestions and `findByName` read the target list only. New keys `lists.all`, `lists.own`,
  `lists.ownTag`, `lists.label`.
- Two-lane syncer (SHARE-6, SHARE-7, SHARE-8, SHARE-13): each run syncs the own space, then the
  shared space of a share whose member is the user, with the same push, pull and merge; the own
  space is always the user's, and the swap of space is gone. `createSyncer` takes `getShared` and
  `setShared(state | null, share | null)`; new `notifyShared`, `decline`, `setScope` and
  `reinvite`; `leave` and `decline` cancel the share, `remove` deletes it. `status()` drops `space`
  and gains `shared`; `pending` counts both queues. A start or an end of the share, a narrowed
  scope (recipes and meals dropped, no delete queued) and a widened scope (a pull in full) apply at
  each run. With scope `list` the shared lane sends items only. A device of v1.5.0 in a shared
  space moves that data to the shared keys and pulls its own space in full. `targetSpace` is
  removed. Until the screen shows both lists, `src/ui/account.js` saves the shared state with
  `saveSharedState` and the sheet declines with `decline`.
- The screen works on the combined state (SHARE-12, SYNC-9): `src/ui/context.js` holds `sharing`
  and `sharedBase`, and `commit` splits each save into the own part (`shopping.v1`, `notify`) and
  the shared part (`shopping.shared.v1`, `notifyShared`); the after-commit function takes
  `(own, shared, options)`. `replaceState` takes the own part, `setSharing(share, shared)` is the
  `setShared` of the syncer, `ownState` and `onOwn` serve the backup, the walkthrough sample and
  the delete of the sample. Export holds the own list only; import replaces the own part only. A
  member sees the shared items in `Compra` with no tag yet.
- Storage of the shared space (SHARE-12): keys `shopping.shared.v1`, `shopping.shared.sync` and
  `shopping.shared.queue`; `loadSharedState` and `saveSharedState`; `loadSyncState`, `saveSyncState`,
  `loadQueue` and `saveQueue` take a `lane` (`own` or `shared`); the shared sync state stores the
  `scope`. A stored share of v1.5.0 loads with `ownerName` '', `scope` `all` and `cancelled` false.
- Rules and client calls for the scope and the cancelled state of a share (SHARE-11): `shareOf`
  maps `ownerName`, `scope` and `cancelled`; `invite` takes a scope; new `cancelShare`,
  `setShareScope` and `reinvite`; `src/shares.js` has `sharedSpace`, `listName` and `personState`,
  and ignores cancelled shares. `share_taken` maps to `share.error.taken`.
- `npm run pair` (`scripts/pair.mjs`): user A on `localhost:8081` and user B on `localhost:8082`,
  each origin with its own storage, on the local `pwa-server` with the two users approved. It
  needs both origins in `PB_ORIGINS` of `pwa-server/dev.env`.

## 1.5.0 - 2026-10-25

- Share the data of an account by email (SHARE-1 to SHARE-10). A new collection `shopping_shares`
  on the server (`pwa-server` migration 3) holds the invites; the rules of `shopping_records` let a
  member act on the records of the owner. The sync state stores the space, each sync lists the
  shares before the push, and a change of space sends the own queue first or drops the queue of a
  shared space. New: `src/shares.js`, `src/ui/share.js`, the sheet `Compartir lista`, the banner of
  an invite. Cache `shopping-shell-v24`.

## 1.4.1 - 2026-10-24

- `Solicitar acceso` and `Esperando aprobación` name the administrator, not the owner, as the one who approves an account; the 1.4.0 release notes say the same.
- A 429 of the server is the client error `rate`, not `server`. The syncer keeps the queue and the online status on it, and retries after 5 s, 15 s, 30 s and then every 60 s; a 5xx also retries, and still shows the offline note (`src/pocketbase.js`, `src/syncer.js`, SYNC-3, SYNC-11).
- The row `Cuenta` of `Ajustes` stacks the email and the last sync (`account-row`, ACC-10): the two spans overlapped at 390 px; a long email wraps anywhere in the row.
- The offline note clears when a sync reaches the server (the `reached` counter of the sync status grows while the note shows), and at `visibilitychange` to visible when `navigator.onLine` is true: some Android phones send no `online` event after airplane mode (`src/ui/account.js`, `src/app.js`, SYNC-11).
- Cache `shopping-shell-v23`, so that a phone with 1.4.0 installed takes the shell of these fixes.

## 1.4.0 - 2026-10-24

- Accounts and sync: the screens `Iniciar sesión`, `Solicitar acceso` and `Esperando aprobación` (`src/ui/account.js`), email and Google sign-in against PocketBase, the sync of the list between the devices of one account (queue, pull, realtime stream), the note `Sin conexión · cambios guardados`, the banner `Inicia sesión para sincronizar` of a device with a list and no session, and the row `Cuenta` of `Ajustes`. With a session the import and `Borrar todos los datos` ask `import.confirmAccount` and `reset.confirmLocal`. The walkthrough offers the sample recipe only while the state has no items and no recipes, so it adds nothing to an account after a login. Cache `shopping-shell-v22`.
- Release notes: `release-notes/<lang>.md`, one file per catalog, released with the version by `npm run release`, which stops when the languages disagree. The app shows the unseen versions in a What's new sheet after an update (`nextSeen`, seen version in storage) and every version from Settings › Help. This file is now the technical record.

## 1.3.5 - 2026-10-24

- The message that shows after an action, with its `Deshacer`, is a raised card in the colours of the screen. It is no longer a black box in light and a white box in dark.
- A privacy page, `privacy.html`, says what the app stores on the device and, with an account, on the server, and how to have it deleted.

## 1.3.4 - 2026-10-23

- In `Secciones de la tienda`, a new name for a section is saved again when the field loses the focus or on `Enter`, and `Escape` puts the old name back.

## 1.3.3 - 2026-10-23

- In `Agrupar y ordenar`, the knob of `Agrupar por` covers the whole chosen option, also when the view shows only two of the four groupings.
- In `Secciones de la tienda`, the up arrow of the first section and the down arrow of the last one look disabled, in place of a grey fill that looked pressed.
- The sections of `Secciones de la tienda` look like the rows of a list: across the sheet, the name with no box and one line below each row. The line of the section in edit is dark.
- In `¿Terminar la compra?`, a space separates `Seguir comprando` from `Terminar compra`.

## 1.3.2 - 2026-10-23

- The main action colour is green again, as before 1.3.0: the `+`, the main buttons and **Atrás** are green in place of terracotta. The drawings of the introduction take the same colour.

## 1.3.1 - 2026-10-23

- The head of a group shows its count as `1 de 4` and ends with a chevron icon: down while the group is open, right while it is closed. `Comprados (N)` has the same chevron.
- The name of a day in `Menú` is 14px, as the other heads.
- The names of the fields of a sheet stand above their boxes, and the titles `Tiendas` and `Sección` of the edit sheet look the same. `Repetir en cada compra` lines up with the fields.
- `Terminar compra` on the green banner is a white button, so it no longer looks disabled.
- The heads of `Ajustes` and `Comprados (N)` are in the colour of the text.
- With the left hand, the line below a row starts at the name, no longer under the pencil.
- New app icon: an orange shopping bag with bread, greens, a tomato and milk. The logo of the walkthrough is the same art.

## 1.3.0 - 2026-10-23

- A screen reader names the bar below the title of `Compra` with its subtitle, such as
  `3 de 5 comprados`.
- **Terminar compra** in the banner `¿Has terminado?` and **Siguiente** in the card of a shop with
  everything bought are grey buttons: the `+` stays the one terracotta button.
- On a phone, the end of the list in `Compra` and `Recetas` stops just above the bar with the `+`,
  with no empty room below it.
- In a list with checks, the line between two items starts at the text, after the check.
- A message at the bottom of the screen is black (white with dark colours), no longer dark green.
- The banner `Versión X disponible` in **Ajustes** is grey; the banner `¿Has terminado?` stays green.
- On a phone, **Llenar cesta** in `Menú` shows its full name.
- In the sheet `¿Terminar la compra?`, **Ajustes** is an underlined word inside the sentence.
- In `Compra`, the head of a recipe group has the same grey band as the other heads, and its
  count is grey and lighter.
- **Ajustes** shows its rows across the full width of the screen, under grey bands, in place of
  white cards.
- **Seguir comprando**, **Añadir la receta de ejemplo** and the other second buttons are grey
  buttons; only a button that deletes keeps a frame.
- Text is a little smaller, as in the new look. A sheet title is smaller and keeps to one line;
  button labels are less bold. A check is a square, chips and fields are white boxes
  with a grey border, and the bottom bar and the bar above it take the colour of the ground.
- `Compra` and `Recetas` no longer show the basket behind the list. In `Menú` the name of a day
  is a plain head, a planned meal is a white tile and a free meal has a dashed grey frame; a full
  day no longer changes colour. A control named in the walkthrough is bold, in the colour of the
  text.
- The bottom bar shows the name of each section under its icon, with new icons. **Listo** in the head of a sheet is now a grey button.
- On a phone the `+` button is the last button of the bar above the bottom bar, in place of the
  round button over the list. The bar shows in `Recetas` also with no search; its `+` creates a
  recipe. With **Izquierda** the `+` is at the left end. On a wider screen nothing changes.
- `Compra` shows a thin green bar below its title, with the share bought, in place of the ring. The
  other sections show no bar.
- A new look: a stone ground, white lists and the font Geist. The add button is terracotta; the
  progress, a bought item and `Al día` in **Ajustes** stay green. The head of a group is no longer
  in capitals. The bar of the phone takes the colour of the ground.
- `Menú`: **Vaciar menú** stands again beside **Llenar cesta**, at the bottom of the list. The
  header of `Menú` has no `⋮` button and no sheet `Menú`.
- An empty `Compra` looks like an empty `Recetas`: the title `Aún no hay artículos`, a text and the
  button **+ Añadir artículo** in place of `Toca + para añadir un artículo.`
- An empty `Compra` or `Recetas` shows its title and its text in the middle of the list; its buttons
  stay at the bottom.

## 1.2.5 - 2026-10-21

- In **Ajustes**, **Al terminar la compra** looks like a switch: a track, and a green knob that slides to **Descartar** or **Aplazar**.
- In **Ajustes**, the ring of a focused first or last row follows the round corners of its group. Before, the ring of **Idioma** was cut at the top and square at the bottom.

## 1.2.4 - 2026-10-20

- In `Compra` by recipe, a slide of the head of a recipe to the right ticks all its products.

## 1.2.3 - 2026-10-20

- The bottom bar shows the icon of each section with no name.
- The icon of `Ajustes` is a gear.
- The search of `Recetas` opens from a search button, as the search of `Compra`: in the bar
  above the bottom bar on a phone, in the header on a wider screen.
- In `Compra` by recipe, a recipe whose products are all ticked no longer shows its group.

## 1.2.2 - 2026-10-19

- The update no longer deletes the offline copy of another app of the same site, such as Stash.

## 1.2.1 - 2026-10-19

- In the sheet of a meal with a dish, **Crear receta** and **Quitar** stand side by side, and **Crear receta** is a primary button at the side of the hand.

## 1.2.0 - 2026-10-19

- In `Menú`, a meal can hold a dish with no recipe: type its name in the sheet of the meal and tap **Añadir «name» sin receta**. **Crear receta** in the sheet of the dish turns it into a recipe of `Recetas` and opens it, to add its products. **Llenar cesta** skips a dish. `Menú` shows the week also with no recipe.
- `Recetas` lists the dishes of `Menú` with no recipe under **Platos sin receta**. A tap on one creates its recipe and opens it.
- A slide of a row to the left shows **Editar**, **Repetir** and **Eliminar** while the finger moves, not only after the release.
- The product field of a recipe also suggests the products of the other recipes, not only the items of the lists.
- In **Compra** by recipe, an item of two recipes shows **También en «recipe»** below its name in each group, so the two rows read as one product.
- **Ajustes** has **Borrar todos los datos** in **Copia de seguridad**. After a confirmation, it deletes the lists, the recipes, the menu, the sections and the preferences, and the app starts again with the introduction.
- With the sample recipe, the empty **Compra** list offers **+ Añadir artículo** as its main button, which opens the add sheet. **Añadir la receta de ejemplo** becomes a second button below it, on a solid background.
- The empty **Compra** list no longer repeats `La lista está vacía` below the header.
- **Empezar** of the introduction, with **Añadir la receta de ejemplo** on, also puts the ingredients of the sample recipe in **Compra**.

## 1.1.0 - 2026-10-19

- Review fixes: an idle switch is darker and easier to see, a row of **Preferencias** shows a ring when the keyboard reaches it, **Añadir** of a shop or a section stays off while its field is empty, **Vaciar menú** off sends the focus to **Listo**, and the short day of **Compacta** shows in capitals.
- The address parameter `?lang=pseudo` shows every text longer and accented, to check that the layout holds. It is not a language of Ajustes and is never stored.
- The introduction has **Atrás** at the top left and **Saltar** at the top right, and one wide **Siguiente** at the bottom. The icon shows on the first page only, no button has a ring when it opens, and the controls named in a text show as bold accent text, not as boxes. The drawings and texts no longer show the old **↻** button at the end of a row.
- On a phone, the shop list and the search move to a dock above the bottom bar, in thumb reach: **‹** and **›** step to the previous and next shop with items, the shop chip opens a list of the shops, and the search opens there with **Cancelar**, matches nearest the field. The ring shows the items left and the subtitle **T de N comprados**; Ajustes has no ring. The **+** button gets smaller while the list scrolls down. **Escape** and the back button close the top sheet, open row or search first. From 840px the recipes stand in two columns and a sheet opens at the side; the rail follows the hand on every screen. **Compacta** also makes the bars shorter.
- The trip sheet asks **¿Terminar la compra?** and lists where the items go, one row with an icon and a count for each outcome; the banner says the same. **Seguir comprando** closes it, and **Ajustes** in its hint opens Ajustes. A shop list with everything bought shows **«shop»: todo comprado**, a button to the next shop with items (**Siguiente: shop (n) →**) and **Ver todas las tiendas**.
- An empty section shows a title and a text in the lower half of the screen, and a wide button with its next step: **+ Crear receta**, **Ir a Recetas**, **+ Añadir «name»** after a search with no match, or **Añadir ingredientes de «name»** with the sample recipe. The sheet of a meal keeps its height while its results change.
- `Ajustes` shows its settings as groups of rows. **Idioma**, **Mano**, **Tema** and **Densidad** are in **Preferencias** and show their value; a tap on the row opens the list. A pending update shows as a banner with a wide **Actualizar** button.
- In `Menú`, **Llenar cesta** stays at the bottom of the list. **Vaciar menú** moved to the `⋮` button of the header. In the compact density the days show a short name above their meals, and a meal name takes two lines.
- The buttons and rows are larger, the corners are softer, and the hint in Ajustes no longer stretches its lines.
- Each sheet has a head with its title and **Listo**, and a drag down closes it. The edit and recipe sheets show **Eliminar** at the bottom, and **Guardado** after a change.
- The add input stays at the bottom with the suggestions above it, and **Crear** sits next to it. A name that is on the list already shows a note under the input, not a toast.
- A tap on a row of Compra ticks it, and a pencil button at its end opens **Editar**. A slide to the left shows **Editar**, **Repetir** and **Eliminar** with their names, and a recurrent item says **↻ cada compra** under its name. The first row slides a little once to show that it slides. The edit sheet has the switch **Repetir en cada compra**.
- A recipe row has one send button at its end, and its line says if the recipe is on the list or has a link. The link opens from the recipe sheet.

## 1.0.39 - 2026-10-18

- **Densidad** in `Ajustes`: `Compacta` makes the rows of the lists and of `Recetas` lower, so
  more of them fit on one screen. In `Menú` it puts the name of each day beside its meals, so the
  whole week fits on the screen of a phone.
- On a tablet, an unfolded phone or a phone on its side, the bottom bar becomes a rail at the side
  of the hand chosen in **Mano**, and the lists, the sheets and the introduction form one centred
  column. A phone on its side gives more height to the list. On a phone held upright nothing
  changes.
- The installed app turns with the phone or the tablet; it is no longer held upright.
- On a tablet or an unfolded phone, `Menú` shows the name of each day beside its meals, so the
  whole week fits on the screen.
- On a tablet or an unfolded phone, `Recetas` shows the recipes in two columns.

## 1.0.38 - 2026-10-18

- A long press on the icon of the installed app shows four shortcuts: **Añadir artículo**,
  **Compra**, **Recetas** and **Menú**.

## 1.0.37 - 2026-10-17

- In `Recetas`, a recipe whose products are all in `Compra` shows a cart in its row.
- `Compra` no longer ends with `Volver a comprar`. The items that a trip takes out of the list stay
  stored: the add sheet still finds them, as `comprado antes · añadir`, and a tap brings one back.
  To delete one, bring it back, then **Eliminar**.
- `Próxima` is gone: the app has one list, `Compra`, which was `Actual`. The bottom bar has four
  sections, and the add sheet has no `Para hoy` / `Para la próxima` choice.
- The next trip comes from `Compra` itself. At **Terminar compra** an item with `↻` comes back
  not ticked, and an item not bought stays with `Aplazar`.
- **Al terminar la compra** is `Aplazar` at first. A user who wants the old behaviour picks
  `Descartar` in `Ajustes`.
- The `+ Próxima` button of a ticked item is gone. To keep an item for the next trip, mark it
  with `↻` or do not tick it.
- The items that were in `Próxima`, and the ticked items with `✓ Próxima`, are in `Compra`, not
  ticked, after the update.
- The **Módulos** group of `Ajustes` is gone. `Recetas` and `Menú` are always in the bottom bar,
  also on a phone that had them off.

## 1.0.36 - 2026-10-17

- `Opciones de la compra` counts the items of `Actual` by where each one goes, such as `2 con ↻
  vuelven · 1 sin comprar se aplaza · 4 se guardan en Volver a comprar`. The counts add up to the
  items of `Actual`, and the line below only says that `Ajustes` changes what happens to the items
  not bought.

## 1.0.35 - 2026-10-17

- **Terminar compra** in `Opciones de la compra` is a button that finishes with one tap. Above it,
  the sheet shows `N vuelven · N se descartan` and a line that says what happens to the items not
  bought, as **Al terminar la compra** sets, and that `Ajustes` can change it.

## 1.0.34 - 2026-10-17

- The app is now called **Bodega**.
- `Ajustes` has **Secciones de la tienda**: the sections of the store, such as `Lácteos`, in the
  order of your walk. Add, rename, move and delete them, or start with **Usar secciones
  habituales**.
- `Editar` sets the section of an item, below its shops.
- **Agrupar por** has **Secciones**: the list follows the order of the sections, also in a shop
  list. The search of a list also finds the items of a section.
- **Terminar compra** asks what to do with each item not bought: **Descartar** it to `Volver a
  comprar` or **Aplazar** it in `Actual`. **Al terminar la compra** in `Ajustes` sets the first
  choice with two buttons, **Descartar** and **Aplazar**, and a line that says what the choice is for. The entry
  **Terminar compra** counts the items that `se descartan`.

## 1.0.33 - 2026-10-16

- `Actual`, `Próxima` and `Recetas` show a faint drawing of the basket of the app icon in the
  bottom corner, on the other side of the `+` button.

## 1.0.31 - 2026-10-16

- **Terminar compra** keeps for the next trip only the items with `↻` or `+ Próxima`. It saves
  the other items of `Actual`, bought or not, in place of a delete or a carry-over. They are at the
  end of `Actual` and of `Próxima`, under `Volver a comprar`, and the add sheet finds them. A slide to the right brings one back to the
  list, with its shops and its quantity.
- A tap on the head of a group (a recipe, `Otros`, a shop) closes and opens its rows.
- The section of the ticked items reads `Comprados (N)`, in the form of `Volver a comprar (N)`.

## 1.0.30 - 2026-10-16

- A new app icon, drawn in the style that the family of apps shares.

## 1.0.29 - 2026-10-15

- `Ajustes → Aplicación → Instalar la aplicación` installs the app when Chrome offers it.

## 1.0.28 - 2026-10-15

- The app has an install id of its own, so the other apps of the site can be installed next to it.
  Install it again once: uninstall the old icon, then install from Settings.

## 1.0.27 - 2026-10-15

### Changed

- A recipe row has no send button. A slide of the row to the right sends the recipe.
- The link icon of a recipe row is smaller.
- The title **Productos** of the recipe sheet has no line above it.

## 1.0.26 - 2026-10-15

### Fixed

- A link with spaces, or with no domain such as `example.com`, is not valid any more.

### Changed

- A tap on a recipe opens its sheet from the bottom: the name, the link and the products. The
  link is a field of the sheet, no longer a dialog of the browser.
- A recipe row slides as an item row: to the left for **Eliminar**, to the right to send it to
  `Actual`. The `⋯` button goes.

## 1.0.25 - 2026-10-14

### Added

- The walkthrough has two new pages: `¿Qué comemos esta semana?`, and `Una receta para
  empezar` with the switch **Añadir la receta de ejemplo**, on by default. **Empezar** then adds
  the recipe `Pasta con salsa de tomate`.
- `Ajustes` has **Borrar la receta de ejemplo** while the sample recipe exists.

### Changed

- A recipe or a product that you add, or that `Deshacer` puts back, opens and flashes. One that
  you delete closes its row before it goes.
- The texts of the walkthrough are new and more friendly. The first page says that `Próxima`
  fills itself with what you always buy.
- The button **Comprar siempre** of a row shows the circular arrow of the walkthrough.

## 1.0.24 - 2026-10-14

### Changed

- The app icon of the walkthrough is larger, has no white square behind it, and sits in the
  middle of the space above the drawing.

## 1.0.23 - 2026-10-14

### Changed

- In `Ajustes`, the buttons of **Copia de seguridad** are **Exportar** and **Importar**, so their
  text stays on one line.
- The walkthrough shows the app icon at the top of its pages.

## 1.0.22 - 2026-10-14

### Changed

- The page **Desliza una fila** of the walkthrough says that a slide to the right in `Próxima`
  moves the item to `Actual`.

## 1.0.21 - 2026-10-14

### Changed

- The name of the installed app and its description follow the language of `Ajustes`. Android
  shows the new name after the next update of the app, and can ask to confirm it.
- The spaces, text sizes and corners of all screens follow one scale, so the same kind of part
  looks the same on each screen.
- The icons come from one set: the cart of **Llenar la cesta** and of a recipe is the cart of the
  bottom bar with a `+`, and the icons of the rows and of `Ajustes` are a little larger.

## 1.0.20 - 2026-10-14

### Added

- Each item has a quantity, such as `2` or `1 kg`. Set it in the field **Cantidad** of `Editar`;
  the row shows it after the name.

### Changed

- In `Editar`, the shops of the item are under a line and the title **Tiendas**.
- The fields of `Editar` keep their name in sight: it moves onto the border of the field when
  the field has a value.
- In `Menú`, **Llenar la cesta** is at the side of the hand: at the right with `Derecha`, at
  the left with `Izquierda`.
- In `Menú`, **Vaciar menú** and **Llenar la cesta** each take half of the line.
- In `Recetas`, the cart button that sends a recipe has the colour of **Llenar la cesta**.
- In `Recetas`, the `⋯` buttons are **Nombre**, **Enlace** and **Eliminar**, each a third of the
  line.

## 1.0.19 - 2026-10-14

### Fixed

- The version symbol in `Ajustes` is centred on the line of the version.

## 1.0.18 - 2026-10-14

### Changed

- The version symbols in `Ajustes` have colours: green when up to date, amber for an update,
  red with no connection, grey while it checks.

## 1.0.17 - 2026-10-14

### Changed

- The status of the version in `Ajustes` is a symbol: a turning arrow while it checks, a check
  when up to date, a struck-out cloud with no connection. An update keeps its text, with a down
  arrow, in the accent colour.

## 1.0.16 - 2026-10-14

### Changed

- A new app icon: a bag of groceries with bread, greens, a tomato and milk.
- The version in `Ajustes` is plain text at the foot, with no heading and no group.

## 1.0.15 - 2026-10-14

### Changed

- `Exportar copia` and `Importar copia` in `Ajustes` are side by side.

## 1.0.14 - 2026-10-14

### Fixed

- The arrow of the dropdowns in `Ajustes` has a margin from the right edge.

## 1.0.13 - 2026-10-14

### Added

- **Buscar receta o producto** in the sheet of a meal in `Menú`. It filters the recipes while you
  type.

### Changed

- The file of **Exportar copia** has the time in its name, as `compra-2026-10-14-090507.json`. Two
  exports of one day no longer get the same name.

## 1.0.12 - 2026-10-14

### Changed

- A tap on the name of an item opens the sheet `Editar`, with the name and the shops. The slide to
  the right no longer shows **Renombrar** and the shops. A tap on the name no longer ticks; the
  checkbox ticks.
- A slide of an item to the right ticks it in `Actual`, with `Deshacer`, and moves it to `Actual`
  from `Próxima`. A short slide puts the row back.

## 1.0.11 - 2026-10-14

### Added

- **Tema** in `Ajustes`: `Automático` follows the phone, `Claro` and `Oscuro` keep the light or
  the dark colours.
- **Módulos** in `Ajustes`: a switch turns off `Próxima`, and a switch turns off `Recetas` with
  `Menú`. A module that is off keeps its data. The switch-off of `Próxima` brings its items to
  `Actual`, with `Deshacer`. A section that goes breaks into dust in the bottom bar,
  and a section that comes back forms from dust.
- **Listas por tienda** in `Actual` and `Próxima`: a row of chips below the header, `Todas`, each
  shop and `Sin tienda`, shows the list of one shop. An item of two shops is in the two lists,
  and a tick in one is a tick in the other. A shop list with nothing left points to the next
  shop, and an add from a shop list puts that shop on the item. **Agrupar y ordenar** hides
  and shows the row.

### Changed

- The button `⋮` of `Actual` opens its options as a sheet from the bottom, as the arrange
  button does, in place of a menu below the button.
- **Saltar** of the walkthrough moves from the top to the bottom bar, at the left of
  **Siguiente**, each half of the bar wide. With **Mano** `Izquierda` it is at the right.

## 1.0.10 - 2026-10-14

### Added

- The section `Menú`, between `Recetas` and `Ajustes`: a week with a lunch and a dinner for each
  day. A tap on a meal chooses its recipe. **Llenar la cesta** puts the products of all the
  recipes of the menu in `Actual`, with `Deshacer`. **Vaciar menú** empties the week.

## 1.0.9 - 2026-10-13

### Added

- A walkthrough of four pages at the first start of a new install: the two lists, the trip, the
  slide of a row and the slide between sections. **Ayuda → Ver la introducción** in `Ajustes`
  shows it again.
- **Mano** in `Ajustes`. With `Izquierda` the `+` button, the buttons of the header and the
  controls of a row change side, for a phone held in the left hand.

### Changed

- The name of the app is Grocely. It replaces `Lista de la compra` and `Compra`. The title of the
  page and the full name of the installed app are `Grocely - Lista de la compra`.
- **Exportar copia** and **Importar copia** have an icon in `Ajustes`.
- The icon of the app has a new drawing of the bag of vegetables, with flat colours.
- **Terminar compra** is in the menu of a new button with three dots, in the header of `Actual`.
  `Ajustes` does not have the group **Compra**.

## 1.0.8 - 2026-10-13

### Changed

- The icon of the app is a bag of vegetables. It replaces the white check mark on green.

## 1.0.7 - 2026-10-13

### Added

- A search field in `Actual` and `Próxima`. It filters the items of the list, the ticked items
  included.
- A text that shows when no item matches the search.

### Changed

- The manual move of a row is off during a search.

## 1.0.6 - 2026-10-13

### Added

- Shops. An item has a sheet for its shops, and the shop field suggests the shops in use.
- The group choice `Tiendas`, which groups `Actual` or `Próxima` by shop.

### Changed

- The stored state is version 3. The app migrates an older state and an older backup.

## 1.0.5 - 2026-10-13

### Added

- Seven languages: Spanish, English, Catalan, German, French, Italian and Portuguese.
- A language setting in `Ajustes`.

## 1.0.4 - 2026-10-13

### Added

- A horizontal slide changes the section. The content of the new section comes in from its side.

## 1.0.3 - 2026-10-13

### Added

- A hold on a row moves it, to change the order of a list.

### Changed

- The group choice and the order choice are in a sheet of the header.
- The insertion order has the name `Personalizado`.
- A move of a row in the order `Nombre` changes the order to `Personalizado`.

### Fixed

- Three states where a row move could lock the list or tick an item.

## 1.0.2 - 2026-10-12

No change of the app. The repository stopped tracking the Claude files and the planning documents.

## 1.0.1 - 2026-10-12

### Changed

- `Actual` groups the items of a recipe only when all the products of the recipe are in the list.

## 1.0.0 - 2026-10-12

The first version with a version number. It has all the work before it.

### Added

- The lists `Actual` and `Próxima`, with recurrent items and one-time items.
- One add field that searches the items and creates a new one.
- A collapsed section for the ticked items.
- Side menus for the actions of an item, which a swipe on the row shows.
- A toggle on each row for the recurrent mark.
- Recipes: a name, a list of products and an optional link. The product field suggests the items
  that exist.
- The send of a recipe to `Actual`, with an undo on a second tap.
- A choice to group `Actual` by recipe.
- A search field in `Recetas`.
- A choice to order `Actual` and `Próxima` by name.
- A message with the count of `Actual` when the app starts with `?arrival` in the URL.
- The data in `localStorage`, with the export and the import of a backup.
- Offline use and installation on Android, with a manifest, icons and a service worker.
- The version in `Ajustes`, compared with the deployed version, and **Actualizar**.
- The user interface in Spanish.
