```json
{
  "task": "DSA-135",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "helielton",
  "command": "npx vitest run --reporter=json",
  "exit_code": 1,
  "sha": "1405211f",
  "external_origin": null
}
```

# DSA-135 — the migration is identical, 2026-11-30

The comparison of PR 2 (`feat/behaviors-collection-navigation`, at `1405211f`) with the
[baseline](baseline-2026-11-30.md), before the pull request. Recorded by Kiro, the agent Helielton operates, on the same
machine, Node 24.16.0 and npm 12.0.2. The `review-and-merge` gate stays `pending` until the merge.

## Commands

```text
npx vitest run --reporter=json                    exit 1 (the same single test as the baseline)
npm run build:tokens                              exit 0, no diff in src/tokens/generated
npm run test:tokens                               exit 0
npm run typecheck                                 exit 0 (root, then packages/behaviors/tsconfig.core.json)
npm run build:lib                                 exit 0
npm run test:package                              exit 0: 4137 checks, 70 components, 67 import lines
npm run pack:check                                exit 0
npm run test:i18n                                 exit 0
npm run test:operacao                             exit 0, 135 tasks
npm run build-storybook                           exit 0
npm run test:naming                               exit 1 (the same 22 words of DSA-133 as the baseline; 0 in this task)
npm run test:spelling                             exit 1 (below)
```

**`npm run test:spelling` does not finish, outside this task.** cspell does not end on `design.md`, which this task does not
touch: alone, `npx cspell design.md` runs past 60 s. The other globs end, with issues only in files this task does not
touch (`scripts/in-private-netns.mjs`, `scripts/language-exceptions.json`, `fichas/nph-rich-text-editor.md`,
`docs/operacao/tarefas/DSA-115.md`, `DSA-125.md`, `DSA-129.md`, `DSA-133.md`, `DSA-58.md`,
`nph-rich-text-editor` and `nph-split-button`). Every file this task adds or changes passes cspell. The pipeline does not
run this proof.

## Tests

| Measure | Baseline | Now |
|---|---|---|
| Tests | 11624 | 11721 = 11624 − 6 + 103 |
| Failed | 1 | 1, the same `nph-sidebar` token contract test; and, in two full runs, one `nph-menubar` test that waits on real time (below) |
| A test of the baseline that changed its result | — | none |
| Test files | 261 | 267 |
| Wall time of `npx vitest run` | 357 s | 341 s |

Every test of the baseline still exists and passes, except the six below, which the roving contract replaces. The 103 new
tests are 62 of the pure core in the `behaviors` project, in Node (about 0.1 s together), 22 of `src/dom`, `src/testing`
and the Lit adapter in Chromium, 4 contract calls of the components, and 15 regression tests of the composition key
(`DSA-137`, D-6: one per handler, each failing when the `keyCode` 229 check is removed).

**Each of the 2271 tests in the folders of the thirteen components passed with no change** before any test was edited
(`npx vitest run --project unit` over the thirteen folders, 26 files, 2271 passed).

### The tests the contract replaces

| Removed test | The step of `expectRovingFocus` that covers it | In |
|---|---|---|
| `nph-toolbar` › the arrows move between the actions in drawn order, toggle buttons included, and wrap | ArrowRight once per item, with wrap, over the same five actions in drawn order, and ArrowLeft back | `nph-toolbar.test.ts` › the actions follow the toolbar pattern … (P145 contract) |
| `nph-toolbar` › Home and End go to the first and the last action | End from the second item, then Home | the same |
| `nph-toolbar` › in a right-to-left page, the arrows follow the reading direction | ArrowLeft and ArrowRight with `dir="rtl"` on the page | the same |
| `nph-toolbar` › a key with a modifier is left alone | Control+ArrowRight leaves the focus | the same |
| `nph-toggle-group` › Home and End go to the first and the last enabled button | End from the second button, then Home | `nph-toggle-group.test.ts` › the buttons follow the toolbar pattern … (P145 contract) |
| `nph-tabs` › in right-to-left writing the arrows swap | ArrowLeft and ArrowRight with `dir="rtl"` on the page | `nph-tabs.test.ts` › the tabs follow the tabs pattern … (P145 contract) |

`nph-radio` gains the contract and loses nothing: its keyboard tests also check the selection that follows the focus, which
the contract does not.

### The contract fails when the behavior breaks

With the wrap of `nextIndex` replaced by a clamp, the four component contracts fail (`4 failed`). With Left and Right no
longer swapped in right-to-left writing, the three contracts that mirror fail and the radio one passes, as P82 has it
(`3 failed | 1 passed`). With `nextIndex` restored, the four pass. `roving-focus.test.ts` keeps this proof: the contract
fails on a set broken by no wrap, no mirroring, no Home and End, a key with Control, or ArrowDown on a horizontal set.

### The comparison with the copies

The core tests compare each function with the arithmetic of the copies it replaced, written out in the test:
`nextIndex` against toggle group and toolbar, tabs and radio for every set of one to six items and every start, `-1`
included; `findTypeahead` against select and tree select, the three menus and the tree over six label lists and fourteen
searches, accented letters and an emoji included; `stepIndex` against the four listboxes and `nph-command` for every list
up to 25 options.

## The package

| Measure | Baseline | Now |
|---|---|---|
| Bytes of `packages/web-components/dist/` | 5577314 | 5579872 |
| Shared chunks in `dist/shared/` | 39 | 45: the behaviors modules |
| A file of `dist/` that names `@iatec/nephos-behaviors` | — | none (`test-package.mjs` checks it) |
| Declarations: public members | — | identical in the 84 files of the baseline |
| Declarations: new file | — | `dist/controllers/tab-stops.d.ts`, the Lit adapter (P145, item 3); it imports only `lit`, a peer, and no component declaration refers to it. It is the only file the tarball gains |
| Declarations: private members | — | 7 files differ only in renamed `private` fields (`typed` and `typedTimer` became `typedSearch`; `managedButtons` and `managedActions` became `tabStops`) |
| `custom-elements.json` without private members, modules sorted | — | identical |
| `lit` in `packages/behaviors` | — | none: the adapter is in `packages/web-components/src/components/controllers/` |

## Lines

| Component | Source before | Source now | Tests before | Tests now |
|---|---|---|---|---|
| `nph-toggle-group` | 529 | 506 | 1638 | 1634 |
| `nph-toolbar` | 804 | 783 | 1502 | 1475 |
| `nph-radio` | 517 | 522 | 1825 | 1830 |
| `nph-tabs` | 793 | 786 | 1577 | 1572 |
| `nph-select` | 983 | 962 | 1669 | 1669 |
| `nph-combobox` | 1699 | 1687 | 2717 | 2717 |
| `nph-multi-combobox` | 1303 | 1291 | 1827 | 1827 |
| `nph-command` | 842 | 839 | 1863 | 1863 |
| `nph-tree-select` | 1376 | 1367 | 1026 | 1026 |
| `nph-dropdown-menu` | 1094 | 1091 | 2039 | 2039 |
| `nph-context-menu` | 1493 | 1490 | 2305 | 2305 |
| `nph-menubar` | 1719 | 1716 | 3187 | 3187 |
| `nph-tree` | 941 | 942 | 2070 | 2070 |

The component folders lose 339 lines and gain 198, 141 fewer; the package adds 432 lines of source and 611 of tests. This
first family moves small copies: the gain here is one place to fix and test, not lines. The floating layer, `DSA-136`,
moves the long ones.

## The one change of behavior, and the tests that wait on real time

The composition key of Safari is the only change of behavior in this pull request (`DSA-137`, D-6): `isComposing(event)`
ignores `keyCode` 229 too, in the 15 keydown handlers that already guarded `isComposing`. The design defines nothing for it,
and every decision of the design owner stays as written (D-1 to D-5 and D-7 of `DSA-137` change no code except the optional
`timeout`, 500 ms by default, which no component relies on).

In two full runs at the final head, one `nph-menubar` test failed each time, a different one each time: "letters typed
together search for the whole word" and "the pointer over an item with a submenu opens it after motion/hover-delay". Both
wait on real time (a letter typed within 1000 ms, a hover delay), neither touches the composition key, and the whole file
passed three times alone (175 of 175). They are the load flakes that P131 describes for the shared agents; the pipeline reruns
a shard only for the network failures of P106, so a rerun is the remedy if they appear on the agent.
