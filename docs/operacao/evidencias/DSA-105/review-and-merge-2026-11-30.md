```json
{
  "task": "DSA-105",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "helifiora",
  "command": "git merge-base --is-ancestor 3fc84fa1ef10de5cccfd4b81e80f7cebd5dd67b4 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "e749443f",
  "external_origin": null
}
```
# DSA-105 — `review-and-merge`
PR #223 (`feat/dsa-105-nph-rich-text-editor`) added the `nph-rich-text-editor` in `src/components/nph-rich-text-editor/` with Lexical as the editing library, the `shape` `square` of the `nph-togglebutton`, the sheet `fichas/nph-rich-text-editor.md`, decision P143, the Storybook dictionaries and the `lexical` dependencies. The Storybook stories carry one accessibility exception (`aria-allowed-attr`) that stays pending a human decision, recorded in P143. Safari and Firefox were not tested.
It was merged on 2026-11-30 (15:18:37Z), at commit `e749443f`, by `helifiora`. The PR head, `3fc84fa1`, is an ancestor of the tip of the integration branch.
## How the review went
**No review and no review comment are recorded on the pull request.** The GitHub API lists none for PR #223. The Copilot review was requested with `gh pr edit 223 --add-reviewer @copilot`, but the request does not show in `reviewRequests`, so it is not confirmed that it was registered. The rule of `AGENTS.md` (the merge waits for the last Copilot review of the current head) is not evidenced for this PR. This record states that gap and does not fill it. The merge is the approval of the technical decision, as `AGENTS.md` says.
## The pipeline at the PR head
The Build stage and the Storybook pipeline passed. The Test stage had not reported a conclusion when this record was read; its log was not read.
## Command
```text
git merge-base --is-ancestor 3fc84fa1ef10de5cccfd4b81e80f7cebd5dd67b4 origin/v/5.0.0
```
## Output
No output. Exit code `0`: commit `3fc84fa1` is an ancestor of `v/5.0.0`. Checked against `origin/v/5.0.0` at `e749443f`.
## Proof commands
| Command | Result |
|---|---|
| `npm run typecheck`, `npm run test:naming`, `npm run test:i18n`, `npm run test:operacao`, `npm run build:lib` | exit 0 |
| `npm run build-storybook` | exit 0 (run before the merge of the base into the branch; not run after it) |
| `npm test` | **fails**: 2 tests in 2 files; 11534 of 11536 pass (before the merge of the base into the branch) |
| `npx vitest run` on the editor, `nph-togglebutton`, `nph-split-button` and `src/shared`, after that merge | 1458 of 1458 tests pass |
| `npx vitest run --project storybook nph-rich-text-editor nph-split-button` | 15 of 15 stories pass |
The two failing tests are the token contract of `nph-sidebar` (`sidebar/item-radius`) and the order of `nph-toast-region`; neither piece is touched by this task.
