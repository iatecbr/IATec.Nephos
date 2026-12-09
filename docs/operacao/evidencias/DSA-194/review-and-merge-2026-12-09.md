```json
{
  "task": "DSA-194",
  "gate": "review-and-merge",
  "date": "2026-12-09",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 910a4abc origin/v/5.0.0",
  "exit_code": 0,
  "sha": "b192b92e",
  "external_origin": null
}
```
# DSA-194 — PR 323 merged, 2026-12-09
Pull request #323 (`feat/dsa-194-top-bar`, head `910a4abc`) was merged into `v/5.0.0` on 2026-12-09 in `b192b92e`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-top-bar` in `packages/web-components/src/blocs/nph-top-bar/` (element, CSS, demo, stories and test), its generated Angular, React and Vue wrappers, the spec `fichas/blocos/top-bar.md` with the four block additions, the `complements_block` of `nph-breadcrumb`, `nph-select`, `nph-avatar`, `nph-button` and `nph-icon`, the three Storybook dictionaries and the skill entries. No token was created or changed.
## What stays open
DP-TB1 to DP-TB12 are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. The interface (DP-TB10) is the slots plus `phone`, `page-title`, `menu-label`, `menu-open` and the `nph-top-bar-menu` event; the Shell (DSA-201) sets `phone` below 768 px of window. Not verified: screen reader, real touch, the other brands, and the focus ring, hover and open states in Figma.
## The proofs
Run from the root on the branch head before the merge: the tests of the piece, `typecheck`, `test:i18n`, `test:naming`, `test:operacao`, `test:tokens`, `generate:skills:check` and `generate:wrappers:check`, plus `test:angular`, `test:react` and `test:vue` for the block. No Copilot review is recorded in this file.
