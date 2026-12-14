```json
{
  "task": "DSA-201",
  "gate": "review-and-merge",
  "date": "2026-12-14",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 240a6149 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "90e342e7",
  "external_origin": null
}
```
# DSA-201 — PR 328 merged, 2026-12-14
Pull request #328 (`feat/dsa-201-shell`, head `240a6149`) was merged into `v/5.0.0` on 2026-12-14 in `90e342e7`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-shell` in `packages/web-components/src/blocs/nph-shell/` (element, CSS, demo, stories and test), its generated Angular, React and Vue wrappers, the spec `fichas/blocos/shell.md` with the four block additions, the `complements_block` of the component sheets it names, the three Storybook dictionaries and the skill entries. It consumes the Shell tokens created by the design owner in `57963bd9`: `shell/region-gap` between the regions and `shell/content-padding-block` (compact on the phone) at the top and the bottom (B1 and DP-SH11, `b1-and-dp-sh11-closed-2026-12-14.md`).
## What stays open
DP-SH8 to DP-SH10 and DP-SH12 to DP-SH19 that the task lists are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. DP-SH19 is the former blocker B2 (top only on the phone and the missing `menu-label` of the Top bar), moved to a pending decision of the design owner on 2026-12-14. Not verified: screen reader, real touch, the other brands.
## The proofs
Run from the root on the head before the merge: `build:lib`, `generate:wrappers:check`, `generate:skills:check`, `test:angular`, `test:react`, `test:vue`, `typecheck`, `test:naming`, `test:i18n`, `test:spelling`, `test:tokens`, `verificar-operacao` and the tests of the block (59 tests). The full `npm test` ran in the pipeline `iatecbr.IATec.Nephos` on the PR head: Build, Test and Storybook passed. No Copilot review is recorded in this file: it was requested and the PR was merged with none.
