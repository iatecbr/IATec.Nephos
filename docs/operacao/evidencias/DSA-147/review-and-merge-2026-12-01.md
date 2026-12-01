```json
{
  "task": "DSA-147",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor a844413129d3fbc869375a228f70af4d4401ca01 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "1058f35c9758c7e0167065d4bc42e50ed86adce5",
  "external_origin": null
}
```
# DSA-147 — PR 252 merged, 2026-12-01
Recorded by Kiro, the agent Helielton operates. Pull request #252 (`feat/angular-all-directives`, head `a844413`) was merged into
`v/5.0.0` by helifiora on 2026-12-01 at 21:59 UTC, in `1058f35c`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request proved
Run on the head before the pull request was opened, all with exit 0: `npm run generate:check -w @iatec/nephos-angular`;
`npm test -w @iatec/nephos-angular` (32 tests of the generator and the package, 8 wrong bindings that fail to compile as expected, 102 tests in
Chromium); `npm run build:angular`; `npm run typecheck`; `npm run test:naming`; `cspell` on `packages/angular`; `git diff --check`.
- Every element of the manifest has a generated directive (70 at the time), and `package.test.mjs` fails on a missing one, on an extra one and on a
  committed file that differs from the output.
- `src/elements.spec.ts`, generated, binds every input and output of every element with no schema and finds the directive.
- `[for]` reaches `nph-label` and `nph-tooltip`, `[readonly]` reaches `nph-chip`; `[htmlFor]` and `[readOnly]` fail to compile.
- `nph-card` (clickable) and `nph-hover-card` take the native `routerLink` and `routerLinkActive`: the `href` is written, the click on the `a` of the
  shadow root navigates with no reload and the host gets the class; a card with no `routerLink` is left alone.
## The pipeline
Build 648308 on the head: the Build job, the Test job (15m31s) and the Storybook pipeline (648309) passed. The Test job was still running when the
pull request was merged, and finished green afterwards (checked on 2026-12-01).
## What stays open
- Copilot was asked to review #252 and left no review and no thread before the merge.
- `nph-filter-click` of `nph-scheduler` is typed `CustomEvent<null>`, because the source fires it with `{}` and no type argument.
