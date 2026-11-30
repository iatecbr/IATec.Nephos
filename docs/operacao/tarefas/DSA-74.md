```json
{
  "id": "DSA-74",
  "goal": "Implement the nph-file-upload, a drop zone to choose or drop files in a form with the list of the files right below it, in the contract accepted in Figma, and write its spec.",
  "phase": "F4",
  "approved_order": 730,
  "owner": "elvys",
  "state": "done",
  "piece": "nph-file-upload",
  "dependencies": [
    "DSA-03",
    "DSA-09",
    "DSA-13",
    "DSA-28",
    "DSA-51"
  ],
  "gates": [
    {
      "id": "figma-docs-accepted",
      "description": "The nph-file-upload documentation in Figma was accepted by Indiane, with the Figma UX QA and the textual audit approved, and its tokens are on v/5.0.0.",
      "command": null,
      "evidence": "docs/operacao/evidencias/DSA-74/figma-docs-accepted-2026-11-10.md",
      "result": "passed",
      "verified_at": "2026-11-10",
      "verified_by": "indiane"
    },
    {
      "id": "stroke-style-token",
      "description": "The build accepts the strokeStyle type and the two border-style tokens that exist in Figma are in the repository: core.border-style.dashed (dashed) and file-upload.border-style pointing to {core.border-style.dashed}. Two steps, in this order (section 'What is left'): the code owner adds strokeStyle to HANDLED_TYPES in scripts/tokens-lib.mjs, with no token; then Claude creates the two tokens, as in Figma (approved decision; in Figma the dash is 6 and the gap is 4; in CSS dashed). Until then the drop zone uses border-style: dashed.",
      "command": "npm run build:tokens && npm run test:tokens",
      "evidence": "docs/operacao/evidencias/DSA-74/stroke-style-token-2026-11-30.md",
      "result": "passed",
      "verified_at": "2026-11-30",
      "verified_by": "helifiora"
    },
    {
      "id": "review-and-merge",
      "description": "Component, CSS, tests, stories and spec pass the proof commands and are merged into v/5.0.0.",
      "command": "git merge-base --is-ancestor d261d6c5bb58d997397c54e096ffa69aa0d896cb origin/v/5.0.0",
      "evidence": "docs/operacao/evidencias/DSA-74/review-and-merge-2026-11-11.md",
      "result": "passed",
      "verified_at": "2026-11-11",
      "verified_by": "claude-code"
    }
  ],
  "blockers": [],
  "pending_decisions": [],
  "evidence": [
    "docs/operacao/evidencias/DSA-74/figma-docs-accepted-2026-11-10.md",
    "docs/operacao/evidencias/DSA-74/review-and-merge-2026-11-11.md",
    "docs/operacao/evidencias/DSA-74/stroke-style-token-2026-11-30.md",
    "docs/operacao/evidencias/DSA-74/review-and-merge-2026-11-30.md"
  ],
  "decision_refs": [
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-10-08.md, component code and specs belong to the code owner; Claude takes only tokens",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-10.md, nph-file-upload: visual acceptance, Figma UX QA and textual audit approved, documentation accepted (item 1), and items 2 to 11 of the approval page approved (dashed border style token, spacing straight to core, thumbnail radius, the three uploading and done tokens per theme on the primitive, icon box and uploading icon on the primitive, state borders in dark at 40%, dragging icon on color/primary-on-surface, file-lines and file-image in nph-icon, compact format only in a container of 668 px or more, list with no scroll of its own, the other points of the appendix as recommended)",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-16.md, Indiane answered part of the pending decisions in the chat on 2026-11-16 and delegated the technical rest to Claude, with market research and sources; the visual and foundation points wait for previews in Figma; code changes in DSA-82",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-16.md, Indiane chose the recommended option 1 on the 15 Figma previews (frame 6753:17854, page 988:6952, light and dark) and released recording the answers and opening DSA-84 and DSA-85",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-26.md, lot N1: the build refuses the strokeStyle type, and the build script is code, so the type comes first from the code owner and the two tokens from Claude after it (D-1 closed)",
    "WORK BRAIN — 03 MEMÓRIA/diario/2026/2026-11-29.md, lot N7: Claude brought core.border-style.dashed and file-upload.border-style to the source, read again in Figma (VariableID 5734:32 and 5734:45), and moved this task back to ready"
  ],
  "external_origin": {
    "classification": "internal-allowed",
    "url_or_id": "https://www.figma.com/design/UuhW1qPkdkdQ6IAjOsxOua/DS-IA-NEPHOS-5.0?node-id=5311-8328",
    "date": "2026-11-10",
    "author": "indiane",
    "excerpt": null,
    "converted_decision": "The nph-file-upload documentation frame (5311:8328) was accepted as the API and behavior specification of nph-file-upload. COMPONENT_SET nph-file-upload (5297:7473) and COMPONENT_SET nph-file-upload-item (5298:7669). The specification, converted to text, is in the evidence of the figma-docs-accepted gate."
  },
  "git_review": { "branch": "feat/dsa-74-border-style-token", "commit": "49be6b1a0d29aee711ab487b439661d2fe4f5243", "pr": 220 },
  "context": null,
  "updated_at": "2026-11-30"
}
```

# DSA-74 — nph-file-upload, the drop zone and the list of files

## Goal
The `nph-file-upload` exists in `src/components/nph-file-upload/`, with a spec, tests and stories, in the contract accepted in Figma: a drop zone with a button that opens the file picker, and the list of the files right below it, each one with its upload state. It has two parts, the drop zone (`nph-file-upload`) and the file item (`nph-file-upload-item`).

## Where the contract is
In the evidence of the `figma-docs-accepted` gate: `docs/operacao/evidencias/DSA-74/figma-docs-accepted-2026-11-10.md`. It carries the Figma documentation converted to text, with the tokens of each part, the default behavior, the combined states, the limits, the inherited decisions, the icon and image rules and the answers to the appendix points. There is no need to open Figma.

## Specification to follow closely
- **Parts**: the drop zone (icon, phrase and button, rule) and the file item (icon box or thumbnail, name, format and size, status line, actions). The zone has two formats, default (stacked and centered) and compact (one row), and seven states: empty, hover, focus, dragging, error, limit and disabled. The item has seven states: ready, uploading, sent, error, done, done-hover and done-focus, and two types, file and image.
- **Trigger**: the real nph-button secondary solid "Choose files" inside the zone opens the file picker. The whole zone is not a button and takes no focus. The zone receives the dropped file and shows the dragging state. Dragging is never the only way: the button is the alternative (WCAG 2.5.7).
- **Zone states**: hover and focus come from the button (the button changes and the icon turns solid; the zone border does not change). Dragging: background, border, phrase and icon go to the brand colors, the phrase becomes "Drop to add the files" and the button disappears, with its place kept so the height does not change (186 in the default format). Error: the rule becomes the reason, with `circle-xmark`, in `file-upload/error-foreground`; background and border go to the error colors. Limit: background and border go to the warning colors, the phrase says the limit, the rule says how to free space and the button is disabled. Disabled: the whole zone under `file-upload/disabled-opacity`, with a real `disabled` on the button.
- **Item states**: ready appears when the upload happens together with the form. Uploading shows nph-spinner and "Uploading · 64%", with no bar. Sent shows `circle-check`. Error shows the reason with `circle-xmark` and "Try again". Done is the file already saved: the name is a link that opens the file; on hover the name is underlined and the border is `file-upload-item/border-done-hover`; on focus the ring draws the whole row.
- **Item type**: file shows `file-lines` in the box, in the color of the state; image shows an nph-image thumbnail (32 x 32, 1:1, `file-upload-item/thumbnail-size`), cut from the chosen file at 64 x 64 with `object-fit: cover`.
- **Keyboard and roles** (APG Button pattern, WCAG 2.2): the order is the "Choose files" button, then each item in visual order; inside the item, the name link (done), "Try again" (error) and the remove button. Enter and Space on the button open the picker; Enter on the name link opens the file, Space does nothing; on the remove button they remove the file or cancel the upload, named "Remove X" or "Cancel upload of X"; on "Try again" they send again. After the picker closes, the focus returns to the button. After a removal, the focus goes to the remove button of the next item, then of the previous one, then to the button when the list is empty. After "Try again" the focus goes to the remove button of the same item ("Cancel upload of X"), because the button disappears (WCAG 2.4.3, not documented by the design systems consulted).
- **Screen reader**: one `aria-live="polite"` region of the component announces added ("2 files added"), sent, error ("Error: X not sent. Reason.") and removed, without moving the focus. The progress stays in the visible text and in `role="progressbar"` on the item, with no announcement per percent. The zone error (limit, format) is tied to the button by `aria-describedby`. Decorative icons are `aria-hidden`.
- **Width**: the compact format only applies when the container is at least 668 px wide; below that the zone uses the default format, stacked; it never breaks into lines. Use a container query (Pend. 19). The default format is drawn at 480.
- **List**: no scroll of its own. It grows downward, item below item, with `file-upload/list-gap`, and scrolls with the page, up to the limit of files of the rule (Pend. 20). With no files, only the zone appears.
- **Combined states** (rule T11): zone in error or in limit + disabled: disabled wins, with no state border and no state background, only `file-upload/disabled-opacity`. Selected or checked does not apply. The item has no disabled state; with the whole form disabled, the code follows the same rule.
- **Inherited decisions**: the trigger is a real nph-button inside the zone; the dashed border comes from the stroke style only; typography comes from the `text/*` styles (`text/label-md` for the file name, `text/body-md` for the phrase of the zone, `text/body-sm` for the rule, format, size and status); the zone icon is `icon/size-lg`; the error, limit and sent borders are `status/*` in light and the status color at 40% in dark (`core/alpha/*-400-40`). The icon box has no background on done, done-hover and done-focus (her choice on the piece, with no token). Outside the component: web address, confirmation on removal, automatic upload as the default, an extra state for a server error, and a single file (nph-input-file).
- **Icon and image**: the zone icon is `cloud-arrow-up` of nph-icon at `file-upload/icon-size` (24), light on empty and disabled, solid on hover, focus, dragging, error and limit; in the error, `circle-xmark` light at `icon/size-sm` before the reason. In the item: `file-lines` (file type) or the thumbnail (image type), `circle-check` and `circle-xmark` light at 16, nph-spinner sm at 16, `rotate-right` on "Try again" and `xmark` on the remove button, with the weight of their own pieces. `file-lines` and `file-image` (light and solid) are new in nph-icon.

## Open points for the code
- The API that sets the format, the state, the accepted formats and size, the file limit, and the items with their state and type; and how the code tells "upload with the form" from "automatic upload".
- The `file-lines` and `file-image` icons (light and solid) go into nph-icon with this task; the Figma nph-icon set already has them.
- The hidden texts and the live region messages ("2 files added", "Error: X not sent. Reason.", "Uploading · 64%", "Upload complete, click to open"): who provides and translates them.
- The size and the type of the validation: where the format and size rules run and how the reason of each error is chosen (format and size are separate messages).
- How the thumbnail of the image type is generated (64 x 64, `object-fit: cover`) and what the image type does if nph-image is not in the first version (the `file-image` icon in the box, as the file type).
- How the container query for the 668 px switch is written and what the zone does between 480 and 668.
- Event, aria, slot, property and console warning, following the APG and the Custom Elements Manifest.

## Tokens that stay without a component token
The size of the `circle-xmark` of the reason and of the icons of the item uses `icon/size-sm`; the width of the focus halo uses `focus/ring-width`; the width of the focus border of the item is the one of `focus/border`'s rule (1 px); `file-upload/list-gap` belongs to the composition (zone and list), not to the zone.

## Why it is ready
The 64 tokens (`file-upload/*` 28 and `file-upload-item/*` 36) and the three new primitives `core/alpha/danger-400-40`, `core/alpha/success-400-40` and `core/alpha/warn-400-40` came with this task and are on `v/5.0.0`. The two tokens of the dashed border, `core/border-style/dashed` and `file-upload/border-style`, came on 2026-11-29, after the build took the `strokeStyle` type; what is left of the gate `stroke-style-token` is step 3 of "What is left". The pieces inside are done: nph-icon (DSA-03), nph-spinner (DSA-09), nph-button (DSA-13), nph-field (DSA-28) and nph-image (DSA-51).

## Decisions answered on 2026-11-16
Indiane answered D-4 in the chat on 2026-11-16, after market research with sources. D-2 was decided on that research by Claude, by her delegation. D-3 and D-5 were answered the same day on the previews in Figma: see the next section. D-1 was closed on 2026-11-26: see "What is left".

| ID | Answer | What the code does |
|---|---|---|
| D-2 | Decided: nph-button gains a description property that it forwards as `aria-describedby` inside its shadow root, so the rule and the reason of the zone describe the Choose files button itself (an id reference does not cross a shadow root). | Changes in DSA-82. |
| D-4 | Confirmed, with one message: the reason shows once, in the zone, in place of the rule; inside nph-field no second message line is drawn under the zone (WCAG 3.3.1; GOV.UK file upload). | DSA-82 checks it and, if nph-field draws its own line under the zone, removes it. |

## Decisions answered on 2026-11-16 on the Figma previews
Indiane chose the recommended option 1 on the previews in Figma (parent frame `6753:17854`, page Rascunho `988:6952`), in light and dark, after market research with sources.

| ID | Preview | Answer | What the code does |
|---|---|---|---|
| D-3 | V5 `6757:18671` | Confirmed: with the zone disabled, the items dim with `file-upload/disabled-opacity`, go back to the ready look, their buttons are disabled and the name has no link (a disabled component is exempt from 3:1, WCAG 1.4.11). | Nothing changes. |
| D-5 | V6 `6757:18862` | Confirmed the reading of the code: the status takes a third line, under format and size; the ready item has no status (66); the others are 86; in the complete state the name becomes a link to the saved file (Carbon, file uploader). | Nothing changes. |

## What is left (2026-11-26)
D-1 is closed. On 2026-11-26 Claude read both tokens in Figma (`core/border-style/dashed`, string `dashed`, VariableID `5734:32`; `file-upload/border-style` pointing to it in light and dark, VariableID `5734:45`). The build stops on them: `strokeStyle` is not in `HANDLED_TYPES` (defined in `scripts/tokens-lib.mjs`, checked in `scripts/build-tokens.mjs`, "$type not handled"). The build script is code, so the order is:

1. **Code owner** (done on 2026-11-27, in the batch pull request of DSA-126 and DSA-74): add `strokeStyle` to `HANDLED_TYPES` in `scripts/tokens-lib.mjs`, so the build writes the string as it is (`--nph-core-border-style-dashed: dashed;`), and add its check to `scripts/test-invariance.mjs`. The check writes its fixture in a group that does not exist in the source (for example `core.core['fixture-stroke']`), never replacing the `border-style` group, so it still passes when the real tokens come in (the same trap as the percentage fixture of DSA-85). Create no token. Then move this task to `blocked`, with one blocker: `what_blocks` "the two border-style tokens are not in the source", `owner` `claude-figma`, `what_resolves` "Claude brings core.border-style.dashed and file-upload.border-style; then this task moves to ready".
2. **Claude** (done on 2026-11-29: both tokens read again in Figma and in the source; `tokens.css` writes `--nph-core-border-style-dashed: dashed;` and `--nph-file-upload-border-style: var(--nph-core-border-style-dashed);`): brings the two tokens to the source, as in Figma: `core.border-style.dashed` (`{ "$type": "strokeStyle", "$value": "dashed" }`) and `file-upload.border-style` (`{ "$type": "strokeStyle", "$value": "{core.border-style.dashed}" }`), with the counts per layer, and moves this task back to `ready`.
3. **Code owner:** the drop zone reads `var(--nph-file-upload-border-style)` instead of the literal `dashed`; the gate `stroke-style-token` passes and the task can close.

## How it is proved
**`figma-docs-accepted`** — passed. **`stroke-style-token`** — `npm run build:tokens` and `npm run test:tokens` pass with `strokeStyle` handled and the two tokens in the source. **`review-and-merge`** — component, CSS, tests, stories and spec pass the proof commands in `docs/operacao/component-handoff.md` and are merged into `v/5.0.0`.

## What this task does not do
The code does not create a token or change a token value: the two `border-style` tokens of the gate `stroke-style-token` come from Claude, after the build takes the type (see "What is left"). It does not change Figma. It does not change nph-button, nph-icon-button, nph-spinner or nph-image. It does not build the single-file field (nph-input-file) nor the file list in table columns (that is a composition with nph-data-table).

## Sources
- Figma `DS-IA-NEPHOS 5.0`, documentation frame `5311:8328` and the evidence of the `figma-docs-accepted` gate
- Component sets: drop zone `5297:7473`, file item `5298:7669`
- WAI-ARIA APG, Button pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
- Salt, File drop zone: https://www.saltdesignsystem.com/salt/components/file-drop-zone/accessibility
- React Aria, DropZone: https://react-aria.adobe.com/DropZone
- GOV.UK, File upload: https://design-system.service.gov.uk/components/file-upload/
- Carbon, File uploader: https://carbondesignsystem.com/components/file-uploader/usage/
- WCAG 2.2: Focus Order, Dragging Movements and Status Messages
- `design.md` — the tokens named in the evidence
- `fichas/_modelo.md`
