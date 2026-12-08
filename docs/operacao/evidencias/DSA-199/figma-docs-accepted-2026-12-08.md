```json
{
  "task": "DSA-199",
  "gate": "figma-docs-accepted",
  "date": "2026-12-08",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=3119-10118",
    "date": "2026-12-08",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner approved the Root of the Participant list block (`Lista de participantes`) on 2026-12-08, with the Roots of the six green blocks of the blocks file, and the flow follows to the repository. By the design owner's decision of 2026-12-04 that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer. The source frame is the Documentation frame 3119:10118, with the Annex frame 3126:17754, on page 7:13 of the blocks file, and the Root is the frame 2817:916, with the set frame 2817:1418. COMPONENT_SET: 2817:1417 `Lista de participantes` (variant `tipo`: `envio com ordem`, the default, `envio sem ordem`, `acesso`; variant `estado`: `padrão`, the default, `carregando`, `vazio`, `erro`, `reordenando`; variant `tela`: `larga`, the default, `média`, `celular`). The drawing accepted on this page is the approved mock required by fichas/blocos/README.md (section 4); the screens in the references of the page are only a reference of use."
  }
}
```

# DSA-199 — `figma-docs-accepted`

The documentation of the Participant list block (`Lista de participantes`, frame `3119:10118`, page
`7:13`) was accepted in the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of
2026-12-08 (08:16) approves the Roots of the six green blocks, this one among them, and sends them to the
repository flow, one block at a time. That line is the visual acceptance of the block.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Root (`2817:916`, with the set frame `2817:1418`), the
Documentation frame (`3119:10118`: variants and states with the wide, medium and phone screens, ten
sections, light and dark demos, the required examples, Do not use with a written correction for each item)
and the Annex frame (`3126:17754`: tokens, behavior and responsive, combined states, inherited decisions,
order and alignment, icon and image, pending items with the recommendation, measures, contrast and ids).

The block has one COMPONENT_SET node: `2817:1417` `Lista de participantes` (participant list), with the
variant properties `tipo` (`envio com ordem`, default; `envio sem ordem`; `acesso`), `estado` (`padrão`,
default; `carregando`; `vazio`; `erro`; `reordenando`) and `tela` (`larga`, default; `média`; `celular`).
The send with order variant on the wide screen is `2817:919`; the access variant is `2817:1248`.

The Figma QA and the textual audit ran with an independent reviewer, and the final round, with two
reviewers, approved it.

New tokens with this task: `list-participants/handle-foreground` (`core/slate/300` light,
`core/slate/200` dark) and `list-participants/marker-foreground` (`core/slate/400` light,
`core/slate/300` dark), created first in the Figma file DS-IA-NEPHOS 5.0 (VariableID `8825:2` and
`8825:3`) and read there variable by variable in both modes. The blocks file has no local variable:
every variable bound on the page comes from the library.

There is no command output. The acceptance is a human observation, recorded with the date, the
authorship, the frame URL and the component set.
