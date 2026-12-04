```json
{
  "task": "DSA-173",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2526-6459",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Draggable item palette block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2526:6459, with the Annex frame 2526:6461, on page 7:16 of the blocks file, and the block is the COMPONENT_SET 1993:862 \"Paleta de itens arrastáveis\" (variant properties estado: com pessoa or sem pessoa, and layout: lista or grade; the grid is refused and not implemented). The palette is a vertical toolbar (role toolbar with aria-orientation vertical, named by its title through aria-labelledby, each group a role group named by its own title), as the WAI-ARIA Authoring Practices Guide toolbar pattern allows (https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/). The function comes from the screens E4a 1838:47679 and 1838:50889 of the Signature prototype (file ZvznRQvsmolyCbpKvi1VPs), and the design owner's acceptance of the Root 1993:169 makes it the approved mock required by fichas/blocos/README.md (section 4)."
  }
}
```

# DSA-173 — `figma-docs-accepted`

The documentation of the Draggable item palette block (frame `2526:6459`, page `7:16`) was accepted in
the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04 (08:50) moves
the pages with the eye icon, this one among them, to the green dot, ready to follow the repository flow.
That line is the visual acceptance of the block, and it settles the visual pending items of the page
by their recommendation (Proposal 1).

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation
was completed in Figma on the same page: the Documentation frame (`2526:6459`: a header with the
variants and the states of the item, ten sections, light and dark demos, three required examples, Do
not use with a wrong-on-purpose instance) and the Annex frame (`2526:6461`: the pending items with the
recommendation, the inherited decisions, the combined states, the icons, the findings, the tokens used
and the default behavior). The technical pending items (Pend. 9 and 12 to 16) go to the task with the
recommendation; the drop target (Pend. 17) goes with the Document viewer, another block; the five new
core icons go as an implementation to do.

The Figma QA and the textual audit ran with an independent reviewer: a first round failed on one item
(the role of the palette, which became a vertical toolbar) and was corrected; the final round, with two
reviewers, approved it with no blocking item. The Figma checklist passed with 0 failures.

The accessibility roles the final review asked to carry to the code: `role="toolbar"`,
`aria-orientation="vertical"` and a name from the title (`aria-labelledby`); each group `role="group"`
with `aria-labelledby` to the group title.

The first work on the page, by the blocks designer, was kept: it moved to the section "Para apagar
depois" (`2526:6463`); nothing was deleted.

What the frame holds: purpose, description of the block, anatomy, accessibility, properties, variants
and states, relations and context, when to use, required examples, do, and do not use, each with its
own text. The component set `1993:862` is in the Root `1993:169` of the same page.

No token was created or changed with this task. The blocks file has no local variable: every variable
bound on the page comes from the library.
