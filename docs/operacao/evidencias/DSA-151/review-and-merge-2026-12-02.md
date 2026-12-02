```json
{
  "task": "DSA-151",
  "gate": "review-and-merge",
  "date": "2026-12-02",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 425772ea9526eacb69568e13b096c8a87dd460a6 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "61c75beb15eb99b7b927b8e1217415b4dde9a011",
  "external_origin": null
}
```
# DSA-151 — PR 256 merged, 2026-12-02
Recorded by Kiro, the agent Helielton operates. Pull request #256 (`feat/angular-router-links`, head `425772ea`) was merged into `v/5.0.0` by
helifiora on 2026-12-02 at 11:58 UTC, in `61c75beb`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request delivers
- The entry point `@iatec/nephos-angular/router`: `withRouterIntegration()`, the `NphRouterLinks` directive and `injectRouterHref()`.
- The generator applies `NphRouterLinks` as a host directive to `nph-sidebar`, `nph-breadcrumb` and `nph-navigation-menu`; the tables use it by the
  `nphRouterLinks` attribute; `nph-file-upload-item` never has it. The generator writes `./router` in `exports`.
- `src/router-links.spec.ts` (33 tests, `RouterTestingHarness`): plain click; Control, Shift, Alt, Meta; middle and right button; `target`; external link;
  `mailto:`; `tel:`; `download`; disabled link; fragment of the same page; click already canceled; `<base href>`; `withHashLocation()`; no feature;
  hidden-level menu of the breadcrumb; link cell of a table; `nph-file-upload-item`; a guard that rejects and one that throws; `isActive()` against
  `RouterLinkActive`.
## The proofs run before the pull request was opened
All exit 0: `npm run test:angular` (452 tests in Chromium, the generator and package tests, the entry-points tests and `scripts/test-entry-points.mjs`),
`pack:check`, `typecheck`, `test:naming`, `verificar-operacao.mjs`, cspell of the files in its scope, `git diff --check`.
## What stays open
- Copilot was asked to review #256 and left no review and no thread.
- The result of the pipeline on the head is not recorded here.
- The cancelable `nph-navigate` event stays a pending item of the code owners (P146 item 8).
