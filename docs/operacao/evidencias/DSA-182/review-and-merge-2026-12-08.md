```json
{
  "task": "DSA-182",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "npm run test:skills; node scripts/generate-skill-references.mjs --check; npm run test:tokens; node scripts/verificar-operacao.mjs; npm run test:naming; npm run test:spelling; npm run test:i18n; git diff --check",
  "exit_code": 0,
  "sha": "54bd567625e759c0e57e9258bef6bcaf38ee879d",
  "external_origin": null
}
```
# Evidence — DSA-182, gate `review-and-merge`
Pull request #307 merged into `v/5.0.0` on 2026-12-08T11:53:19Z, merge commit `54bd567625e759c0e57e9258bef6bcaf38ee879d`. The token and foundation reference is generated into `skills/nephos-design-contract/references/tokens/` (85 groups of semantic tokens, `not-consumable.md` and `index.md`) from the token sources and the header of `design.md`, by the same generator as DSA-181. `--check` exits 0 on the committed files; the tests prove it exits 1 when a token is renamed in the sources, when an entry of the header describes no token, and when a text written by hand under `skills/` names a token that does not exist. `npm run test:tokens` stays green. Every command ran from the root on that commit with a clean working tree, all with exit 0. Not run: `npm test` and the tests of the framework packages, which this change does not touch.
