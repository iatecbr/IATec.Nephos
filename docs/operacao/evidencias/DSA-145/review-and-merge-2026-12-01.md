```json
{
  "task": "DSA-145",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 9946852f origin/v/5.0.0",
  "exit_code": 0,
  "sha": "0907bfff",
  "external_origin": null
}
```
# DSA-145 — PR 243 merged, 2026-12-01
Recorded by Kiro, the agent Helielton operates. Pull request #243 (`feat/angular-directive-generator`, head `9946852f`) was merged
into `v/5.0.0` by helifiora on 2026-12-01 at 20:00 UTC, in `0907bfff`. The head is an ancestor of `origin/v/5.0.0` (command above,
exit 0). Between the head and the merge, the only change under `packages/`, `azure-pipelines.yml`, `package.json` and
`package-lock.json` is the test of `nph-date-picker` from pull request #246, which was already in the base.
## The proofs
The proofs of the head are in [proof-2026-12-01.md](proof-2026-12-01.md).
## The pipeline
- Build 648032, on the head of #243: the Build job and the Storybook pipeline passed; the Test job failed in
  `nph-date-picker.test.ts` line 612, a test this change does not touch (no file of `packages/web-components` changes). The test
  sent the Esc of D-9 before the focus was inside the calendar; pull request #246 makes it wait for the focus. #243 was merged
  with that red run.
- Build 648157, on the head of #248 (`fd1bf9bc`, DSA-150 over `0907bfff`, which contains this change and #246): every job passed,
  the Test job included, with the step "Angular package (build, test, pack)" that now runs `npm run build:lib` and
  `npm run generate:check -w @iatec/nephos-angular` before the build. #248 was merged in `23841efb`, whose content is the head.
## What stays open
- Copilot was asked to review on every head of #243 and left no review; no thread was opened.
- `npm run test:spelling` in full was not proved on the machine that ran the proofs; the pipeline does not run it.
