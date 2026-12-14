```json
{
  "task": "DSA-199",
  "gate": "review-and-merge",
  "date": "2026-12-14",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 7cc9c37c origin/v/5.0.0",
  "exit_code": 0,
  "sha": "129650e9",
  "external_origin": null
}
```
# DSA-199 — PR 326 merged, 2026-12-14
Pull request #326 (`feat/dsa-199-participant-list`, head `7cc9c37c`) was merged into `v/5.0.0` on 2026-12-14 in `129650e9`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-participant-list` in `packages/web-components/src/blocs/nph-participant-list/` (element, CSS, demo, stories and test), the pure reorder behavior in `packages/behaviors`, its generated Angular, React and Vue wrappers, the spec `fichas/blocos/participant-list.md` with the four block additions, the `complements_block` of the component sheets it names, the three Storybook dictionaries and the skill entries. The dragged row dims with `list-participants/row-dragging-opacity`, on `state/drag-source-opacity` (0.5), created by the design owner in `57963bd9` (B1, `b1-closed-2026-12-14.md`).
## What stays open
LP-PD1 to LP-PD20 that the task lists are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. LP-PD20 is the former blocker B2 (the accessible name of the phone access button, which `nph-button` cannot set apart from its visible text), moved to a pending decision of the design owner on 2026-12-14. The gap between the 0.4 of DSA-173 and LP-PD5 and the 0.5 of the token stays on record. Not verified: screen reader, real touch, the other brands.
## The proofs
Run from the root on the head before the merge: `build:lib`, `generate:wrappers:check`, `generate:skills:check`, `test:angular`, `test:react`, `test:vue`, `test:skills`, `typecheck`, `test:naming`, `test:i18n`, `test:spelling`, `test:tokens`, `verificar-operacao` and the tests of the blocks (181 tests). The full `npm test` ran in the pipeline `iatecbr.IATec.Nephos` on the PR head: Build, Test and Storybook passed. No Copilot review is recorded in this file: it was requested and the PR was merged with none.
