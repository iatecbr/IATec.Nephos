---
piece: action-result
level: block
status: active
solves: >-
  Shows the result of an action the person made on the screen: that it worked, what was left
  pending or what failed, and the next step, with the order of the queue the action created when
  there is one.
use_when:
  - "Success: the action ended and the person can go on."
  - "Warning: the action ended, but something was left pending and the person can fix it."
  - "Error: the action did not happen; say whether the data was saved and offer to try again."
  - "With the order, when the action creates a queue of people or steps, such as signatures and approvals."
  - "In a modal, only for an error or a warning that asks for an answer."
do_not_use_when:
  - "For a short message that goes away while the person stays on the same screen: use nph-notification."
  - "For no data: use nph-empty. For an action still running: use nph-progress."
  - "For the system error page."
  - "For a success in a modal: a success never goes in a modal."
  - "With the order in an error: nothing was sent, so there is no order."
api:
  type:
    type: enum
    values: [success, warning, error]
    required: false
    default: success
    reflects: true
    constraint: >-
      The Figma `tipo`. It sets the icon (circle-check, triangle-exclamation, circle-xmark) in the
      color of the status. Change the type, never the icon. A value outside the list draws nothing
      and emits console.error in development.
  container:
    type: enum
    values: [region, page, modal]
    required: false
    default: region
    reflects: true
    constraint: >-
      A region of the page right after the action, the whole page, or the modal (nph-dialog), only
      for an error or a warning that asks for an answer (R-PD13). A success in a modal draws
      nothing and emits console.error in development.
  heading:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      What happened, in a short sentence, already localized. It wraps on several lines and is
      never cut (Pend. 26). Empty draws nothing and emits console.error in development. Never a
      generic word such as `Sucesso`.
  description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The item or the document the result refers to."
  heading-level:
    type: enum
    values: [2, 3, 4, 5, 6]
    required: false
    default: 2
    reflects: false
    constraint: "The level of the title. The property is headingLevel. A value outside the list draws nothing."
  order-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The label of the order, already localized, in text/heading-sm. The property is orderLabel."
  replaces-content:
    type: boolean
    required: false
    default: false
    reflects: false
    constraint: >-
      The result takes the place of the content that had the focus, such as the form that
      triggered it: no live role, and the focus goes to the region, which the title names
      (R-PD27). The property is replacesContent.
  open:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: "The modal is open. The block sets it to false when the person closes it."
  close-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The accessible name of the close button of the modal, already localized. The property is closeLabel."
  slot:
    type: "default slot"
    required: false
    default: "none"
    reflects: false
    constraint: "The result text: one sentence that says what was saved, what is pending or what the person does now. It wraps and nothing is cut."
  slot-secondary:
    type: "slot secondary"
    required: false
    default: "none"
    reflects: false
    constraint: "One nph-button, secondary solid, for an action that does something, such as `Reenviar documento`. An action that only navigates to another page is a link of the router of the framework, never an nph-button (design.md A13); nph-link does not exist."
  slot-main:
    type: "slot main"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-button, primary solid, one only. It follows the created item (success), fixes the
      pending (warning) or tries again (error).
  slot-order:
    type: "slot order"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-timeline, process type, with the whole list and no has-more (Pend. 16); the first
      item is the current one, at most one with aria-current. Ignored in an error, with
      console.warn in development.
  focusTitle:
    type: "method"
    required: false
    default: "none"
    reflects: false
    constraint: "Moves the focus to the region, which the title names. The block calls it by itself only with replaces-content."
variants:
  type:
    axis: appearance
    choose_when: "success when the action ended; warning when something is pending; error when the action did not happen."
    do_not_combine_with:
      - "the order, in an error."
  support:
    axis: appearance
    choose_when: "none by default; the order when the action creates a queue of people or steps."
    do_not_combine_with:
      - "type error."
  container:
    axis: appearance
    choose_when: "region after an action on the same page; page when the result is the whole page; modal only for an error or a warning that asks for an answer."
    do_not_combine_with:
      - "type success in a modal."
states:
  default:
    token: "card/background, card/foreground, status/<type>, status/<type>-surface"
    changes_for_user: "The block has no hover and no disabled state of its own; the buttons keep theirs."
business_rules:
  - "The title says what happened. In an error, the text says whether the data was saved."
  - "Two actions at most: the secondary first and the main last, at the end. A third one belongs to the follow-up screen."
  - "The main action is one only. Two main actions are not allowed."
  - "The card and the order are layout/max-reading wide, aligned to the start, with space/section between them (R-PD22)."
  - "Title to description 4 px (space/stack-tight, through the card hook), order label to list 8 px (space/stack-snug)."
  - "When the two actions do not fit the footer they stack at full width, the main on top and first in the DOM (R-PD23). In the modal the footer follows nph-dialog (R-PD24)."
  - "In a region on the same page: role=status for a success, role=alert for a warning and an error, focus not moved. With replaces-content: no live role, focus on the region. In the whole page: no live role (R-PD11)."
  - "The region is a section named by the title; the status icon is decorative (R-PD28)."
domain_errors: []
tokens:
  start_box_surface: status/success-surface, status/warning-surface, status/error-surface
  start_icon: status/success, status/warning, status/error
  title_to_description: space/stack-tight
  card_to_order: space/section
  order_label_to_list: space/stack-snug
  width: layout/max-reading
  order_label: color/foreground and text/heading-sm
  result_text: card/foreground and text/body-md
  footer_gap: card/footer-gap
ai_hints:
  - "Use nph-action-result after an action the person made and waits an answer for; write in the title what happened."
  - "Put the secondary action in the secondary slot and the main one in the main slot, both nph-button."
  - "Put an nph-timeline of the process type in the order slot only when the action created a queue, never in an error."
  - "Use nph-notification for a short message that goes away; use the modal container only for an error or a warning that asks for an answer."
  - "Set replaces-content when the result takes the place of the form that had the focus."
accessibility:
  semantics: "A section named by the title (aria-label); the title is a heading of the level asked. The live role depends on the container and on replaces-content. The status icon is aria-hidden."
  accessible_name: "The region by the title; each button by its label, written as verb and object, such as `Acompanhar documento`."
  keyboard:
    - "Tab stops on the footer actions, in reading order: secondary then main; stacked, main then secondary. The card and the order take no focus."
    - "Enter and Space activate an action, through nph-button."
    - "In the modal, the focus goes into the dialog on open and back to the opener on close; Esc asks to close (nph-dialog)."
  focus: "No focus of its own: each action shows the nph-button focus. The region takes the focus by script only, with no ring."
  contrast: "Title and text 19.23:1 light and 11.67:1 dark; description 8.07:1 and 8.20:1; the icon on its status box 4.40:1, 4.65:1 and 5.89:1 in light and 6.58:1, 6.16:1 and 6.75:1 in dark (Figma); the main button 5.37:1 in the default brand."
  color_alternative: "The type is told by the icon and by the written title; in the order, the item with a problem has the attention state of nph-timeline, which has its own icon."
invalid_combinations:
  - "A type, a container or a heading-level outside the lists: the block draws nothing and emits console.error in development."
  - "A success in a modal."
  - "The order in an error."
  - "Two main actions in the footer."
relations:
  combines_with: [nph-card, nph-icon, nph-button, nph-timeline, nph-dialog]
  parents: [main]
  children: [nph-card, nph-button, nph-timeline, nph-dialog]
  complements_block: []
  appears_in: []
  requires:
    - "nph-card: the result surface, base type."
    - "nph-icon: the type icon of the start, through the card."
    - "nph-button: the main action."
  acceptable_variations:
    - "type success, warning or error"
    - "support none or order (nph-timeline process), never order in error"
    - "one secondary action and one main action"
    - "container region of the page, whole page, or modal (nph-dialog) only for an error or a warning that asks for an answer"
  layout_context: "The region of the page right after the action, or the whole page; the nph-dialog modal for an error or a warning that asks for an answer. Neighbors: nph-notification for a short message or a toast that goes away when the person stays on the same screen; nph-empty and nph-progress are other cases."
  composition_goal: "Show the result of an action of the person, so they know whether it worked, what was left pending or what failed, and what the next step is."
anti_patterns:
  - "A generic title such as `Sucesso`: write what happened."
  - "Only `Algo deu errado` in an error: say what did not happen and whether the data was saved."
  - "Two main actions in the footer."
  - "A success in a modal."
  - "The order in an error."
  - "nph-button for an action that only navigates to another page: use a link of the router of the framework (design.md A13)."
sources:
  design_md: "design.md, section 9, space/stack-tight, space/stack-snug, space/section, layout/max-reading, status/success, status/warning, status/error and their surfaces"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-02, task DSA-167; decisions R-PD11, R-PD13, R-PD19, R-PD20, R-PD22, R-PD23, R-PD24, R-PD27 and R-PD28, closed on 2026-12-04"
  tests: "packages/web-components/src/blocs/nph-action-result/nph-action-result.test.ts"
  usage_evidence: "Origin screens E5a, E5b, G7a and C3a cited by the Figma page were not seen; the approved mock is the root 1735:1477 accepted on 2026-12-02"
  storybook: "packages/web-components/src/blocs/nph-action-result/nph-action-result.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:20, documentation 1848:2731, annex 1852:4753 and COMPONENT_SET 1735:1475"
---

# action-result

The element is `nph-action-result`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.

## Function

**The problem it solves:** after an action the person made and waits an answer for, the screen
says what happened: that it worked, that something was left pending, or that it failed, and what
the next step is.

**When to use:**
- Success: the action ended and the person can go on.
- Warning: the action ended, but something was left pending and the person can fix it.
- Error: the action did not happen; say whether the data was saved and offer to try again.
- With the order, when the action creates a queue of people or steps.

**When NOT to use:**
- For a short message that goes away on the same screen: use `nph-notification`.
- For no data (`nph-empty`) or an action still running (`nph-progress`).
- For a success in a modal.

## Variants

**By appearance:** type (success, warning, error), support (none, order) and container (region,
page, modal).
**By size and density:** `not_applicable`.
**Choose this variant when:** by what happened; the order only when the action created a queue,
never in an error; the modal only for an error or a warning that asks for an answer.
**Do not combine with:** the order in an error; a success in a modal; two main actions.

## States

| State | Token | What changes for the person |
|---|---|---|
| Default | `card/background`, `status/<type>`, `status/<type>-surface` | The block has no state of its own; the buttons keep theirs |

**Feedback and focus:** hover and focus come from `nph-button`; the block adds the live roles and
the focus on the region.

**Business rule the piece carries:**
- The title says what happened; in an error the text says whether the data was saved.
- One main action and at most one secondary action.
- The order never appears in an error.
- The title wraps with no cut; the actions stack when they do not fit.

**Domain error states:** none; the block is the answer to an action, not a field.

**Decisions:** R-PD11, R-PD13, R-PD19, R-PD20, R-PD22, R-PD23, R-PD24, R-PD27 and R-PD28 of
DSA-167 were decided by the code owner on 2026-12-04, as built. The focus on the result title (R-PD27)
is the focus on the region the title names, because the title lives in the shadow root of `nph-card`; a
focusable heading in the card is a later change. No decision is open.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | A `section` named by the title; the title is a heading; the status icon is decorative |
| Accessible name | The region by the title; each button by its label |
| Keyboard and focus | Tab stops on the footer actions in reading order; the modal follows `nph-dialog` |
| Contrast | Measured in Figma: 4.40:1 or more on the icon, 8.07:1 or more on the text, in light and dark |
| Alternative to color | The type is told by the icon and the written title |
| Touch target | 36 px, above the 24 × 24 px of WCAG 2.5.8 |
| Announcement | `role="status"` for a success and `role="alert"` for a warning and an error in a region on the same page; none with `replaces-content` or on a whole page |

## Relations

**Combines with:** `nph-card`, `nph-icon`, `nph-button`, `nph-timeline`, `nph-dialog`.
**What is the parent:** `main`, or the content column after the action.
**What is the child:** the card, the buttons, the order and, in the modal, the dialog.
**Which block this piece complements:** none.
**Requires:** `nph-card` (the result surface, base type), `nph-icon` (the type icon of the start)
and `nph-button` (the main action).
**Acceptable variations:** type success, warning or error; support none or order, never in an
error; one secondary and one main action; container region, page or modal for an error or a
warning that asks for an answer.
**Layout context:** the region of the page right after the action, or the whole page.
**Composition goal:** show the result of an action of the person, so they know whether it worked,
what was left pending or what failed, and what the next step is.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Start box, by type | `status/success-surface`, `status/warning-surface`, `status/error-surface` |
| Start icon, by type | `status/success`, `status/warning`, `status/error` |
| Title to description | `space/stack-tight` |
| Card to order | `space/section` |
| Order label to list | `space/stack-snug` |
| Width of the card and of the order | `layout/max-reading` |
| Order label | `color/foreground`, `text/heading-sm` |
| Result text | `card/foreground`, `text/body-md` |
| Gap between the actions | `card/footer-gap` |

**Usage restrictions:** the block creates no token. `layout/max-reading` is a token for running
text and is used here as the width of the card (R-PD22), a use outside its function.

**AI hints:**
- Use the block after an action the person waits an answer for, with a title that says what happened.
- Put the actions in the `secondary` and `main` slots as `nph-button`.
- Put the order only with a queue, and never in an error.
- Use `nph-notification` for a short message that goes away.
- Set `replaces-content` when the result takes the place of the form.

## Examples

**Recommended case:** document sent: success with the order, the main action follows the document.
**Alternative case:** sent with a pending item: warning with the order, the main action fixes the
invite; or document not sent: error, the text says the data was saved as a draft and the main
action tries again.

## Anti-patterns

- **Do not use a generic title such as `Sucesso`** — write what happened.
- **Do not write only `Algo deu errado` in an error** — say what did not happen and whether the data was saved.
- **Do not put two main actions in the footer** — one main, the other secondary.
- **Do not put a success in a modal.**
- **Do not show the order in an error.**
- **Do not use `nph-button` for an action that only navigates to another page** — use a link of the router of the framework (design.md A13). `nph-link` does not exist.

## Sources and decisions

- **The repository `design.md`:** section 9, `space/stack-snug` (widened by DSA-167) and the tokens above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-02 (task DSA-167); R-PD11 to R-PD28 closed on 2026-12-04.
- **Tests:** `packages/web-components/src/blocs/nph-action-result/nph-action-result.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-action-result/nph-action-result.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:20`, documentation `1848:2731`, annex
  `1852:4753`, set `1735:1475`.
