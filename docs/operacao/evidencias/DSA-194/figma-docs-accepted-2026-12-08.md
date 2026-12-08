```json
{
  "task": "DSA-194",
  "gate": "figma-docs-accepted",
  "date": "2026-12-08",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2248-15374",
    "date": "2026-12-08",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner approved the Root of the Top bar block (`Barra de topo`) on 2026-12-08, with the Roots of the six green blocks of the blocks file, and the flow follows to the repository. By the design owner's decision of 2026-12-04 that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer. The source frame is the Documentation frame 2248:15374, with the Annex frame 2248:15380, on page 2:9 of the blocks file, and the Root is the frame 2248:15359. COMPONENT_SET: 1046:1449 `Barra de topo` (variant `estrutura`: base; variant `tela`: `larga`, the default, 1046:1448; `média`, 2899:12127; `celular`, 2899:12211), in the section `Componente` 1034:11879. The drawing accepted on this page is the approved mock required by fichas/blocos/README.md (section 4); the Signature screens are only a reference of use."
  }
}
```

# DSA-194 — `figma-docs-accepted`

The documentation of the Top bar block (`Barra de topo`, frame `2248:15374`, page `2:9`) was accepted in
the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-08 (08:16)
approves the Roots of the six green blocks, this one among them, and sends them to the repository flow,
one block at a time. That line is the visual acceptance of the block.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Root (`2248:15359`, with the three screens in `2900:4200`), the
Matrix (`2248:15369`, with the Limits block `3017:3091`), the Documentation frame (`2248:15374`: variants
and states with the wide, medium and phone screens, ten sections, light and dark demos, the required
examples, Do not use with a written correction for each item) and the Annex frame (`2248:15380`: tokens,
behavior and responsive with the default behavior, combined states, inherited decisions, order and
alignment, icon and image, pending items with the recommendation and its sources, measures, contrast and
ids).

The block has one COMPONENT_SET node: `1046:1449` `Barra de topo` (top bar), with the variant properties
`estrutura` (`base`) and `tela`: `larga` (default, `1046:1448`), `média` (`2899:12127`) and `celular`
(`2899:12211`).

The Figma QA and the textual audit ran with an independent reviewer, and the final round, with two
reviewers, approved it. The Figma checklist passed with 0 failures.

No token was created or changed with this task. The blocks file has no local variable: every variable
bound on the page comes from the library, and the bar itself binds only `space/inline` between its parts
and, on the phone, `control/height-large`, `text/heading-xs` and `color/foreground`.

There is no command output. The acceptance is a human observation, recorded with the date, the
authorship, the frame URL and the component set.
