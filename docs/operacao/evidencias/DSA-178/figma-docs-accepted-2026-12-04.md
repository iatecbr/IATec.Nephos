```json
{
  "task": "DSA-178",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2249-19556",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Document upload block (`Envio de arquivo`) on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2249:19556, with the Annex frame 2249:19584, on page 7:10 of the blocks file, and the Root is the frame 2249:19531. COMPONENT_SET: 2060:614 `Envio de arquivo` (variant `campos`: vertical, the default, `Nome` and `Tipo` stacked, 2060:612; horizontal, `Nome` and `Tipo` side by side, 2060:613), in the Component card 2694:5996 of the Root. The drawing accepted on this page is the approved mock required by fichas/blocos/README.md (section 4); the Signature screens are only a reference of use."
  }
}
```

# DSA-178 — `figma-docs-accepted`

The documentation of the Document upload block (`Envio de arquivo`, frame `2249:19556`, page `7:10`) was
accepted in the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04
(08:50) moves the pages with the eye icon, this one among them, to the green dot, ready to follow the
repository flow. That line is the visual acceptance of the block, and it settles the visual pending items
of the page by their recommendation.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Root (`2249:19531`, with the component set in the Component card
`2694:5996`), the Documentation frame (`2249:19556`: variants and states, ten sections, light and dark
demos, the required examples, Do not use with a written correction for each item) and the Annex frame
(`2249:19584`: tokens, behavior and responsive, combined states, inherited decisions, order and alignment,
icon and image, pending items with the recommendation, measures, contrast and ids, default behavior,
tokens used and where the block appears).

The block has one COMPONENT_SET node: `2060:614` `Envio de arquivo` (document upload), with the variant
property `campos`: `vertical` (default, `2060:612`) and `horizontal` (`2060:613`).

The Figma QA and the textual audit ran with an independent reviewer: the first round failed on two items
(the shadow of the section card was described as a token of nph-card while it differs from the card of
the Form section block; the Annex sent the block to `appears_in` of the nph-file-upload spec instead of
`complements_block`) and was corrected: the card question went to the design owner with a recommendation,
without blocking, and the Annex now names `complements_block`. The final round, with two reviewers,
approved it with no blocking item. The Figma checklist passed with 0 failures.

The earlier work on the page was kept: it moved to the section `Para apagar depois` (`2694:6000`);
nothing was deleted.

No token was created or changed with this task. The blocks file has no local variable: every variable
bound on the page comes from the library, and the local nodes of the block bind only semantic and
component tokens and the styles `text/heading-md` and `elevation/dropdown`.

There is no command output. The acceptance is a human observation, recorded with the date, the
authorship, the frame URL and the component set.
