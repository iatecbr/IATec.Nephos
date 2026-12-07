---
piece: ai-panel
level: block
status: active
solves: >-
  Shows the summary of one document made by an AI, inside the screen and with no chat, so the person
  checks what the document is about without leaving it: a card in the send form, below the tool row,
  or a window over the list of documents. It shows the result, the wait and the error, with the badge
  "IA" and a notice in every result, copy and generate again.
use_when:
  - "To let the person check the summary of a document made by an AI, before sending or while managing."
  - "Inline, in the send form, below the tool row, to check before sending."
  - "As a modal, over the list of documents, opened by the item of the `Mais ações` menu or by the action bar of the detail."
do_not_use_when:
  - "A conversation with the AI: the block has no chat, history, question field, sources or rating."
  - "A side panel or a floating panel."
  - "An empty state with a `Gerar resumo` button: generation starts when the block opens."
api:
  form:
    type: "inline | modal"
    required: false
    default: "inline"
    reflects: true
    constraint: "The Figma `forma`. `inline` is a card in the page, in the width of its container. `modal` is a window over the list. A value outside the two draws nothing and emits console.error in development."
  state:
    type: "result | generating | error"
    required: false
    default: "result"
    reflects: true
    constraint: "The page chooses it. There is no empty state: generation starts when the block opens, and the page sets `generating` at once. A value outside the three draws nothing and emits console.error in development."
  open:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "The modal is open. The page sets it to open it; the block sets it to false when it closes, unless the page cancels nph-close. It has no effect in the inline form, which the page shows and hides with `hidden`."
  heading:
    type: string
    required: true
    default: ""
    reflects: false
    constraint: "The title, such as `Resumo com IA`, already localized. It is the title of the card and the h2 that names the dialog. Without it the block draws nothing and emits console.error in development."
  heading-level:
    type: "2 | 3 | 4 | 5 | 6"
    required: false
    default: "3"
    reflects: false
    constraint: "The level of the title of the inline card (P130). The modal title is always an h2."
  description:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The line of the document in the modal, such as `Contrato de trabalho — João Lima · 4 páginas`. It describes the dialog. In the inline form it is ignored and warns once in development: the notice is the description of the card."
  badge-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The badge \"IA\", secondary light, in the result only. Never a sentence. Empty: no badge."
  notice:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The notice of every result: the summary is made from the text and does not replace reading it. Under the title in the card, at the end of the body in the modal."
  detection-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The detection line, in the inline result only, above the pairs. Empty turns it off. In the modal it has no effect and warns once in development (AI-PD6)."
  items:
    type: "{ key, value }[]"
    required: false
    default: "[]"
    reflects: false
    constraint: "The pairs of the inline result, property only. A long value wraps inside its row, never cut (DSA-88 D-1). In the modal it has no effect and warns once in development."
  blocks:
    type: "{ heading, text?, items? }[]"
    required: false
    default: "[]"
    reflects: false
    constraint: "The blocks of the modal result, property only: a title and a text, or a title and a list. In the inline form it has no effect and warns once in development."
  generating-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The wait text, such as `Gerando resumo`, visible and said by the status region. It appears after one second of generating (AI-PD9)."
  ready-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "What the status region says when the result arrives after a generation, such as `Resumo pronto`."
  error-heading:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The title of the error notification, such as `Não foi possível gerar o resumo`."
  error-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The text of the error: `Tente de novo mais tarde.` for a passing failure, `Este documento não tem texto para resumir.` for a document with no text."
  retry-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The action of the error, such as `Tentar de novo`. Empty: no action, which is the error of a document with no text."
  regenerate-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The inline result action, such as `Gerar de novo`. Empty leaves it out."
  copy-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The copy action, such as `Copiar resumo`, in the result only. Empty leaves it out."
  close-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The accessible name of the close button of the modal and the text of its `Fechar` button. Required in the modal: without it the modal draws nothing and emits console.error in development."
  copied-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "What the status region of the modal says after a copy, such as `Resumo copiado`. The page sets it once it has written the clipboard and clears it afterwards. The inline form ignores it: the toast region of the page announces there (AI-PD11)."
  event-nph-regenerate:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired by the inline `Gerar de novo`. The page sets `generating` and delivers the new result."
  event-nph-retry:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired by `Tentar de novo`, in both forms. The raw `nph-action` of the notification does not leave the block. The page sets `generating`."
  event-nph-copy:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired by `Copiar resumo`. The page writes the clipboard and shows the success toast in its `nph-toast-region`, or an error toast if the copy fails."
  event-nph-close:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired, cancelable, when the modal asks to close, with `{ source }` of `close-button`, `footer-button`, `escape` or `backdrop`. The block closes unless the page cancels it."
variants:
  form:
    axis: appearance
    choose_when: "Inline in the send form, to check before sending; modal over the list of documents, to read the summary of one of them."
    do_not_combine_with:
      - "a side panel or floating form."
  state:
    axis: appearance
    choose_when: "Result when the summary is ready; generating while it is made; error when it failed."
    do_not_combine_with:
      - "an empty state."
states:
  result:
    token: "card/*, color/dialog, color/dialog-foreground, color/muted-foreground"
    changes_for_user: "The title with the badge \"IA\", the notice, the summary and the actions: pairs in the card, blocks in the modal."
  generating:
    token: "skeleton/background, skeleton/line-height"
    changes_for_user: "Only the title; after one second the text `Gerando resumo` and four skeleton lines. No badge, notice or footer actions. The content is `aria-busy`."
  error:
    token: "notification/* of the error type"
    changes_for_user: "An inline error notification with a title, a text and, when there is one, `Tentar de novo`."
business_rules:
  - "The badge \"IA\" and the notice are in every result, because the person needs to know the text was generated."
  - "Generation starts when the block opens; there is no empty state and no `Gerar resumo` button."
  - "The loading state of nph-card is never used: it hides the title and the waiting text (AI-PD5)."
  - "A wait under one second does not appear: the waiting look and its announcement come after one second, and never if the result or the error arrives first (AI-PD9)."
  - "The error of a document with no text has no `Tentar de novo`: trying again would not change it."
  - "The product may ship without AI: the page renders neither the button nor the block, and the screen moves up with no empty space."
  - "With several files, one summary at a time, of the selected document. The selection is the page's."
  - "The block has no default text: every text is consumer content, already localized."
domain_errors:
  - "The generation fails: the page sets `error`, the notification says what failed and offers `Tentar de novo`; the focus stays where it was."
  - "A document with no text: the same error with the text `Este documento não tem texto para resumir.` and no action."
tokens:
  inline_surface: card/background, card/border, card/radius, card/padding, card/gap, card/foreground, card/description-foreground, card/footer-gap, elevation/raised (all by nph-card)
  modal_surface: color/dialog, color/dialog-foreground, color/muted-foreground, radius/overlay, elevation/modal, space/overlay-padding
  width: layout/dialog-md, layout/dialog-min-width, layout/dialog-max-height, layout/margin-compact
  scrim: overlay/scrim
  gaps: space/stack, space/stack-snug, space/inline, space/inline-tight, space/inline-loose
  icon_place: icon/size-sm
  text: text/heading-md, text/heading-sm, text/body-md
  motion: motion/enter-duration, motion/enter-easing, motion/exit-duration, motion/exit-easing, motion/reduced-duration
ai_hints:
  - "Use nph-ai-panel to show the summary of one document made by an AI; give it heading and, in the modal, close-label, and put the data in items (inline) or blocks (modal)."
  - "Set state to generating when the person opens it, then to result or error; listen to nph-regenerate, nph-retry and nph-copy."
  - "Hide the inline block with hidden and set aria-expanded and controls on the button of the page that opens it; render neither when the product ships without AI."
  - "Copy the summary and show the toast in the page's own nph-toast-region on nph-copy."
  - "Do not build a chat, an empty state or a second card inside the card."
accessibility:
  semantics: "Inline: a section nph-card, a region named by its title, in a group the focus can reach by script; the title is an h3 by default. Modal: a modal dialog named by its title (h2) and described by the line of the document; the page behind is inert. The status region is inside the block, and in the modal inside the dialog."
  accessible_name: "The card and the dialog by `heading`; the close button of the modal by `close-label`."
  keyboard:
    - "The inline card takes no focus; the buttons inside it do, `Gerar de novo` then `Copiar resumo`."
    - "In the modal, Tab and Shift+Tab move only inside the window; the page behind is inert."
    - "Esc closes the modal; with the tooltip of the close button open, the first Esc closes the tooltip."
    - "In the modal, `Tentar de novo` sits in the content, before the footer, so from `Fechar` it is reached with Shift+Tab."
  focus: "Inline: the focus stays on the button of the page; when the control that has it leaves (`Gerar de novo`, `Tentar de novo`), it goes to the group the title names, with no ring and out of the Tab order; when the result or the error arrives the block moves no focus (AI-PD8). Modal: on open, the chain of nph-dialog (autofocus, the first focusable of the content, of the footer, the close button): `Fechar` in result, generating and the error with no action, `Tentar de novo` in a passing error; when `Tentar de novo` leaves, the focus goes to `Fechar`; on close it goes back to what opened the window. A content that scrolls with nothing focusable is a region named by the title, in the Tab order."
  contrast: "Each piece holds its own. Title and text 19.23:1 in light and 11.67:1 in dark on the card, 19.23:1 and 6.68:1 in the window; the notice 8.07:1 and 8.20:1 on the card, 8.07:1 and 4.69:1 in the window."
  color_alternative: "The badge says \"IA\" in text; the wait has the text `Gerando resumo`; the error has an icon, a title and a text."
  announcement: "A status region present before the change says `generating-text` once, after one second, and then `ready-text` once; in error it says nothing, and the role alert of the error notification is the only announcement. The content carries `aria-busy` from the start of generating."
invalid_combinations:
  - "No heading, or a modal with no close-label: the block draws nothing and emits console.error in development."
  - "A form, a state or a heading level outside its list: the block draws nothing and emits console.error in development."
  - "An empty state with a `Gerar resumo` button."
  - "The loading state of nph-card with the wait text outside."
  - "A badge with a sentence, such as `Gerado por IA`."
relations:
  combines_with: [nph-card, nph-button, nph-badge, nph-skeleton, nph-notification, nph-icon, nph-toast-region, nph-dropdown-menu]
  parents: ["send form", "list of documents"]
  children: [nph-card, nph-button, nph-badge, nph-skeleton, nph-notification]
  complements_block: []
  appears_in: []
  requires: [nph-card, nph-button]
  acceptable_variations:
    - "the form inline or modal"
    - "the state result, generating or error"
    - "the detection line on or off, in the inline result only"
    - "pairs in the inline body or blocks of text in the modal body"
  layout_context: "Inside the send form of the document, below the tool row; or over the list of documents, as a modal opened by the item of the `Mais ações` menu or by the action bar of the detail."
  composition_goal: "Let the person check the summary of a document made by the AI without leaving the screen, before sending or while managing. The domain error is the failure to generate, with `Tentar de novo`."
anti_patterns:
  - "A conversation, history or question field: the block is not a chat."
  - "Removing the badge or the notice from a result."
  - "A badge with a sentence."
  - "An empty state that asks the person to generate."
  - "The error as loose text and a button."
sources:
  design_md: "design.md, section 9, layout/dialog-md, color/dialog, overlay/scrim, elevation/modal, radius/overlay and the motion roles"
  decision: "Acceptance of the Figma documentation by the design owner on 2026-12-04, task DSA-171; decisions AI-PD1 to AI-PD10 of that task, provisional until the code owner closes them"
  tests: "packages/web-components/src/blocs/nph-ai-panel/nph-ai-panel.test.ts"
  usage_evidence: "The screens of the Signature prototype: the card of the send step, the button that opens it, the pop-up and the Manage menu"
  storybook: "packages/web-components/src/blocs/nph-ai-panel/nph-ai-panel.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:15, documentation 2267:3833, annex 2267:3835, COMPONENT_SET 2255:955"
---

# ai-panel

The element is `nph-ai-panel`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.

## Function

**The problem it solves:** a person who sends or manages a document needs to check what it is about
without leaving the screen. The block shows the summary of that document made by an AI, with no chat:
a card in the send form, below the tool row, to check before sending, or a window over the list of
documents. It shows the result, the wait and the error, with the badge "IA", a notice, copy and
generate again.

**When to use:**
- To check the summary of a document made by the AI, without leaving the screen.
- Inline in the send form, below the tool row; as a modal over the list of documents.
- Give `detection-text` when the send step will place the fields on the document.

**When NOT to use:**
- A conversation with the AI: no conversation, history, question field, sources or rating.
- A side panel or a floating panel.
- An empty state with `Gerar resumo`: generation starts on open.

## Variants

**By appearance:** `form` (inline, modal) by `state` (result, generating, error), the six variants of
the Figma set, and the detection line on or off in the inline result. The Figma boolean `detecção` is
the presence of `detection-text`: the page turns the line on by giving the text.

**By size:** `not_applicable`; the card takes the width of its container and the window the ceiling
`layout/dialog-md`.

**By density:** `not_applicable`.

**Choose this variant when:** the page decides the form and the state; the window decides the footer.

**Do not combine with:** an empty state, a side panel or a chat.

## States

| State | Token | What changes for the person |
|---|---|---|
| result | `card/*`, `color/dialog`, `color/muted-foreground` | The title with the badge "IA", the notice, the summary and its actions |
| generating | `skeleton/background`, `skeleton/line-height` | The title; after one second `Gerando resumo` and four skeleton lines |
| error | `notification/*` of the error type | An error notification with a title, a text and `Tentar de novo` when there is one |

**Feedback and focus:** hover, focus and disabled belong to the pieces the block holds.

**Business rule the piece carries:**
- The badge "IA" and the notice are in every result.
- Generation starts on open; there is no empty state.
- A wait under one second does not appear.
- A document with no text has no `Tentar de novo`.
- The screen works without the block.

**Domain error states:** the failure to generate, shown by `error`, with `Tentar de novo`; the
document with no text, with no action.

**Decisions:** the pending decisions AI-PD1 to AI-PD10 of the task DSA-171 follow the provisional
behavior written there, and this spec records what the code does.
- **AI-PD1 and AI-PD2.** The modal is a local shell over a native modal dialog, because `nph-dialog`
  has no zone beside its heading for the badge and this task does not change it. The behavior is the
  one of `fichas/nph-dialog.md`: the page behind inert, the focus kept inside, a click on the scrim
  closes (DSA-44 D5), the footer stacks below 768 px with `Copiar resumo` on top (D1), the edge of
  `layout/margin-compact` (D2), a short window that keeps one control row and scrolls whole (D6) and a
  motion of opacity only.
- **AI-PD3.** The skeleton is used as it is. In dark, over `color/dialog`, its lines and the icon place
  vanish, because both are `core/slate/600`; the text `Gerando resumo` still says the wait.
- **AI-PD4.** The icon place before the badge is a 16 px skeleton of the block shape, decorative, in the
  modal result, until `sparkles` is in `nph-icon`. The inline form draws none (AI-PD5).
- **AI-PD5.** The inline form is an elevated `nph-card` of the `section` type. The status slot takes
  the badge. The `loading` property is never used; `aria-busy` is on the wrapper of the content.
- **AI-PD6.** The block has no default text, so every text comes from the consumer, in its language,
  while the task said the texts come by default: a default in Portuguese would be Portuguese in code
  (P64). The page owns the clipboard and the toast.
- **AI-PD7.** The page shows and hides the inline form with `hidden` and sets `generating` when it
  opens; a second opening shows the last result.
- **AI-PD8.** The focus rules are in Accessibility. The group that the focus reaches by script in the
  inline form is a `group` named by the title, around the card, because the card cannot take focus.
- **AI-PD9.** The first opening of the inline form stays hidden until the result, the error or one
  second; a regeneration shows the title at once.
- **AI-PD10.** The card has no transition in any mode; the window and the scrim change only the opacity.

- **AI-PD11.** While the modal is open, a toast of the page is under the scrim, and the toast region
  cannot announce it, because the dialog lives in the shadow root of this block
  (`fichas/nph-toast-region.md`). The modal says `copied-text` in its own status region, inside the
  dialog; the toast stays the page's, for the inline form.

**Accepted on 2026-12-07 by the code owner** (task DSA-171): AI-PD1, AI-PD2, AI-PD4, AI-PD5, AI-PD6
and AI-PD11 as written above. AI-PD3 and AI-PD7 to AI-PD10 stay provisional.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | Inline: a region named by the title, an h3 by default. Modal: a dialog named by the title (h2), described by the line of the document; the page behind is inert |
| Accessible name | The card and the dialog by `heading`; close by `close-label` |
| Keyboard and focus | The card takes no Tab stop; the modal keeps Tab inside, Esc closes (the tooltip first), and the focus returns to the trigger |
| Contrast | Each piece holds its own; 19.23:1 on the title and text in light |
| Alternative to color | The badge says "IA" in text; the wait has text; the error has an icon, a title and a text |
| Touch target | The footer buttons are default size; the close button is compact and meets 24 by 24 px |
| Announcement | A status region says `Gerando resumo` and `Resumo pronto` once each, and in the modal the copied text; the error notification is the only announcement of a failure |

## Relations

**Combines with:** `nph-card`, `nph-button`, `nph-badge`, `nph-skeleton`, `nph-notification`,
`nph-icon`, `nph-toast-region` and `nph-dropdown-menu`.

**What is the parent:** the send form of the document, or the list of documents.

**What is the child:** `nph-card`, `nph-button`, `nph-badge`, `nph-skeleton` and `nph-notification`,
internal.

**Which block this piece complements:** none.

**Appears in the layouts:** none yet.

**Requires:** `nph-card` and `nph-button`. Without the card and its buttons, it is not this block.

**Acceptable variations:** the form inline or modal; the state result, generating or error; the
detection line on or off, in the inline result only; pairs in the inline body or blocks of text in
the modal body.

**Layout context:** inside the send form of the document, below the tool row; or over the list of
documents, as a modal opened by the item of the `Mais ações` menu or by the action bar of the detail.

**Composition goal:** let the person check the summary of a document made by the AI without leaving
the screen, before sending or while managing. The domain error is the failure to generate, with
`Tentar de novo`.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Inline surface | `card/background`, `card/border`, `card/radius`, `card/padding`, `card/gap`, by `nph-card` |
| Window | `color/dialog`, `color/dialog-foreground`, `radius/overlay`, `elevation/modal`, `space/overlay-padding` |
| Width and edge | `layout/dialog-md`, `layout/dialog-min-width`, `layout/dialog-max-height`, `layout/margin-compact` |
| Scrim | `overlay/scrim` |
| Gaps | `space/stack`, `space/stack-snug`, `space/inline`, `space/inline-tight`, `space/inline-loose` |
| Icon place | `icon/size-sm` |
| Motion | `motion/enter-duration`, `motion/enter-easing`, `motion/exit-duration`, `motion/exit-easing`, `motion/reduced-duration` |

**Usage restrictions:** the block has no token layer and creates no token. The switch point, 768 px,
is a build value, not a custom property. The shell does not use `color/dialog-separator`. Each piece
reads its own tokens by its own spec.

**AI hints:**
- Use the block to show the summary of one document; set `heading` and, in the modal, `close-label`.
- Set `state` to `generating` on open, then to `result` or `error`; on `nph-copy`, copy and show the toast.
- Hide the inline form with `hidden`; render neither the button nor the block without AI.
- Do not build a chat or an empty state.

## Examples

**Recommended case:** the button `Resumo com IA` of the send form shows the card below the tool row,
with the detection line and the pairs; the same screen without AI.

**Alternative case:** the item of the `Mais ações` menu opens the modal, with the main points in a
list; and the error to generate, with and without `Tentar de novo`.

## Anti-patterns

- **Do not build a chat** — the block has no conversation, history or question field.
- **Do not remove the badge or the notice** — the person must know the text was generated.
- **Do not put a sentence in the badge** — it takes one or two words; the sentence is the notice.
- **Do not start with an empty state** — generation starts on open.
- **Do not show the error as loose text and a button** — use the error notification.

## Sources and decisions

- **The repository `design.md`:** section 9 and the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-04 (task DSA-171); AI-PD1 to AI-PD10, provisional until the code owner closes them.
- **Tests:** `packages/web-components/src/blocs/nph-ai-panel/nph-ai-panel.test.ts`.
- **Usage evidence:** the Signature prototype: the card of the send step, the button that opens it,
  the pop-up and the Manage menu.
- **Storybook:** `packages/web-components/src/blocs/nph-ai-panel/nph-ai-panel.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:15`, documentation `2267:3833`, annex
  `2267:3835`, set `2255:955`.
