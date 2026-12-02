```json
{
  "task": "DSA-155",
  "gate": "review-and-merge",
  "date": "2026-12-02",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor e739d62681fd90bd29a20cd9000fd4b0f7d0ef6c origin/v/5.0.0",
  "exit_code": 0,
  "sha": "516164635206d1ddbe79b22a6bee5ea7a20f923a",
  "external_origin": null
}
```
# DSA-155 — PR 259 merged, 2026-12-02
Recorded by Kiro, the agent Helielton operates. Pull request #259 (`feat/angular-poc-shell`, head `e739d626`) was merged into `v/5.0.0` on 2026-12-02 at 13:35 UTC, in `51616463`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What the pull request delivers
- `apps/angular-poc`: the private Angular application with the shell (sidebar, header, breadcrumb, command search, user menu), the three lazy routes, the dictionary of the interface texts in Portuguese and the root scripts `start:poc` and `build:poc`.
## Proofs run on the merged head
`npm run build:poc`, `npm run test:naming` and `node scripts/verificar-operacao.mjs` exit 0.
## What stays open
- The pull request has no Copilot review and no thread.
- The result of the pipeline on the head is not recorded here.
