---
piece: edit-panel
level: block
status: active
solves: >-
  Lets the person change one record without losing the list: a modal side panel on the right,
  over the list and its scrim, with a header, a free body that is the only part that scrolls and
  a footer with Cancel and the save action. Nothing changes until the person saves, and Cancel is
  the safe way out.
use_when:
  - "To change the data of an item of a list or of a management screen without losing the list from view."
  - "When the person needs a safe way out by Cancel and the change applies only on save."
  - "When the form is short and has one column, such as the permissions of a folder."
do_not_use_when:
  - "A short task of one or two questions: use nph-dialog."
  - "An adjustment that applies at once, with no Save."
  - "The filters of a list: use the Filter bar block."
api:
  open:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The panel is open. The consumer sets it to open the panel. The block sets it to false when
      it closes after Cancel, close, Esc or Save without changes, unless the page cancels
      nph-close.
  state:
    type: "rest | loading | saving | save-error"
    required: false
    default: "rest"
    reflects: true
    constraint: >-
      The page chooses it. `rest` is editing. `loading` is the wait on open: the body is replaced
      by the Empty and loading states block and Save is disabled. `saving` is after the click on
      Save: Save is loading. `save-error` is a failed send: the inline error notice shows at the
      top of the body. A value outside the four draws nothing and emits console.error in
      development.
  size:
    type: "default | large"
    required: false
    default: "default"
    reflects: true
    constraint: >-
      The size of the block's own buttons, close, Back and the footer buttons. `large` is for a
      wide touch screen; the narrow width is always large. The fields of the body are the
      consumer's.
  heading:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: >-
      The name of the task, already localized. It is the h2 that names the dialog. Without it
      the block draws nothing and emits console.error in development.
  description:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The reach of the change, under the title. It describes the dialog. Empty: no subtitle."
  dirty:
    type: boolean
    required: false
    default: "false"
    reflects: false
    constraint: >-
      The body has changes. The page tells the block; the block never reads the fields of the
      body (EP-PD7). Save without changes asks to close and sends nothing.
  back:
    type: boolean
    required: false
    default: "false"
    reflects: false
    constraint: "Shows Back, an icon-only button at the start of the header, for a second level inside the panel."
  back-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The accessible name of Back. Required while `back` is on."
  badge-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The situation of the record. With text, the warning badge shows beside the title."
  header-separator:
    type: boolean
    required: false
    default: "false"
    reflects: false
    constraint: "Shows a separator below the header."
  close-label:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: "The accessible name of the close button, already localized. Without it the block draws nothing and emits console.error in development."
  cancel-label:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: "The text of Cancel. Without it the block draws nothing and emits console.error in development."
  save-label:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: "The verb of the task, such as `Salvar permissões`. Without it the block draws nothing and emits console.error in development."
  tertiary-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The text of the tertiary action at the start of the footer. Empty: no tertiary action."
  tertiary-danger:
    type: boolean
    required: false
    default: "false"
    reflects: false
    constraint: "The tertiary action is danger, because it deletes or disables."
  loading-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The waiting text of `loading`, such as `Carregando dados`, already localized. The block has no default text."
  error-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The text of the inline error notice of `save-error`, already localized. Empty: no notice. The block has no default text."
  slot-default:
    type: slot
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The body: the consumer's own fields, such as nph-field with nph-input or nph-select. It is
      the only part that scrolls, never sideways. While `loading` it is kept in the page and hidden.
  event-nph-close:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired, cancelable, when Cancel, close, Esc or Save without changes asks to close, with
      `{ source }` of `cancel`, `close-button`, `escape` or `save`. The block closes unless the
      page cancels it.
  event-nph-save:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when Save is pressed with changes. The page sends and sets `state`. It does not fire while `loading` or `saving`."
  event-nph-back:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when Back is pressed. The page swaps the body."
  event-nph-tertiary:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired when the tertiary action is pressed. The page handles it."
variants:
  width:
    axis: appearance
    choose_when: "The default width, `layout/dialog-md`, on a wide window; the full screen below 768 px. The window decides; the consumer never chooses."
    do_not_combine_with:
      - "a third, wide width."
  state:
    axis: appearance
    choose_when: "Rest while editing; loading on open; saving after the click on Save; save error when the send fails."
    do_not_combine_with: []
states:
  rest:
    token: "color/dialog, elevation/drawer, overlay/scrim, radius/overlay, space/overlay-padding"
    changes_for_user: "A modal panel on the right, over the list, with a scrim; the person edits the body."
  loading:
    token: "space/section (by the Empty and loading states block)"
    changes_for_user: "The title stays in view, the body shows the wait with its text, and Save is disabled."
  saving:
    token: "state/disabled-opacity (by nph-button)"
    changes_for_user: "Save shows a spinner and keeps its text; Cancel and close stay enabled; the fields stay as they are."
  save-error:
    token: "notification/* of the error type, field/error-foreground"
    changes_for_user: "An error notice at the top of the body, the field in error and the focus on it; the data stay."
business_rules:
  - "The changes apply only on Save. Cancel, close and Esc leave the record as it was."
  - "Save is enabled while editing, with the verb of the task; it is disabled only while loading, because there is nothing to save."
  - "Save without changes closes the panel and sends nothing."
  - "A click on the scrim does not close the panel."
  - "While saving, Cancel, close and Esc close the panel even with changes; the send goes on and the page tells the person the result by a toast (EP-PD3)."
  - "Cancel is a secondary outline button, because the solid one has the color of the panel in dark."
  - "Only the body scrolls. If the header, the footer and one large row do not fit in a short window, the whole panel scrolls."
  - "The block has no default text: every text is consumer content, already localized."
domain_errors:
  - "The save fails: the page sets `save-error`, the notice shows at the top of the body, the page marks the field in error in its nph-field, and the data stay."
  - "The load fails: not a state of the block. The page puts the Empty and loading states block in error, with a retry action, in the body."
tokens:
  surface: color/dialog
  title: color/dialog-foreground, text/heading-md
  description: color/muted-foreground, text/body-md
  width: layout/dialog-md
  radius: radius/overlay
  padding: space/overlay-padding
  shadow: elevation/drawer
  scrim: overlay/scrim
  gaps: space/stack, space/stack-snug, space/inline, space/inline-loose, space/section
  motion: motion/enter-duration, motion/enter-easing, motion/exit-duration, motion/exit-easing, motion/reduced-duration
  danger_focus: focus/border, through --nph-button-focus-border on the danger tertiary action only
ai_hints:
  - "Use nph-edit-panel over a list to edit one record; give it heading, close-label, cancel-label and save-label, and put the fields in the default slot."
  - "Set open to show it and state to rest, loading, saving or save-error; handle nph-save, send, then set state."
  - "Set dirty when the body has changes; with no changes Save closes the panel by itself."
  - "Write the verb of the task on Save, such as `Salvar permissões`."
  - "Do not disable Save until the form is valid; show the error on click."
  - "Do not draw a skeleton or a loading shape in the body; state loading draws the Empty and loading states block."
  - "Do not choose the width; the window decides."
accessibility:
  semantics: "A modal dialog, role dialog with aria-modal, named by the title (an h2) with aria-labelledby and described by the subtitle with aria-describedby. The page behind is inert. Close is named by close-label."
  accessible_name: "The dialog by heading; close by close-label; Back by back-label; Save and Cancel by their text."
  keyboard:
    - "Tab and Shift+Tab move only inside the panel; the page behind is inert."
    - "Esc asks to close, as close does. With a list open inside the panel, Esc closes the list first; with the tooltip of close open, the first Esc closes the tooltip."
    - "Enter or Space presses a button."
  focus: "On open the focus goes to the control with autofocus, else to the first focusable of the body, then of the footer, then to close; static text is never a candidate and the tertiary action never is (EP-PD4). While loading it goes to close; when loading ends the block moves no focus (EP-PD10). In save error it goes to the first control of the body marked invalid. When the page swaps the body and the focus is lost, the same chain runs again, except on Back, where the focus returns to the control that opened the second level if it is back in the body. On close it returns to the button that opened the panel."
  contrast: "Each piece holds its own. Over the panel the title and text measure 19.23:1 in light and 6.68:1 in dark and the subtitle 8.07:1 and 4.69:1; the dividers are decorative."
  color_alternative: "The save error has an icon, a text and the message in the field; saving has a spinner in the button; the badge says the situation in text."
invalid_combinations:
  - "No heading, close-label, cancel-label or save-label: the block draws nothing and emits console.error in development."
  - "A state outside the four: the block draws nothing and emits console.error in development."
  - "Save disabled until the form is valid."
  - "A solid Cancel."
  - "A skeleton in the body while loading on open."
  - "Closing by a click on the scrim."
relations:
  combines_with: [nph-button, nph-icon, nph-separator, nph-badge, nph-notification, nph-popconfirm, nph-field, nph-label, nph-input, nph-select, nph-toast-region]
  parents: ["list", "management screen"]
  children: [nph-button, nph-separator, nph-badge, nph-notification, nph-empty-and-loading-states]
  complements_block: [empty-and-loading-states]
  appears_in: []
  requires: [nph-button]
  acceptable_variations:
    - "the default width or the full screen below 768 px"
    - "the states rest, loading, saving or save error"
    - "the tertiary action on or off, normal or danger"
    - "Back, the badge and the header divider on or off"
    - "any body"
  layout_context: "Over a list or a management screen, flush to the right edge, the height of the window, with the scrim; the page behind is inert."
  composition_goal: "Let the person change one record without losing the list, with a safe way out by Cancel, applying only on save. The domain error is the save failure, with the data kept."
anti_patterns:
  - "Save disabled until the form is valid."
  - "A solid Cancel, which disappears over the panel in dark."
  - "A skeleton while loading on open."
  - "Closing by a click on the scrim."
  - "A new drawer component for this panel."
  - "A second modal opened over the panel."
sources:
  design_md: "design.md, section 9, layout/dialog-md, color/dialog, overlay/scrim, elevation/drawer, radius/overlay and the motion roles"
  decision: "Acceptance of the Figma documentation by the design owner, task DSA-170; decisions EP-PD1 to EP-PD10 of that task, provisional until the code owner closes them"
  tests: "packages/web-components/src/blocs/nph-edit-panel/nph-edit-panel.test.ts"
  usage_evidence: "The screens of the first delivery of the Signature prototype, where a folder, a document type and its rules are edited in a side panel over the list"
  storybook: "packages/web-components/src/blocs/nph-edit-panel/nph-edit-panel.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 1504:94205, documentation 2317:15120, annex 2317:15124, COMPONENT_SET 2306:9124"
---
# edit-panel
The element is `nph-edit-panel`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** a person who manages a list needs to change one record without losing
the list. The block opens a modal side panel on the right, over the list and its scrim, with the
fields of that record. Nothing changes until the person saves; Cancel is the safe way out.
**When to use:**
- To change the data of an item of a list or of a management screen without losing the list from view.
- When the person needs a safe way out by Cancel and the change applies only on save.
- Turn on Back when the panel opens a second level; turn on the badge to show the situation of the record.
**When NOT to use:**
- A short task of one or two questions: use `nph-dialog`.
- An adjustment that applies at once, with no Save.
- The filters of a list: use the Filter bar block.
## Variants
**By appearance:** `width` (default, 560 px by `layout/dialog-md`; narrow, the full screen below
768 px) and `state` (rest, loading, saving, save error), the eight variants of the Figma set. The
header parts Back, the badge and the header divider, and the tertiary action, are on or off.
**By size:** the block's own buttons are default, or large in the narrow width and by `size`.
**By density:** `not_applicable`.
**Choose this variant when:** the window decides the width; the page decides the state.
**Do not combine with:** a third, wide width.
## States
| State | Token | What changes for the person |
|---|---|---|
| rest | `color/dialog`, `elevation/drawer`, `overlay/scrim`, `radius/overlay` | A modal panel on the right, over the list, with a scrim |
| loading | `space/section` | The title in view, the wait in the body, Save disabled |
| saving | `state/disabled-opacity` | Save with a spinner and its text; Cancel and close enabled |
| save-error | `notification/*` of the error type | The notice at the top of the body, the field in error, the data kept |
**Feedback and focus:** hover, focus, disabled and loading belong to the pieces the block holds.
**Business rule the piece carries:**
- The changes apply only on Save.
- Save is enabled while editing and closes the panel when there are no changes.
- A click on the scrim does not close the panel.
- While saving, Cancel, close and Esc close the panel; the page reports the result by a toast.
- Cancel is secondary outline.
- Only the body scrolls.
**Domain error states:** the save failure, shown by `save-error`; the load failure is the Empty and
loading states block in error, placed by the page.
**Decisions:** the pending decisions EP-PD1 to EP-PD10 of the task DSA-170 follow the provisional
behavior written there, and this spec records what the code does. The shell is a local piece over
a native modal dialog, as the Filter bar side panel, because `nph-drawer` is out of the first
version (EP-PD1). Until `nph-popconfirm` answers its use inside a modal dialog, Cancel, close and
Esc close the panel with no confirmation, and the discard confirmation of the design is not in
the code (EP-PD2). The page tells the block there are changes with `dirty` (EP-PD7). The block has
no default text, so the waiting text, the error text and every label come from the consumer, in
its language: the texts of the Figma frame, such as `Carregando dados`, are the examples of the
stories (EP-PD8). The narrow width follows the window, with no property (EP-PD5). When the page swaps the body and
the focus is lost, the block keeps the control of the body that had the focus as the opener of the
second level; on Back, if the page puts that control back, the focus returns to it, otherwise the
chain of the initial focus runs again (EP-PD10).
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | A modal dialog named by the title (h2) and described by the subtitle; the page behind is inert |
| Accessible name | The dialog by `heading`; close by `close-label`; Back by `back-label` |
| Keyboard and focus | Tab stays inside the panel; Esc asks to close, an open list first; the initial focus chain skips static text and the tertiary action; the focus returns to the trigger |
| Contrast | Each piece holds its own; title and text 19.23:1 in light and 6.68:1 in dark over the panel |
| Alternative to color | The save error has an icon, a text and the message in the field |
| Touch target | The narrow width and `size="large"` make the block's own buttons 44 px; the fields are the consumer's |
| Announcement | The Empty and loading states block says the wait once, with `aria-busy` on it only; Save says it is busy while saving |
## Relations
**Combines with:** `nph-button`, `nph-icon`, `nph-separator`, `nph-badge`, `nph-notification`,
`nph-popconfirm`, `nph-field`, `nph-label`, `nph-input`, `nph-select` and `nph-toast-region`.
**What is the parent:** a list or a management screen.
**What is the child:** `nph-button`, `nph-separator`, `nph-badge`, `nph-notification` and the Empty
and loading states block, internal; the fields of the body are the consumer's.
**Which block this piece complements:** the Empty and loading states block, which it renders in
place of the body while loading.
**Appears in the layouts:** none yet.
**Requires:** `nph-button`, with text on Cancel and on the save action and icon-only on close, and
the local shell with the scrim. Without Cancel, the save action and close, it is not this block.
**Acceptable variations:** the default width or the full screen below 768 px; the states rest,
loading, saving or save error; the tertiary action on or off, normal or danger; Back, the badge
and the header divider on or off; any body. Not a third, wide width.
**Layout context:** over a list or a management screen, flush to the right edge, the height of the
window, with the scrim; the page behind is inert.
**Composition goal:** let the person change one record without losing the list, with a safe way
out by Cancel, applying only on save. The domain error is the save failure, with the data kept.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Surface, title, subtitle | `color/dialog`, `color/dialog-foreground` with `text/heading-md`, `color/muted-foreground` with `text/body-md` |
| Width, corner, padding, shadow, scrim | `layout/dialog-md`, `radius/overlay`, `space/overlay-padding`, `elevation/drawer`, `overlay/scrim` |
| Gaps | `space/stack`, `space/stack-snug`, `space/inline`, `space/inline-loose`, `space/section` |
| Motion | `motion/enter-duration`, `motion/enter-easing`, `motion/exit-duration`, `motion/exit-easing`, `motion/reduced-duration` |
| Danger tertiary focus | `focus/border`, through `--nph-button-focus-border` on that button only |
**Usage restrictions:** the block has no token layer and creates no token. The switch point, 768 px,
is a build value, not a custom property. The shell does not use `color/dialog-separator`, which
serves only `nph-dialog`; the dividers are `nph-separator`. Each piece reads its own tokens by its
own spec.
**AI hints:**
- Use the block over a list to edit one record; set `heading`, `close-label`, `cancel-label` and
  `save-label`, and put the fields in the default slot.
- Set `open` and `state`; on `nph-save`, send and set `state`; set `dirty` when the body changes.
- Write the verb of the task on Save.
- Do not disable Save until the form is valid.
- Do not draw a loading shape in the body; `state="loading"` does it.
## Examples
**Recommended case:** editing the permissions of a folder over the list `Pastas do cofre`, with the
panel at rest and two fields.
**Alternative case:** the save error, with the notice at the top of the body and the field in
error, in the default and the narrow width.
## Anti-patterns
- **Do not disable Save until the form is valid** — show the error on click.
- **Do not use a solid Cancel** — it disappears over the panel in dark.
- **Do not use a skeleton while loading on open** — use the Empty and loading states block.
- **Do not close by a click on the scrim.**
- **Do not create a drawer component for this panel** — `nph-drawer` is out of the first version.
- **Do not open a second modal over the panel.**
## Sources and decisions
- **The repository `design.md`:** section 9 and the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner
  (task DSA-170); EP-PD1 to EP-PD10, provisional until the code owner closes them.
- **Tests:** `packages/web-components/src/blocs/nph-edit-panel/nph-edit-panel.test.ts`.
- **Usage evidence:** the first delivery of the Signature prototype, where a folder, a document type
  and its rules are edited in a side panel over the list.
- **Storybook:** `packages/web-components/src/blocs/nph-edit-panel/nph-edit-panel.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `1504:94205`, documentation `2317:15120`,
  annex `2317:15124`, set `2306:9124`.
