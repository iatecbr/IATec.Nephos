```json
{
  "task": "DSA-120",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "elvys",
  "command": "git merge-base --is-ancestor 9c1c5f3f96f59f429cd69456a80ab514aa7c9aee origin/v/5.0.0",
  "exit_code": 0,
  "sha": "d1e6569d",
  "external_origin": null
}
```
# DSA-120 — `review-and-merge`
Each component reads its own color tokens (`<piece>/<property>`) instead of the semantic tokens, and `nph-image` draws an icon on `image/illustration-background` in the empty and error states.
PR 218 (`feat/dsa-120-tokens-proprios`) was merged on 2026-11-30, at commit `d1e6569d`. The PR head, `9c1c5f3f`, is an ancestor of the tip of the integration branch. The commit `da32fb7b` that the task recorded while in review was an earlier head of the branch; the task now records the merged head.
## How the review went
**PR 218 has no review and no thread, from Copilot or from a person.** `gh pr view 218` lists no review and no comment, and `gh api repos/{owner}/{repo}/pulls/218/comments` returns none. The PR has 7 commits.
**Proofs on the merged head `d1e6569d`**, run on 2026-11-30 after the merge: `npm run build:tokens`, `npm run test:tokens` (41 checks), `npm run typecheck`, `npm run test:i18n`, `npm run test:naming` and `node scripts/verificar-operacao.mjs` (128 tasks) exit 0. `npm test` ran 11442 tests: 11441 passed and 1 failed.
**The one failure is not from this change.** It is the token contract of `nph-sidebar`: `--nph-sidebar-item-radius` is in the list of names `nph-sidebar.css` must read, but the CSS stopped reading it in DSA-126 (`2cbfd9ed`, 2026-11-27), when the floating option moved to `--nph-sidebar-flyout-item-radius`. The DSA-120 commit does not touch that line. DSA-98 records the same failure in `what_blocks`.
## Command
```text
git merge-base --is-ancestor 9c1c5f3f96f59f429cd69456a80ab514aa7c9aee origin/v/5.0.0
```
## Output
No output. Exit code `0`: commit `9c1c5f3f` is an ancestor of `v/5.0.0`.
## Still open
- PR 218 has not had a Copilot review.
- `npm test` has one failure, the stale `--nph-sidebar-item-radius` name in the `nph-sidebar` token contract test (DSA-126 left it; DSA-98 tracks it).
