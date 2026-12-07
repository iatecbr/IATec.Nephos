```json
{
  "task": "DSA-177",
  "gate": "review-and-merge",
  "date": "2026-12-07",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 17aef455 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "40db665d",
  "external_origin": null
}
```
# DSA-177 — PR 295 merged, 2026-12-07
Pull request #295 (`feat/dsa-177-178-blocos`, head `17aef455`) was merged into `v/5.0.0` by helifiora on 2026-12-07 at 13:43 UTC, in `40db665d`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0). The pull request carried DSA-177 and DSA-178, one commit each.
## What it delivered
The block `nph-summary-row-with-action` in `packages/web-components/src/blocs/nph-summary-row-with-action/` (element, CSS, demo, stories and test), its Angular and React wrappers (generated), the three dictionaries of `.storybook/i18n`, the spec `fichas/blocos/` with the four block additions, the `complements_block` of the component specs it requires and their Metadata. Also: the Collapsible option group still declares this row as "not in code yet" (G-PD3); that swap belongs to the Group's code and a new task, not to this one.
## What stays open
DP-SR1, DP-SR3 and DP-SR5 to DP-SR14 are not answered, so the merge is not taken as an answer to any of them; the code follows each recommendation. The side by side layout leaves the action column unreserved in a row without action; the stacked layout has no such column.
## The proofs on `v/5.0.0` after the merge
Run from the root on `afc9d835`, which contains `40db665d`:
- `npm test` (all projects): 295 files, 12405 tests, two timing failures outside this task (`nph-menubar.test.ts`, typeahead; `nph-tooltip.test.ts`, exit of the top layer) that passed three times out of three alone (304 tests).
- `npm run test:angular`, `npm run test:react`, `npm run generate:wrappers:check`, `npm run typecheck`, `npm run test:i18n`, `npm run test:naming`, `npm run test:operacao` and `npm run test:spelling`: exit 0.
## Review
The pull request had no review and no comment: the Copilot review was requested on the head and did not arrive (no review thread to answer).
