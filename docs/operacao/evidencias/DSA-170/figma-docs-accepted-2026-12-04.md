```json
{
  "task": "DSA-170",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2306-9124",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Edit panel block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2317:15120, with the Annex frame 2317:15124, on page 1504:94205 of the blocks file, and the block is the COMPONENT_SET 2306:9124 `Painel de edição`, with two variant properties, `Largura` (`Padrão` or `Estreita`) and `Estado` (Repouso, `Carregando`, Salvando or `Erro ao salvar`), eight variants in all. The approved origin required by fichas/blocos/README.md (section 4) is the screens of the first delivery of the Signature prototype, page 1838:46944, decided by its recommendation on the same day under the design owner's delegation."
  }
}
```

# DSA-170 — `figma-docs-accepted`

The documentation of the Edit panel block (frame `2317:15120`, page `1504:94205`) was accepted in
the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04 (08:50)
moves the pages with the eye icon, this one among them, to the green dot, ready to follow the
repository flow. That line is the visual acceptance of the block, and it settles the eight visual
pending items of the page by their recommendation (Proposal 1).

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation
was completed in Figma on the same page: the Documentation frame (`2317:15120`, ten sections, light and
dark demos, three required examples, Do not use with a wrong-on-purpose instance in each line) and the
Annex frame (`2317:15124`: pending items with the recommendation, what the rule settled, the default
behavior, the tokens used and the findings outside the block). The pending item of the origin (Pend. 9)
was decided by its recommendation under the same delegation: the screens of the first delivery of the
Signature prototype (file `ZvznRQvsmolyCbpKvi1VPs`, page `1838:46944`).

The Figma QA and the textual audit ran with an independent reviewer: a first round failed and was
corrected; a second round failed on one sentence, which was corrected; the final round approved it
with no blocking item. The Figma checklist passed with 0 failures; it accepted four failures inherited
from nph-select, by instance (finding 1 of the task).

The first work on the page, by the blocks designer, was kept: its eight sections moved to the section
`Para apagar depois` (`2417:15116`); nothing was deleted. The scrim master `2249:20225`, used by the new
frames, moved to the Root (`2305:8539`).

What the frame holds: purpose, description of the block, anatomy, accessibility, properties, variants
and states, relations and context, when to use, required examples, do, and do not use, each with its
own text. The component set `2306:9124` is in the Root `2305:8539` of the same page.

No token was created or changed with this task. Left unbound on the page: the background of the
Matrix and Proposals panels (`#FFFCF6` light, `#24221F` dark), a highlight of the presentation frames,
not the block.
