```json
{
  "id": "DSA-41",
  "goal": "Implement the nph-input-otp, the short code field with one cell per digit, in the contract accepted in Figma, and write its spec.",
  "phase": "F4",
  "approved_order": 420,
  "owner": "elvys",
  "state": "done",
  "piece": "nph-input-otp",
  "dependencies": [],
  "gates": [
    {
      "id": "figma-docs-accepted",
      "description": "The nph-input-otp documentation in Figma was accepted by Indiane, with the Figma UX QA and the textual audit approved, and its tokens are on v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-41/documentacao-figma-aceita-2026-10-16.md",
      "result": "passed",
      "verified_at": "2026-10-16",
      "verified_by": "indiane"
    },
    {
      "id": "review-and-merge",
      "description": "Component, CSS, tests, stories and spec pass the proof commands and are merged into v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-41/review-and-merge-2026-10-24.md",
      "result": "passed",
      "verified_at": "2026-10-24",
      "verified_by": "claude-code"
    }
  ],
  "blockers": [],
  "pending_decisions": [],
  "evidence": [
    "docs/operacao/evidencias/DSA-41/documentacao-figma-aceita-2026-10-16.md",
    "docs/operacao/evidencias/DSA-41/review-and-merge-2026-10-24.md"
  ],
  "decision_refs": [
    "docs/decisoes-tecnicas.md#p85",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-08.md, Elvys writes component code and specs; Claude takes only tokens",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-16.md, nph-input-otp visual acceptance, Figma UX QA approved, documentation accepted, textual audit approved and the token color/link",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-23.md (15:0x), lot A of the pending decisions of the v1 closing: Indiane answered D2 to D4 in the chat, all as recommended, after market research with sources; D2 and D4 change the code in DSA-115",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-30.md (06:0x to 06:1x), lot P3 of the pending decisions: Indiane answered D1 in the chat, all as recommended, after market research with sources; it does not change the code"
  ],
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=1633-122",
    "date": "2026-10-16",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The nph-input-otp board (1633:122), with its `Documentação` frame, was accepted as the API and behavior specification of the nph-input-otp. COMPONENT_SET 1633:120; cell set nph-input-otp / casa 1633:29. The specification, converted to text, is in the evidence of the figma-docs-accepted gate."
  },
  "git_review": {
    "branch": "claude/dsa-41-nph-input-otp-d795bb",
    "commit": "33630024ca2335914a6a1188edbc9f8724e7749c",
    "pr": "110"
  },
  "context": null,
  "updated_at": "2026-11-30"
}
```

# DSA-41 — nph-input-otp, the short code field with one cell per digit

## Goal
The `nph-input-otp` exists in `src/components/nph-input-otp/`, with a spec,
tests and stories, in the contract accepted in Figma.

## Where the contract is
In the evidence of the `figma-docs-accepted` gate:
`docs/operacao/evidencias/DSA-41/documentacao-figma-aceita-2026-10-16.md`. It
carries the Figma documentation converted to text, with the tokens of each part.
There is no need to open Figma.

## Why it is ready
It depends on no other task to be built. Every token it uses is on `v/5.0.0`,
`color/link` included: the new token was taken to `semantic.tokens.json` and to
`design.md` together with this task.

## Decisions answered on 2026-11-23
Indiane answered D2 to D4 in the chat on 2026-11-23, in lot A of the pending decisions of the v1 closing, all as recommended, after market research with sources.

| ID | Answer | What the code does |
|---|---|---|
| D2 | Yes: a mode that takes digits only, with `inputmode="numeric"`, so a phone shows the numeric keyboard. GOV.UK uses `inputmode="numeric"` for a security code (https://design-system.service.gov.uk/patterns/confirm-a-phone-number/ ), and shadcn has a digits-only mode for codes (https://ui.shadcn.com/docs/components/input-otp ). | Changes in DSA-115. |
| D3 | Accepted: `masked` on the host hides every cell, without changing the value. Ant Design does the same with `mask` on the whole Input.OTP (https://ant.design/components/input ). | Nothing changes. |
| D4 | No new look: the resend action is a common ghost `nph-button`, with no link color and no underline. Resend is an action on the same screen, so it is a button; GOV.UK uses a link because it leads to another page (https://design-system.service.gov.uk/patterns/confirm-a-phone-number/ ). | No nph-button task. The resend examples come to the Docs page with the common ghost button, in DSA-115. |

## Decisions answered on 2026-11-30
Indiane answered D1 in the chat on 2026-11-30, in lot P3 of the pending decisions, all as recommended, after market research with sources.

| ID | Answer | What the code does |
|---|---|---|
| D1 | Accepted, as the nph-input (DSA-16): hover border `color/input-hover` on every cell while the pointer is over the field, halo width `focus/ring-width`, opacity `state/disabled-opacity`, and disabled wins over error (one input behind the cells). shadcn draws its OTP the same way (https://github.com/shadcn-ui/ui/blob/main/apps/v4/registry/new-york-v4/ui/input-otp.tsx ); Fluent 2 input (https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-input/library/src/components/Input/useInputStyles.styles.ts ). | Nothing changes. |

## How it is proved
**`figma-docs-accepted`** — passed. **`review-and-merge`** — component, CSS,
tests, stories and spec pass the proof commands in
`docs/operacao/component-handoff.md` and are merged into `v/5.0.0`.

## Relations with other tasks
- The `nph-field` (DSA-28) carries the label, the help text and the error of the
  field; the `nph-input-otp` enters it through the control swap.
- The resend button is a ghost `nph-button` (DSA-13, done) used in composition
  below the field; it is not part of this piece.

## The examples inside the nph-field
Elvys decided on 2026-10-22, as Indiane did for the `nph-icon` page in DSA-33 D2,
that the two required examples inside the `nph-field` ("Code sent by e-mail, in
the `nph-field`" and "Wrong code, with the error message") could wait for DSA-28.
DSA-28 was merged in PR #105 before this delivery opened its pull request, so both
examples are in this delivery, with the real `nph-field`.

## What this task does not do
It does not create a token or change a token value. It does not build the resend
button as part of the set. `ocultar dígito` exists on the cell only, not on the
set: the evidence says so.

## Sources
- Figma `DS-IA-NEPHOS 5.0`, board `1633:122`, set `1633:120` and cell set `1633:29`
- `design.md` — the tokens named in the evidence, `color/link` included
- `fichas/_modelo.md`
