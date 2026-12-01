```json
{
  "task": "DSA-138",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "npx vitest run --reporter=json",
  "exit_code": 1,
  "sha": "e09323e6",
  "external_origin": null
}
```

# DSA-138 — the floating helpers moved with no change of behavior, 2026-12-01

Recorded by Kiro, the agent Helielton operates, on branch `feat/behaviors-floating-helpers` over `origin/v/5.0.0` at
`e09323e6`, the base where DSA-136 is merged. The comparison base of the package is the build of `8e629233`, the merge of
DSA-136.

## What moved

| Copy | Where it was | Now |
|---|---|---|
| The gap read from the margin of the facing side, after writing `data-side` | `private gap` of `nph-popover`, `nph-popconfirm`, `nph-tooltip`, `nph-hover-card`, `nph-dropdown-menu`, `nph-menubar`, `nph-select`, `nph-combobox`, `nph-multi-combobox`, `nph-tree-select` | `marginGap` in `src/dom`, the default `gap` of `position` |
| A length token measured by a hidden probe | `private measure` of `nph-popover`, `nph-popconfirm`, `nph-date-picker` | `measureLength` in `src/dom` |
| The offset of the arrow | the body of `placeArrow` in `nph-popover` and `nph-popconfirm` | `findArrowOffset` in `src/core`, pure; the component still writes `--_arrow-offset` (rule 9) |
| The placements `updateComplete` waits for | a `placing` promise in twelve components and an array in `nph-context-menu` and `nph-menubar` | `createPending` in `src/core`, held as `placements` |

The gaps that are not the margin stay where they are: `nph-date-picker` (`date-picker/panel-offset`), `nph-sidebar`, the
submenu of `nph-context-menu` and `nph-navigation-menu` keep their own `gap` option. `nph-carousel` has a method also called
`gap` that reads the space between slides; it is not a floating gap and was not touched.

Each component still overrides `getUpdateComplete`: rule 1 of `docs/behaviors.md` forbids the base class that would
remove it.

## One difference, by construction

`createPending().settled()` waits for every placement tracked so far; the single `placing` field of twelve components waited
for the last one only. An earlier placement always ends, so the wait can only be longer by the time an earlier placement
takes. No test of a component changed or failed because of it.

## Result

```text
npx vitest run --reporter=json   11755 tests, 11754 passed, 1 failed: the nph-sidebar token contract of the baseline
npx vitest run --project behaviors   70 passed (62 before; the 8 of arrow.test.ts and pending.test.ts)
npm run typecheck                exit 0
npm run build:tokens             exit 0, no diff
npm run test:tokens              exit 0
npm run build:lib                exit 0
npm run test:package             exit 0
npm run pack:check               exit 0
npm run test:i18n                exit 0
npm run test:operacao            exit 0
npm run test:naming              exit 1: the 22 Portuguese words of DSA-133 only, which PR 233 records as exceptions
cspell on every file this task adds or changes   0 issues in 25 files
git diff --check                 exit 0
```

No test of a component was edited. The 11755 are the 11744 of DSA-136 plus the 11 new tests of `packages/behaviors`.

## The published package

- Declarations against the build of `8e629233`: only `private` members changed (`gap`, `measure` and `placing` left,
  `placements` came in). No public or protected member changed.
- `custom-elements.json`, compared module by module without the private members: 396 declarations, 0 differ.
- No file of `dist/` imports `@iatec/nephos-behaviors` or `@floating-ui/dom`.
- Bytes of `dist/`: 5578049 before, 5564788 after.

## Lines

Components: +97 / −201. New code in the package: 76 lines (`arrow.ts`, `pending.ts`, `measure.ts`) and 13 net in
`position.ts` and the two indexes. The code is about 15 lines shorter in total; what the task removes is the ten, three, two and
fourteen copies, each now fixed and tested once. New tests: 91 lines in `src/core` and 35 in `floating.test.ts`.
