```json
{
  "task": "DSA-146",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor e24de718 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "740917d2",
  "external_origin": null
}
```
# DSA-146 — PR 249 merged, 2026-12-01
Recorded by Kiro, the agent Helielton operates. Pull request #249 (`feat/angular-form-controls-table`, head `e24de718`) was merged into
`v/5.0.0` by helifiora on 2026-12-01 at 20:58 UTC, in `740917d2`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
Between the head and the merge, the only change under `packages/`, `azure-pipelines.yml`, `package.json` and `package-lock.json` is the
test of `brand-validation.test.ts` from pull request #250, merged just before.
## The proofs
The proofs of the head are in [proof-2026-12-01.md](proof-2026-12-01.md).
## The pipeline
- Build 648225, on the head of #249: the Build job and the Storybook pipeline passed; the Test job failed on the test `nph-option
  consumes ... and proves the seven brands in light and dark`, which took 30231 ms, past the 30 s budget. This change touches no
  file of `packages/web-components`. Pull request #250 makes that test try first the Validation files that write the tag of the piece
  (1523 ms to 27 ms on the same machine). #249 was merged with that red run.
- Build 648275, on the head of #251 (the exceptions of DSA-165, over `740917d2`, which contains this change and #250): every job
  passed, the Test job included (12m37s), with the step "Angular package (build, test, pack)", whose `generate:check` runs the
  guards of the table.
## What stays open
- Copilot was asked to review #249 and left no review; no thread was opened.
- The base after `740917d2` fails `npm run test:naming` on the quotes of DSA-165 until #251 is merged; it does not touch the package.
