```json
{
  "task": "DSA-201",
  "gate": "figma-docs-accepted",
  "date": "2026-12-08",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2823-14049",
    "date": "2026-12-08",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner approved the Root of the Shell block on 2026-12-08, with the Roots of the six green blocks of the blocks file, and the flow follows to the repository. On the same day she approved in Figma the short description under the title applied in the Shell. By the design owner's decision of 2026-12-04 that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer. The source frame is the Documentation frame 2823:14049, with the Annex frame 2823:23475, on page 2:13 of the blocks file, and the Root is the frame 2819:7724, with the frame Telas 2969:19859. COMPONENT_SET: 2819:10121 `Shell` (variants `menu`: `aberto`, the default, `recolhido`, `móvel`, `só topo`; `estado`: `pronto`, the default, `carregando`; `tela`: `larga`, the default, `média`, `celular`). The drawing accepted on this page is the approved mock required by fichas/blocos/README.md (section 4)."
  }
}
```

# DSA-201 — `figma-docs-accepted`

The documentation of the Shell block (`Shell`, frame `2823:14049`, page `2:13`) was accepted in the blocks
file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-08 (08:16) approves the Roots
of the six green blocks, this one among them, and sends them to the repository flow, one block at a time.
That line is the visual acceptance of the block. Her lines of the same day (08:04, 08:08 to 08:11, 08:33
and 08:46) approve the changes made on the page around it: the entity selector without a fill of its own,
the compact menu search and the short description under the title.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Root (`2819:7724`, with the frame `Telas` `2969:19859` for the
medium and phone screens), the Documentation frame (`2823:14049`: variants and states, ten sections, light
and dark demos, the required examples, Do not use with a written correction for each item) and the Annex
frame (`2823:23475`: tokens, the tokens of the pieces by instance, behavior and responsive, combined
states, inherited decisions, icon and image, pending items with the recommendation).

The block has one COMPONENT_SET node: `2819:10121` `Shell`, with the variant properties `menu`, `estado`
and `tela`, the boolean `barra de ações` and the instance swap `conteúdo`.

The Figma QA and the textual audit ran with an independent reviewer, and the final round, with two
reviewers, approved it.

One new token with this task: the semantic `color/background-sunken`, already published in the Nephos
library and bound on the page; it enters the repository in this branch.

There is no command output. The acceptance is a human observation, recorded with the date, the
authorship, the frame URL and the component set.
