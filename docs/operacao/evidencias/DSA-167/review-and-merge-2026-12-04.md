```json
{
  "task": "DSA-167",
  "gate": "review-and-merge",
  "date": "2026-12-04",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 76ffde1a0eeaadab7727e7c4269560146d1ae04c origin/v/5.0.0",
  "exit_code": 0,
  "sha": "877e4b6e",
  "external_origin": null
}
```
# DSA-167 — PR 285 merged, 2026-12-04
Recorded by Kiro, the agent Helielton operates. Pull request #285 was merged into `v/5.0.0` by helifiora on 2026-12-04 at 12:38 UTC, in `877e4b6e`. It brought the element `nph-action-result`, its stories, test, the Angular and React wrappers and the spec `fichas/blocos/action-result.md`. The head `76ffde1a` is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## The proofs, on the head of the pull request
Before the merge, on the head of the branch after merging `origin/v/5.0.0` into it, these passed: the full `npx vitest run` (unit and storybook projects), `npm run typecheck`, `npm run test:naming`, `npm run test:i18n`, `npm run test:operacao`, `npm run test:spelling`, `npm run test:angular`, `npm run test:react` and `npm run generate:wrappers:check`. They were not run again on the merge commit `877e4b6e`, and the pipeline result of the pull request was not read from this machine.
## Left open
R-PD11, R-PD13, R-PD19, R-PD20, R-PD22, R-PD23, R-PD24, R-PD27 and R-PD28 keep the provisional behavior of the task; the decider is helielton.
