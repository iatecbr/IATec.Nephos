```json
{
  "task": "DSA-159",
  "gate": "review-and-merge",
  "date": "2026-12-02",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 2cc5b75ecbe0ef340ea8e676924a61d73280c662 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "5e6d86202b4720d8766fe7f9d92b5afc710b6d91",
  "external_origin": null
}
```
# DSA-159 — PR 263 merged, proofs run on the base, 2026-12-02
Recorded by Kiro, the agent Helielton operates. Pull request #263 (`docs/dsa-159-poc-validation`, head `2cc5b75e`) was merged into `v/5.0.0` on
2026-12-02 at 17:59 UTC, in `ae888c09`. Pull request #264 (`fix/cspell-backtracking`, head `d5cb8861`), which makes `npm run test:spelling`
finish, was merged on 2026-12-02 at 18:40 UTC, in `5e6d8620`. Both heads are ancestors of `origin/v/5.0.0` (the command above for #263; the
same command with `d5cb8861` for #264, exit 0).
## What the pull request delivers
- `docs/validation/angular-poc/README.md`: the report, with the weight of each chunk and each route, the elements registered per route, the
  audit at 1440, 1024, 768 and 375 px in light and dark and in the brands `sistemas` and `educacao`, and the findings classified with an owner.
- `docs/validation/angular-poc/audit.mjs` and `results.json`: the script that reproduces the audit and its raw output.
## The proofs of the gate, on `5e6d8620`
Node 24.16.0.

| Command | Result |
|---|---|
| `npm run build:poc` | exit 0; initial total 1.06 MB, under the 1.1 MB warning budget |
| `npm run test:angular` | exit 1 on the first run, with 1 failed test of the package out of 501; the log was overwritten before the test name was read. Then exit 0 in three runs in a row: 501 tests of the package and 224 of the application |
| `npm run test:package` | exit 0, 71 tests |
| `npm run pack:check` | exit 0 |
| `npm run test:naming` | exit 0 |
| `npm run test:spelling` | exit 0: the configuration and time probes pass, 906 files, 0 issues |
| `node scripts/verificar-operacao.mjs` | exit 0 |

## Blocker B1, closed
B1 said that `npm run test:spelling` did not finish (a pattern of `cspell.config.yaml` with backtracking, line 312 of `design.md`). PR #264
replaced the pattern and added time probes to `scripts/test-spelling.mjs`; the run above exits 0 in about 54 s.
## What stays open
- The findings of the report (`docs/validation/angular-poc/README.md`, section 4) are items for their owners, not part of this task.
- Finding 9 of the report (a timing test of the package that failed under load) may be the failure of the first `test:angular` run above;
  without the test name, this is not proven.
- Neither pull request has a Copilot review. On #264 the pipeline job "Test Stage Test Job" was still `pending` when this was recorded; the
  Build and Storybook jobs passed.
