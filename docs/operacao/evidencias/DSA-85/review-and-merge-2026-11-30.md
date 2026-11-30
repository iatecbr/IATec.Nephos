```json
{
  "task": "DSA-85",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "elvys",
  "command": "git merge-base --is-ancestor 12cb55d1e58ccaa07321b14d849886f2f62559f4 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "931b9eb6",
  "external_origin": null
}
```
# DSA-85 — `review-and-merge` (closing step)
PR 221 (`feat/dsa-85-command-offset-top`) was merged on 2026-11-30, at commit `931b9eb6`. It carries the last row of the table of the task (DSA-80 D-1): `nph-dialog` gains the option `top-offset` (amendment to P123) and `nph-command` turns it on, so the panel opens at `command/offset-top` (16% of the window height) from the top instead of centered. The PR head, `12cb55d1`, is the head the proofs ran on, and it is an ancestor of the tip of the integration branch. The other rows were merged earlier, in PR 177 and PR 179 (evidence of 2026-11-17), so every row of the table is now in the code.
## How the review went
The code owner reviewed and merged PR 221 (merged by `helifiora`). **PR 221 has no review recorded on GitHub and no thread**: `gh pr view 221` lists no review, and `gh api repos/{owner}/{repo}/pulls/221/comments` returns none. The Copilot review was requested with `gh pr edit 221 --add-reviewer @copilot`, and the PR shows no requested reviewer. The PR has 3 commits; no commit entered after the proofs.
## Proofs
On the PR head `12cb55d1`, before the merge: `build:tokens`, `test:tokens`, `typecheck`, `test:i18n`, `test:naming`, `test:operacao`, `build-storybook`, `build:lib`, `test:package` and `git diff --check` exit 0; cspell on the changed files finds nothing. `npm test`: 11448 of 11449 pass; the failure is `nph-sidebar.test.ts > token contract` (`--nph-sidebar-item-radius`), which fails the same way without this change (DSA-98, B2).
On the merged head `931b9eb6`: `build:tokens`, `test:tokens`, `typecheck`, `test:i18n` and `test:naming` exit 0; `npx vitest run src/components/nph-dialog src/components/nph-command`: 11 files, 412 tests passed.
## Command
```text
git merge-base --is-ancestor 12cb55d1e58ccaa07321b14d849886f2f62559f4 origin/v/5.0.0
```
## Output
No output. Exit code `0`. Checked against `origin/v/5.0.0` at `931b9eb6`.
## Still open
- PR 221 has not had a Copilot review.
- The full `test:spelling` hangs on `design.md` and was not run whole.
