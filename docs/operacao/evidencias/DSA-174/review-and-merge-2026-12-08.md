```json
{
  "task": "DSA-174",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 20924d6b origin/v/5.0.0",
  "exit_code": 0,
  "sha": "43c464ff",
  "external_origin": null
}
```
# DSA-174 — PR 302 merged, 2026-12-08
Pull request #302 (`feat/dsa-174-document-viewer`, head `20924d6b`) was merged into `v/5.0.0` on 2026-12-08 at 10:33 UTC, in `43c464ff`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-document-viewer` in `packages/web-components/src/blocs/nph-document-viewer/` (element, CSS, demo, stories and test), its generated wrappers, and the spec `fichas/blocos/document-viewer.md`.
## What stays open
DP-DV1 to DP-DV12 and DP-DV14 are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. No Copilot review is recorded on the pull request.
## The proofs
`test:operacao` and `test:naming`, run from the root after this record.
