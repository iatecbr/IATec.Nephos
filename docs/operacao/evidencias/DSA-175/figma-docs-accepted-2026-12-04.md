```json
{
  "task": "DSA-175",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2231-1373",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Form section block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2231:1373, with the Annex frame 2231:2110, on page 2:7 of the blocks file, and the Root is the frame 2231:555. COMPONENT_SET: none; single COMPONENT 1397:251 \"Seção de formulário\", no variants, with the boolean `cabeçalho` and the slot `campos`. No variant applies: the block has no appearance, size or density of its own, and the boolean only turns the header on. The drawing accepted on this page is the approved mock required by fichas/blocos/README.md (section 4); the Signature screens are only a reference of use."
  }
}
```

# DSA-175 — `figma-docs-accepted`

The documentation of the Form section block (frame `2231:1373`, page `2:7`) was accepted in the blocks
file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04 (08:50) moves the pages
with the eye icon, this one among them, to the green dot, ready to follow the repository flow. That
line is the visual acceptance of the block, and it settles the visual pending items of the page by
their recommendation.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Root (`2231:555`, with the component in its own card), the
Documentation frame (`2231:1373`: variants and states, ten sections, light and dark demos, two
required examples, Do not use with wrong-on-purpose copies) and the Annex frame (`2231:2110`: tokens,
behavior and responsive, combined states, inherited decisions, order and alignment, icon and image,
pending items with the recommendation, measures and contrast, default behavior and tokens used).

The block has no COMPONENT_SET. It is a single COMPONENT (`1397:251`), with no variants, with the
boolean property `cabeçalho` (default on) and the slot `campos`. This follows the accepted precedent of
DSA-11 (`nph-kbd`, a single COMPONENT with no variants).

The Figma QA and the textual audit ran with an independent reviewer: the first round failed on two items
(the section title would become an `h1` through the Page header; the two gaps were bound to
`card/padding`, a token of another function) and was corrected; the final round, with two reviewers,
approved it with no blocking item. The Figma checklist passed with 0 failures.

The earlier work on the page was kept: it moved to the section "Para apagar depois" (`2587:5618`);
nothing was deleted.

No token was created or changed with this task. The blocks file has no local variable: every variable
bound on the page comes from the library. The two gaps of the block are bound straight to
`core/space/600` by decision; the task records this as an open item for the design owner and as a debt
in code.

There is no command output. The acceptance is a human observation, recorded with the date, the
authorship, the frame URL and the component.
