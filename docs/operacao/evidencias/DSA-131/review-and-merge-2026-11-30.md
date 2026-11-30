```json
{
  "task": "DSA-131",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor 9ca874eb origin/v/5.0.0",
  "exit_code": 0,
  "sha": "6c7f2107",
  "external_origin": null
}
```
# DSA-131 — `review-and-merge`
PR #224 (`feat/dsa-131-aplicar-decisoes-campos-e-dialog`) applied the answers of 2026-11-30 (lot P3): `readonly`, the border transition and the compact end padding of `nph-input`; `togglebutton/reduced-duration` in `nph-togglebutton`; the `status` highlight icon, the automatic stacking of the footer and the deprecated `actions` of `nph-dialog`. The sheets, the generated Metadata, the three dictionaries and the decisions P73, P80, P87 and P93 changed with it.
It was merged on 2026-11-30 (16:10:08Z), at commit `6c7f2107`, by `helifiora`. The PR head, `9ca874eb`, is an ancestor of the tip of the integration branch.
## How the review went
**No review and no review comment are recorded on the pull request.** The GitHub API lists no review, no review comment and no pending review request for PR #224. The Copilot review was requested with `gh pr edit 224 --add-reviewer @copilot`, but the request does not show in `reviewRequests`, so it is not confirmed that it was registered. The rule of `AGENTS.md` (the merge waits for the last Copilot review of the current head) is not evidenced for this PR. This record states that gap and does not fill it.
## The pipeline at the PR head
The Build stage and the Storybook pipeline passed. The Test stage had no conclusion when this record was read; its log was not read.
## Command
```text
git merge-base --is-ancestor 9ca874eb origin/v/5.0.0
```
## Output
No output. Exit code `0`: commit `9ca874eb` is an ancestor of `v/5.0.0`. Checked against `origin/v/5.0.0` at `6c7f2107`.
## Proof commands
| Command | Result |
|---|---|
| `npm run typecheck`, `npm run test:i18n`, `npm run test:naming`, `npm run test:tokens`, `npm run build:tokens`, `npm run test:operacao`, `npm run build-storybook`, `git diff --check` | exit 0 |
| `npm test` | **fails**: 1 test in 1 file; 11608 of 11609 pass |
The failing test is the token contract of `nph-sidebar` (`--nph-sidebar-item-radius` is not in `tokens.css`). It fails the same way on `origin/v/5.0.0` without this task's changes, and the piece is not touched by it.
