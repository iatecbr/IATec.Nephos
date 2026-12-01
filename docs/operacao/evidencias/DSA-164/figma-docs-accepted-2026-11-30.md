```json
{
  "task": "DSA-164",
  "gate": "figma-docs-accepted",
  "date": "2026-11-30",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=35-1131",
    "date": "2026-11-30",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Paginated table block on 2026-11-30, together with the other blocks shown as ready that day (\"ready for me = ready to go up\"). The source frame is the Documentation frame (5.1) 783:28569, with the Delivery frame (6.1) 923:41690, on page 2:5 of the blocks file, and the block is the COMPONENT_SET 35:1131 \"Tabela com paginação\", with one variant property, estrutura (completa, sem barra, sem paginação, com seleção em massa), four variants in all. On 2026-12-01 the design owner chose V4 for the signers column (the person cell with the count of the others) and V6 for the load error (the notice of the Empty and loading states block), drawn on the same page (the four variants of 35:1131 and the States frame 36:2323). This acceptance is the approved mock that the origin rule of fichas/blocos/README.md (section 4) asks for."
  }
}
```

# DSA-164 — `figma-docs-accepted`

The documentation of the Paginated table block (frame `783:28569`, page `2:5`) was accepted in the
blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-11-30 says the five
blocks shown that day as ready, this one among them, are ready to go up to the repository. That line is
the acceptance of this documentation.

The block was drawn by the blocks designer (Thassila). Its documentation pointed to Markdown files that
never reached the repository, so, by the design owner's decision of 2026-11-30 for the four stalled
blocks, the documentation was rebuilt in Figma from the Figma frames themselves: the 5.1 (`783:28569`)
and the 6.1 (`923:41690`) were rewritten in place, each new passage marked "[Reconstruído do Figma]" so
the blocks designer can see what changed, and the open questions were listed in "Perguntas e situação"
(`1609:35988`). The old copies went to the section "Para apagar depois" (`1608:28769`) of the same page;
nothing was deleted.

What the frame holds: the 11 sections of the documentation (purpose, description, anatomy,
accessibility, properties and states, usage, relations, when to use, required examples, do, do not
use), each with its own text. The component set `35:1131` is in section `235:43794` of the same page.

For the four stalled blocks the Figma QA and the textual audit run in our flow (steps 10 and 12 of the
componentization flow), with an independent reviewer, before this task.

On 2026-12-01, after the acceptance, the design owner chose V4 (the signers column uses the nph-table
person cell with the count of the others, "+2 signatários", with no change to nph-table or
nph-data-table) and V6 (the load error uses the inline nph-notification of the Empty and loading states
block in place of the nph-empty with a button). Lot D of this block applied them on page `2:5`: the
signers cells of the four variants of `35:1131` and of the Many rows state `36:2547` swapped for the
person cell; the nph-empty of the error state `36:2323` swapped for the error variant `226:43361` of the
Empty and loading states block, drawn in light and, in a copy, in dark (`1710:38442`); the "[Pendente de decisão — V4]" texts of the 5.1 and the questions Q3,
Q4 and A5 replaced by the choices; the choices written in the 6.1 (`1702:39376`). Lot D also removed
names, dates and counts from old texts and bound loose radii and gaps to existing tokens of the same
value. The task carries the documentation as it stands after lot D.

No token was created or changed with this task. Left unbound on the page: the radii 12, 16, 17 and 18
and the gap 10 of the Composition drawing `65:27649` (no token of the same value), the strokes of the
References section `23:185`, the local copy of nph-data-table (`55:13926`, `55:15096`), and the history
frames Skeleton 2.1 `24:7104` and Proposals 2.2 `27:312`, kept with the original drawing.
