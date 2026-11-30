```json
{
  "id": "DSA-16",
  "goal": "Implement the nph-input, the one-line field to type or edit a value, with the contract accepted in Figma, and write its spec.",
  "phase": "F4",
  "approved_order": 260,
  "owner": "elvys",
  "state": "done",
  "piece": "nph-input",
  "dependencies": [],
  "gates": [
    {
      "id": "figma-docs-accepted",
      "description": "The nph-input documentation in Figma was accepted by Indiane, with the Figma UX QA and the textual audit approved, and its tokens are on v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-16/documentacao-figma-aceita-2026-10-01.md",
      "result": "passed",
      "verified_at": "2026-10-02",
      "verified_by": "indiane"
    },
    {
      "id": "review-and-merge",
      "description": "Component, CSS, tests, stories and spec pass the proof commands and are merged into v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-16/review-and-merge-2026-10-23.md",
      "result": "passed",
      "verified_at": "2026-10-23",
      "verified_by": "claude-code"
    }
  ],
  "blockers": [],
  "pending_decisions": [],
  "evidence": [
    "docs/operacao/evidencias/DSA-16/documentacao-figma-aceita-2026-10-01.md",
    "docs/operacao/evidencias/DSA-16/review-and-merge-2026-10-23.md"
  ],
  "decision_refs": [
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-08.md, Elvys writes component code and specs; Claude takes only tokens",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-16.md, Indiane answered D1 to D7 of the nph-input",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-16.md, DSA-33 D2: the nph-icon example inside nph-input comes with this task",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-23.md (15:0x), lot A of the pending decisions of the v1 closing: Indiane answered D1 to D3 (the points opened on 2026-10-22, not the D1 to D3 answered on 2026-10-16) in the chat, all as recommended, after market research with sources",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-30.md (06:0x to 06:1x), lot P3 of the pending decisions: Indiane answered D4 and D5 in the chat, all as recommended, after market research with sources; both change the code in DSA-131"
  ],
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=1195-532",
    "date": "2026-10-01",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The nph-input frame (1195:532) was accepted as the API and behavior specification of the nph-input. COMPONENT_SET 622:18359. The specification, converted to text, is in the evidence of the figma-docs-accepted gate."
  },
  "git_review": {
    "branch": "claude/dsa-16-nph-input-20ff0b",
    "commit": "29ff54f4439e945fd5668e0ed2d6f05d1c72a043",
    "pr": "99"
  },
  "context": null,
  "updated_at": "2026-11-30"
}
```

# DSA-16 — nph-input, the one-line text field

## Goal
The `nph-input` exists in `src/components/nph-input/`, with a spec,
tests and stories, in the contract accepted in Figma.

## Where the contract is
In the evidence of the `figma-docs-accepted` gate:
`docs/operacao/evidencias/DSA-16/documentacao-figma-aceita-2026-10-01.md`. It
carries the Figma documentation converted to text. There is no need to open Figma.

## Decisions answered
D1 to D7 are answered; the answers and the measures read from Figma are in the
evidence of the `figma-docs-accepted` gate, sections "Measures and tokens" and
"Decisions answered".

| ID | Answer | What the code does |
|---|---|---|
| D1 | v1 accepts `text`, `email`, `tel`, `url` and `search`. Password, number and mask are out of v1. | Accepts only these five types, with no extra parts. |
| D2 | The end icon always clears the value; swapping changes only the art. It shows only with a value. | Renders the end icon as a clear button, hidden when the value is empty. |
| D3 | `icon/size-sm`, `space/inline`, `space/control-padding`, `text/body-md` in both sizes, icons in `color/muted-foreground`. | Sets padding, gap, typography and icon size and color. |
| D4 | `focus/border` + `focus/halo`; in `foco-limpar`, `focus/border-radius-control` and `focus/radius-control-with-border` around the end target; the container keeps `color/input`. | Sets the focus border, halo and radii of the container and of the end target. |
| D5 | Error border `status/error`. `erro` + `hover` keeps `status/error`. `erro` + `foco-limpar`: container `status/error`, end target with the usual focus. `disabled` + `erro`: disabled wins. | Sets the precedence of the states in the CSS. |
| D6 | Default `layout/input-width`; it may stretch to its container; no minimum. | Sets the inline size of the host. |
| D7 | Icons in style `light`. | Uses the `light` variant of the inner icons. |

## The nph-icon example that waits for this task
DSA-33, D2 (Indiane, 2026-10-16): the `nph-icon` Docs page goes out without its
first example, because it needs `nph-input`. This task adds it to the Examples
section of `nph-icon.docs.stories.ts`, from the frame `1130:956`: an `nph-input`
(`size=default`) with the start icon `magnifying-glass` and the placeholder
"Search". Caption: "magnifying-glass in a search field, inside the control, at
`icon/size-sm`." The text goes into the three dictionaries.

## Decisions answered on 2026-11-23
Indiane answered D1 to D3 in the chat on 2026-11-23, in lot A of the pending decisions of the v1 closing, all as recommended, after market research with sources. These are the D1 to D3 opened on 2026-10-22 (section "Pending decisions"), not the D1 to D3 of the table "Decisions answered" above.

| ID | Answer | What the code does |
|---|---|---|
| D1 | Accepted: outside `nph-field`, `label` is the accessible name and becomes the `aria-label` of the inner field, with a warning in development when the field has no name at all. The W3C accepts `aria-label` when there is no visible label, as in a search field (https://www.w3.org/WAI/tutorials/forms/labels/ ). | Nothing changes. |
| D2 | Accepted: the clear button is one more Tab stop in a field with a value. Carbon does the same: the clear button of its search is the next Tab stop (https://carbondesignsystem.com/components/search/accessibility/ ). | Nothing changes. |
| D3 | Accepted: the clear target stays 24 by 24 in both sizes, which meets the minimum of WCAG 2.2, 2.5.8 (https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html ). | Nothing changes. |

## Decisions answered on 2026-11-30
Indiane answered D4 and D5 in the chat on 2026-11-30, in lot P3 of the pending decisions, all as recommended, after market research with sources. The code work is in DSA-131, so this task stays done.

| ID | Answer | What the code does |
|---|---|---|
| D4 | Yes, only the border color animates, on hover and on focus, in the pair `motion/hover-duration` and `motion/hover-easing` (100 ms), the role `design.md` gives to hover, focus and color change. The focus halo appears at once, with no animation. Mantine animates the input border in 100 ms (https://github.com/mantinedev/mantine/blob/master/packages/@mantine/core/src/components/Input/Input.module.css ). A color change is not motion (WCAG 2.3.3, https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html ), so nothing changes under reduced motion. The nph-textarea and the nph-input-otp do not animate either; taking the same rule to them is another decision. | Changes in DSA-131. |
| D5 | Yes, `readonly` enters v1, drawn as the read-only nph-textarea (DSA-38, DSA-119): the rest border, no change on hover, visible focus (border and halo, WCAG 2.4.7). Carbon draws its read-only text input the same way (https://carbondesignsystem.com/components/text-input/usage/ ); the field stays focusable and its value is submitted (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/readonly ). Figma: `state=leitura` of the nph-input set `622:18359`, in the three sizes. | Changes in DSA-131. |

## How it is proved
**`figma-docs-accepted`** — passed. **`review-and-merge`** — component, CSS,
tests, stories and spec pass the proof commands in
`docs/operacao/component-handoff.md` and are merged into `v/5.0.0`.

## Pending decisions
None. D1 to D3 were answered on 2026-11-23 and D4 and D5 on 2026-11-30 (sections "Decisions answered on 2026-11-23" and "Decisions answered on 2026-11-30").

## What this task does not do
It does not create a token or change a token value.

## Sources
- Figma `DS-IA-NEPHOS 5.0`, frame `1195:532` and set `622:18359`
- `design.md` — the tokens named in the evidence
- `fichas/_modelo.md`
