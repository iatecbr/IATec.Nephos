```json
{
  "task": "DSA-205",
  "gate": "spike-report",
  "date": "2026-12-23",
  "owner": "helielton",
  "command": "cd typescript/core/web_core && yarn test:conformance",
  "exit_code": 0,
  "sha": "b1117aee2ab254830c5cc1c3f7d17fef8739335e",
  "external_origin": null
}
```
# DSA-205 — Spike report: `@a2ui/web_core` against Nephos

Date: 2026-12-23. Author: Helielton (with an agent). Task: `docs/operacao/tarefas/DSA-205.md`.
The spike code lives in `/tmp/dsa205/` and is not committed. No dependency was added to this repository.

## Versions under test

| Item | Value |
|---|---|
| `@a2ui/web_core` (npm `latest`) | 0.19.0, Apache-2.0 |
| `@a2ui/lit` (npm `latest`) | 0.17.2, Apache-2.0 |
| Source read | `a2ui-project/a2ui` at `b1117aee2ab254830c5cc1c3f7d17fef8739335e` (shallow clone) |
| `@iatec/nephos` | `packages/web-components/dist/` found built on 2026-12-23 15:54, repository HEAD `ae69d32b` |
| Node | 24.16.0 |
| Browser | Chromium from the Playwright of this repository |

## Result in one paragraph

The universal layer renders Nephos pieces from a v1.0 `createSurface`, but only through one adapter element per catalog entry, and **the published 0.19.0 breaks data binding unless `zod` is forced to 3.x**. The library adds about 146 KB gzip to a page that already has three Nephos pieces. The v1.0 conformance run passes everything it executes (909 of 909). The URL security policy is not implemented in the library.

## (1) Three Nephos pieces from a v1.0 `createSurface`

Prototype: `/tmp/dsa205/proto/src/` (`adapters.js`, `main.js`), bundled with esbuild, run in Chromium by `run.mjs`.

- A `Catalog('https://a2ui.org/specification/v1_0/catalogs/basic/catalog.json', '1.0', [...], BASIC_FUNCTIONS)` holds four entries built from the v1 `ColumnApi`, `RowApi`, `ButtonApi` and `TextFieldApi`, plus the library's own `A2uiText` (the button label is a `Text` child).
- Each entry is an adapter class that extends `A2uiLitElement` (from `@a2ui/web_core/universal`) with its own tag (`a2ui-nph-column`, `a2ui-nph-row`, `a2ui-nph-button`, `a2ui-nph-textfield`). Its `render()` emits the Nephos element: `Column` and `Row` to `<nph-stack direction=…>`, `Button` to `<nph-button>`, `TextField` to `<nph-input>`.
- The Nephos element cannot be the catalog `element` itself. The binder hands the element a `context` or a `node`, and `nph-*` elements do not take them, so one adapter per entry is needed.
- `toWebComponentImplementation` is not exported by `@a2ui/web_core/universal` (nor by `host.js`). The prototype rebuilt it in one line: `{...api, tagName: element.tagName, element}`.
- Mounted with `<a2ui-surface>` from `@a2ui/lit`, as the library's own test `surface_v1_0.test.ts` does.

Observed in the browser (with `zod` 3.25.76, see item 5):

- The rendered tree has `a2ui-nph-column > nph-stack`, `a2ui-nph-input > nph-input`, `a2ui-nph-row > nph-stack`, `a2ui-nph-button > nph-button`, `a2ui-basic-text`.
- `nph-input.value` is `"Ada"`, read from the data model through `{"@path": "/name"}`.
- Clicking `nph-button` delivered `{"name":"save","surfaceId":"s1","sourceComponentId":"btn",…}` to the `MessageProcessor` action handler.
- The adapters render in light DOM (no shadow root on `a2ui-nph-row`).

## (2) Bundle size, gzip

All numbers are esbuild `--minify` bundles with `lit` aliased to one copy, then `gzip -9`.

| Bundle | Raw | gzip |
|---|---|---|
| `nph-stack`, `nph-button`, `nph-input` entries from `dist/` (with Lit) | 305,867 | 95,795 |
| Same three plus the library and the four adapters (the prototype) | 850,096 | 242,316 |
| Library alone: `Catalog`, `MessageProcessor`, v1 catalog, `@a2ui/lit` surface | 555,420 | 150,793 |
| Library with the whole v1 basic catalog (18 components) | 559,028 | 151,921 |
| `@a2ui/web_core` core only (`Catalog`, `MessageProcessor`) | 354,076 | 94,172 |
| `dist/` of `@iatec/nephos`, every `.js` concatenated | 3,405,855 | 896,392 |

- Cost of the library on top of the three pieces: 242,316 − 95,795 = **146,521 bytes gzip**.
- The largest contributors to the prototype bundle, by bytes in the output: `@a2ui/web_core` 421,503, Font Awesome light 105,050, Nephos `shared` 93,819, Font Awesome solid 88,714, `zod` 60,319, `zod-to-json-schema` 21,612.
- `@iatec/nephos` ships one module per element, so "the package with the library bundled" has no single number. The table gives the three-piece case and the whole `dist/` concatenated.
- Not measured: the size with `zod` 4, because binding does not work with it (item 5).

## (3) What the Lit renderer 0.17.2 does for the v1.0 catalog

- `@a2ui/lit` 0.17.2 exports `basicCatalog` only from `./v0_9` (`src/v0_9/catalogs/basic/index.js`, catalog id `…/v0_9/catalogs/basic/catalog.json`). It has no v1.0 catalog of its own.
- The v1.0 basic catalog comes from `@a2ui/web_core/catalogs/basic/v1`. The `a2ui-surface` element of `@a2ui/lit` renders it: the package ships a test, `tests/surface_v1_0.test.js`, that does so, and the prototype did the same.
- So the Lit renderer is a host for the surface, not a source of the v1.0 catalog. Its elements are the universal ones (`a2ui-basic-row`, `a2ui-basic-text`, …).

## (4) `weight`, `justify` and `stretch`

Read in `src/universal/basic_catalog/components/`:

- `weight`: `BasicCatalogA2uiLitElement.willUpdate` sets `this.style.flex = String(props.weight)` on the **host element** of the component. `flex: N` expands to `N 1 0%` (grow N, shrink 1, basis 0%). It is applied to every basic-catalog element, and removed when `weight` is absent. `A2uiLitElement` itself does not do it, so an adapter must.
- Measured in the browser with the same rule in the adapters: a `Row` with a `TextField` of `weight: 3` and a `Button` of `weight: 1` gave widths 426 px and 142 px in a 584 px row with a 16 px gap, which is 3:1 of the 568 px left.
- `a2ui-basic-text` has `display: contents`, so `flex` on its host has no effect (computed `flex: 3 1 0%`, width 0). The library's `Text.ts` (line 124) applies `flex: N` to an inner element instead. That path was not measured here.
- `justify`: `Row.ts` and `Column.ts` map `start`, `center`, `end`, `spaceBetween`, `spaceAround`, `spaceEvenly` and `stretch` to the CSS values `flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly` and `stretch` on `justify-content`. `align` maps the same way, with `baseline` too.
- `nph-stack` `justify` takes `start`, `center`, `end`, `between`, `around`, `evenly`. It has **no `stretch`**. The adapter mapped it to `start`. By the CSS Box Alignment rule, `justify-content: stretch` on a flex container behaves as `flex-start`; this was read, not measured.

## (5) Licenses and transitive dependencies of `@a2ui/web_core` 0.19.0

| Package | Version installed | License |
|---|---|---|
| `@a2ui/web_core` | 0.19.0 | Apache-2.0 |
| `@a2ui/lit` | 0.17.2 | Apache-2.0 |
| `zod` | 3.25.76 (forced) | MIT |
| `zod-to-json-schema` | 3.25.2 | ISC |
| `@preact/signals-core` | 1.15.0 | MIT |
| `validate-color` | 2.2.4 | MIT |
| `@lit/context` | 1.1.6 | BSD-3-Clause |
| `signal-utils` (`@a2ui/lit`) | 0.21.1 | MIT |
| `@lit-labs/signals` (`@a2ui/lit`) | 0.3.0 | BSD-3-Clause |
| `lit` | ^3.3.3 | BSD-3-Clause |

**Defect found: the `zod` range.** The published `@a2ui/web_core` 0.19.0 and `@a2ui/lit` 0.17.2 declare `"zod": "^4.6.6"`, and a plain `npm i` installs `zod` 4.6.7. With it, the resolved props are not resolved: `nph-input` received `{"@path":"/name"}` as its `value` (shown as `[object Object]`), and `props.action` was an object, so a click threw `p.action is not a function`. The `.d.ts` of the package is written with `ZodEffects`, which is the zod 3 API. After `overrides: {"zod": "3.25.76"}` and a reinstall, everything in item 1 worked. The repository `main` fixed the declaration in commit `b1117ae` ("declare the zod 3 range the packages build and test on", #4942): its `package.json` now says `"zod": "^3.25.76"`. At the time of the spike no npm release carries that fix (`latest` is still 0.19.0).

## (6) Conformance suite

Command, from the clone: `cd typescript/core/web_core && yarn build && yarn test:conformance`.

- Harness: `tests/conformance/conformance_test.mjs`, 61 YAML suite files discovered.
- Result: **909 of 909 passed, 0 failed, 1196 skipped**. The summary line lists 1039 cases as "not run by design" (agent-side only: inference formats, prompt generation, catalog resolution, agent functions, streaming parsers).
- The other 157 skipped cases include 8 recorded as "known divergence" (for example `IndexSystemFunctionSchema.args` and the v1.0 `DataBindingSchema` are not strict on extra keys; a nested call is not re-evaluated on an unrelated path change) and the schema-generation cases the library does not run.
- URL security policy: **47 cases skipped** with the reason "URL security policy not implemented yet (#4045)": `url_policy_check` 33, `url_policy_resolution` 11, `url_policy_entries` 1, `url_policy_catalog` 1, `url_redact` 1.
- The run was done on the source at `b1117aee` (zod 3), not on the published 0.19.0 tarball. The suite is not shipped in the npm package.

## URL contexts (`media`, `navigation`, `embed`)

- The v1 catalog marks `Image.url`, `Video.url`, `Video.posterUrl` and `AudioPlayer.url` with `x-a2ui-url-context: "media"`.
- The runtime does not read that mark. `Image`, `Video` and `AudioPlayer` call `sanitizeMediaUrl`, which allows `http:`, `https:`, `data:` and relative URLs and blocks the rest. `openUrl` (`executeOpenUrl`) allows `http:`, `https:`, `mailto:` and `tel:`, opens in a new tab with `noopener,noreferrer`, and has no host list, no rewrite hook and no user-activation check of its own.
- `specification/proposals/url_security_policy.md` is `Status: Draft`, tracking issue #4045. A Nephos catalog entry that carries a URL (for example an `nph-image` or `nph-link` mapping) would have to apply its own check.

## Recommendation

**Adopt `@a2ui/web_core` for the protocol core. Do not implement the protocol in this repository.** The decision is recorded by DSA-206; this is the recommendation it takes in.

Why:

- The core (`MessageProcessor`, state, node resolution, v1.0 validation, expressions, basic functions) passes 909 of 909 conformance cases it runs. Rewriting it would give up a suite of about 1,200 cases that the project keeps up to date with the specification.
- The universal layer already does the work that is hard to get right: binding props to the data model, scoped templates, validation state, accessibility attributes and action dispatch. The adapters in the spike are about 70 lines for four components.
- The weight of the library is bounded: 146,521 bytes gzip over three Nephos pieces, and with its own entry (condition 2) it loads only where a surface is imported.

Conditions:

1. **Pin `zod` to 3.25.x** (a direct dependency or an override) in the package that uses the library, until an npm release carries #4942. Without it, binding fails silently (item 5). Re-measure the size when the release arrives, because `zod` 4 changes it.
2. **Same package, its own entry.** Helielton directed on 2026-12-23 that the A2UI code stays in `@iatec/nephos`, inside the web component library (`packages/web-components/src/a2ui/`, the folder DSA-208 already names), and that the Angular, React and Vue packages consume it, as DSA-218 to DSA-220 plan. The recommended form is:
   - `@a2ui/web_core` enters as a `devDependency` bundled into the build, the same pattern as `lexical` (bundled into `nph-rich-text-editor`) and `d3-*` (bundled into `nph-chart`). The `zod` 3 pin of condition 1 then stays inside our build and never reaches the consumer's resolver.
   - The A2UI code is published as its own subpath (for example `@iatec/nephos/a2ui` and the `nph-a2ui-surface` element of DSA-214), so the 146 KB gzip loads only where a surface is imported. `@iatec/nephos` already ships one module per element, so no other entry grows.
   - The wrappers import that entry and add only the idiom of their framework (provider, services, outputs), with no markup or CSS of their own.
   - The exact subpath, and whether `exports` needs a new pattern next to `./nph-*`, are for DSA-206.
3. **One adapter per catalog entry, written in this repository** and generated from the sheet and the manifest when possible. Each adapter applies `weight` (`style.flex = String(weight)` on its host), maps `justify` (`stretch` to `start`) and renders the Nephos element. The adapter carries no markup or CSS of its own beyond the Nephos element, as `AGENTS.md` requires of framework packages.
4. **Do not rely on `display: contents` hosts for `weight`.** A host element that is a flex item must have a real box. The adapters use `display: block` or `contents` only where the Nephos element is the item.
5. **Apply our own URL check** (media, navigation, embed) in the adapters for any component that carries a URL, until the library implements the policy of #4045. Do not treat `x-a2ui-url-context` as enforced.
6. **Own `toWebComponentImplementation` locally** (one line), or ask upstream to export it.

Risks accepted: the upstream release cadence (0.19.0 shipped with a wrong `zod` range); a dependency on the A2UI repository for v1.0 changes; the v1.0 specification and the URL policy are still moving (`Status: Draft`).

Open points for DSA-206:

- The subpath and the `exports` pattern of condition 2.
- DSA-208 says the core is written in `src/a2ui/core/` with no Lit and no DOM. If the library is adopted, that task becomes the integration of `@a2ui/web_core` (its core already has no Lit outside `universal/`), not a rewrite. DSA-206 records which, and the task follows.
- Whether `a2ui-surface` from `@a2ui/lit` is the host, or `nph-a2ui-surface` (DSA-214) hosts the surface on its own. The spike used `@a2ui/lit` only as a test host.
- How `nph-grid` maps the `Grid` of the catalog. The spike mapped only `Row` and `Column`.

## Commands run

```bash
git clone --depth 1 https://github.com/a2ui-project/a2ui /tmp/dsa205/a2ui
npm view @a2ui/web_core version license dependencies
cd /tmp/dsa205/a2ui && COREPACK_ENABLE_DOWNLOAD_PROMPT=0 yarn install --immutable
cd typescript/core/web_core && yarn build && yarn test:conformance
cd /tmp/dsa205/proto && npm i @a2ui/web_core@0.19.0 @a2ui/lit@0.17.2 @a2ui/markdown-it esbuild typescript
npm i  # again with overrides {"zod": "3.25.76"}
npx esbuild src/main.js --bundle --format=esm --minify --alias:lit=… --alias:nph-*=…/dist/…
node run.mjs   # Playwright, Chromium
gzip -9c <bundle> | wc -c
```
