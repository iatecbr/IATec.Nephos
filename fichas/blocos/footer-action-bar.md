---
piece: footer-action-bar
level: block
status: active
solves: >-
  Closes the task of a step or a form with one main action that moves on, Back and at most one
  secondary action, always in reach, in a row or stacked below the minimum width.
use_when:
  - "At the end of each step of a multi-step flow, with Back isolated at the start."
  - "At the end of a form with one main action, with Back grouped at the end, or with no Back."
  - "With Cancel and Save draft, as optional buttons of the bar."
  - "With the main action as a split button, when it has variations such as send later."
do_not_use_when:
  - "As a replacement for nph-toolbar, or for the bulk nph-toolbar of a selection."
  - "For the footer of a nph-dialog, which has its own."
  - "With two main actions in the bar."
  - "To place Back and Continue inside nph-stepper."
api:
  back-position:
    type: enum
    values: [isolated, grouped]
    required: false
    default: isolated
    reflects: true
    constraint: >-
      The Figma `Posição do Voltar`. Isolated puts Back and Save draft at the start and the rest at
      the end; grouped puts everything at the end. A value outside the list draws nothing and emits
      console.error in development.
  background:
    type: enum
    values: [divider, card]
    required: false
    default: divider
    reflects: true
    constraint: >-
      The Figma `Fundo`. Divider is color/background with the top line of an nph-separator (F-PD1);
      card is color/card with the soft outline color/border-subtle, radius/surface and
      elevation/raised, with no line (F-PD7). A value outside the list draws nothing and emits
      console.error in development.
  more-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The text of the More actions trigger, already localized, such as `Mais ações`. It names the
      icon-only trigger. Needed with more than three actions; empty then, the block renders and
      emits console.warn in development.
  status:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The text of the announcement, already localized by the product, such as `Enviando` and then
      the result. Drawn in one role="status" polite region, visually hidden, empty at rest (F-PD9).
  label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      An optional name. With it the bar is a role="group" named by it. The bar is never a toolbar
      and never a footer.
  slot:
    type: "default slot"
    required: true
    default: "none"
    reflects: false
    constraint: >-
      The main action, one only: an nph-button (primary solid, send icon at the start) or an
      nph-split-button (primary solid, F-PD2). Always enabled; it validates on click (P15 b). Its
      loading is the loading of nph-button (F-PD8). Empty, the block renders and emits console.warn
      in development.
  slot-back:
    type: "slot back"
    required: false
    default: "none"
    reflects: false
    constraint: "One nph-button, secondary solid, chevron-left icon. Back never goes to the menu."
  slot-cancel:
    type: "slot cancel"
    required: false
    default: "none"
    reflects: false
    constraint: "One nph-button, secondary solid, never outline."
  slot-draft:
    type: "slot draft"
    required: false
    default: "none"
    reflects: false
    constraint: "One nph-button, secondary ghost (Save draft)."
  slot-secondary:
    type: "slot secondary"
    required: false
    default: "none"
    reflects: false
    constraint: "At most one secondary action, an nph-button, secondary solid, such as View the invite."
variants:
  back-position:
    axis: appearance
    choose_when: "isolated in a multi-step flow with Back; grouped in a one-step form and whenever there is no Back (P22)."
    do_not_combine_with: []
  background:
    axis: appearance
    choose_when: "divider on the page background; card only next to the form section cards."
    do_not_combine_with: []
  main-action:
    axis: appearance
    choose_when: "button by default; split when the main action has variations. It is what the consumer slots."
    do_not_combine_with:
      - "a second primary solid action."
  layout:
    axis: appearance
    choose_when: "Row while it fits; stacked when the row does not fit the width of the bar. The block chooses, measured on the bar, never on the window (F-PD5)."
    do_not_combine_with: []
states:
  default:
    token: "color/background or color/card"
    changes_for_user: "The bar does not change with interaction: hover, focus, disabled and loading belong to the pieces in the slots."
  loading:
    token: "the nph-button loading tokens"
    changes_for_user: "The main action shows the spinner at its start, keeps the focus and blocks the click; the other actions stay as they are."
business_rules:
  - "One main action, always enabled, validating on click. No disabled state and no tooltip on a disabled button."
  - "The DOM order is the focus order and the visual order. Stacked, the main action comes first in the DOM; the block never reorders with CSS order."
  - "At most three visible positions, the More actions trigger counting as one. With more than three actions the secondary action, Cancel and Save draft leave to the menu, in that order; Back and the main action never leave (F-PD3)."
  - "Sticky at the bottom of the scroll container of the content column, not fixed to the window (F-PD4). The consumer gives the container a bottom scroll-padding equal to the height of the bar (WCAG 2.4.11)."
  - "The side padding follows the page margin: layout/margin-compact below 768 px, layout/margin-default, layout/margin-wide from 1280 px, measured on the container (F-PD6)."
  - "The error message is an inline nph-notification above the bar, owned by block 06 or the product; after a validation error the focus goes to the first invalid field, after a send error it stays on the main action (F-PD8)."
  - "The bar does not submit on Enter; a screen that needs it handles Enter in its own form (F-PD10)."
  - "The label of the main action is a verb plus a destination, on one line, never wrapped."
domain_errors: []
tokens:
  divider_background: color/background
  card_background: color/card
  card_outline: color/border-subtle
  card_border_width: border/width
  card_radius: radius/surface
  card_shadow: elevation/raised
  top_line: separator/border
  between_actions: space/inline
  vertical_padding_divider: space/stack
  vertical_padding_card: space/surface-padding
  side_padding_compact: layout/margin-compact
  side_padding_default: layout/margin-default
  side_padding_wide: layout/margin-wide
ai_hints:
  - "Use nph-footer-action-bar at the end of each step or form: put the main action as the default slot and the others in their named slots."
  - "Put one nph-button with the send icon as the main action; never two primary solid actions."
  - "Give more-label whenever there can be more than three actions."
  - "Put the error of the send in an nph-notification above the bar, not in the bar."
  - "Use nph-toolbar for selection and bulk actions."
accessibility:
  semantics: "Native buttons through nph-button; the name is the visible text; icons are decorative. No role=toolbar and no footer as a direct child of body. A named group is optional through label. The split arrow is named by menu-label and More actions by more-label."
  accessible_name: "Each action by its visible text; the bar by label, when given."
  keyboard:
    - "Tab follows the DOM order, which is the visual order; the elastic space takes no focus."
    - "Enter and Space activate. Enter or Arrow Down on More actions opens the menu; Esc closes it and returns the focus to the trigger."
  focus: "Focus visible by keyboard only, from nph-button. The block never moves the focus. The sticky bar must not hide a focused field (scroll-padding of the consumer)."
  contrast: "From the pieces and from color/background or color/card. Contrast measured on the bar and the focus in dark are covered by the block tests; the Figma did not measure them."
  color_alternative: "The error is text and icon in the notification, never color alone."
invalid_combinations:
  - "A back-position or a background outside their lists: the block draws nothing and emits console.error in development."
  - "Two primary solid actions, or Cancel in outline."
  - "More than three visible positions without the More actions menu."
  - "Back and Continue inside nph-stepper."
relations:
  combines_with: [nph-button, nph-split-button, nph-dropdown-menu, nph-separator, nph-notification]
  parents: [form, main]
  children: [nph-button, nph-split-button, nph-dropdown-menu, nph-separator]
  complements_block: []
  appears_in: []
  requires:
    - "nph-button: the main action, primary solid, required, one only. Everything else is optional."
  acceptable_variations:
    - "Back isolated or grouped"
    - "main action as button or split button (nph-split-button)"
    - "row, or stacked below the minimum width"
    - "divider background with the top nph-separator, or card background"
    - "optional Back, Cancel, Save draft and one secondary action"
    - "More actions (nph-dropdown-menu on an icon-only nph-button) only above three actions"
    - "main action in loading"
  layout_context: "The end of each step of a multi-step flow (the `Envio` flow, inside the scroll area) and of a one-step form with one main action (`Modelos`, `Configurações`), fixed at the bottom of the content column; the card background only next to the form section cards of block 06. Neighbors: nph-stepper at the top of the form, never in the bar; the error message of block 06 right above the bar; the Page header at the top."
  composition_goal: "Close the task of a step or a form: one main action that moves on, with Back and at most one secondary action, always in reach."
anti_patterns:
  - "Two main actions in the bar."
  - "Cancel in outline."
  - "Back and Continue inside nph-stepper."
  - "role=toolbar, or footer as a direct child of body."
  - "More than three visible positions, counting the More actions trigger."
  - "Selection and bulk actions in this bar."
  - "Confirmation on every action, or an error by color only."
sources:
  design_md: "design.md, section 9, color/background, color/card, color/border-subtle, elevation/raised, space/inline, space/stack, space/surface-padding, layout/margin-*"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-01, task DSA-165; decisions F-PD1 to F-PD5 and F-PD8 to F-PD10, closed on 2026-12-04"
  tests: "packages/web-components/src/blocs/nph-footer-action-bar/nph-footer-action-bar.test.ts"
  usage_evidence: "`Envio` flow steps, `Modelos` and `Configurações` forms (origin evidence 336:5152)"
  storybook: "packages/web-components/src/blocs/nph-footer-action-bar/nph-footer-action-bar.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:5, documentation 371:3164 and COMPONENT_SET 351:1991"
---

# footer-action-bar

The element is `nph-footer-action-bar`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.

## Function

**The problem it solves:** closes the task of a step or a form with one main action that moves on,
Back and at most one secondary action, always in reach.

**When to use:**
- At the end of each step of a multi-step flow, and of a form with one main action.
- Back isolated on the left in a flow with Back; grouped on the right in a one-step form and
  whenever there is no Back (P22).

**When NOT to use:**
- As a replacement for `nph-toolbar` or for the bulk `nph-toolbar`.
- For the footer of `nph-dialog`.

## Variants

**By appearance:** position of Back (isolated, grouped), background (divider, card), main action
(button, split) and layout (row, stacked).
**By size and density:** `not_applicable`; the buttons are `nph-button` default, 36 px.
**Choose this variant when:** the layout follows the width of the bar and is never chosen; the main
action is what the consumer slots.
**Do not combine with:** two primary solid actions; Cancel in outline.

## States

| State | Token | What changes for the person |
|---|---|---|
| Default | `color/background` or `color/card` | The set as drawn |
| Loading | `nph-button` loading | The main action shows the spinner; click blocked, focus kept |
| Always enabled, validation on click | `nph-notification` | A notice above the bar after a click with an invalid form |
| Send error | `nph-notification` | A persistent alert above the bar with Try again |
| Three-action ceiling | `nph-dropdown-menu` | Two actions plus More actions |
| Stacked below the minimum width | `space/inline` | Buttons at full width, main on top |

**Feedback and focus:** hover, focus, disabled and loading come from the pieces; the block adds
only the status region.

**Business rule the piece carries:**
- One main action, always enabled, validating on click.
- The DOM order is the focus order; stacked, the main action comes first.
- At most three visible positions; Back and the main action never go to the menu.
- Sticky at the bottom of the scroll container.

**Domain error states:** none; the error message is `nph-notification` above the bar.

**Decisions:** F-PD1 to F-PD5 and F-PD8 to F-PD10 of DSA-165 were decided by the code owner on
2026-12-04, as built; a change goes back to this spec. F-PD6, F-PD7 and F-PD11 were decided by the
design owner on 2026-12-01. No decision is open.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | Native buttons; no toolbar, no footer; an optional named group |
| Accessible name | The visible text of each action; the group by `label` |
| Keyboard and focus | Tab in DOM order; Enter and Space activate; More actions opens with Enter or Arrow Down and Esc returns the focus |
| Contrast | From the pieces; to be confirmed in dark by the tests |
| Alternative to color | The error is text and icon |
| Touch target | 36 px, above the 24 × 24 px of WCAG 2.5.8 |
| Announcement | One `role="status"` polite region, empty at rest |
| Fixed bar | The consumer's scroll container needs a bottom scroll-padding equal to the bar height (WCAG 2.4.11) |

## Relations

**Combines with:** `nph-button`, `nph-split-button`, `nph-dropdown-menu`, `nph-separator`,
`nph-notification`.
**What is the parent:** the form of the step, inside `main`.
**What is the child:** the action buttons and, optionally, the menu and the separator.
**Which block this piece complements:** none.
**Requires:** `nph-button`, the main action, one only. The split main action is an acceptable
variation, not a second required piece.
**Acceptable variations:** Back isolated or grouped; main action as button or split; row or stacked;
divider or card background; the optional Back, Cancel, Save draft and one secondary action; More
actions above three actions; the main action in loading.
**Layout context:** the end of each step of the `Envio` flow and of the one-step forms (`Modelos`,
`Configurações`), fixed at the bottom of the content column.
**Composition goal:** close the task of a step or a form: one main action that moves on, with Back
and at most one secondary action, always in reach.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Divider background | `color/background` |
| Top line | `nph-separator` (`separator/border`, `border/width`) |
| Card background | `color/card`, `color/border-subtle` in `border/width`, `radius/surface`, `elevation/raised` |
| Gap between actions | `space/inline` |
| Vertical padding | `space/stack` (divider), `space/surface-padding` (card) |
| Side padding | `layout/margin-compact`, `layout/margin-default`, `layout/margin-wide` |

**Usage restrictions:** the block creates no token and no layer of its own.

**AI hints:**
- Use the bar at the end of each step or form, with the main action as the default slot.
- Never put two primary solid actions in it.
- Give `more-label` whenever there can be more than three actions.
- Put the error in an `nph-notification` above the bar.
- Use `nph-toolbar` for selection and bulk actions.

## Examples

**Recommended case:** a step of the `Envio` flow: Back isolated, View the invite, and
`Enviar para assinatura` with the send icon.
**Alternative case:** a first step: Cancel, Save draft and `Continuar para os campos`, grouped.

## Anti-patterns

- **Do not put two main actions in the bar** — one main, the rest secondary.
- **Do not use Cancel in outline** — secondary solid.
- **Do not put Back and Continue inside `nph-stepper`.**
- **Do not use `role="toolbar"` or a `footer` as a direct child of `body`.**
- **Do not show more than three visible positions** — the rest goes to More actions.
- **Do not use the bar for selection and bulk actions** — use the bulk `nph-toolbar`.

## Sources and decisions

- **The repository `design.md`:** section 9 and the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-01 (task DSA-165).
- **Tests:** `packages/web-components/src/blocs/nph-footer-action-bar/nph-footer-action-bar.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-footer-action-bar/nph-footer-action-bar.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:5`, documentation `371:3164`, set `351:1991`.
