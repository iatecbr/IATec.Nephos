```json
{
  "task": "DSA-133",
  "gate": "figma-docs-accepted",
  "date": "2026-11-30",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/gG4zrwvSBFOJQfZ1pC71jb/?node-id=285-1333",
    "date": "2026-11-30",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The design owner accepted the Page header block on 2026-11-30, together with the other blocks shown as ready that day (\"ready for me = ready to go up\"). The source frame is the Documentation frame (5.1) 350:5015, on page 2:8 of the blocks file, and the block is the COMPONENT_SET 285:1333 \"Cabeçalho de página\", with 12 variants: size (default, compact), actions (none, two, with menu) and layout (side by side, stacked), plus the subtitle and status booleans for the item header. This acceptance is the approved mock that the origin rule of fichas/blocos/README.md (section 4) asks for."
  }
}
```

# DSA-133 — `figma-docs-accepted`

The documentation of the Page header block (frame `350:5015`, page `2:8`) was accepted on 2026-11-30 in
the blocks file in Figma (`gG4zrwvSBFOJQfZ1pC71jb`). The block was designed and documented by the blocks
designer (Thassila); its visual is decided by the design owner (Indiane) together with her. The design
owner's line of 2026-11-30 says the blocks shown that day as ready, this one among them, are ready to go
up to the repository. That line is the acceptance of this documentation.

What the frame holds: the 11 sections of the documentation (purpose, description, anatomy,
accessibility, properties and states, usage, relations, when to use, required examples, do, do not
use), each with its own text. The component set `285:1333` is in section `285:1196` of the same page.

The Figma QA, the accessibility pass and the documentation went through the blocks designer's own
flow (frames 4.4 to 5.1 of the page). The audit of this task against the documentation is done
before the push, by an independent reviewer.

No token was created or changed with this task: every value of the block is bound to a token that
already exists.
