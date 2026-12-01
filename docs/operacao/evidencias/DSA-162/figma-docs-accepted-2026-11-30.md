```json
{
  "task": "DSA-162",
  "gate": "figma-docs-accepted",
  "date": "2026-11-30",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=103-758",
    "date": "2026-11-30",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Filter bar block on 2026-11-30, together with the other blocks shown as ready that day (\"ready for me = ready to go up\"). The source frame is the Documentation frame (5.1) 114:2, with the Delivery frame (6.1) 131:2, on page 2:4 of the blocks file, and the block is the COMPONENT_SET 103:758 \"Barra de filtros\", with two variant properties, painel (closed, megamenu or drawer) and chips (yes or no), six variants in all. On 2026-12-01 the design owner chose V1 for the narrow screen, drawn in frame 1667:7512 of the same page. This acceptance is the approved mock that the origin rule of fichas/blocos/README.md (section 4) asks for."
  }
}
```

# DSA-162 — `figma-docs-accepted`

The documentation of the Filter bar block (frame `114:2`, page `2:4`) was accepted in the blocks file
in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-11-30 says the five blocks shown
that day as ready, this one among them, are ready to go up to the repository. That line is the
acceptance of this documentation.

The block was drawn by the blocks designer (Thassila). Its documentation pointed to Markdown files that
never reached the repository, so, by the design owner's decision of 2026-11-30 for the four stalled
blocks, the documentation was rebuilt in Figma from the Figma frames themselves: the 5.1 (`114:2`) and
the 6.1 (`131:2`) were rewritten in place, each new passage marked "[Reconstruído do Figma]" so the
blocks designer can see what changed, and the open questions were listed in frame `96:826`. The old
copies went to the section "Para apagar depois" (`1579:6359`) of the same page; nothing was deleted.

What the frame holds: the 11 sections of the documentation (purpose, description, anatomy,
accessibility, properties and states, usage, relations, when to use, required examples, do, do not
use), each with its own text. The component set `103:758` is in section `234:9231` of the same page.

For the four stalled blocks the Figma QA and the textual audit run in our flow (steps 10 and 12 of the
componentization flow), with an independent reviewer, before this task.

On 2026-12-01, after the acceptance, the design owner chose V1 for the narrow screen (switch at 768 px;
below, a side panel on the right, over the list, with a scrim, width layout/dialog-sm, at most the full
screen; large controls on touch; Cancel in outline in the side panel). Lot D of this block drew it in
frame `1667:7512` (320, 375, 640 and 768 px, light and dark), updated the 5.1 and 6.1 texts, set Cancel
to outline in the side panel variants `103:620` and `103:679`, and bound loose values of the page to
existing tokens. The task carries the documentation as it stands after lot D.

No token was created or changed with this task: every value of the block is bound to a token that
already exists. Left unbound on the page: the stroke of three Figma sections (a section takes no
variable) and the radius 16 of four illustration rectangles of the composition in rectangles, which is
presentation, not part of the block.
