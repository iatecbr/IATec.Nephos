# Validation of the proof application (`apps/angular-poc`)
This note has no translations: it is an internal validation record, not usage documentation. See [`../../i18n.md`](../../i18n.md).
Task DSA-159. It is the first baseline of weight by route for `@iatec/nephos-angular`, and the repeatable counterpart of the
[rc.2 validation](../angular-rc2/README.md), which used an app outside the repository.
Nothing here is a decision. A finding of a component or of design is an item for its owner and is not fixed in this task.
The events that some elements fire without an entry in `HTMLElementEventMap` are in [`events-outside-the-event-map.md`](events-outside-the-event-map.md), a note for the owners (DSA-160).

## What was measured
| Item | Value |
|---|---|
| Date | 2026-12-02 |
| Package | `@iatec/nephos-angular@5.0.0-rc.4`, built from this repository (`packages/angular/dist/nephos-angular`) |
| App | Angular 22.3, standalone, lazy routes, zoneless (no `zone.js`, no polyfill), `strict` + `strictTemplates` (`apps/angular-poc/tsconfig.json`) |
| Browser | Chromium 151.0.7922.34 through Playwright, served as static files with a fallback to `index.html` |
| Widths | 1440, 1024, 768 and 375 px |
| Themes | `light` and `dark`; brands `sistemas` and `educacao` (all four combinations at every width) |
| Audit | axe-core (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`) through the shadow roots, horizontal overflow, targets smaller than 24 px (WCAG 2.5.8), keyboard walk with a pixel comparison of the focus indicator |

Contexts: 3 routes x 4 widths x 2 schemes x 2 brands = 48 pages. The keyboard walk ran in `sistemas` at every width and scheme, and in `educacao`
at 1024 px (30 pages).

## How to reproduce
```bash
npm run build:poc                              # builds the library, the Angular package and the production build of the app
node docs/validation/angular-poc/audit.mjs     # serves the build, measures, writes results.json (about 3 minutes)
```
`results.json` is the raw output of the run described here. The script is `audit.mjs`; it needs no server and no network.

Gate commands, all with exit code 0 on this branch: `npm run build:poc`, `npm run test:angular`, `npm run test:package`, `npm run pack:check`,
`npm run test:naming`, `npm run test:spelling`, `node scripts/verificar-operacao.mjs`. See [Commands run](#commands-run).

## 1. Production build and weight
`npm run build:poc` passes. Sizes are what the Angular CLI prints (raw) and gzip level 9 of the emitted files (gzip, measured by the script).

| Initial file | Raw | gzip |
|---|---|---|
| `main-*.js` | 916.3 kB | 304.9 kB |
| `styles-*.css` | 147.4 kB | 17.2 kB |
| Initial total | 1.06 MB | 322.1 kB |

The budget of `angular.json` is a warning at 1.1 MB and an error at 2 MB for the initial total. The initial total is 1.06 MB, 40 kB below the warning.
The CLI estimates 265.5 kB transferred for the initial total; the difference to the 322.1 kB above is the compression level.

Lazy chunks (18 files in all, 2.03 MB raw, 609 kB gzip):

| Chunk | Holds | Raw | gzip |
|---|---|---|---|
| `chunk-DBOAxeRU.js` | `bio-editor` (`nph-rich-text-editor` and Lexical) | 342.5 kB | 107.6 kB |
| `chunk-CL6Uh9FU.js` | `orders-routes` | 150.6 kB | 41.7 kB |
| `chunk-DEFIxqgi.js` | `revenue-chart` (`nph-chart` and d3) | 108.1 kB | 32.5 kB |
| `chunk-BgsWIp8O.js` | shared by `/orders` and `/settings` | 98.5 kB | 28.0 kB |
| `chunk-B3Nt-tUP.js` | `dashboard-routes` | 73.1 kB | 20.3 kB |
| `chunk-CXOMDPwA.js` | `settings-routes` | 57.1 kB | 16.2 kB |
| `chunk-CDT1vO81.js` | shared | 45.7 kB | 12.8 kB |
| `chunk-NaoSSDlw.js` | shared by `/dashboard` and `/settings` | 26.9 kB | 7.5 kB |
| `chunk-CDKeB2Wx.js`, `chunk-Ch2XVpZU.js` (`nph-toast-region`), `chunk-BV8sOhfd.js` | shared | 22.5, 16.6, 16.3 kB | 6.3, 5.7, 5.4 kB |
| 5 more | under 3.2 kB each | | |

### Weight by route
Cold load of the route at 1440 px, counting every `.js` and `.css` file requested until the network is idle (initial files included).

| Route | Files | Raw | gzip | What the route adds over the initial files |
|---|---|---|---|---|
| `/dashboard` | 11 | 1.36 MB | 409.8 kB | `dashboard-routes`, `revenue-chart` (32.5 kB gzip), shared chunks |
| `/orders` | 11 | 1.42 MB | 424.5 kB | `orders-routes` (41.7 kB gzip), shared chunks |
| `/settings` | 11 | 1.65 MB | 501.1 kB | `settings-routes`, `bio-editor` (107.6 kB gzip), shared chunks |

Each route costs between 88 and 179 kB gzip over the initial files (322 kB), after the first load of the shell.

## 2. Only what a route uses is registered
The script records every `customElements.define` of the page.

| Route | `nph-*` registered | `nph-*` present in the DOM | Registered but not in the DOM |
|---|---|---|---|
| `/dashboard` | 31 | 19 | 12 |
| `/orders` | 36 | 26 | 10 |
| `/settings` | 34 | 26 | 8 |

The package has 70 entry points (`packages/angular/nph-*`). No route registers more than 36 of them.
The elements registered without being in the DOM at that moment are dependencies of the ones that are (`nph-sidebar` brings the item, subitem and rail
button; `nph-command` brings `nph-input`, `nph-option` and `nph-empty`; `nph-data-table` brings `nph-table`, `nph-checkbox` and `nph-skeleton`) or states
that were not on screen (`nph-notification`, `nph-spinner`).

`nph-chart` is registered only on `/dashboard` and `nph-rich-text-editor` only on `/settings`. Each one is in its own lazy chunk (`revenue-chart`, `bio-editor`),
and the chunk is not requested by the other routes. The initial `main` chunk holds no chart and no editor.

## 3. Accessibility and responsiveness
48 pages, no error in the console and no uncaught exception on any of them.

**Horizontal overflow.** None. `document.documentElement` and `main` have no horizontal overflow on any route, width, scheme or brand. The orders table scrolls
inside its own container at 768 and 375 px, as designed.

**Sidebar in the mobile mode (375 px, `/orders`).** `nph-sidebar` is in `mobile` mode, opens from the button of the header as a 256 px panel 8 px from the edge,
and closes with Escape.

**Dialog (375 and 1440 px).** At 375 px the dialog is 343 px wide and its two buttons are stacked. At 1440 px it is 368 px wide with the buttons side by side.
The initial focus goes inside the dialog at both widths.

**Toast region.** At 375 px the toast fits the viewport (x 16 to 359 of 375). At 1440 px it sits in the bottom-right corner (x 1056 to 1416). With a
modal dialog open, the toast is under the veil at both widths (the hit test at the center of the toast does not reach it). This is what the sheet of
`nph-toast-region` describes: a modal opened after the region goes above it.

**Contrast and axe, by rule** (48 pages):

| Rule | Impact | Pages | What it is |
|---|---|---|---|
| `region` | moderate | 48 of 48 | The button of the header and the tooltips are outside any landmark |
| `aria-allowed-attr` | critical | 4 of 48: `/settings`, `light`, `sistemas`, every width | `aria-expanded` on the `#more` control inside `nph-rich-text-editor` |
| `color-contrast` | serious | 3 of 48: `/orders`, `dark`, `sistemas`, 1024, 768 and 375 px | Reported 1.12:1 on the text of `#orders-create` |

The `color-contrast` result was not confirmed. The computed colors of the button at 1024 px are `rgb(8, 15, 24)` text on `rgb(98, 155, 248)`, about 7:1,
and the screenshot shows the button with its fill. axe took the page color behind the button instead of the fill, which is a limit of the tool in
shadow roots. It is recorded as a tool false positive, not as a finding. No other contrast failure came out in `dark` or in `educacao`.

**Keyboard.** The walk goes through every stop until the focus leaves the page, and compares the pixels of the focused element with the ones after the
next Tab. No stop was left without a visible indicator (`withoutIndicator` is empty in the 30 pages). Between 29% and 82% of the stops are not compared
because the next stop sits in the area of the previous one (the cells of a table) or the page scrolled; the result covers the compared stops only.

**Targets.** Smaller than 24 px (WCAG 2.5.8): the breadcrumb link (37 x 20 px) on every route and the thumb of `nph-slider` on `/settings` (16 x 16 px). The
`path` of an icon (8 x 8) was measured on `/dashboard` and is not a target. Smaller than 44 px: most controls, which is the size of the
`medium` control (36 px) and is not a failure at AA.

## 4. Findings
Classes: **package** (`@iatec/nephos-angular`), **component** (`@iatec/nephos`), **application** (`apps/angular-poc`), **design** (Figma).
No finding blocks the package. Finding 8 blocks the `test:spelling` proof of the gate and is recorded as a blocker of the task. None is fixed here: the one of the application (6) is listed for its owner, the others go to their owners.

| # | Class | Owner | Finding | Evidence |
|---|---|---|---|---|
| 1 | component | Elvys / Helielton | `nph-slider` takes the focus when the page loads: on `/settings`, `document.activeElement` is the slider before any key, and the first Tab lands in the middle of the page and skips the sidebar and the header. It repeats rc.2 finding 7 of `ux-audit.md`. A thumb carries `autofocus` | `results.json`, `keyboard.firstStop` is `nph-select` on `/settings` and `nph-sidebar` on the other routes |
| 2 | component | Elvys / Helielton | `nph-rich-text-editor`: the `#more` control has `aria-expanded` where the role does not allow it (axe `aria-allowed-attr`, critical) | 4 of 4 `/settings` pages in `light` |
| 3 | component | Elvys / Helielton | The breadcrumb link measures 37 x 20 px, below the 24 px of WCAG 2.5.8; the slider thumb is 16 x 16 px | `targetsBelow24Detail` in `results.json` |
| 4 | component / design | Indiane | With a modal dialog open, a toast is under the veil. The save failure of the dialog of `/orders` is a toast that is announced (the region appends live regions to the open dialog) but not seen until the dialog closes. The sheet of `nph-toast-region` states the order on purpose, so a change needs a design decision | `flow375.toast.onTop` and `flow1440.toast.onTop` are `false` |
| 5 | component | Elvys / Helielton | `nph-dialog` stacked buttons: the buttons are in the DOM as cancel then save, and stacked at 375 px the save is on top, so Tab goes from the lower button to the upper one. It repeats rc.2 finding 10 | `flow375.dialog.stacked` is `true` and `visualOrder` is `save-first` (at 1440 px the buttons share a row and the field does not apply) |
| 6 | application | Helielton | The header and the tooltips are outside any landmark (axe `region`, 48 of 48 pages). `app-header` has no `banner` role and the tooltips are rendered in the body | `region` in `results.json` |
| 7 | design | Indiane | `data-nph-brand="educacao"` in `dark` passed every automated rule. The rc.2 brand-token finding (`primary-hover` equal to `primary-surface-hover`) was not reproduced by axe on these three pages, which show no hover or selected state; it stays open until a page with those states is audited | `audit` rows with `brand: educacao` |
| 8 | repository tooling | Elvys / Helielton | `npm run test:spelling` does not finish: cspell stops on line 312 of `design.md` (the `use` of a token, about 3,000 characters on one line). The look-behinds of the `{design,GOVERNANCA}.md` override in `cspell.config.yaml` scan the line again from each position. `head -n 311 design.md` passes in about 1 s; `head -n 312` is still running after 20 s; the whole file was stopped after 10 minutes, with Node 24.16 and 26.3. It is on `origin/v/5.0.0` at `017f6290`, without this branch (the folder of this report was moved out and the run still hung). It blocks the `test:spelling` proof of every task, not only this one | `cspell --verbose` stops after `contributing.md`; bisection over `stdin://design.md` |
| 9 | package tests | Elvys / Helielton | `src/toast.spec.ts`, "closes by time, with the role timeout, and not before", timed out at 15 s once, while cspell (finding 8) held a core at 100%. It passed in the next two runs of the file and in the next full `npm run test:angular` (501 and 224 tests). A timing test that depends on the load of the machine | the run of 2026-12-02 13:42 |

No finding of the package. The package adapted the elements without extra markup: no page used a form control, a dialog, a toast or a router link in a way that
failed, and `npm run test:angular` and the strict-template build pass.

## 5. Limits
- Three routes of the application, one browser engine (Chromium). Firefox and WebKit are installed in the environment and were not run.
- axe does not measure the contrast of a state (hover, pressed, selected) that is not on screen, and it was wrong on the contrast of a button over a shadow root (above).
- The toast probe used a toast created by the sign-out item of the user menu; the dialog was opened after it. A toast created while the dialog is open was not
  produced, because the application has no way to make a save fail.
- Screen reader behavior was not tested. No screenshot is stored in the repository.

## Commands run
Node 24.16.0 (the validated version is 24.18.0), on 2026-12-02.

| Command | Result |
|---|---|
| `npm run build:poc` | exit 0; the initial total is 1.06 MB, under the 1.1 MB warning |
| `node docs/validation/angular-poc/audit.mjs` | exit 0, `results.json` written |
| `npm run test:angular` | exit 0: 501 tests of the package, 224 of the application (one earlier run failed on finding 9) |
| `npm run test:package` | exit 0 |
| `npm run pack:check` | exit 0 |
| `npm run test:naming` | exit 0 |
| `node scripts/verificar-operacao.mjs` | exit 0, 163 tasks |
| `npm run test:spelling` | **does not finish** (finding 8). The 26 configuration probes pass. `cspell` over `docs/validation/angular-poc/README.md` alone reports no issue |
