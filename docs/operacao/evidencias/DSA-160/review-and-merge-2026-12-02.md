```json
{
  "task": "DSA-160",
  "gate": "review-and-merge",
  "date": "2026-12-02",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 38b3dfcb66ba3a211033ca709936df6bb74225ee origin/v/5.0.0",
  "exit_code": 0,
  "sha": "14cbffe8bb209c1879339960ad6a35e68d5674b8",
  "external_origin": null
}
```
# DSA-160 — PR 265 merged, proofs run on the base, 2026-12-02
Recorded by Kiro, the agent Helielton operates. Pull request #265 (`docs/dsa-160-guia-angular-publicacao`, head `38b3dfcb`) was merged into `v/5.0.0`
on 2026-12-02 at 19:33 UTC, in `14cbffe8`. The head is an ancestor of `origin/v/5.0.0` (the command above, exit 0).
## What the pull request delivers
- The Angular guide in `docs/consuming.md`, `docs/consuming.pt-BR.md` and `docs/consuming.es.md` (the translations are `rascunho`), and the README of `packages/angular`.
- `npm run version:rc` moves `@iatec/nephos` and `@iatec/nephos-angular` together, with the exact peer, through `scripts/version-lockstep.mjs`; `npm run version:check`.
- `azure-pipelines.yml`: Build checks, builds and packs the two tarballs (the Angular one from the output folder of `ng-packagr`); Publish resolves both by name,
  refuses a version that exists, and publishes `@iatec/nephos` first and `@iatec/nephos-angular` second. The proof application is never packed.
- B-19 and P0#4 recorded as resolved in `docs/validation/angular-rc2/README.md`; the amendment of P146 and the annotation of P75; the note for the owners on events
  outside `HTMLElementEventMap`.
## The proofs, on `14cbffe8`
Node 24.16.0. The tests of the package and the install in a clean application were run on the branch before the merge, and are in
`clean-install-2026-12-02.md`.
| Command | Result |
|---|---|
| `npm run test:naming` | exit 0 |
| `npm run test:i18n` | exit 0 |
| `npm run test:spelling` | exit 0: 908 files, 0 issues |
| `npm run version:check` | exit 0: both packages at `5.0.0-rc.4`, exact peer |
| `node scripts/version-lockstep.mjs --self-test` | exit 0: 8 probes |
| `node scripts/verificar-operacao.mjs` | exit 0 |
Azure checks of the pull request, read after the merge: `Build Stage` passed (build 649628) and the Storybook pipeline passed (build 649629); the `Test Stage` and
the pipeline summary still showed `pending` when read.
## What stays open
- **No Copilot review.** The pull request was merged with no review and no review thread; the review was requested with `gh pr edit 265 --add-reviewer @copilot`,
  and `gh pr view` listed no pending reviewer. The rule of `AGENTS.md` (review of the current head before the merge) was not met; Helielton decided the merge.
- **The Test stage** of the pipeline on the head of the pull request must be read to the end: it was `pending` when checked. A failure there stops the pull
  requests open on `v/5.0.0`.
- **The publication.** Nothing is published yet. It needs a version bump if `5.0.0-rc.4` is already in the feed (the guard of Publish says so), then the tag
  `v5.0.0-rc.N` on the merge commit. After it, `npm view @iatec/nephos-angular dist-tags` and the result in `docs/release.md`.
- The translations of the guide are `rascunho`, awaiting a human review.
