```json
{
  "task": "DSA-176",
  "gate": "figma-docs-accepted",
  "date": "2026-12-04",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=2248-12711",
    "date": "2026-12-04",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Validation checklist block on 2026-12-04, moving its page from the eye icon to the green dot, ready to follow the repository flow. By the design owner's decision of the same day that the blocks are only ours, the documentation was completed in Figma and passed the Figma QA and the textual audit with an independent reviewer, with no blocking item. The source frame is the Documentation frame 2248:12711, with the Annex frame 2248:12717, on page 7:14 of the blocks file, and the Root is the frame 2248:12671. COMPONENT_SET: 715:1140 `Linha de status` (variant `estado`: `atendido`, `não atendido`, `não aplicável`), 716:1230 `Lista de status informativa` (variant `disposição`: vertical) and 716:1162 `Atestado` (variants `state`: default, `erro`, and `disposição`: vertical), in the Component card 2617:3081 of the Root. The drawing accepted on this page is the approved mock required by fichas/blocos/README.md (section 4); the Signature screens E2a and M4 are only a reference of use."
  }
}
```

# DSA-176 — `figma-docs-accepted`

The documentation of the Validation checklist block (frame `2248:12711`, page `7:14`) was accepted in
the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-12-04 (08:50)
moves the pages with the eye icon, this one among them, to the green dot, ready to follow the
repository flow. That line is the visual acceptance of the block, and it settles the visual pending
items of the page by their recommendation.

By the design owner's decision of 2026-12-04 (09:05), the blocks are only ours. So the documentation was
completed in Figma on the same page: the Root (`2248:12671`, with the component sets in the Component
card `2617:3081`), the Documentation frame (`2248:12711`: variants and states, ten sections, light and
dark demos, the required examples, Do not use with a written correction for each item) and the Annex
frame (`2248:12717`: tokens, behavior and responsive, combined states, inherited decisions, order and
alignment, icon and image, pending items with the recommendation, measures, contrast and ids, default
behavior and tokens used).

The block has COMPONENT_SET nodes, one per local piece: `715:1140` `Linha de status` (status row, with
the variant `estado`: `atendido`, `não atendido`, `não aplicável`), `716:1230` `Lista de status informativa`
(informative status list, with the single variant value `disposição=vertical`) and `716:1162`
`Atestado` (attestation, with the variants `state`: default, `erro`, and `disposição=vertical`).

The Figma QA and the textual audit ran with an independent reviewer: the first round failed on two items
(the properties of the status row had no effect in two variants; section 4 of the Documentation
contradicted the nph-field spec on aria-invalid and on the focus of the group title) and was corrected;
the row icon now follows the state, and only the met row switches to the clock for a pending check. The
final round, with two reviewers, approved it with no blocking item. The Figma checklist passed with 0
failures. After the review of this task, the Documentation (`2384:3220`) and the Annex, default
behavior (`2622:3123`), were aligned with fichas/nph-field.md: nph-field writes aria-invalid on each box
and also on the group.

The earlier work on the page was kept: it moved to the section `Para apagar depois` (`2617:3085`);
nothing was deleted.

No token was created or changed with this task. The blocks file has no local variable: every variable
bound on the page comes from the library, and the local nodes of the block bind only semantic tokens.

There is no command output. The acceptance is a human observation, recorded with the date, the
authorship, the frame URL and the component sets.
