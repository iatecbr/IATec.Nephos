```json
{
  "task": "DSA-162",
  "gate": "review-and-merge",
  "date": "2026-12-03",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 6727e80b44d54265c25dbb6dc4ce63fe40d31ab8 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "b226357f9bafd278295a9969c93aaf5d6d0650c6",
  "external_origin": null
}
```
# DSA-162 — `review-and-merge`
PR #277 was reviewed by Copilot and merged into `v/5.0.0` on 03-12-2026. Merge commit
`b226357f` contains commit `6727e80b`, which brought the `nph-filter-bar` element, its stories,
test, wrappers and the spec `fichas/blocos/filter-bar.md`.
## Command
```text
git merge-base --is-ancestor 6727e80b44d54265c25dbb6dc4ce63fe40d31ab8 origin/v/5.0.0
```
## Output
No output. Exit code `0`: the DSA-162 commit is an ancestor of the tip of `v/5.0.0`.
## Proofs on the head of the pull request
`npm test` (279 files, 11927 tests), `typecheck`, `test:naming`, `test:i18n`,
`test:operacao`, `test:tokens`, `test:spelling`, `generate:check` and the tests of the
Angular and React packages, `test:package` and `build-storybook`.
## Left open
B-PD1 to B-PD26 keep the provisional behavior of the task; the visual of the two toolbars side by
side was not compared with Figma.
