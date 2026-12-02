```json
{
  "task": "DSA-149",
  "gate": "review-and-merge",
  "date": "2026-12-02",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 7724b74c1bd2e5c11a08fec9ea54b22566aa4ebd origin/v/5.0.0",
  "exit_code": 0,
  "sha": "22c0106421d800d1f00124709c30a52a8c60ec1c",
  "external_origin": null
}
```
# DSA-149 — PR 255 merged, 2026-12-02
Recorded by Kiro, the agent Helielton operates. Pull request #255 (`feat/angular-entry-points`, head `7724b74c`) was merged into `v/5.0.0` by
helifiora on 2026-12-02 at 11:42 UTC, in `22c01064`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request delivers
- One entry point per element of the manifest, `@iatec/nephos-angular/<tag>`, declared in the `exports` field of `packages/angular/package.json`, which the
  generator writes; a primary entry point that registers no element.
- `sideEffects: ["./fesm2022/iatec-nephos-angular-nph-*.mjs"]`, the inputs, models and outputs typed by name, `pack:check` (`publint --strict` and `attw`) on
  the output folder, and the guide of `@defer` with the warning on `routerLink` in `packages/angular/README.md`.
- The amendment of 02/12/2026 (DSA-149) to P146 in `docs/decisoes-tecnicas.md`.
## The proofs run before the pull request was opened
All exit 0: `npm run test:angular` (419 tests in Chromium, 72 of the generator and the package, 6 of the output folder in `scripts/entry-points.test.mjs`, and
`scripts/test-entry-points.mjs`: a production build of a fixture registers on load only `nph-badge`, `nph-button` and what the button composes, `nph-input` after
a route with `loadComponent`, `nph-textarea` after a `@defer` block, each from its own chunk, `nph-dialog` named as a type only is not registered, and no bundle
carries Lexical), `generate:check`, `pack:check`, `pack:dry`, `typecheck`, `test:naming`, `test:operacao`, cspell of the files in its scope, `git diff --check`.
With `sideEffects: false` in the output folder, `scripts/test-entry-points.mjs` failed: a bare import of `nph-badge` registered nothing.
## What stays open
- Copilot was asked to review #255 and left no review and no thread.
- Build 648680 on the head: the Build job and the Storybook pipeline (648681) passed; the Test job, where `test:angular` and `scripts/test-entry-points.mjs`
  run in the pipeline for the first time, was still running when this was recorded. Its result is not recorded here.
