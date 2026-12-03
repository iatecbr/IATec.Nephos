```json
{
  "task": "DSA-166",
  "gate": "review-and-merge",
  "date": "2026-12-03",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 3ae6ccee origin/v/5.0.0",
  "exit_code": 0,
  "sha": "11f41fd8",
  "external_origin": null
}
```
# DSA-166 — PR 274 merged, 2026-12-03
Pull request #274 (`feat/dsa-166-button-slot-text`, head `3ae6ccee`) was merged into `v/5.0.0` by helifiora on 2026-12-03 at 17:00 UTC, in
`11f41fd8`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The text of `nph-button` is its content, in the default slot, and names the button (P149, amends P68). The consumers of the repository, the
docs, the dictionaries, the sheet, the Metadata and the proof apps changed with it. The head was the merge of `origin/v/5.0.0` after PR 273,
which resolved the table of `docs/decisoes-tecnicas.md` with P148 before P149.
## What stays open
PD1, the fate of the `text` property, is not answered. The code follows its recommendation: the property stays for one release candidate as
the fallback of the slot, with `console.error` in development. The description of PR 274 said PD1 stays open until Helielton answers, so the
merge is not taken as the answer. Removing the property, if that is the answer, is its own task.
## The proofs on the merge commit
Run from the root on `11f41fd8`, the merge of PR 274, which also holds the merge of PR 273 (`c052132e`), with the Vite caches of the Angular
package and of the Angular proof app cleared first:
- `npx vitest run` (the `unit`, `behaviors` and `storybook` projects): 273 files, 11804 tests, no failure.
- `npm run test:angular`: 501 tests in the Angular package and 224 in the proof app, no failure.
- `npm run test:react`: 231 tests, no failure. The build of `apps/react-poc` and `npm run build:poc`: exit 0.
- `npm run generate:wrappers:check`: Angular 74 files and React 73 files up to date.
- `npm run typecheck`, `npm run test:i18n`, `npm run test:package`, `npm run pack:check` and `node scripts/verificar-operacao.mjs`: exit 0.
- `npm run test:naming` and `npm run test:spelling`: exit 1, only in `docs/operacao/tarefas/DSA-167.md` (21 names) and
  `docs/operacao/evidencias/DSA-167/figma-docs-accepted-2026-12-02.md` (8 names), files this pull request does not touch, as in DSA-168.
## The pipelines
The Build job and the Storybook pipeline passed. The Test job failed (40 s, build 650608) in the step "Typecheck and repository checks" (log
18, read on 2026-12-03 through the Azure DevOps API). `npm run typecheck` passed, and `npm run test:naming` stopped the step under
`set -e`: 29 Portuguese words, all in `docs/operacao/tarefas/DSA-167.md` (21) and
`docs/operacao/evidencias/DSA-167/figma-docs-accepted-2026-12-02.md` (8), and none in a file of this pull request. `npm run test:spelling`
and the steps after the failed one did not run in the pipeline; their result is the local one above.
## Review
The pull request had no review and no comment. The Copilot review was requested with `gh pr edit 274 --add-reviewer @copilot` and with
the API, and GitHub never listed it, as in PR 270.
