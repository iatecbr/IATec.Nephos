```json
{
  "task": "DSA-168",
  "gate": "review-and-merge",
  "date": "2026-12-03",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 675225ee origin/v/5.0.0",
  "exit_code": 0,
  "sha": "bc204730",
  "external_origin": null
}
```
# DSA-168 — PR 270 merged, 2026-12-03
Pull request #270 (`feat/react-package`, head `675225ee`) was merged into `v/5.0.0` by helifiora on 2026-12-03 at 13:45 UTC, in
`bc204730`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0). The merge commit also carries one later commit of the
base, `70feb175` (the documentation of DSA-142 and DSA-166 accepted), which the pull request did not change. The pull request had no
review and no comment: the Copilot review that `AGENTS.md` asks for was requested with `gh pr edit 270 --add-reviewer @copilot` and with
the API, and GitHub never listed it.
## The proofs on the merge commit
Run from the root on `bc204730` after `npm install`:
- `npm run generate:wrappers:check`: Angular 74 files and React 73 files up to date.
- `npm run test:react`: 14 tests in Node and 231 in Chromium, no failure.
- `npm run typecheck`, `npm run test:i18n` and `node scripts/verificar-operacao.mjs`: exit 0.
- Before the merge, on the head: `npm run test -w @iatec/nephos-angular` (501 tests, `ng build` and entry points), the component suite
  (`unit` and `behaviors`, 11147 tests), `npm run test:tokens`, `node scripts/version-lockstep.mjs --check`, the build of `apps/react-poc`
  and a Playwright run of the proof app, all with no failure.
## The pipelines
Build job and Storybook pipeline passed. The Test job **failed** in 53 seconds, in the step "Typecheck and repository checks", which runs
`npm run test:naming` and `npm run test:spelling` under `set -e`. The two fail on the base, in files this pull request does not touch:
`docs/operacao/tarefas/DSA-167.md` and `docs/operacao/evidencias/DSA-167/figma-docs-accepted-2026-12-02.md`, from `69f6998a` (the task
of the action result block, pushed directly). The naming proof lists 29 words and the spelling proof 16, all in those two files. Because
the step stopped there, the steps after it did not run in that job: the component tests, the Angular package and the React package with
its proof app. Their result is the local one above, not the pipeline's.
## What stays open
The owner of the other `DSA-167` has to put the Portuguese text of those two files between backticks or record the exception. Until then
the Test job fails for every pull request, and the pipeline does not prove the React package. When it passes, the first run of
`npm run generate:check -w @iatec/nephos-react` and `npm run test:react` in the pipeline is the confirmation to read.
