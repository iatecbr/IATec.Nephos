```json
{
  "task": "DSA-135",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 01f56063 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "628755ca",
  "external_origin": null
}
```

# DSA-135 — PR 2 merged, 2026-12-01

Pull request #230 (`feat/behaviors-collection-navigation`, head `01f56063`) was merged into `v/5.0.0` by helifiora on
2026-12-01 at 11:32 UTC, in `628755ca`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0), and the merge
commit has exactly the content that was tested: `git diff 01f56063 628755ca` is empty. The pull request had no review thread.

## The proofs, on the merged base

From the root, on `628755ca`:

```text
npm run typecheck                   exit 0
npm run test:operacao               exit 0
npm run test:i18n                   exit 0
npm run build:lib                   exit 0
npm run test:package                exit 0
npm run pack:check                  exit 0
npx vitest run --project behaviors  62 passed
npm run test:naming                 exit 1: 22 Portuguese words, all in DSA-133 (tarefas/DSA-133.md and its evidence)
```

The full suite on the head `01f56063`, before the merge: 11721 tests, 11719 passed. The two that failed are in
[migration-identical-2026-11-30.md](migration-identical-2026-11-30.md): the `nph-sidebar` token contract, already failing
in the baseline, and one `nph-menubar` test that waits on real time and passes alone.

## What did not pass, and why it is not this task

- `npm run test:naming` fails on the files of `DSA-133`, which are in the base: it failed the same way at `8ef54ddf`,
  before any file of this task. This task adds no word in Portuguese.
- `npm run test:spelling` does not finish: cspell does not end on `design.md`, which this task does not touch. Every file
  this task adds or changes passes cspell.
- The pipeline of the pull request: the Build stage and the Storybook build were green, the Test stage was red. The Build
  stage runs `npm ci`, `build:lib`, `test:package` and `pack:check`. The Test stage runs `test:naming`, which fails on the
  base. The log of the Test stage was not readable from here, so the cause is inferred, not read: the pull request #229, which
  only adds documentation, had the same red.

The two pull requests were approved and merged by helifiora; Copilot's review request was made with
`gh pr edit <n> --add-reviewer @copilot` and GitHub did not list it as a pending reviewer.

## The result

`packages/behaviors` exists with `src/core`, `src/dom` and `src/testing` and no `lit`; the thirteen components use it; the
Lit adapter is in `packages/web-components/src/components/controllers/`; `dist/` names no behaviors module; the public
members of the declarations and `custom-elements.json` match the baseline, and the tarball gains one file,
`dist/controllers/tab-stops.d.ts`. `DSA-136` and `DSA-137` come with it.
