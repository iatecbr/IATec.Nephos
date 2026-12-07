```json
{
  "task": "DSA-171",
  "gate": "review-and-merge",
  "date": "2026-12-07",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 2963c9c5 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "8c044740",
  "external_origin": null
}
```
# DSA-171 — PR 298 merged, 2026-12-07
Pull request #298 (`feat/dsa-171-ai-panel`, head `2963c9c5`) was merged into `v/5.0.0` on 2026-12-07 at 18:01 UTC, in `8c044740`, by the code owner. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0). No commit was added to the branch after the last proof of the code (`9a16511c`); the head only adds the task record.
## What it delivered
The block `nph-ai-panel` in `packages/web-components/src/blocs/nph-ai-panel/` (element, CSS, demo, stories and test), its Angular and React wrappers (generated), the three dictionaries of `.storybook/i18n`, the spec `fichas/blocos/ai-panel.md` with the four block additions, and the `relations` of `nph-card`, `nph-button`, `nph-badge`, `nph-skeleton` and `nph-notification`. No token was created or changed.
## What stays open
AI-PD3 and AI-PD7 to AI-PD10 are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. AI-PD1, AI-PD2, AI-PD4, AI-PD5, AI-PD6 and AI-PD11 were accepted by the code owner on 2026-12-07 and are in `decision_refs` of the task. Not verified: screen reader, real keyboard and zoom; the Storybook build was not run locally.
## The proofs on `v/5.0.0` after the merge
Run from the root on `8c044740`:
- `npm test` (all projects): 301 files, 12600 tests, all passed.
- `npm run test:angular`, `npm run test:react`, `npm run generate:wrappers:check`, `npm run typecheck`, `npm run test:i18n`, `npm run test:naming` and `npm run test:operacao`: exit 0.
- `npm run test:spelling` failed on `8c044740`: 8 occurrences of the argument name `notext` in the demo and the stories of the block. The base before the merge (`3ec73c7e`) had none. The pull request that closes this task renames the argument to `noText` and the proof passes there.
