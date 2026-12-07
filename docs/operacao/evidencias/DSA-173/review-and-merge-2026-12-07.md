```json
{
  "task": "DSA-173",
  "gate": "review-and-merge",
  "date": "2026-12-07",
  "owner": "helielton",
  "command": "git merge-base --is-ancestor 733db418 origin/v/5.0.0",
  "exit_code": 0,
  "sha": "bef0028e",
  "external_origin": null
}
```
# DSA-173 — PR 301 merged, 2026-12-07
Pull request #301 (`feat/dsa-173-draggable-item-palette`, head `733db418`) was merged into `v/5.0.0` on 2026-12-07 at 20:35 UTC, in `bef0028e`. The head is an ancestor of `origin/v/5.0.0` (command above, exit 0).
## What it delivered
The block `nph-draggable-item-palette` in `packages/web-components/src/blocs/nph-draggable-item-palette/` (element, CSS, demo, stories and test), its Angular and React wrappers (generated), the three dictionaries of `.storybook/i18n`, the spec `fichas/blocos/draggable-item-palette.md` with the four block additions, the `relations` of `nph-card`, `nph-button` and `nph-icon`, and five new core icons in `nph-icon` (`calendar-check`, `input-text`, `hashtag`, `id-card`, `square-check`), also listed in `design.md`. No token was created or changed.
## What stays open
DP-PD1 to DP-PD8 and DP-PD12 are not answered, so the merge is not taken as an answer to any of them; the code follows each provisional behavior. The tokens of DP-PD9 to DP-PD11 enter first in Figma. Not verified: screen reader, real touch (long press and swipe) and the native drag from a button in Firefox. The PR was merged with no Copilot review recorded.
## The proofs
Run from the root on the merged tree: `test:operacao`, `test:naming`, `test:spelling`, `test:i18n`, `typecheck` and `generate:wrappers:check`. The full `npm test` was not run again after the merge; the block, icon, shared and block-folder tests passed on the branch head.
