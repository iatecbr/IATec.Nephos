```json
{
  "task": "DSA-170",
  "gate": "review-and-merge",
  "date": "2026-12-07",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor a012d123 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "67900e16",
  "external_origin": null
}
```
# DSA-170 — PR 297 merged, 2026-12-07
Pull request #297 (`feat/dsa-170-edit-panel`, head `a012d123`) was merged into `v/5.0.0` on 2026-12-07 at 16:58 UTC, in `67900e16`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0). The pipeline of the pull request (Build, Test and Storybook stages) passed on that head.
## What it delivered
The block `nph-edit-panel` in `packages/web-components/src/blocs/nph-edit-panel/` (element, CSS, demo, stories and test), its Angular and React wrappers (generated), the three dictionaries of `.storybook/i18n`, the spec `fichas/blocos/edit-panel.md` with the four block additions, and the `relations` of `nph-button`, `nph-badge`, `nph-separator` and `nph-notification`.
## What stays open
EP-PD1 to EP-PD10 are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. Because of EP-PD2, the discard confirmation and required example 2 are not in the code or the stories; Cancel, close and Esc close without confirmation. The block has no default text, so the waiting text and the error text come from the consumer (EP-PD8). The findings outside the block stay with their owners.
## The proofs on `v/5.0.0` after the merge
Run from the root on `67900e16`:
- `npm test` (all projects): 299 files, 12516 tests, all passed.
- `npm run test:angular` (514 tests), `npm run test:react` (270 tests), `npm run generate:wrappers:check`, `npm run typecheck`, `npm run test:i18n`, `npm run test:naming` and `npm run test:spelling`: exit 0.
