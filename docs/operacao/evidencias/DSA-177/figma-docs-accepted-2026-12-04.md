```json
{
  "task": "DSA-177",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2065-12846",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Summary row with action block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2065:12846, with the Annex frame 2065:12609, on page 7:11 of the blocks file, and the Root is the frame 2094:4005. COMPONENT_SET: 663:4669 `Linha de resumo com ação` (variants `estado`: fechada, `aberta`; `ícone`: `com`, sem; `ação`: `com`, sem; `disposição`: empilhada, `lado` a `lado`; text properties `rótulo` and `valor`; slot `conteúdo`, only when open), in the Component card 2652:3720 of the Root. The drawing accepted on this page is the approved mock required by fichas/blocos/README.md (section 4); the Signature screens are only a reference of use."
  }
}
```

# DSA-177 — `figma-docs-accepted`

The documentation of the Summary row with action block (frame `2065:12846`, page `7:11`) was accepted in
the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04 (08:50) moves
the pages with the eye icon, this one among them, to the green dot, ready to follow the repository flow.
That line is the visual acceptance of the block, and it settles the visual pending items of the page by
their recommendation.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Root (`2094:4005`, with the component set in the Component card
`2652:3720`), the Documentation frame (`2065:12846`: variants and states, ten sections, light and dark
demos, the required examples, Do not use with a written correction for each item) and the Annex frame
(`2065:12609`: tokens, behavior and responsive, combined states, inherited decisions, order and alignment,
icon and image, pending items with the recommendation, measures, contrast and ids, default behavior,
tokens used and where the row appears).

The block has one COMPONENT_SET node: `663:4669` `Linha de resumo com ação` (summary row with action),
with the variants `estado` (fechada, `aberta`), `ícone` (`com`, sem), `ação` (`com`, sem) and `disposição`
(empilhada, `lado` a `lado`), the text properties `rótulo` and `valor`, and the slot `conteúdo`, only in the
open variants. The open row without action does not exist in the set.

The Figma QA and the textual audit ran with an independent reviewer: the first round failed on two items
(the open variants read `Fechar` while the Documentation and the description read `Recolher`; the
Documentation put the text of nph-button in a property instead of its default slot, against
fichas/nph-button.md, P149) and was corrected: the open variants now read `Recolher`, with no instance
changing on screen, and the text of nph-button goes in its default slot. The final round, with two
reviewers, approved it with no blocking item. The Figma checklist passed with 0 failures.

The earlier work on the page was kept: it moved to the section `Para apagar depois` (`2652:3724`);
nothing was deleted.

No token was created or changed with this task. The blocks file has no local variable: every variable
bound on the page comes from the library, and the local nodes of the block bind only semantic and card
component tokens; the corner of the row is `radius/inset`.

There is no command output. The acceptance is a human observation, recorded with the date, the
authorship, the frame URL and the component set.
