```json
{
  "task": "DSA-190",
  "gate": "review-and-merge",
  "date": "2026-12-08",
  "owner": "helielton",
  "command": "npm run build:lib; npm run pack:check; npm run test:package; npm run test:skills; node scripts/verificar-operacao.mjs; npm run test:naming; npm run test:spelling",
  "exit_code": 0,
  "sha": "d42d77c7172270d337312cf48f933bae7e5e621a",
  "external_origin": null
}
```
# Evidence — DSA-190, gate `review-and-merge`
Pull request #312 merged into `v/5.0.0` on 2026-12-08T14:17:14Z, merge commit `d42d77c7172270d337312cf48f933bae7e5e621a`. The amendment of P152 (items 2 and 3), the sentence of `AGENTS.md` and the step 5b of `packages/web-components/scripts/test-package.mjs` are in the base. On that commit, with a clean working tree, the seven commands above exit 0: `test:package` fails when `files` or a pack script names `skills/` and when `npm pack --dry-run` lists a path under it, and passes with none. The negative case was run by hand on the pull request branch (a `skills` entry in `files` and a `skills/` folder in the package: both checks failed). The pull request had no Copilot review before the merge. The open item of the amendment (a consumer that cannot clone the repository) stays open.
