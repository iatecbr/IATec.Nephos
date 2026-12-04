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
Build of the head `68802545`: the Build job and the Storybook pipeline passed; the Test job failed after 17m49s, in the step
"Angular package (build, test, pack)", on one test of the proof app that this change does not touch:
`apps/angular-poc/src/app/features/orders/orders-list.spec.ts:277`, `move to the trash > ... on confirm removes the orders and tells
it`, `expected [] to deeply equal [ { severity: 'success', … } ]`. The toast controller loads its element on demand, and the test read
the toasts right after the list changed. Pull request #282 makes the three readings of a success toast in that file wait for it.
## Left open
T-PD1 to T-PD14 keep the provisional behavior of the task; T-PD14 (the development message of the empty table body while the error
shows) stays open for Helielton. No pipeline run on `v/5.0.0` after the merge has a Test job yet.
