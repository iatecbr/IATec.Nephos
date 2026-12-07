---
piece: validation-checklist
level: block
status: active
solves: >-
  Shows the person, before an action such as approving a review or moving to the next step, whether each
  requirement is met, in one of two roles that never mix: a read-only list of results, or a group of boxes the person
  checks one by one.
use_when:
  - "The person only needs to know whether each requirement of a step was met, such as the required signature level: the informative status list."
  - "The person confirms each item of a review before deciding, such as the review of a template: the attestation."
  - "A requirement needs action: the row carries a badge, in not met and in not applicable."
  - "A requirement is still being checked: the row with the clock icon and the text that says so."
do_not_use_when:
  - "A progress counter, such as 3 of 5: use nph-progress."
  - "The steps of a flow: use nph-stepper."
  - "An action per item, such as Return item: the actions belong to the Footer action bar block."
  - "A card around the list, its title and its fields: use the Form section block, which may hold this one."
  - "A calculated list that is still loading: use the Empty and loading states block on the page."
  - "One loose box: nph-field names a group of boxes, and a single box carries only its own text."
api:
  kind:
    type: "'status' | 'attestation'"
    required: false
    default: "status"
    reflects: true
    constraint: >-
      The role of the block, one per list. An unknown value draws nothing and emits console.error in development.
  heading:
    type: "string"
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Role status only. The title of the list, text/heading-sm, already localized. It names the list (aria-labelledby).
      Empty renders the list anyway and emits console.warn in development. In the attestation the title is the label
      of the nph-field (DP-VC2).
  subtitle:
    type: "string"
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Role status only. The optional subtitle, with the document name, text/caption in color/muted-foreground. It
      describes the list (aria-describedby). Empty draws none.
  items:
    type: "{ state, text, badge? }[]"
    required: false
    default: "[]"
    reflects: false
    constraint: >-
      Role status only; a property, not an attribute. The rows, in the order given, never reordered. state is met,
      not-met, not-applicable or pending. text is the result, already localized, and wraps. badge is the word of the
      badge, already localized, drawn only in not-met (danger, light) and not-applicable (secondary, light); it is
      ignored in the other two states, and its absence in those two emits console.warn in development. An item with
      an unknown state or an empty text is skipped and emits console.error in development, once while it lasts.
  empty-text:
    type: "string"
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Role status only. The short phrase that takes the place of the list when items is empty, under the title and
      the subtitle. Empty draws nothing under them. The text comes from the product (DP-VC7).
  default-slot:
    type: "default slot"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Role attestation only. One nph-field the page writes, with label, required, help and error, around the
      nph-checkbox options. nph-field takes its options as light DOM children, so the block cannot build it in its
      own root, and the change event of a box does not leave a shadow root. Without a nph-field the block emits
      console.warn in development. In the role status the slot is not drawn.
variants:
  kind:
    axis: appearance
    choose_when: "status when the person only reads the result of each requirement; attestation when the person confirms each item. One role per list."
    do_not_combine_with: ["icons and boxes in the same list", "a badge in the attestation", "the group error in the list"]
  row-state:
    axis: appearance
    choose_when: "met, not-met, not-applicable or pending, by the result of the requirement; the state comes from the result, never only from the color."
    do_not_combine_with: ["a badge on a met or pending row"]
  subtitle:
    axis: appearance
    choose_when: "With the subtitle when the list names the document it refers to; without it otherwise."
    do_not_combine_with: ["none"]
states:
  met:
    token: "icon/size-sm, color/foreground"
    changes_for_user: "circle-check, the result text, no badge."
  not-met:
    token: "badge/danger-light-background, badge/danger-light-foreground"
    changes_for_user: "circle-xmark, the result text and the badge in danger, light."
  not-applicable:
    token: "badge/secondary-light-background, badge/secondary-foreground"
    changes_for_user: "minus, the result text and the badge in secondary, light. Whether the row counts for approval is the product's rule (DP-VC1)."
  pending:
    token: "icon/size-sm, color/foreground"
    changes_for_user: "clock, no badge, and the text says the check is pending, because the icon alone does not."
  empty:
    token: "color/muted-foreground"
    changes_for_user: "The title and the subtitle stay and the short phrase says there are no items."
  attestation-default:
    token: "checkbox/*"
    changes_for_user: "The boxes the person checks, with the label of the field as the title and the help text under them when there is one."
  attestation-error:
    token: "checkbox/border-error, status/error-text"
    changes_for_user: "The error phrase takes the place of the help text and every box border goes to the error color, checked or not; the checked fill does not change (DP-VC6)."
  focus-and-hover:
    token: "checkbox/*"
    changes_for_user: "Belong to nph-checkbox. The list has no hover, no focus and no click."
business_rules:
  - "The block shows the state of each item; it never enables or disables a button and links no item to Approve or Return. The rule of the buttons is the product's (DP-VC1)."
  - "One list is one role: the informative list only with icons, the attestation only with boxes."
  - "The order is the one the page gives, the order of the flow, and the block never reorders by state: in the attestation an item would jump when checked."
  - "The badge exists only in the list and only in not met and not applicable; success only confirms an event that has just happened, so a met row has no badge."
  - "An item that does not apply goes to the informative list as not applicable, never to the attestation as a disabled box."
  - "Up to 7 items per group. Above that the page splits them into groups with their own title; nothing collapses."
  - "The block receives the text already localized and the state of each item; the person cannot edit the list (DP-VC7)."
  - "The block has no counter, no action per item, no card and no loading state."
domain_errors:
  - "A group left with unchecked items when the person tries to approve: the page sets the error of the nph-field; the phrase says what is missing and how to solve it."
  - "A requirement not met: the row shows circle-xmark, the text with the result and the badge Not met."
tokens:
  between_icon_text_and_badge: "space/inline"
  between_rows_and_between_the_title_and_the_rows: "space/stack"
  between_title_and_subtitle: "space/stack-tight"
  title: "text/heading-sm, color/foreground"
  subtitle_and_empty_phrase: "text/caption and text/body-md, color/muted-foreground"
  row_text: "text/body-md, color/foreground"
  row_icon: "icon/size-sm, in the text color"
  everything_else: "the tokens of nph-icon, nph-badge, nph-checkbox and nph-field"
ai_hints:
  - "Pick the role first: kind=status for a read-only result, kind=attestation for boxes the person checks. Never mix them."
  - "For status, set heading, optional subtitle and items = [{ state, text, badge }]; write the result in the text, not only the subject."
  - "Give a badge text only to not-met and not-applicable rows."
  - "For attestation, put one nph-field in the default slot with the label as the title, and the nph-checkbox options inside it; set error on the field when the person tries to approve with items unchecked."
  - "Listen to change on each nph-checkbox: the block fires no event of its own."
  - "Never draw a card, a counter or an action per item in the block."
accessibility:
  semantics: "The informative list is a ul (role list) named by the title and described by the subtitle. The attestation is the group of nph-field, named by its label."
  accessible_name: "The list, the title. The group of boxes, the label of nph-field. Each box, its visible text."
  keyboard:
    - "The list has no focus stop: Tab goes straight to the next control of the page."
    - "Tab goes to the first box of the attestation, then to each box in the visual order; Shift+Tab goes back. The title is not a stop and the block traps nothing."
    - "Space checks or unchecks the focused box. Enter does nothing and the arrows do not move the focus between boxes."
  focus: "The box border and halo of nph-checkbox, focus/halo-error in error. The block adds none."
  contrast: "Row text and title 21:1 and 14.73:1; subtitle, description and help 6.69:1 and 9.81:1; error phrase 6.88:1 and 9.82:1 (light and dark, lowest across brands). The badge backgrounds do not need 3:1 because the badge text names the state."
  color_alternative: "The row carries the icon and the result text, and the badge repeats the state in a word. The group error is a written phrase."
  announcements: "The list has no live region and a change of state of a row is not announced. The group error is the description of the group; the product announces it when it appears after an attempt to approve (DP-VC8)."
invalid_combinations:
  - "A counter such as N of M, or a number in the badge."
  - "An action per item."
  - "A badge on every row, or a permanent green Met badge."
  - "A description per item in the attestation."
  - "An indeterminate box as the person's answer."
  - "A disabled box for not applicable."
  - "Reordering rows by state."
  - "Icons and boxes in one list."
  - "The error phrase inside the box."
  - "nph-field around a single box."
relations:
  combines_with: [nph-icon, nph-badge, nph-checkbox, nph-field, nph-label, nph-form-section, nph-footer-action-bar]
  parents: ["a step of a flow", "a review in a large modal", "form-section"]
  children: [nph-icon, nph-badge, nph-field, nph-checkbox]
  complements_block: []
  appears_in: []
  requires:
    - "In the informative list, nph-icon for the state of each row and nph-badge for the rows that ask for action."
    - "In the attestation, nph-checkbox for each item and nph-field for the group, with its label, help text and error."
  acceptable_variations:
    - "the role: informative list or attestation, one role per list"
    - "the optional regions: subtitle, badge, help text of the group, required mark and group error"
    - "each row met, not met, not applicable or pending"
    - "the list empty or with up to 7 items"
  layout_context: >-
    L4 Step flow, as on screen E2a, which shows the result of the requirements of a step; L8 Detail, in a large modal,
    as on screen M4, where the person confirms each item of the review. The neighbors are the Footer action bar (block
    05), which holds Approve and Return; the Form section (block 06), whose card may hold the group; and the Empty and
    loading states (block 03), which give the loading of a calculated list on the page that uses it.
  composition_goal: "Show whether each requirement of a step or of a review is met before an action."
anti_patterns:
  - "A progress counter in the block."
  - "A badge on every row."
  - "The icon as the only signal of the state."
  - "Cutting the text of a requirement with an ellipsis."
  - "Moving an item when it is checked."
  - "The error phrase shown only by color."
sources:
  design_md: "design.md, space/inline, space/stack, space/stack-tight, text/heading-sm, text/body-md, text/caption and the A24 rule (no literal value)"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-176; DP-VC3, DP-VC5 and DP-VC9 decided on 2026-12-07; DP-VC1, DP-VC2, DP-VC4, DP-VC6 to DP-VC8 and DP-VC10 to DP-VC16 follow their recommendation until the code owner decides"
  tests: "packages/web-components/src/blocs/nph-validation-checklist/nph-validation-checklist.test.ts"
  usage_evidence: "The approved mock is the drawing accepted on page 7:14 of the blocks file; the Signature screens E2a (937:4115) and M4 (1144:6736) are a reference of use"
  storybook: "packages/web-components/src/blocs/nph-validation-checklist/nph-validation-checklist.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:14, documentation 2248:12711, annex 2248:12717, COMPONENT_SETs 715:1140, 716:1230 and 716:1162"
---

# validation-checklist

The element is `nph-validation-checklist`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other. The working name in
Figma is `Checklist de validação` (DP-VC11).

## Function

**The problem it solves:** before an action, the person needs to see whether each requirement is met. The block shows
the result of each requirement of a step or of a review in a list, in one of two roles: the informative status list,
which the person only reads, and the attestation, where the person checks each item.

**When to use:**
- The result of the requirements of a step, read only: the informative list.
- The confirmation of each item of a review before deciding: the attestation.
- A requirement that asks for action: the row with its badge.

**When NOT to use:**
- A progress counter: `nph-progress`.
- The steps of a flow: `nph-stepper`.
- An action per item: the Footer action bar block holds Approve and Return.
- The card of a section: the Form section block.
- The loading of a calculated list: the Empty and loading states block.

## Variants

**By appearance:** the role (`kind`), `status` or `attestation`; the state of each row, met, not met, not applicable
or pending; with or without subtitle. The Figma properties are `disposição`, `estado`, `mostrar subtítulo`,
`mostrar selo` and `state`; `disposição` has only the value `vertical`, so code has no property for it (DP-VC12).
**By size:** `not_applicable`; the block takes the width of its container (DP-VC4).
**By density:** `not_applicable`.
**Choose this variant when:** the person only reads, `status`; the person confirms item by item, `attestation`.
**Do not combine with:** icons and boxes in one list, a badge in the attestation, a group error in the list.

## States

| State | Token | What changes for the person |
|---|---|---|
| Met | `icon/size-sm`, `color/foreground` | `circle-check` and the result text, no badge |
| Not met | `badge/danger-light-*` | `circle-xmark`, the result text and the badge in danger, light |
| Not applicable | `badge/secondary-light-*` | `minus`, the result text and the badge in secondary, light |
| Pending | `icon/size-sm` | `clock`, no badge, and the text says the check is pending |
| Empty list | `color/muted-foreground` | The title and the subtitle stay, with the short phrase |
| Attestation | `checkbox/*` | The boxes the person checks, under the title of the field |
| Group error | `checkbox/border-error`, `status/error-text` | The error phrase replaces the help text; every box border goes to the error color |

**Feedback and focus:** the list has no live region and no focus stop. In the attestation the focus is the one of
each `nph-checkbox`; the focus does not move when the group error appears (DP-VC8).

**Business rule the piece carries:**
- The block shows the state of each item and never enables or blocks Approve or Return (DP-VC1).
- One role per list, a fixed order, and a badge only where action is needed.
- An item that does not apply is a not-applicable row in the list, never a disabled box.

**Domain error states:** a requirement not met, shown by the row; and the group error of the attestation, set by the
page on the `nph-field` after an attempt to approve.

**Provisional decisions:** DP-VC1 (the buttons), DP-VC2 (the attestation title), DP-VC4 (the width), DP-VC6 (the
checked fill in error), DP-VC7 (the text comes from the product), DP-VC8 (the announcement of the error), DP-VC10 (the
role of the list), DP-VC11 (the identifier), DP-VC12 (the property names), DP-VC13 (`complements_block` and
`appears_in` stay pending until a layout cites the block), DP-VC14 (the two layouts), DP-VC15 (the Footer action bar is
a neighbor, not a complement) and DP-VC16 (the interface) follow their recommended behavior until the code owner
decides. DP-VC3 (the icon at the top of a wrapped row), DP-VC5 (the wrap of the Figma nph-checkbox) and DP-VC9 (the
dark fill of nph-checkbox) were decided by the design owner on 2026-12-07.

**Open item, DP-VC2:** the drawing sets the attestation title in `text/heading-sm`, and `nph-field` draws its label in
`text/label-md`. The code keeps the `text/label-md` of `nph-field` for the title, because the block must not change the
interface of `nph-field`, and a text role set on the field from outside would also reach the text of the boxes. The
change of the label size goes to the design owner as a change to `nph-field`.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | The list is a `ul` with `role="list"`; the attestation is the group of `nph-field`, with `aria-invalid` on the group and on each box in error |
| Accessible name | The list by the title, with the subtitle as description; the group by the label of the field; each box by its text |
| Keyboard and focus | The list has no stop; Tab through the boxes in the visual order; Space toggles; Enter and the arrows do nothing; no trap |
| Contrast | Text 4.5:1 and the box border 3:1 in every brand and mode; the badge backgrounds do not need 3:1 because the badge text names the state |
| Alternative to color | Icon and text in every row; a written phrase for the group error |
| Touch target | The area of the box comes from `nph-checkbox`; the list and the badge take no click |
| Announcement | None in the list; the error phrase is the description of the group |
| Reduced motion | The block adds no animation; `nph-checkbox` keeps its own transition and its reduced-motion rule |

## Relations

**Combines with:** `nph-icon`, `nph-badge`, `nph-checkbox`, `nph-field`, `nph-label`, `nph-form-section`,
`nph-footer-action-bar`.
**What is the parent:** a step of a flow, a review in a large modal, or the card of the Form section.
**What is the child:** `nph-icon` and `nph-badge` in each row; `nph-field` with `nph-checkbox` in the attestation.
**Which block this piece complements:** none.
**Requires:** `nph-icon` for the state of each row and `nph-badge` for the rows that ask for action; in the
attestation, `nph-checkbox` for each item and `nph-field` for the group.
**Acceptable variations:** the role, the optional regions (subtitle, badge, help text, required mark and group error),
each row state, and a list empty or with up to 7 items.
**Layout context:** L4 Step flow (screen E2a) and L8 Detail, in a large modal (screen M4); the neighbors are the
Footer action bar, the Form section and the Empty and loading states.
**Composition goal:** show whether each requirement of a step or of a review is met before an action.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Between icon, text and badge | `space/inline` |
| Between the rows, and between the title and the rows | `space/stack` |
| Between the title and the subtitle | `space/stack-tight` |
| Title | `text/heading-sm`, `color/foreground` |
| Subtitle and the empty phrase | `text/caption`, `text/body-md`, `color/muted-foreground` |
| Row text | `text/body-md`, `color/foreground` |
| Row icon | `icon/size-sm`, in the text color |
| Badge, boxes and field | the tokens of `nph-badge`, `nph-checkbox` and `nph-field` |

**Usage restrictions:** the block creates no token and no layer of its own, and sets no color of its own, border,
shadow, radius or padding. It reads `color/foreground` and `color/muted-foreground`; never `color/accent`, which is
only for hover. The widths 660 and 420 px are drawing measures and have no token (DP-VC4).

**AI hints:**
- Choose the role first and never mix icons and boxes.
- For the list, give `heading`, an optional `subtitle` and `items`, with the result in the text and a badge word only on
  not met and not applicable.
- For the attestation, write one `nph-field` with the title as its label and the `nph-checkbox` options inside it, and
  set its `error` when the person tries to approve with items unchecked.
- Listen to `change` on each box; the block fires no event.

## Examples

**Recommended case:** the informative list `Nível de assinatura`, subtitle `Contrato de prestação de serviços`, with the
row `Ninguém assina abaixo do mínimo` met; and the attestation `Checklist da revisão` with its boxes.
**Alternative case:** a list with a not-met row and the badge `Não atendido`; and the attestation in error with
`Falta marcar itens. Marque todos para aprovar.` in place of the help text.

## Anti-patterns

- **Do not add a counter** — the result is in the row text; `nph-progress` is the progress.
- **Do not put a badge on every row** — it points only to what asks for action.
- **Do not use the icon as the only signal** — the text states the result.
- **Do not cut a requirement with an ellipsis** — the text wraps.
- **Do not reorder by state** — an item would jump when checked.
- **Do not show the error only by color** — the phrase says what is missing.

## Sources and decisions

- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-04 (task
  DSA-176); DP-VC3, DP-VC5 and DP-VC9 decided on 2026-12-07; the other pending decisions follow their recommendation.
- **Tests:** `packages/web-components/src/blocs/nph-validation-checklist/nph-validation-checklist.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-validation-checklist/nph-validation-checklist.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:14`, documentation `2248:12711`, annex `2248:12717`,
  COMPONENT_SETs `715:1140`, `716:1230` and `716:1162`.
