```json
{
  "task": "DSA-200",
  "gate": "review-and-merge",
  "date": "2026-12-14",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 2bbace1c origin/v/5.0.0",
  "exit_code": 0,
  "sha": "d557feb8",
  "external_origin": null
}
```
# DSA-200 — PR 327 merged, 2026-12-14
Pull request #327 (`feat/dsa-200-dashboard-cards-charts`, head `2bbace1c`) was merged into `v/5.0.0` on 2026-12-14 in `d557feb8`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The layout `nph-dashboard-with-cards-and-charts` in `packages/web-components/src/blocs/nph-dashboard-with-cards-and-charts/` (element, CSS, demo, stories and test), its generated Angular, React and Vue wrappers, the spec `fichas/blocos/dashboard-with-cards-and-charts.md` with the four block additions, the `complements_block` of the component sheets it names, the three Storybook dictionaries and the skill entries. The 220 px minimum of an indicator comes from `dashboard/indicator-min-width`, created by the design owner in `57963bd9` (B1, `b1-closed-2026-12-14.md`).
## What stays open
PC-PD1 to PC-PD12 that the task lists are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. PC-PD12 is the former blocker B2 (a single chart card in a row of the wide screen, which fills the row), moved to a pending decision of the design owner on 2026-12-14. Not verified: screen reader, real touch, the other brands.
## The proofs
Run from the root on the head before the merge: `build:lib`, `generate:wrappers:check`, `generate:skills:check`, `test:angular`, `test:react`, `test:vue`, `typecheck`, `test:naming`, `test:i18n`, `test:spelling`, `test:tokens`, `verificar-operacao` and the tests of the block (48 tests). The full `npm test` ran in the pipeline `iatecbr.IATec.Nephos` on the PR head: Build, Test and Storybook passed. No Copilot review is recorded in this file: it was requested and the PR was merged with none.
