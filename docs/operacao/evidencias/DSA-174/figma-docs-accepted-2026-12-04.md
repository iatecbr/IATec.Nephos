```json
{
  "task": "DSA-174",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2551-3468",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Document viewer block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2551:3468, with the Annex frame 2551:3470, on page 1504:94843 of the blocks file, and the block is the COMPONENT_SET 1935:416 `Visualizador de documento` (variant properties `modo`: assinar, `montar` or `leitura`, and `navegação`: `rolagem contínua` or `página única`), with the COMPONENT_SET 1934:116 `Caixa de campo` (`estado` and `foco`) and the COMPONENT_SET 1936:785 `Estado do visualizador` (`estado`). The frame is a named region, the bar a toolbar with aria-label (not in reading mode), the sheet area one Tab stop after the bar, and each operable field box a button named by type, person and state, as the WAI-ARIA Authoring Practices Guide patterns allow (https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/, https://www.w3.org/WAI/ARIA/apg/patterns/button/). The function comes from the screens 1028:6974, 937:5216 and 1144:7036 of the Signature prototype (file ZvznRQvsmolyCbpKvi1VPs), and the design owner's acceptance of the Root 1934:38 makes it the approved mock required by fichas/blocos/README.md (section 4)."
  }
}
```

# DSA-174 — `figma-docs-accepted`

The documentation of the Document viewer block (frame `2551:3468`, page `1504:94843`) was accepted in
the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04 (08:50) moves
the pages with the eye icon, this one among them, to the green dot, ready to follow the repository flow.
That line is the visual acceptance of the block, and it settles the visual pending items of the page by
their recommendation.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Documentation frame (`2551:3468`: a header with the variants
and the states, ten sections, light and dark demos, four required examples, Do not use with
wrong-on-purpose copies) and the Annex frame (`2551:3470`: the pending items with the recommendation,
the inherited decisions, the combined states, the icons, the findings, the tokens used and the default
behavior). The technical pending items go to the task with the recommendation and the decider
`helielton`; the Go to page field and the color per person stay as debts for the design owner; the drop
target of the Draggable item palette (its Pend. 17) is answered here: the position by the code owner, the
look as a debt for the design owner.

The Figma QA and the textual audit ran with an independent reviewer: the first round failed on two items
(a Tab stop for the sheet area, and the name of the icon-only buttons by the `label` of nph-button) and
was corrected; the next final round failed on one item (the focus when a button at a limit becomes
disabled) and was corrected; the last final round, with two reviewers, approved it with no blocking
item. The Figma checklist passed with 0 failures.

The accessibility roles the review asked to carry to the code: the frame `role="region"` with a unique
name; the bar `role="toolbar"` with `aria-label`, one Tab stop and the left and right arrows, and no
toolbar in reading mode; the sheet area one Tab stop after the bar; each sheet a region named by its
page; the zoom value a menu button with `menuitemradio` options; each operable box a button named by type,
person and state, with `Obrigatório` through `aria-describedby`.

The first work on the page, by the blocks designer, was kept: it moved to the section `Para apagar depois`
(`2551:3472`); nothing was deleted.

What the frame holds: purpose, description of the block, anatomy, accessibility, properties, variants
and states, relations and context, when to use, required examples, do, and do not use, each with its own
text. The component sets `1935:416`, `1934:116` and `1936:785` are in the Root `1934:38` of the same
page.

No token was created or changed with this task. The blocks file has no local variable: every variable
bound on the page comes from the library.
