```json
{
  "task": "DSA-172",
  "gate": "review-and-merge",
  "date": "2026-12-07",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor c99286f7 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "cbc43572",
  "external_origin": null
}
```
# DSA-172 — PR 300 merged, 2026-12-07
Pull request #300 (`feat/dsa-172-page-thumbnails`, head `c99286f7`) was merged into `v/5.0.0` on 2026-12-07 at 19:08 UTC, in `20666a4f`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-page-thumbnails` in `packages/web-components/src/blocs/nph-page-thumbnails/` (element, CSS, demo, stories and test), its Angular and React wrappers (generated), the three dictionaries of `.storybook/i18n`, the spec `fichas/blocos/page-thumbnails.md` with the four block additions, and the `relations` of `nph-image` and `nph-icon`. No token was created or changed.
## What stays open
PT-PD1 to PT-PD10 are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. The focus of `nph-image` (rule 6 of `design.md`) was not changed. Not verified: screen reader, real keyboard and zoom.
## The proofs on `v/5.0.0` after the merge
Run from the root on `cbc43572`: `npm test` (303 files, 12654 tests, all passed); `npm run typecheck`, `test:i18n`, `test:naming`, `test:spelling`, `test:operacao`, `test:react` and `generate:wrappers:check`: exit 0. `test:angular` was run on the branch head, before the merge.
