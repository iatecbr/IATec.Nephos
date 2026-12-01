```json
{
  "task": "DSA-144",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 8764e476410ed50cf92ee1645e1afb422e6629e2 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "f3ffb564a0389d7d1b6554c5cb7d6a02933afc15",
  "external_origin": null
}
```
# DSA-144 — PR 253 merged, 2026-12-01
Recorded by Kiro, the agent Helielton operates. Pull request #253 (`feat/angular-form-controls-spike`, head `8764e47`) was merged into
`v/5.0.0` by helifiora on 2026-12-01 at 22:20 UTC, in `f3ffb564`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request delivers
The spike with its tests, the table of answers in [spike-2026-12-01.md](spike-2026-12-01.md) (every question has a test name) and the amendment
of 01/12/2026 to P146 in `docs/decisoes-tecnicas.md`: controls only, with no accessor. The proofs run before the pull request was opened
(all exit 0): `npm test -w @iatec/nephos-angular` (125 tests in Chromium, 10 wrong bindings that fail to compile, 32 tests of the generator and
the package), `scripts/test-production-forms.mjs`, `generate:check`, `build:angular`, `typecheck`, `test:naming`, `test:operacao`, cspell, `git diff --check`.
## The pipeline
Build 648335 on the head: the Build job and the Storybook pipeline (648336) passed; the Test job was still running when the pull request was merged.
Its result is not recorded here, and `scripts/test-production-forms.mjs` runs in it for the first time, inside the private network namespace.
## What stays open
- Copilot was asked to review #253 and left no review and no thread.
- The decisions left to DSA-148 are listed in the spike evidence: the bounds `min` and `max` of the slider and the date picker, the range slider directive, the name of the radio group directive.
