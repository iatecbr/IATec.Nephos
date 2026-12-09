```json
{
  "task": "DSA-196",
  "gate": "review-and-merge",
  "date": "2026-12-09",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 1f27346e origin/v/5.0.0",
  "exit_code": 0,
  "sha": "40c06e00",
  "external_origin": null
}
```
# DSA-196 — PR 325 merged, 2026-12-09
Pull request #325 (`feat/dsa-196-folder-picker`, head `1f27346e`) was merged into `v/5.0.0` on 2026-12-09 in `40c06e00`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-folder-picker` in `packages/web-components/src/blocs/nph-folder-picker/` (element, CSS, demo, stories, fixtures and test), its generated Angular, React and Vue wrappers, the spec `fichas/blocos/folder-picker.md` with the four block additions, the `complements_block` of the component sheets it names, the three Storybook dictionaries and the skill entries. No token was created or changed.
## What stays open
FP-PD1 to FP-PD17 that the task lists are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. The interface is the properties `open`, `use`, `entities`, `folders`, `results`, `selected` and the states `loading`, `load-error`, `searching`, `access-notice` and `creating`, with no slot, and the events `nph-folder-picker-choose`, `-entity`, `-search`, `-load`, `-retry`, `-create`, `-confirm` and `-close`. Findings 1 and 2 and FP-PD7 to FP-PD10, FP-PD15 and FP-PD16 were not touched, because they depend on a change in `nph-dialog` or `nph-tree`. Not verified: screen reader, real touch, the other brands.
## The proofs
Run from the root on the merged head before the merge: `build:lib`, `generate:wrappers:check`, `generate:skills:check`, `test:angular`, `test:react`, `test:vue`, `test:skills`, `typecheck`, `test:naming`, `test:i18n`, `test:tokens`, `test:operacao`, `verificar-operacao` and `npm test` (314 files, 12829 tests). No Copilot review is recorded in this file: the PR was merged with none.
