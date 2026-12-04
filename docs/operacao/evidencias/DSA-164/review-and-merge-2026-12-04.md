```json
{
  "task": "DSA-164",
  "gate": "review-and-merge",
  "date": "2026-12-04",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 688025452190c908d25ab8e6424633968ca7eced origin/v/5.0.0",
  "exit_code": 0,
  "sha": "b9dcc2d0",
  "external_origin": null
}
```
# DSA-164 — PR 281 merged, 2026-12-04
Recorded by Kiro, the agent Helielton operates. Pull request #281 (`feat/dsa-164-paginated-table`, head `68802545`) was merged into
`v/5.0.0` by helifiora on 2026-12-04 at 00:03 UTC, in `b9dcc2d0`. Merge commit `b9dcc2d0` contains commit `ff6fea14`, which brought the
`nph-paginated-table` element, its stories, test, the Angular and React wrappers and the spec `fichas/blocos/paginated-table.md`. The
head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## The proofs, on the merge commit
On `b9dcc2d0`, after `npm ci`, each of these exits 0: `npm run typecheck`, `npm run test:naming`, `npm run test:operacao`,
`npm run test:i18n`, `node scripts/shard-rerun.mjs --self-test`, the Angular step of the pipeline (`npm run build:lib`,
`npm run generate:check -w @iatec/nephos-angular`, `npm run build:angular`, `npm run test:angular` inside
`scripts/in-private-netns.mjs` and `npm run pack:dry -w @iatec/nephos-angular`), and the full `npx vitest run`: 283 files, 12023
tests, all passed.
## The pipeline
Build of the head `68802545`: the Build job and the Storybook pipeline passed; the Test job failed after 17m49s, in a step after the
repository checks (they pass on the same commit). Its log is not readable from this machine, so the failing test is not named here.
The short context of the task records one test of `nph-menubar` (typeahead timing) that failed under load in a full run and passed
alone; the same suite passes in full on the merge commit, above.
## Left open
T-PD1 to T-PD14 keep the provisional behavior of the task; T-PD14 (the development message of the empty table body while the error
shows) stays open for Helielton. No pipeline run on `v/5.0.0` after the merge has a Test job yet.
