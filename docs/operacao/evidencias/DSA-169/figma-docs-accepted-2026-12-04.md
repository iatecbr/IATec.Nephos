```json
{
  "task": "DSA-169",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2346-3069",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Collapsible option group block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2355:5929, with the Annex frame 2355:5931, on page 7:12 of the blocks file, and the block is the COMPONENT_SET 2346:3069 `Grupo de opções recolhível`, with one variant property, `estado` (`fechado` or `aberto`), two variants in all. This acceptance is the approved mock that the origin rule of fichas/blocos/README.md (section 4) asks for, until the origin is confirmed (G-PD1)."
  }
}
```

# DSA-169 — `figma-docs-accepted`

The documentation of the Collapsible option group block (frame `2355:5929`, page `7:12`) was
accepted in the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of
2026-12-04 (08:50) moves the pages with the eye icon, this one among them, to the green dot, ready to
follow the repository flow. That line is the visual acceptance of the block, and it settles the three
visual pending items of the page by their recommendation (Proposal 1).

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation
was completed in Figma on the same page: the Documentation frame (`2355:5929`, ten sections, light and
dark demos, three required examples, Do not use with a wrong-on-purpose instance in each line) and the
Annex frame (`2355:5931`: pending items with the recommendation, what is settled, the inherited
decisions, the findings outside the block, the default behavior and the tokens used). The Figma QA and
the textual audit ran with an independent reviewer: a first round failed and was corrected;
the final round approved it with no blocking item. The Figma checklist passed
with 0 failures.

The first work on the page, by the blocks designer, was kept: its eight sections moved to the section
`Para apagar depois` (`2420:5929`); nothing was deleted. The badge master `2059:1109`, used by the new
frames, moved to the Root (`2346:2910`), in the local pieces frame `2346:2972`.

What the frame holds: purpose, description of the block, anatomy, accessibility, properties, variants
and states, relations and context, when to use, required examples, do, and do not use, each with its
own text. The component set `2346:3069` is in the Root `2346:2910` of the same page.

No token was created or changed with this task. Left unbound on the page: the background of the
Matrix panels (`#FFFCF6` light, `#24221F` dark), the highlight color of the Proposals and the Matrix,
which is a presentation frame and not the block; and `collapsible/tag-gap`, reserved for the tag slot,
since in this file the badge sits in manual position until the library is updated (G-PD2).
