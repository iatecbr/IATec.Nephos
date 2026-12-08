```json
{
  "task": "DSA-186",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "node scripts/generate-skill-references.mjs --check; npm run test:skills; node scripts/skill-evaluation.mjs; npm run generate:wrappers:check; npm run test:angular; node scripts/verificar-operacao.mjs; npm run test:spelling; git diff --check",
  "exit_code": 0,
  "sha": "44ab1051d1e4241ba8058975ad59b6b7460917bd",
  "external_origin": null
}
```
# Evidence — DSA-186, gate `review-and-merge`
Pull request #310 merged into `v/5.0.0` on 2026-12-08T13:40:41Z, merge commit `44ab1051d1e4241ba8058975ad59b6b7460917bd`. The skill `nephos-angular`, its generated table `references/elements.md` and the extended check are in the base. On that commit, with a clean working tree, `--check` exits 0, `npm run test:skills` passes 119 tests, the runner exits 0, `verificar-operacao` and `test:spelling` exit 0. `generate:wrappers:check` and `npm run test:angular` ran on the head of the pull request, which has the same tree (the merge adds no file): the three generators up to date and the tests passed. The agent run, with the code checked by the runner (10 of 10), is in `docs/operacao/evidencias/DSA-186/agent-run-2026-12-08.md`. `npm run test:naming` fails on the base for the task DSA-194, not for this one.
