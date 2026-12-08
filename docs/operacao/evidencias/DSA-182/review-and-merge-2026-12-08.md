```json
{
  "task": "DSA-182",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "node scripts/generate-skill-references.mjs --check; npm run test:skills; npm run test:tokens; node scripts/verificar-operacao.mjs; npm run test:naming; npm run test:spelling; git diff --check",
  "exit_code": 0,
  "sha": "54bd567625e759c0e57e9258bef6bcaf38ee879d",
  "external_origin": null
}
```
# Evidence — DSA-182, gate `review-and-merge`
Pull request #307 merged into `v/5.0.0` on 2026-12-08T11:53:19Z, merge commit `54bd567625e759c0e57e9258bef6bcaf38ee879d`. The token reference is generated from the token sources and the header of `design.md`, `--check` exits 0 and the tests prove it fails when a token is renamed. The commands ran from the root on `ac335013e4881b3979ef53f0c58396a659166483`, the head of `v/5.0.0` after the merge of #309 (later than the merge commit of this task, which they include), with a clean working tree, all with exit 0. This record was written after the fact, in the same pass as the closing of DSA-184 and DSA-185.
