```json
{
  "task": "DSA-150",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor fd1bf9bc origin/v/5.0.0",
  "exit_code": 0,
  "sha": "23841efb",
  "external_origin": null
}
```
# DSA-150 — PR 248 merged, 2026-12-01
Recorded by Kiro, the agent Helielton operates. Pull request #248 (`feat/angular-provide-nephos`, head `fd1bf9bc`) was merged into
`v/5.0.0` by helifiora on 2026-12-01 at 20:17 UTC, in `23841efb`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0),
and `git diff fd1bf9bc 23841efb` is empty: the merge has exactly the content that was proved.
## How it got there
The change was first pull request #244, stacked on the branch of #243. #244 was merged into `feat/angular-directive-generator` on
2026-12-01 at 20:00 UTC, ten seconds after #243 reached `v/5.0.0`, so its code did not reach the base. The same commits were
rebased over `0907bfff` and opened again as #248.
## The proofs
The proofs of the head are in [proof-2026-12-01.md](proof-2026-12-01.md).
## The pipeline
Build 648157, on the head of #248: the Build job, the Test job (12m27s, with the step "Angular package (build, test, pack)") and
the Storybook pipeline passed.
## What stays open
- Copilot was asked to review #244 and #248 and left no review; no thread was opened.
- The error of a missing label in production mode is not proved: the tests run in development mode.
