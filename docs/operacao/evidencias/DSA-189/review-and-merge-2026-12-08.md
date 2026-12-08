```json
{
  "task": "DSA-189",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "node scripts/generate-skill-references.mjs --check; npm run test:skills; node scripts/skill-evaluation.mjs; node scripts/verificar-operacao.mjs; npm run test:naming; npm run test:spelling",
  "exit_code": 0,
  "sha": "fd105cca69cb7a853fb1f28aefe0fcc745d3ede2",
  "external_origin": null
}
```
# Evidence — DSA-189, gate `review-and-merge`
Pull request #311 merged into `v/5.0.0` on 2026-12-08T14:02:31Z, merge commit `fd105cca69cb7a853fb1f28aefe0fcc745d3ede2`. The skill `nephos-screen-recipes` with its five recipes, the group `composition` of the scenarios and the test `scripts/skill-recipes.test.mjs` are in the base. On that commit, with a clean working tree, the six commands above exit 0 (`npm run test:skills` passes 137 tests). The agent run on the composition scenarios, 10 of 10, is in `docs/operacao/evidencias/DSA-189/agent-run-2026-12-08.md`. The two open points of the sheets (the action that navigates in `nph-action-result` against A13, and the placement of the filter bar, T-PD6) stay open and are written in the recipes.
