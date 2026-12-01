```json
{
  "task": "DSA-139",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "npx vitest run --reporter=json",
  "exit_code": 0,
  "sha": "ebf69f0a",
  "external_origin": null
}
```

# DSA-139 — the trigger found by its id, moved with no change of behavior, 2026-12-01

Recorded by Kiro, the agent Helielton operates, on branch `feat/behaviors-trigger-reference` over `origin/v/5.0.0` at
`ebf69f0a`. The test baseline is the full suite on `ff1c16f6`, run the same day: 11755 tests, 11755 passed. `ebf69f0a`
differs from it only in `docs/operacao/`. The package baseline is the build of the DSA-138 code, kept outside the
repository.

## What moved

`createReference` in `packages/behaviors/src/dom/reference.ts` and its Lit adapter `useReference` in
`packages/web-components/src/components/controllers/reference.ts` replace, in `nph-popover`, `nph-popconfirm`,
`nph-dropdown-menu` and `nph-context-menu`, the private `lookUp`, `attach`, `detach`, `retryFrame`, `wroteHaspopup` and, in
the first two, `rootWatch` and `watchRoot`. Each component keeps its own wiring in `onAttach` and `onDetach`, and reads the
element through a private getter (`trigger` or `target`), so the rest of the component did not change.

| Option | Value per component, as before |
|---|---|
| `watch` | `true`: `nph-popover`, `nph-popconfirm`; absent: the two menus |
| `haspopup` | `dialog`: `nph-popover`, `nph-popconfirm`; `menu`: `nph-dropdown-menu`; absent: `nph-context-menu` |
| `onUnchanged` | `syncControls`: `nph-popover`, `nph-popconfirm`, as their root watch did |

The adapter runs the lookup from `hostConnected` and the release from `hostDisconnected`, both inside
`super.connectedCallback()` and `super.disconnectedCallback()`. The order against the rest of each callback is the one the
components had: the lookup and the root watch at connection, the release before `hideNow` at disconnection.
`nph-dropdown-menu` and `nph-context-menu` lose their `connectedCallback` override, which only called the lookup.

`aria-haspopup` is now written before `onAttach` runs, where the components wrote it between the listeners and
`aria-expanded`. Every write happens in the same task, before any observer or event can read it.

## Not moved

`nph-tooltip` keeps its own lookup of `for`. Its second look holds until `for` changes (`retried`), and its root watch also
follows the `disabled`, `inert`, `contenteditable` and `tabindex` of the element and its ancestors. Expressing that as
options would put a second copy of the tooltip inside the behavior.

## Proof that the component tests cover the behavior

The behavior was broken on purpose and restored after each run:

- With the second look turned off, 2 of the 646 tests of the four components fail: "finds an object rendered one frame after
  the menu" (`nph-context-menu`) and "open set before the trigger exists waits for it" (`nph-dropdown-menu`).
- With the root watch turned off, 4 tests of `nph-popover` fail ("the trigger" group: a node that takes the id, an id that
  moves, an id given to the host later, an id taken away). `nph-popconfirm` has no test of its own for the root watch; that
  gap was there before this task.

## Result

```text
npx vitest run --reporter=json   11765 tests, 11765 passed, 0 failed (11755 of the baseline + 10 new)
the four components              646 passed, as in the baseline (popover 184, popconfirm 55, dropdown-menu 191, context-menu 216)
npm run typecheck                exit 0
npm run build:tokens             exit 0, no diff
npm run test:tokens              exit 0
npm run build:lib                exit 0
npm run test:package             exit 0
npm run pack:check               exit 0
npm run test:i18n                exit 0
npm run test:operacao            exit 0
npm run test:naming              exit 0
node scripts/shard-rerun.mjs --self-test   exit 0
git diff --check                 exit 0
```

No test of a component was edited. The 10 new tests are 9 in `packages/behaviors/src/dom/reference.test.ts` and 1 in
`packages/web-components/src/components/controllers/reference.test.ts`.

## The published package

- Declarations against the DSA-138 build: only `private` members changed in the four components, and the two menus lose the
  `connectedCallback` override; the method is still the one inherited from `LitElement`. `controllers/reference.d.ts` is new,
  next to `controllers/tab-stops.d.ts`, and names nothing of the behaviors package.
- `custom-elements.json`, without the private members: 396 declarations, 0 differ.
- No file of `dist/` imports `@iatec/nephos-behaviors` or `@floating-ui/dom`. Bytes of `dist/`: 5564788 before, 5559450 after.

## Lines

The four components: +134 / −337. New code: `reference.ts` in the package and the adapter, together about 210 lines with
their documentation comments. New tests: about 210 lines.

## Seen while reading the guides

`npx -y modern-web-guidance@latest retrieve menu,declarative-dialog-popover-control` (2026-12-01) describes the invoker
commands (`commandfor`, `command="toggle-popover"`, Baseline since 2025-12-12) as the way to tie a button to its popover,
with the browser keeping `aria-expanded`. The components set `aria-expanded` themselves and listen to the click; moving to
invoker commands would change behavior and the public contract of `for`, so it is not part of this task.
