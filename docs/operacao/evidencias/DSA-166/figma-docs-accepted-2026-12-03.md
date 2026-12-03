```json
{
  "task": "DSA-166",
  "gate": "figma-docs-accepted",
  "date": "2026-12-03",
  "owner": "indiane",
  "command": null,
  "exit_code": null,
  "sha": null,
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=1197-5449",
    "date": "2026-12-03",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "Indiane accepts the documentation of nph-button (frame 1197:5449, COMPONENT_SET 461:13009) with the text of the button with text in the default slot, as an amendment to P68, for plain text only: the slotted text keeps text/label-md, and bold, a counter or other markup inside the label is not part of this acceptance. The icon-only button (COMPONENT_SET 498:15671, P86) does not change."
  }
}
```

# DSA-166 — `figma-docs-accepted`

Indiane answered blocker B1 on 2026-12-03, in her chat with her agent, which records it here.

**Answer.** She accepts the text of `nph-button` in the default slot, as an amendment to P68. The code may start.

**The condition: plain text only.**
- The slotted text keeps the type of today, `text/label-md`, in the three sizes, with the icon at `icon/size-sm`.
- Bold, a counter or other markup inside the label is not accepted now. If a counter is needed, it comes back as a new request with a place of its own (for
  example a named slot after the text), with its own look decided in Figma.
- The icon-only button does not change: its name stays `label` (P86).
- The answer to PD1 (what happens to the `text` property) stays with the code owners.

**Market reading behind the answer.** Web Awesome, Material Web, Spectrum, Ionic, Carbon and Fluent all take the label of the button as its contents
(the default slot). The accessible name of a button is computed over the flat tree, slotted nodes included (the W3C accessible name computation), which matches
`slot-name-proof-2026-12-02.md`.

There is no command output. The acceptance is a human decision, recorded with the date, the authorship, the frame and the set.
