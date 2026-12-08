```json
{
  "task": "DSA-181",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "npm run test:skills; node scripts/generate-skill-references.mjs --check; node scripts/verificar-operacao.mjs; npm run test:naming; npm run test:spelling; git diff --check",
  "exit_code": 0,
  "sha": "202c22a576fc2cc984aaf88a627b5306a911d92e",
  "external_origin": null
}
```
# Evidence — DSA-181, gate `review-and-merge`
Pull request #306 merged into `v/5.0.0` on 2026-12-08T11:36:15Z, merge commit `202c22a576fc2cc984aaf88a627b5306a911d92e`. The generator, its `--check` mode and its 25 integrity tests are in the base; `--check` writes nothing and exits 0 on the 86 committed files (68 components, 17 blocks, the index), and the tests prove it exits 1 when a sheet changes without regenerating and when a tag is removed. Every command ran from the root on that commit with a clean working tree, all with exit 0.
