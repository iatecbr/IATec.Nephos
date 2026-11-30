```json
{
  "task": "DSA-109",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor c29ce40f629fa1421746268528f73681345656da origin/v/5.0.0",
  "exit_code": 0,
  "sha": "e749443f",
  "external_origin": null
}
```
# DSA-109 — `review-and-merge`
PR #222 (`feat/dsa-109-nph-split-button`) added the `nph-split-button` in `src/components/nph-split-button/` (component, CSS, tests, demo and Validation stories), its sheet `fichas/nph-split-button.md`, its Metadata and the Storybook dictionaries. No token, no change to `nph-button`, `nph-dropdown-menu` or `nph-toolbar`.
It was merged on 2026-11-30 (15:05:11Z), at commit `f360b5d2`, by `helifiora`. The PR head, `c29ce40f`, is an ancestor of the tip of the integration branch.
## How the review went
**No review and no review comment are recorded on the pull request.** The GitHub API lists none for PR #222. The Copilot review was requested with `gh pr edit 222 --add-reviewer @copilot`, but the request does not show in `reviewRequests`, so it is not confirmed that it was registered. The rule of `AGENTS.md` (the merge waits for the last Copilot review of the current head) is not evidenced for this PR. This record states that gap and does not fill it. The merge is the approval of the technical decision, as `AGENTS.md` says.
## The pipeline at the PR head
The Build stage and the Storybook pipeline passed. The Test stage had not reported a conclusion when this record was read; its log was not read.
## Command
```text
git merge-base --is-ancestor c29ce40f629fa1421746268528f73681345656da origin/v/5.0.0
```
## Output
No output. Exit code `0`: commit `c29ce40f` is an ancestor of `v/5.0.0`. Checked against `origin/v/5.0.0` at `e749443f`.
## Proof commands
| Command | Result |
|---|---|
| `npm run typecheck`, `npm run test:naming`, `npm run test:i18n`, `npm run test:operacao` | exit 0 |
| `npm run build-storybook` | exit 0 (run before the last commit, which only changed the operation records) |
| `npx vitest run src/components/nph-split-button src/shared` | 1161 of 1161 tests pass |
| `npx vitest run --project storybook nph-split-button` | 7 of 7 stories pass the accessibility gate |
| `npm test` | **not run** on this head |
