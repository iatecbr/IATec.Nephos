```json
{
  "task": "DSA-201",
  "blocker": "B1",
  "decision": "DP-SH11",
  "date": "2026-12-14",
  "owner": "indiane",
  "sha": "57963bd9",
  "external_origin": null
}
```

# Evidence — DSA-201, blocker B1 and decision DP-SH11 closed

B1 asked for the value and a semantic token of the vertical margins of the Shell, or the confirmation of `layout/gutter`. DP-SH11 asked how to space the top, the content and the action bar, and the page header and the card, with four options.

Indiane answered with the commit `57963bd9` (2026-12-10, `feat(tokens): tokens dos blocos Participant list, Dashboard e Shell (DSA-199, DSA-200, DSA-201 B1)`), in `v/5.0.0`. Its message says the values were read variable by variable in the Figma DS-IA-NEPHOS 5.0 (VariableID 8850:2 to 8850:8), names DP-SH11 option 3 and applies rule T9 (component, then semantic, then primitive). It creates:

- `shell/region-gap`, on `core/space/600` (24): DP-SH11, option 3, the first block token layer;
- `shell/content-padding-block`, on `layout/margin-default`, and `shell/content-padding-block-compact`, on `layout/margin-compact`: the top and bottom margins (B1).

The block now uses `shell/content-padding-block` (compact on the phone) at the top and the bottom of the frame and `shell/region-gap` between the regions (`nph-shell.css`); `layout/gutter` stays only between the menu and the column. Its tests check both against the tokens. `fichas/blocos/shell.md` records the decision and drops the item from "Unconfirmed in code".

B2 stays open.
