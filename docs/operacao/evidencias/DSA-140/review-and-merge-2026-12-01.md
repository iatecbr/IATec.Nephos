```json
{
  "task": "DSA-140",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 20e03fca origin/v/5.0.0",
  "exit_code": 0,
  "sha": "0148b393",
  "external_origin": null
}
```
# DSA-140 — PR 237 merged, 2026-12-01
Pull request #237 (`chore/typescript-6-root`, head `20e03fca`) was merged into `v/5.0.0` by helifiora on 2026-12-01 at 16:43 UTC,
in `0148b393`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0), and the merge commit has exactly the content
that was reviewed: `git diff 20e03fca 0148b393` is empty. The pull request had no review and no comment.
## The proofs
The proofs of the head are in [typescript-6-proof-2026-12-01.md](typescript-6-proof-2026-12-01.md): the typecheck, the tests, the
package build, the tarball and the other commands of the gate, all exit 0 from the root.
## The pipelines
At the time of this record, on the pull request: the Build job and the Storybook pipeline passed; the Test job was still
pending. Its result is not recorded here.
## What stays open
`npm run test:spelling` was not proved. cspell stalls on `design.md` on the machine that ran the proofs, and without that file it
reports findings in files this task does not touch (see the proof file). The Test job and the spelling proof on the pipeline
are the places to confirm it; a failure there opens a new task, it does not reopen this one.
