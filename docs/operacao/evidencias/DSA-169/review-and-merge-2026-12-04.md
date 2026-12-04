```json
{
  "task": "DSA-169",
  "gate": "review-and-merge",
  "date": "2026-12-04",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 3be423f0 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "10f3ec95",
  "external_origin": null
}
```
# DSA-169 — PR 291 merged, 2026-12-04
Pull request #291 (`feat/dsa-169-collapsible-option-group`, head `3be423f0`) was merged into `v/5.0.0` by helifiora on 2026-12-04 at 14:06 UTC,
in `10f3ec95`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0). Pull request #290 (`fix/provas-naming-spelling-dsa-169`,
head `edf94830`), the base of the branch, was merged first, in `c7a2164d`.
## What it delivered
The block `nph-collapsible-option-group` in `packages/web-components/src/blocs/nph-collapsible-option-group/` (element, CSS, demo, stories and
test), its Angular and React wrappers (generated), the three dictionaries of `.storybook/i18n`, the spec
`fichas/blocos/collapsible-option-group.md` with the four block additions, and the relations of `fichas/nph-collapsible.md`,
`fichas/nph-badge.md` and `fichas/nph-skeleton.md` with their Metadata.
## What stays open
G-PD1 to G-PD8 are not answered, so the merge is not taken as an answer to any of them. The code follows each recommendation, with one
deviation on G-PD8: the loading rows are boxes on the card tokens with two `nph-skeleton` lines, not `nph-card`, because `nph-card` has no
loading state with two lines. The rows stay demo content of the stories until the Summary row with action block has a task (G-PD3).
## The proofs on the merge commit
Run from the root on `10f3ec95`, the merge of PR 291:
- `npx vitest run` (all projects): 289 files, 12184 tests, no failure.
- `npm run test:angular`: 509 tests in the Angular package and 224 in the proof app, no failure.
- `npm run test:react`: 255 tests, no failure.
- `npm run test:package`: 4584 checks, 78 components. `npm run pack:check`: exit 0.
- `npm run generate:wrappers:check`: Angular 82 files and React 81 files up to date.
- `npm run typecheck`, `npm run test:i18n`, `npm run test:naming`, `npm run test:spelling` and `node scripts/verificar-operacao.mjs`: exit 0.
## Review
The pull request had no review and no comment (no review thread to answer).
