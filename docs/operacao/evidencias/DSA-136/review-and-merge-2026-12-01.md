```json
{
  "task": "DSA-136",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 13a9350e origin/v/5.0.0",
  "exit_code": 0,
  "sha": "8e629233",
  "external_origin": null
}
```

# DSA-136 — PR 232 merged, 2026-12-01

Pull request #232 (`feat/behaviors-floating-layer`, head `13a9350e`) was merged into `v/5.0.0` by helifiora on 2026-12-01 at
13:20 UTC, in `8e629233`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0), and the merge commit has
exactly the content that was reviewed: `git diff 13a9350e 8e629233` is empty. The pull request had no review thread and no
comment.

## The proofs, on the merged base

From the root, on `8e629233`:

```text
npm run typecheck                   exit 0
npm run test:i18n                   exit 0
npm run build:lib                   exit 0
npm run test:package                exit 0
npm run pack:check                  exit 0
npx vitest run --project behaviors  62 passed
npx vitest run packages/behaviors   106 passed
npm run test:naming                 exit 1: 22 Portuguese words, all in DSA-133 (tarefas/DSA-133.md and its evidence)
```

`npm run test:operacao` is recorded with the closing of the task. The full suite, run on `12d1a6f5` before the merge, is in
[migration-identical-2026-12-01.md](migration-identical-2026-12-01.md): 11734 tests, 11733 passed, and the one that failed is
the `nph-sidebar` token contract that already failed in the [baseline](baseline-2026-12-01.md). The head `13a9350e` differs from
`12d1a6f5` only in `docs/operacao/tarefas/DSA-136.md`.

## What did not pass, and why it is not this task

- `npm run test:naming` fails on the 22 Portuguese words of DSA-133, as it did before this task. This task adds none.
- `npm run test:spelling` over the whole repository did not finish on the machine of the run. `cspell` over every file this
  task adds or changes exits 0. The fail on `design.md` that DSA-135 recorded is outside this task.
- `npm ci` from scratch was not run; `package-lock.json` was changed by `npm install` of `@floating-ui/dom` and the build,
  package and pack proofs above ran on it.
- The pipelines of the pull request, build 647469: the Build Job and the Storybook pipeline passed; the Test Job failed after
  1 min 11 s. Its log needs a sign-in and was not read. The Test Job runs `npm run test:naming` under `set -euo pipefail`
  before Vitest, and that proof fails on the DSA-133 words, so the failure is most likely there, as on PR 229 and PR 230 of
  DSA-135, which failed the same job. If so, the pipeline stopped before the tests: the proof of the suite is the local run
  in [migration-identical-2026-12-01.md](migration-identical-2026-12-01.md), not the pipeline.

## Left for the design owner

The differences the floating copies keep as options (Escape stacked or captured, the press outside, `inert` while leaving,
the fallback sides, `fit`, `padding`, `visibleFor`) and the five differences found while measuring are listed in
[migration-identical-2026-12-01.md](migration-identical-2026-12-01.md). `DSA-137` covers only the collection navigation and
is closed; recording the floating ones needs a task of its own, which was not opened because opening it is a decision of
Indiane or Helielton.
