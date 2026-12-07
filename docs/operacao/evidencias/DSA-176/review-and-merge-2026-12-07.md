```json
{
  "task": "DSA-176",
  "gate": "review-and-merge",
  "date": "2026-12-07",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 7af451a1 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "17822955",
  "external_origin": null
}
```
# DSA-176 — PR 296 merged, 2026-12-07
Pull request #296 (`feat/dsa-176-validation-checklist`, head `7af451a1`) was merged into `v/5.0.0` on 2026-12-07 at 14:33 UTC, in `17822955`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-validation-checklist` in `packages/web-components/src/blocs/nph-validation-checklist/` (element, CSS, demo, stories and test), its Angular and React wrappers (generated), the three dictionaries of `.storybook/i18n`, and the spec `fichas/blocos/validation-checklist.md` with the four block additions.
## What stays open
DP-VC1, DP-VC2, DP-VC4, DP-VC6 to DP-VC8 and DP-VC10 to DP-VC16 are not answered, so the merge is not taken as an answer to any of them; the code follows each recommendation. DP-VC2: the attestation title keeps the `text/label-md` of `nph-field`, not the `text/heading-sm` of the drawing, and goes to the design owner. `complements_block` of the component specs stays pending (DP-VC13).
## The proofs on `v/5.0.0` after the merge
Run from the root on `17822955`:
- `npm test` (all projects): 297 files, 12453 tests, all passed, with no timing failure.
- `npm run test:angular`, `npm run test:react`, `npm run generate:wrappers:check`, `npm run typecheck`, `npm run test:i18n`, `npm run test:naming` and `npm run test:spelling`: exit 0.
