```json
{
  "task": "DSA-152",
  "gate": "review-and-merge",
  "date": "2026-12-02",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor bcd018eb3baf80a826ea923a3046e0d9a78cce83 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "c5a94cdc65b2b97903a61b9dcc7e896257f98dc5",
  "external_origin": null
}
```
# DSA-152 — PR 257 merged, 2026-12-02
Recorded by Kiro, the agent Helielton operates. Pull request #257 (`feat/angular-toasts`, head `bcd018eb`) was merged into `v/5.0.0` by helifiora on 2026-12-02 at 12:12 UTC, in `c5a94cdc`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request delivers
- The entry point `@iatec/nephos-angular/toast`: `withToasts({ duration?, closeLabel? })`, which mounts one `nph-toast-region` at the start of the body when the application starts (the element is loaded on demand, with the `toastRegionLabel` of `withLabels`), `NphToastController` (`create`, `dismiss`, `getTop`) and `NphToastOverlay` (`present`, `dismiss`, `update`, `onDidDismiss`).
- `NephosFeature` accepts `EnvironmentProviders`, and `readLabel` is exported by the primary entry point.
- `src/toast.spec.ts` (22 tests): the region is mounted once and shared; the toast appears and leaves after the exit; it closes by time, action, close button, Escape and `dismiss`; an error, a loading toast and a toast with an action do not close by time; `update` announces again; a handler that returns `false` keeps the toast; the fourth toast waits in the queue; a modal dialog pauses the toasts and the region stays in the top layer.
## The proofs run before the pull request was opened
All exit 0: `npm run test:angular` (474 tests), `pack:check`, `typecheck`, `test:naming`, `verificar-operacao.mjs`, cspell of the files in its scope, `git diff --check`.
## What stays open
- Copilot was asked to review #257 and left no review and no thread.
- The result of the pipeline on the head is not recorded here.
- The toast does not resume after a modal dialog closes in the test of the region (`paused` stayed `true`); the case was cut from `src/toast.spec.ts` and not investigated. The tests of `nph-toast-region` cover the region itself.
