```json
{
  "task": "DSA-132",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor 0a57cc26 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "8016ed71",
  "external_origin": null
}
```
# DSA-132 — `review-and-merge`
PR #225 (`feat/dsa-132-motion-reduced-duration`) made the 17 components of the task read `--nph-motion-reduced-duration` in their `prefers-reduced-motion` block, in place of `--nph-motion-hover-duration`. The value stays 100 ms and no token was created. Tests, CSS comments, 14 sheets, the Metadata, the `nph-switch` dictionary entry and the lines of `docs/decisoes-tecnicas.md` follow.
It was merged on 2026-11-30 (16:42:51Z), at commit `8016ed71`, by `helifiora`. The PR head, `0a57cc26`, is an ancestor of the tip of the integration branch.
## How the review went
**No review and no review comment are recorded on the pull request.** The GitHub API lists none for PR #225. The Copilot review was requested with `gh pr edit 225 --add-reviewer @copilot`, but no review was registered before the merge. The rule of `AGENTS.md` (the merge waits for the last Copilot review of the current head) is not evidenced for this PR. This record states that gap and does not fill it.
## The pipeline at the PR head
The Build stage and the Storybook pipeline passed. The Test stage had no conclusion when this record was read; its log was not read.
## Command
```text
git merge-base --is-ancestor 0a57cc26 origin/v/5.0.0
```
## Output
No output. Exit code `0`: commit `0a57cc26` is an ancestor of `v/5.0.0`. Checked against `origin/v/5.0.0` at `8016ed71`.
## Proof commands
| Command | Result |
|---|---|
| `npm run typecheck`, `npm run test:i18n`, `npm run test:naming`, `git diff --check` | exit 0 |
| `npm test` | **fails**: 1 test in 1 file; 11608 of 11609 pass |

The failing test is the token contract of `nph-sidebar` (`--nph-sidebar-item-radius` is not in `tokens.css`). It fails the same way on `origin/v/5.0.0` without this task's changes.
