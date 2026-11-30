```json
{
  "id": "DSA-44",
  "goal": "Implement the nph-dialog, the modal window that blocks the page for a short task, in the contract accepted in Figma, and write its spec.",
  "phase": "F4",
  "approved_order": 450,
  "owner": "elvys",
  "state": "done",
  "piece": "nph-dialog",
  "dependencies": [],
  "gates": [
    {
      "id": "figma-docs-accepted",
      "description": "The nph-dialog documentation in Figma was accepted by Indiane, with the Figma UX QA and the textual audit approved, and its tokens are on v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-44/documentacao-figma-aceita-2026-10-21.md",
      "result": "passed",
      "verified_at": "2026-10-21",
      "verified_by": "indiane"
    },
    {
      "id": "review-and-merge",
      "description": "Component, CSS, tests, stories and spec pass the proof commands and are merged into v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-44/review-and-merge-2026-10-24.md",
      "result": "passed",
      "verified_at": "2026-10-24",
      "verified_by": "claude-code"
    }
  ],
  "blockers": [],
  "pending_decisions": [],
  "evidence": [
    "docs/operacao/evidencias/DSA-44/documentacao-figma-aceita-2026-10-21.md",
    "docs/operacao/evidencias/DSA-44/review-and-merge-2026-10-24.md"
  ],
  "decision_refs": [
    "docs/decisoes-tecnicas.md#p87",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-08.md, Elvys writes component code and specs; Claude takes only tokens",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-21.md, nph-dialog visual acceptance, width that hugs the content, Figma UX QA approved, documentation accepted, textual audit approved and the 20 tokens; the hover token color/secondary-on-dialog-hover was added afterwards",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-30.md (06:0x to 06:1x), lot P3 of the pending decisions: Indiane answered D1 to D6 (the 6 decisions of the nph-dialog stay valid while it exists in the code) in the chat, all as recommended, after market research with sources; D1 and D3 change the code in DSA-131; the 11 tokens dialog/highlight-* are on v/5.0.0"
  ],
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=1368-27",
    "date": "2026-10-21",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The nph-dialog board (1368:27), with its `Documentação` frame (2277:2), was accepted as the API and behavior specification of the nph-dialog. COMPONENT_SET 2268:52262; parts .nph-dialog/destaque 2268:52091 and .nph-dialog/conteúdo 2311:5339. The specification, converted to text, is in the evidence of the figma-docs-accepted gate."
  },
  "git_review": {
    "branch": "claude/dsa-44-nph-dialog-07ca69",
    "commit": "ffbecfdb1a20ddd5a54ffa73e9fef5dd5d8634aa",
    "pr": "115"
  },
  "context": null,
  "updated_at": "2026-11-30"
}
```

# DSA-44 — nph-dialog, the modal window for a short task

## Goal
The `nph-dialog` exists in `src/components/nph-dialog/`, with a spec, tests and
stories, in the contract accepted in Figma.

## Where the contract is
In the evidence of the `figma-docs-accepted` gate:
`docs/operacao/evidencias/DSA-44/documentacao-figma-aceita-2026-10-21.md`. It
carries the Figma documentation converted to text, with the tokens of each part.
There is no need to open Figma.

## Why it is ready
It depends on no other task to be built. Every token it uses is on `v/5.0.0`:
the 21 new tokens (14 semantic and 7 primitives) were taken to the token sources,
to `tokens.css` and to `design.md` together with this task. The footer uses the
`nph-button` (DSA-13, done) and the lines use the `nph-separator` (DSA-10, done).

## Decisions answered on 2026-11-30
Indiane answered D1 to D6 in the chat on 2026-11-30, in lot P3 of the pending decisions, all as recommended, after market research with sources. First she confirmed that the six still apply while the `nph-dialog` exists in the code (the `nph-command` mounts it, P123). The code work is in DSA-131, so this task stays done.

| ID | Answer | What the code does |
|---|---|---|
| D1 | Every dialog stacks its footer buttons by itself below the `md` breakpoint (768 px), one per line at full width, the primary on top. The `actions` property loses its effect: it is marked deprecated in the code and the sheet, warns only in development and leaves only in 6.0.0. shadcn (https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/dialog.tsx ) and Fluent 2 (https://raw.githubusercontent.com/microsoft/fluentui/master/packages/react-components/react-dialog/library/src/components/DialogActions/useDialogActionsStyles.styles.ts ) stack by themselves; the nph-popconfirm already stacks what does not fit (DSA-99 D-2). | Changes in DSA-131. |
| D2 | Accepted: 16 px between the dialog and the edge of a small window, `layout/margin-compact`, as shadcn (https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/dialog.tsx ). | Nothing changes. |
| D3 | The highlight icon follows the icon box of the nph-popconfirm (DSA-99): a square box with radius 8 (`dialog/highlight-radius` → `radius/inset`), padding 8 (`dialog/highlight-padding` → `core/space/200`, the same exception to T9 as `popconfirm/icon-box-padding`) and a solid icon of 24 (`dialog/highlight-icon-size` → `icon/size-lg`), 40 in all, before the title, aligned to the top. A new property `status` (`info`, `success`, `warning`, `error`; none by default) turns it on, with the Font Awesome solid icons `circle-info`, `circle-check`, `triangle-exclamation` and `circle-xmark`; the box takes `dialog/highlight-<status>-surface` (→ `status/<status>-surface`) and the icon `dialog/highlight-<status>-icon` (→ `status/<status>`). Icon over box: 4.40 to 5.89:1 in light and 5.86 to 6.75:1 in dark (WCAG 1.4.11 asks 3:1). The 11 tokens are on `v/5.0.0`. Figma: board `8566:74275` and part `.nph-dialog/destaque` `8566:74299`. Sources: `nph-popconfirm.css` and the `popconfirm/icon-box-*` tokens; Ant modal confirm (https://raw.githubusercontent.com/ant-design/ant-design/master/components/modal/style/confirm.ts ); Atlassian modal dialog (https://atlassian.design/components/modal-dialog/usage ). | Changes in DSA-131. |
| D4 | Accepted: the header line runs inside the padding, `space/stack` (16) between the header and its line and `space/inline` (8) between the title and the close button, as Fluent 2 and shadcn. | Nothing changes. |
| D5 | Accepted: a click on the veil does not close by default, so a half-filled form is not lost; `close-on-backdrop` turns it on for a dialog that only shows information. This is the default of the native `<dialog>` (https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog ); Carbon (https://carbondesignsystem.com/components/modal/usage/ ) and Ant (https://ant.design/components/modal ) protect forms the same way. | Nothing changes. |
| D6 | Accepted: the content keeps at least one control row, `control/height-large` (44), and the whole window scrolls when it does not fit, as Fluent 2 (https://raw.githubusercontent.com/microsoft/fluentui/master/packages/react-components/react-dialog/library/src/components/DialogSurface/useDialogSurfaceStyles.styles.ts ). | Nothing changes. |

## How it is proved
**`figma-docs-accepted`** — passed. **`review-and-merge`** — component, CSS,
tests, stories and spec pass the proof commands in
`docs/operacao/component-handoff.md` and are merged into `v/5.0.0`.

## Relations with other tasks
- The close button is the icon-only `nph-button` in the `nph-icon-button`
  contract (DSA-43, ready). The dialog uses the icon-only button as it is on
  `v/5.0.0`; the circular shape and the tooltip of DSA-43 do not block it.
- The `nph-alert-dialog` builds on the `nph-dialog` without the close button.
  It has no task yet: its Figma acceptance is still open.

## What this task does not do
It does not create a token or change a token value. It does not build the
`nph-alert-dialog`. It does not change Figma.

## Sources
- Figma `DS-IA-NEPHOS 5.0`, board `1368:27`, set `2268:52262` and parts
  `2268:52091` and `2311:5339`
- `design.md` — the tokens named in the evidence
- `fichas/_modelo.md`
