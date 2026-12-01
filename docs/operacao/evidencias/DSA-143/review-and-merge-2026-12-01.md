```json
{
  "task": "DSA-143",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor e0787851 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "dfcd4cc0",
  "external_origin": null
}
```
# DSA-143 — PR 239 merged, 2026-12-01
Recorded by Kiro, the agent Helielton operates. Pull request #239 (`feat/angular-package-empty`, head `e0787851`) was merged into
`v/5.0.0` by helifiora on 2026-12-01 at 17:25 UTC, in `dfcd4cc0`. The head is an ancestor of `origin/v/5.0.0` (command above, exit
0), and the merge carries the reviewed code unchanged: `git diff e0787851 dfcd4cc0` touches no file under `packages/`, nor
`azure-pipelines.yml`, `package.json` or `package-lock.json`; it only brings the task DSA-161, which was already in the base.
## The proofs
The proofs of the head are in [proof-2026-12-01.md](proof-2026-12-01.md).
## The pipeline
- Build 647821, on the head of #239: the Build job and the Storybook pipeline passed; the Test job failed. The cause was not the
  Angular package: `npm run test:naming`, which runs before it in the same job, failed on the Portuguese quotes of
  `docs/operacao/tarefas/DSA-161.md` and its evidence (commit `b523b3e7`, already in the base), with no exception recorded.
- Build 647918, on the head of #240 (the exceptions of DSA-161): the Test job failed again, now on the quotes of DSA-162
  (commit `eac8892f`, pushed before that merge).
- Build 647936, on the head of #241 (`9546ae96`, the exceptions of DSA-162, over `d158d563`, which contains `dfcd4cc0`): every
  job passed, the Test job included, with its step "Angular package (build, test, pack)": `npm run build:angular`,
  `npm run test:angular` in the private network namespace, `npm run pack:dry -w @iatec/nephos-angular`, `npm ls typescript` and
  `ng version`. #241 was merged on 2026-12-01 at 18:39 UTC, in `b2aa67c6`.
## What stays open
- The base after `b2aa67c6` fails `npm run test:naming` again, on the quotes of DSA-163 (commit `a4092a75`). Pull request #242
  records those exceptions. It does not touch the Angular package.
- `npm run test:spelling` in full was not proved on the machine that ran the proofs: cspell stalls on `design.md`. The pipeline
  does not run it.
