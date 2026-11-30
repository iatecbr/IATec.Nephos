```json
{
  "task": "DSA-130",
  "gate": "review-and-merge",
  "date": "2026-11-30",
  "owner": "elvys",
  "command": "git merge-base --is-ancestor e94d5a347ef184d408d93ca9a55492bc70018e38 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "5401920b",
  "external_origin": null
}
```
# DSA-130 — `review-and-merge`
`nph-date-picker` and `nph-calendar` read the five D-12 tokens of DSA-90 (`--nph-date-picker-shortcuts-width`, `--nph-calendar-header-height`, `--nph-calendar-header-height-large`, `--nph-calendar-period-cell-height`, `--nph-calendar-period-cell-height-large`) instead of the sums that stood for them. No measure changes.
PR 219 (`feat/dsa-130-tokens-d12`) was merged on 2026-11-30, at commit `5401920b`. The PR head, `e94d5a34`, is an ancestor of the tip of the integration branch. The commit `8708852e` that the task recorded while in review was the code commit; the task now records the merged head, which adds only the `in-review` record.
## How the review went
**PR 219 has no review and no thread, from Copilot or from a person.** `gh pr view 219` lists no review and no comment, and `gh api repos/{owner}/{repo}/pulls/219/comments` returns none. The PR has 2 commits.
**Proofs on the merged head**, run on 2026-11-30 after the merge: `npx vitest run src/components/nph-calendar src/components/nph-date-picker` (8 files, 352 tests passed), `npm run test:tokens` (41 checks), `npm run test:naming`, `npm run typecheck` and `node scripts/verificar-operacao.mjs` (128 tasks) exit 0.
**The remaining mentions of D-12** in the code, the sheets, the metadata and the Storybook i18n text (`datePickerDocs.derivedText`, in `en`, `es` and `pt-BR`) say it was decided on 2026-11-29 and name the new tokens; none calls it open.
## Command
```text
git merge-base --is-ancestor e94d5a347ef184d408d93ca9a55492bc70018e38 origin/v/5.0.0
```
## Output
No output. Exit code `0`: commit `e94d5a34` is an ancestor of `v/5.0.0`.
## Still open
- PR 219 has not had a Copilot review.
- The full `npm test` was not rerun here; only the two pieces of this task.
