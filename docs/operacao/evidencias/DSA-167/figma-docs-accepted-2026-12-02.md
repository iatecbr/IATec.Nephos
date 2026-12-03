```json
{
  "task": "DSA-167",
  "gate": "figma-docs-accepted",
  "date": "2026-12-02",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=1848-2731",
    "date": "2026-12-02",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Action result block on 2026-12-02: the Documentation frame 1848:2731 and the annex frame 1852:4753 of page 7:20 of the blocks file, saying the block may go up to the repository. The source frame is the root frame 1. RAIZ 1735:1477, whose visual the design owner accepted the same day, and the block is the COMPONENT_SET 1735:1475 `nph-resultado-da-acao`, with the variant properties `tipo` (`sucesso`, `aviso`, `erro`) and `apoio` (`nenhum`, `ordem`), with no order in error. In the same round the design owner decided Pend. 25 (keep 8 px in space/stack-snug and widen its use to the title of a group and the content it names) and Pend. 26 (the result title wraps with no cut, which asks the nph-card code for a wrapping title mode). The block needs no new token and moves none. This acceptance is the approved mock that the origin rule of fichas/blocos/README.md (section 4) asks for."
  }
}
```

# DSA-167 — `figma-docs-accepted`

The documentation of the Action result block (frame `1848:2731`, page `7:20`) and its annex (frame
`1852:4753`) were accepted in the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The design
owner's line of 2026-12-02 accepts the documentation and the annex and says the block may go up to
the repository. That line is the acceptance of this documentation.

What the page holds: the root frame `1. RAIZ` `1735:1477` with the component set `1735:1475`, the
proposals `1738:349`, the matrix `1739:999`, the Documentation `1848:2731` (variants and states,
purpose, description, anatomy, accessibility, properties, relations, when to use, required examples,
do and do not use; the variants and the examples in light and dark) and the annex `1852:4753` (tokens under T9, default
behavior, combined states, inherited decisions, order and alignment, icon, pending items, measures
and id map).

Decided in the same round: Pend. 25 (8 px in `space/stack-snug` between the order label and the
list, with the use of the token widened) and Pend. 26 (the result title wraps with no cut; Figma now
draws it that way). Pend. 11, 19, 20, 22, 23, 24, 27 and 28 stay open, none blocks, and go to the task
as pending decisions for the code owner. Pend. 13, answered the same day, was revoked later that day (the nph-dialog set
is not built in Figma) and goes to the task as R-PD13; the solid start icon in the status color goes
to the task as a request to the nph-card code, like Pend. 26.

No token was created or moved with this task.
