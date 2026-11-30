```json
{
  "task": "DSA-112",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor ba6ea02e origin/v/5.0.0",
  "exit_code": 0,
  "sha": "3f641263",
  "external_origin": null
}
```
# DSA-112 — `review-and-merge`
PR #226 (`feat/dsa-112-toolbar-split-button`) made each part of the `nph-split-button` an action of the `nph-toolbar`: the arrow keys go from the main part to the arrow, Down Arrow on the arrow opens its menu, Esc gives the focus back to it, and the bar writes `size` on the split. It added the tests, the Validation story `Split button`, the sheet, the Metadata, the dictionaries and an amendment note in P104.
It was merged on 2026-11-30 (16:42:32Z), at commit `3f641263`, by `helifiora`. The PR head, `ba6ea02e`, is an ancestor of the tip of the integration branch.
## How the review went
**No review and no review comment are recorded on the pull request.** The GitHub API lists none for PR #226. The Copilot review was requested with `gh pr edit 226 --add-reviewer @copilot`, but no review was registered before the merge. The rule of `AGENTS.md` (the merge waits for the last Copilot review of the current head) is not evidenced for this PR. This record states that gap and does not fill it.

The story `Split button` turns off the axe rule `aria-allowed-attr` on that story only (`aria-expanded` on the focusable host of the arrow, the same limit as DSA-105). The exception was recorded as pending a human decision in the pull request; the merge does not record that decision, so it stays pending.
## The pipeline at the PR head
The Build stage and the Storybook pipeline passed. The Test stage had no conclusion when this record was read; its log was not read.
## Command
```text
git merge-base --is-ancestor ba6ea02e origin/v/5.0.0
```
## Output
No output. Exit code `0`: commit `ba6ea02e` is an ancestor of `v/5.0.0`. Checked against `origin/v/5.0.0` at `8016ed71`.
## Proof commands
| Command | Result |
|---|---|
| `npm run typecheck`, `npm run test:i18n`, `npm run test:naming`, `npm run test:operacao`, `npm run build-storybook`, `git diff --check` | exit 0 |
| `npm test` | **fails**: 1 test in 1 file; 11623 of 11624 pass |

The failing test is the token contract of `nph-sidebar`, the same failure as on `origin/v/5.0.0` without this task's changes.
