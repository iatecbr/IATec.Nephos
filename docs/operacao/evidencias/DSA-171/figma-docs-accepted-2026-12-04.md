```json
{
  "task": "DSA-171",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2255-955",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the AI panel block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2267:3833, with the Annex frame 2267:3835, on page 7:15 of the blocks file, and the block is the COMPONENT_SET 2255:955 `Painel de IA`, with two variant properties, forma (inline or modal) and `estado` (`resultado`, gerando or `erro`), six variants in all, and the boolean property `detecção`. The functions come from the screens of the Signature prototype (file ZvznRQvsmolyCbpKvi1VPs), and the design owner's acceptance of the Root 2254:807 makes it the approved mock required by fichas/blocos/README.md (section 4)."
  }
}
```

# DSA-171 — `figma-docs-accepted`

The documentation of the AI panel block (frame `2267:3833`, page `7:15`) was accepted in the blocks
file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04 (08:50) moves the
pages with the eye icon, this one among them, to the green dot, ready to follow the repository flow.
That line is the visual acceptance of the block, and it settles the seven visual pending items of the
page by their recommendation (Proposal 1).

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation
was completed in Figma on the same page: the Documentation frame (`2267:3833`: a header with the
variants, ten sections, light and dark demos, three required examples, Do not use with a
wrong-on-purpose instance in each line) and the Annex frame (`2267:3835`: proposed tokens, tokens
used, the pending items with the recommendation, the findings, what the rule settled, the default
behavior and the inherited decisions). The two technical pending items (Pend. 8, the modal frame in
code, and Pend. 9, the skeleton over the dialog background in dark) go to the task as AI-PD1 and
AI-PD3.

The Figma QA and the textual audit ran with an independent reviewer: a first round failed on two
items and was corrected; the final round, with two reviewers, approved it with no blocking item. The
Figma checklist passed with 0 failures, 0 accepted failures and 0 warnings.

The first work on the page, by the blocks designer, was kept: it moved to the section `Para apagar depois`
(`2478:3833`); nothing was deleted.

What the frame holds: purpose, description of the block, anatomy, accessibility, properties, variants
and states, relations and context, when to use, required examples, do, and do not use, each with its
own text. The component set `2255:955` is in the Root `2254:807` of the same page.

No token was created or changed with this task. The blocks file has no local variable: the 61
variables bound on the page come from the library.
