```json
{
  "task": "DSA-163",
  "gate": "figma-docs-accepted",
  "date": "2026-11-30",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=887-20058",
    "date": "2026-11-30",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the App launcher block on 2026-11-30, together with the other blocks shown as ready that day (\"ready for me = ready to go up\"). The source frame is the Documentation frame (5.1) 903:5712, with the Delivery frame (6.1) 943:20434, on page 7:4 of the blocks file, and the block is the COMPONENT_SET 887:20058 \"Menu de aplicativos\", with one variant property, state (default or atual), two variants in all. On 2026-12-01 the design owner chose V2, V3 and V5 for the cell states, the footer link and the symbol square, drawn on the same page (local link 1684:13577, cell states 1685:13487 and 1685:13566). This acceptance is the approved mock that the origin rule of fichas/blocos/README.md (section 4) asks for."
  }
}
```

# DSA-163 — `figma-docs-accepted`

The documentation of the App launcher block (frame `903:5712`, page `7:4`) was accepted in the blocks
file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-11-30 says the five blocks
shown that day as ready, this one among them, are ready to go up to the repository. That line is the
acceptance of this documentation.

The block was drawn by the blocks designer (Thassila). Its documentation pointed to Markdown files that
never reached the repository, so, by the design owner's decision of 2026-11-30 for the four stalled
blocks, the documentation was rebuilt in Figma from the Figma frames themselves: the 5.1 (`903:5712`)
and the 6.1 (`943:20434`) were rewritten in place, each new passage marked "[Reconstruído do Figma]" so
the blocks designer can see what changed, and the open questions were listed in the card `972:8324`
(`1548:13560` to `1548:13583`). The old copies went to the section "Para apagar depois" (`1546:7365`)
of the same page; nothing was deleted.

What the frame holds: the 11 sections of the documentation (purpose, description, anatomy,
accessibility, properties and states, usage, relations, when to use, required examples, do, do not
use), each with its own text. The component set `887:20058` is in section `820:1837` of the same page.

For the four stalled blocks the Figma QA and the textual audit run in our flow (steps 10 and 12 of the
componentization flow), with an independent reviewer, before this task.

On 2026-12-01, after the acceptance, the design owner chose V2 (the whole cell reacts: hover in
color/accent, focus with focus/border and focus/halo around the cell), V3 (the footer "Ver todas as
aplicações" is a text link with an arrow, in color/link, with no button box) and V5 (the symbol square in
color/muted with an outline in color/border-subtle at border/width; color/accent at rest is gone). Lot D
of this block applied them on page `7:4`: the 12 squares of the grid `875:1641`, the new local link
`1684:13577` (default, hover, focus) swapped in for the footer button in the set and in the frames, the
cell states drawn in light and dark in the 4.4 (`1685:13487`) and the 4.7 (`1685:13566`), and the
"[Pendente de decisão — V2/V3/V5]" texts of the 5.1, 6.1, 4.4, 4.7 and the questions replaced by the
choices. The task carries the documentation as it stands after lot D.

No token was created or changed with this task. Left unbound on the page: the stroke and fill of the
four Figma sections (a section takes no variable), the 42 px size of the symbol square (M-PD15) and the
Proposals frame 2.2 `832:5411`, kept as history with the original drawing.
