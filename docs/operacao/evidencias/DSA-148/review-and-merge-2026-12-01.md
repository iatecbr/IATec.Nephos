```json
{
  "task": "DSA-148",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor cbd37e96b3fae83efd63e34d2d823911a776b482 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "1073763234b6a42133d94da22c505fa6740e2a7e",
  "external_origin": null
}
```
# DSA-148 — PR 254 merged, 2026-12-01
Recorded by Kiro, the agent Helielton operates. Pull request #254 (`feat/angular-form-controls-generator`, head `cbd37e96`) was merged into
`v/5.0.0` in `10737632`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request delivers
The generator writes, in the entry point of each element of kind `value`, `checked` or `group` of `scripts/form-controls.json`, a
`Nph<Element>ControlDirective` (the radios: `NphRadioGroupDirective`), and gives the plain directive the complement of its selector. The amendment
of 01/12/2026 (DSA-148) to P146 in `docs/decisoes-tecnicas.md` closes the four decisions DSA-144 left open.
## The proofs run before the pull request was opened
All exit 0: `npm run test:angular` (417 tests in Chromium, 273 of them generated from the table, 70 of the generator and the package, 13 wrong bindings the
compiler refuses, the production build driven with `formField`, `formControl`, `formControlName` and `ngModel`), `generate:check`, `build:angular`,
`typecheck`, `test:naming`, `test:operacao`, cspell of the changed files, `git diff --check`. Two manual mutations (no `touch`; writing `invalid`) made the
tests fail.
## What stays open
- Copilot was asked to review #254; its review is not recorded here.
- The pipeline result of the merged head is not recorded here.
- `npm run test:spelling` over the whole repository did not finish in 10 minutes and was not run to the end.
