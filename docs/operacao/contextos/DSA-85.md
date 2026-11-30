```json
{
  "task": "DSA-85",
  "worktree": "/home/helielton_fioramonte/Work/IATec.Nephos",
  "start_sha": "7617481a",
  "end_sha": "12cb55d1"
}
```
## Goal of this pass
Close the last row of the table: the `nph-command` panel opens at `command/offset-top` from the top of the window instead of centered (DSA-80 D-1, step 3 of "What is left").
## Sources opened
- `docs/operacao/tarefas/DSA-85.md`, `DSA-80.md` and the partial evidence of 2026-11-17
- `AGENTS.md`, `GOVERNANCA.md`, `contributing.md` and `docs/operacao/component-handoff.md`
- `fichas/nph-command.md`, `fichas/nph-dialog.md` and P123 in `docs/decisoes-tecnicas.md`
## Changes
- `nph-dialog`: a fourth option of P123, `top-offset`, off by default. The window sits at `inset-block-start: var(--nph-command-offset-top)`, its maximum height leaves `layout/margin-compact` to the bottom edge and the content area is a column. Not `offset-top`: `offsetTop` is a read-only property of every HTMLElement.
- `nph-command`: turns `top-offset` on; the surface shrinks, with its list, in the room below the offset.
- Tests, sheets, the Storybook dictionary in en, pt-BR and es, the metadata and the amendment to P123.
## Commands run
- `git checkout -b feat/dsa-85-command-offset-top origin/v/5.0.0`
- build:tokens, test:tokens, typecheck, test:i18n, test:naming, test:operacao, build-storybook, build:lib, test:package and `git diff --check` exit 0; cspell on the changed files finds nothing.
- `npm test`: one failure, `nph-sidebar.test.ts > token contract` (`--nph-sidebar-item-radius`), which fails the same way without this change (DSA-98, B2).
## Result
PR #221 open to `v/5.0.0`, Copilot review requested.
## Evidence
The gate `review-and-merge` passes after the merge of PR #221.
## Blocker
None.
## Next command
After the merge: `git merge-base --is-ancestor 12cb55d1 origin/v/5.0.0`, record the evidence and move this task to `done`.
