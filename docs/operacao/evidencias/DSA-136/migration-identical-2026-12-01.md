```json
{
  "task": "DSA-136",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "npx vitest run --reporter=json",
  "exit_code": 1,
  "sha": "see git_review of the task",
  "external_origin": null
}
```

# DSA-136 — the floating layer moved with no change of behavior, 2026-12-01

Fourteen of the fifteen components in the goal now call `position`, `bindLayer` and `createPresence` from
`@iatec/nephos-behaviors/dom`. Recorded by Kiro, the agent Helielton operates, over the baseline of
`baseline-2026-12-01.md`.

## Result against the baseline

| Measure | Baseline | After |
|---|---|---|
| Test files | 267 | 268 |
| Tests | 11721 (11720 passed, 1 failed) | 11734 (11733 passed, 1 failed) |
| The failure | `nph-sidebar` token contract, `--nph-sidebar-item-radius` | the same test, the same message |
| Bytes of `dist/` | 5581873 | 5578049 |
| Declaration files | 85 | 85 |
| Shared chunks | 46 | 47 (the bundled Floating UI and `position`) |

Every test of the baseline passes with no edit to a component test. The thirteen tests added belong to
`packages/behaviors/src/dom/floating.test.ts` (ten more were added to it after that run; the `behaviors` and `unit`
projects pass: 106 tests).

```text
npm run build:tokens     exit 0, no diff
npm run test:tokens      exit 0
npm run typecheck        exit 0
npm run build:lib        exit 0
npm run test:package     exit 0
npm run pack:check       exit 0
npm run test:i18n        exit 0
npm run test:operacao    exit 0
npm run test:naming      exit 1: 22 Portuguese words of DSA-133 only, none in this task (0 names, 0 exceptions to add)
```

`npm run test:spelling` over the whole repository did not finish in this session (stopped after 15 minutes). `cspell` over every file this task adds or changes (`packages/behaviors/src/dom`, `docs/behaviors.md`, this folder) exits 0.

## The published package

- Declarations and `custom-elements.json` compared member by member with the baseline: only `private` members changed
  (the timers, observers and handlers that left, `presence`, `layer` and `placing`, and `controls` in
  `nph-date-picker`), plus one `protected getUpdateComplete(): Promise<boolean>` on each migrated component. No public
  member, attribute, event or CSS part changed.
- No file of `dist/` imports `@iatec/nephos-behaviors` or `@floating-ui/dom`, and no declaration or manifest names them.
  The bundled chunk `dist/shared/position-*.js` keeps the comment lines with the paths of the library sources, as
  `nph-chart` does for d3; `test:package` accepts a comment and refuses an import.

## Components

Migrated: `nph-popover`, `nph-popconfirm`, `nph-tooltip`, `nph-hover-card`, `nph-dropdown-menu`, `nph-context-menu`,
`nph-menubar`, `nph-navigation-menu`, `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select`,
`nph-date-picker` and `nph-sidebar` (its flyouts).

Not migrated: `nph-toast-region`. It shows a fixed region with `showPopover()` and has no anchor, no placement, no Escape
or outside dismiss and no exit transition of the kind `presence` handles; its timers announce and remove toasts. Nothing
duplicated is left to remove.

## Why a component overrides `getUpdateComplete`

`computePosition` of Floating UI is asynchronous and the old `place` was not, so the tests that measure right after
`await element.updateComplete` saw the surface at the origin. Each migrated component keeps the promise of its placement and
overrides `getUpdateComplete` to wait for it, which is the way Lit documents for a pending task.

## What the copies still do apart (options, not unified)

For the design owner, with `DSA-137`. Each is set to the value the component used before.

| Option | Value that differs |
|---|---|
| `escape` | `stacked` (bubbling, last layer open, `Escape` and `Esc`): `nph-popover`, `nph-popconfirm`, `nph-date-picker`. `capture` (this layer alone): the tooltip, hover card, menus and navigation menu. Listboxes: the layer takes no Escape (`escapeKeys: []`), each component handles the key |
| `outside` | no press outside: `nph-tooltip`, `nph-hover-card` |
| `leave` inert | not inert while it leaves: `nph-tooltip`, `nph-hover-card`, the menus, the listboxes |
| `fallbacks` | the opposite side only (default); all four sides, by room: `nph-tooltip`, `nph-hover-card`; none: `nph-navigation-menu` |
| `fit` | the panel limits its height and scrolls: menus, `nph-date-picker`, `nph-navigation-menu`, `nph-sidebar`; not the popovers or listboxes |
| `visibleFor` | the surface hides with an anchor out of the window; the menus decide by the object or bar, the sidebar flyout never hides |
| `padding` | `nph-menubar` keeps its collision padding from the window edge |

## Differences found while measuring, to review

1. The side is chosen by Floating UI `flip` with `bestFit`. The old rule was "the requested side unless it lacks room and the
   opposite has more". They agree whenever one side fits; on a tie or when neither fits, the choice may differ by a side.
2. `nph-date-picker` anchors on the first row of its fields (an `Element` is needed for the direction); the old anchor was
   the union of every row. They differ only when the rows of a range have different tops or heights.
3. `nph-tooltip` and `nph-hover-card`: the scroll listeners follow the host when the target is removed while open, where the
   old code removed them all.
4. `nph-hover-card` reads the writing direction from the link and not from the card.
5. `nph-sidebar`: flyouts are placed one after the other, because the third level is anchored on the second.
