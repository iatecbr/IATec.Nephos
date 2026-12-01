```json
{
  "task": "DSA-138",
  "gate": "review-and-merge",
  "date": "2026-12-01",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor ef47d962 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "3e3f231e",
  "external_origin": null
}
```

# DSA-138 — PR 234 merged, 2026-12-01

Pull request #234 (`feat/behaviors-floating-helpers`, head `ef47d962`) was merged into `v/5.0.0` by helifiora on 2026-12-01
at 13:59 UTC, in `3e3f231e`, right after PR #233 (`94a0a17e`). The head is an ancestor of `origin/v/5.0.0` (command above,
exit 0). The merge commit differs from the head only by PR #233: `git diff ef47d962 3e3f231e`, without
`scripts/language-exceptions.json`, is empty. The pull request had no review thread and no comment.

## The proofs, on the merged base

From the root, on `3e3f231e`:

```text
npm run typecheck                   exit 0
npm run test:naming                 exit 0 (PR 233 recorded the DSA-133 words)
npm run test:operacao               exit 0
npm run test:i18n                   exit 0
node scripts/shard-rerun.mjs --self-test   exit 0
npm run build:lib                   exit 0
npm run test:package                exit 0
npm run pack:check                  exit 0
npx vitest run --project behaviors  70 passed
npx vitest run packages/behaviors   117 passed
```

The full suite on the head, before the merge, is in [migration-identical-2026-12-01.md](migration-identical-2026-12-01.md):
11755 tests, one failure, the `nph-sidebar` token contract of the baseline.

## The pipeline

Build 647528 of PR #233 ran the Test Job for 6 min 51 s: with `test:naming` passing, the job reached Vitest and failed
there. PR #234 failed in 1 min 8 s, because its branch did not have PR #233. The log needs a sign-in and was not read.

Run locally on `3e3f231e`, every step of the Test Job before Vitest exits 0, and the only test that fails is the `nph-sidebar`
token contract, alone and every time: it lists `--nph-sidebar-item-radius` among the custom properties `nph-sidebar.css`
must read, and DSA-126 moved the flyout option to `--nph-sidebar-flyout-item-radius`. `scripts/shard-rerun.mjs` fails the
step on any failed test that is not a network change, so that test is very likely what keeps the Test Job red. It is outside
this task: the test belongs to `nph-sidebar` and DSA-126.
