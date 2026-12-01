```json
{
  "task": "DSA-161",
  "gate": "figma-docs-accepted",
  "date": "2026-11-30",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=226-43388",
    "date": "2026-11-30",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Empty and loading states block on 2026-11-30, together with the other blocks shown as ready that day (\"ready for me = ready to go up\"). The source frame is the Documentation frame (5.1) 1592:856, with the Delivery frame (6.1) 1593:868, on page 2:6 of the blocks file, and the block is the COMPONENT_SET 226:43388 \"bloco-estados-vazio-e-carregando\", with one variant property, estado (state), and six values: loading (known shape), loading (unknown shape), fully empty, no results, error and error (several lines). This acceptance is the approved mock that the origin rule of fichas/blocos/README.md (section 4) asks for."
  }
}
```

# DSA-161 — `figma-docs-accepted`

The documentation of the Empty and loading states block (frame `1592:856`, page `2:6`) was accepted
in the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design owner's line of 2026-11-30 says the
blocks shown that day as ready, this one among them, are ready to go up to the repository. That line is
the acceptance of this documentation.

The block was drawn by the blocks designer (Thassila). Its documentation pointed to Markdown files that
never reached the repository, so, by the design owner's decision of 2026-11-30 for the four stalled
blocks, the documentation was rebuilt in Figma from the Figma frames themselves: a new 5.1 (`1592:856`)
and a new 6.1 (`1593:868`), outside the draft `140:3`, each new passage marked "[Reconstruído do
Figma]" so the blocks designer can see what changed. The old 5.1 and 6.1 went to the section
"Para apagar depois" (`1591:767`) of the same page; nothing was deleted.

What the frame holds: the 11 sections of the documentation (purpose, description, anatomy,
accessibility, properties and states, usage, relations, when to use, required examples, do, do not
use), each with its own text, and the list of open questions below section 7 (`1592:903`). The
component set `226:43388` is in section `275:1747` of the same page.

For the four stalled blocks the Figma QA and the textual audit run in our flow (steps 10 and 12 of the
componentization flow), with an independent reviewer, before this task.

On 2026-12-01, after the acceptance, lot D of this block cleaned the page and closed three open
visual points by market research, with no new token and no new component: no illustration in the
error, the stacked error below 768, and Clear filters as a secondary outline button (variant
`226:43349`). The task carries the documentation as it stands after lot D.

No token was created or changed with this task: every value of the block is bound to a token that
already exists. The radius 5 of the set frame `226:43388` is presentation in Figma, not part of the
block.
