```json
{
  "task": "DSA-153",
  "gate": "review-and-merge",
  "date": "2026-12-02",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor f3e9c55c1f86a5529687ef27b830975a48cc1cb6 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "d1d246497d57a25138e2dae9e5f988a3e08d1af4",
  "external_origin": null
}
```
# DSA-153 — PR 258 merged, 2026-12-02
Recorded by Kiro, the agent Helielton operates. Pull request #258 (`feat/angular-dialogs`, head `f3e9c55c`) was merged into `v/5.0.0` by helifiora on 2026-12-02 at 12:33 UTC, in `d1d24649`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request delivers
- The entry point `@iatec/nephos-angular/dialog`: `NphDialogController` (`create`, `dismiss`, `getTop`, `closeAll`, `opened`, `afterAllClosed`), `NphDialogOverlay` (`present`, `dismiss`, `onWillDismiss`, `onDidDismiss`, `afterClosed`, `state`), `withDialogDefaults`, `NPH_DIALOG_DATA`, `injectNphDialogOverlay()` and the directives `nphDialogFooter` (rendered with `DomPortalOutlet`) and `nphDialogClose`.
- `canDismiss` cancels `nph-close` on the spot and the controller closes by code when the answer is yes; `dismiss()` never asks.
- `src/dialog.spec.ts` (27 tests): close by a real Escape, the close button and a real click on the veil (only with `closeOnBackdrop`); `canDismiss` false and asynchronous; a non-cancelable Escape; the focus on the first field and back on the trigger; the footer in its slot, the secondary button first; `data` and `role`; `closeAll`; the removal after the exit and with reduced motion; the warning of a second dialog; a destroyed injector closing the dialog.
## The proofs run before the pull request was opened
All exit 0: `npm run test:angular` (501 tests after the merge of `v/5.0.0`), `pack:check`, `typecheck`, `test:naming`, `verificar-operacao.mjs`, cspell of the files in its scope, `git diff --check`.
## What stays open
- Copilot was asked to review #258 and left no review and no thread.
- The result of the pipeline on the head is not recorded here.
- The event of DSA-142 (end of the entry and of the exit of `nph-dialog`) does not exist yet, so `onDidDismiss` waits for the exit duration read from the public tokens.
- The warning of a second dialog comes from the controller, because the warning of the component needs `import.meta.env` and an Angular build does not set it.
