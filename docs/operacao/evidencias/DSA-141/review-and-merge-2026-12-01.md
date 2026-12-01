```json
{
  "task": "DSA-141",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor b8fa2ddc origin/v/5.0.0",
  "exit_code": 0,
  "sha": "958017f2",
  "external_origin": null
}
```
# DSA-141 — PR 238 merged, 2026-12-01
Pull request #238 (`docs/angular-package-decision`, head `b8fa2ddc`) was merged into `v/5.0.0` by helifiora on 2026-12-01 at
16:59 UTC, in `958017f2`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0), and the merge commit has exactly
the content that was reviewed: `git diff b8fa2ddc 958017f2` is empty. The pull request had no review and no comment.
## The proofs
The proofs of the head are in [proof-2026-12-01.md](proof-2026-12-01.md).
## The pipelines
At the time of this record: the Build job and the Storybook pipeline passed; the Test job was still pending. Its result is not
recorded here.
## What stays open
`npm run test:spelling` was not proved in full: cspell stalls on `design.md` on the machine that ran the proofs. The pipeline is
the place to confirm it; a failure there opens a new task. The exception of the dictionary of the proof app goes in
`scripts/naming-exceptions.json` (P146 item 14), and DSA-155, which says `scripts/language-exceptions.json`, must follow it.
