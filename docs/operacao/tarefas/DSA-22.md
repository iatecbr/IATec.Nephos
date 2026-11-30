```json
{
  "id": "DSA-22",
  "goal": "Implement the nph-togglebutton, the button that holds a boolean value, with the contract accepted in Figma, and write its spec.",
  "phase": "F4",
  "approved_order": 200,
  "owner": "elvys",
  "state": "done",
  "piece": "nph-togglebutton",
  "dependencies": [],
  "gates": [
    {
      "id": "figma-docs-accepted",
      "description": "The nph-togglebutton documentation in Figma was accepted by Indiane, with the Figma UX QA and the textual audit approved, and its tokens are on v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-22/documentacao-figma-aceita-2026-10-07.md",
      "result": "passed",
      "verified_at": "2026-10-08",
      "verified_by": "indiane"
    },
    {
      "id": "review-and-merge",
      "description": "Component, CSS, tests, stories and spec pass the proof commands and are merged into v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-22/review-and-merge-2026-10-20.md",
      "result": "passed",
      "verified_at": "2026-10-20",
      "verified_by": "claude-code"
    }
  ],
  "blockers": [],
  "pending_decisions": [],
  "evidence": [
    "docs/operacao/evidencias/DSA-22/documentacao-figma-aceita-2026-10-07.md",
    "docs/operacao/evidencias/DSA-22/review-and-merge-2026-10-20.md"
  ],
  "decision_refs": [
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-08.md, Elvys writes component code and specs; Claude takes only tokens",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-19.md, Indiane answered D6 of the nph-togglebutton",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-30.md (06:0x to 06:1x), lot P3 of the pending decisions: Indiane answered D7 in the chat, all as recommended, after market research with sources; it changes the code in DSA-131; the tokens togglebutton/reduced-duration and motion/reduced-duration are on v/5.0.0"
  ],
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=1512-27498",
    "date": "2026-10-07",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The nph-togglebutton board (1512:27498) was accepted as the API and behavior specification of the nph-togglebutton. COMPONENT_SET 1512:719. The specification, converted to text, is in the evidence of the figma-docs-accepted gate."
  },
  "git_review": {
    "branch": "claude/dsa-22-nph-togglebutton-60e852",
    "commit": "5dad80e718ce9440eeaee41a93fe0abc5883859e",
    "pr": "87"
  },
  "context": null,
  "updated_at": "2026-11-30"
}
```

# DSA-22 — nph-togglebutton, the button that holds a boolean value

## Goal
The `nph-togglebutton` exists in `src/components/nph-togglebutton/`, with a spec,
tests and stories, in the contract accepted in Figma.

## Where the contract is
In the evidence of the `figma-docs-accepted` gate:
`docs/operacao/evidencias/DSA-22/documentacao-figma-aceita-2026-10-07.md`. It
carries the Figma documentation converted to text. There is no need to open Figma.

## Decisions answered
D1 to D5 are answered by the accepted set: radii, padding, gaps, width, focus
radii and the icon swap are in the evidence of the `figma-docs-accepted` gate,
section "Measures and focus read from the set". D6 is answered in the section
"Motion" of the same evidence.

| ID | Answer | What the code does |
|---|---|---|
| D6 | The off-to-on change animates on `motion/state`: background, border and colors, with the icons cross-fading by opacity. Under reduced motion, `core/duration/100`, and color still changes. | Adds a transition on `motion/state-duration` and `motion/state-easing`, with the reduced-motion rule. |

## Pending decisions
None. D7 was answered on 2026-11-30 (section "Decisions answered on 2026-11-30").

## Decisions answered on 2026-11-30
Indiane answered D7 in the chat on 2026-11-30, in lot P3 of the pending decisions, all as recommended, after market research with sources. The code work is in DSA-131, so this task stays done.

| ID | Answer | What the code does |
|---|---|---|
| D7 | Neither the hover alias nor `core/*`: the toggle reads a token of its own, `togglebutton/reduced-duration`, which aliases the new semantic `motion/reduced-duration` (the single duration of reduced motion, `design.md` `movimento_reduzido`), which aliases `core/duration/100` (100 ms). No new value in `core` (rule T9 of the decision log: component, then semantic, then primitive). Both tokens are on `v/5.0.0`. The other 17 components that use `motion/hover-duration` in their reduced motion block move in DSA-132. No market design system has a token only for this (no source read); WCAG 2.3.3: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html | Changes in DSA-131: one declaration and the test that resolves it. |

## How it is proved
**`figma-docs-accepted`** — passed. **`review-and-merge`** — component, CSS,
tests, stories and spec pass the proof commands in
`docs/operacao/component-handoff.md` and are merged into `v/5.0.0`.

## What this task does not do
It does not create a token or change a token value. It does not create a size
property.

## Sources
- Figma `DS-IA-NEPHOS 5.0`, board `1512:27498` and set `1512:719`
- `design.md` — the tokens named in the evidence
- `fichas/_modelo.md`
