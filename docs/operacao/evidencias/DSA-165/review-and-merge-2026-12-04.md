```json
{
  "task": "DSA-165",
  "gate": "review-and-merge",
  "date": "2026-12-04",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 5209d5180219aa216ffeb9e7b3bd7eff175dc8ff origin/v/5.0.0",
  "exit_code": 0,
  "sha": "abed37e3",
  "external_origin": null
}
```
# DSA-165 — PR 284 merged, 2026-12-04
Recorded by Kiro, the agent Helielton operates. Pull request #284 was merged into `v/5.0.0` by helifiora on 2026-12-04 at 12:19 UTC, in `abed37e3`. It brought the element `nph-footer-action-bar`, its stories, test, the Angular and React wrappers and the spec `fichas/blocos/footer-action-bar.md`. The head `5209d518` is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## The proofs, on the head of the pull request
Before the merge, on the head of the branch after merging `origin/v/5.0.0` into it, these passed: the full `npx vitest run` (unit and storybook projects), `npm run typecheck`, `npm run test:naming`, `npm run test:i18n`, `npm run test:operacao`, `npm run test:spelling`, `npm run test:angular`, `npm run test:react` and `npm run generate:wrappers:check`. They were not run again on the merge commit `abed37e3`, and the pipeline result of the pull request was not read from this machine.
## Left open
F-PD1 to F-PD5 and F-PD8 to F-PD10 keep the provisional behavior of the task; the decider is helielton.
