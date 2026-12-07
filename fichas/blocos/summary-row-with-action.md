---
piece: summary-row-with-action
level: block
status: active
solves: >-
  Shows one setting of a step with its label and its current value, and lets the person change that value in
  place: an action opens a small editor inside the row, which pushes down what comes after it.
use_when:
  - "A step with settings that most people keep and some change, each one showing its current value."
  - "A setting whose change fits in a small editor opened in the row."
  - "Several settings stacked in a column, inside a parent card, one row each."
  - "A setting the person cannot change: the row without action, with only the label and the value."
do_not_use_when:
  - "A read-only pair with no action per row: use the Key and value list block."
  - "An editable field of a form: use the Form section block with its fields."
  - "The status of requirements: use the Validation checklist block."
  - "An action that goes to another page or step: that is navigation, and nph-button does not navigate."
  - "Several rows under a title that opens and closes: use the Collapsible option group block, which uses this row."
  - "A title that opens a free content area: use nph-collapsible."
api:
  label:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      The name of the setting, plain text, already localized, in text/heading-xs and color/foreground. It
      wraps and is never cut. It is never nph-label, which names a form control. Empty draws nothing and emits
      console.error in development.
  value:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The current value, plain text, already localized, in text/body-md and color/foreground (DP-SR2). It wraps and
      is never cut; a long word with no space breaks inside the card (DP-SR1). An empty value is a visible text the
      page gives, such as "Not provided" (the block writes no word of its own); an empty string warns once in
      development.
  icon:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The optional start icon, a core name of nph-icon, light, size sm, decorative (aria-hidden), in the label color.
      Empty draws none. A name outside the core draws no icon and emits console.error in development. A row with no
      core icon uses no icon.
  action-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the action while closed, the verb that says what happens, such as "Change", already localized. The
      property is actionText. The action exists only while it is not empty: a row the person cannot change has no
      action, never a disabled button.
  collapse-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the action while open, such as "Collapse", already localized. The property is collapseText. Empty
      while open keeps the closed text and warns once in development.
  open:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Whether the editor is open. The person changes it with the action and the event says so; setting it from code
      fires nothing. The page closes the row after Cancel and a successful save by setting it to false, and keeps it
      true when the save fails, with the error in view. A row with no action never shows the editor.
  layout:
    type: enum
    values: [stacked, side-by-side]
    required: false
    default: stacked
    reflects: true
    constraint: >-
      The Figma property `disposição`. stacked puts the label over the value, with the action at the end. side-by-side
      puts the label, the value and the action in columns, and only applies when the row is at least 600 px wide,
      read from the row and not from the window (DP-SR3); below that it is the stacked row. A value outside the list
      draws nothing and emits console.error in development.
  size:
    type: enum
    values: [auto, default, large]
    required: false
    default: auto
    reflects: false
    constraint: >-
      The size of the action. auto is default and becomes large on a touch screen (DP-SR5). compact is never valid,
      because it is not the main target on touch. A value outside the list draws nothing and emits console.error in
      development. The Cancel and the save buttons of the page take the size of the form themselves.
  action-loading:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The action in its loading state: the spinner shows and the chevron goes away, the text stays, the button stays
      focusable with aria-busy and aria-disabled, and the click does not toggle the row. The property is actionLoading.
  value-loading:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      An nph-skeleton in the line shape takes the place of the value, hidden from assistive technology, and the row
      takes aria-busy. The label stays real and the line keeps the height of text/body-md, so the row does not move
      when the value arrives. The property is valueLoading.
  value-error:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The value states a pending item or an error, written in text and in status/error-text. The action stays,
      because the pending item asks for the action that corrects it. The property is valueError.
  slot:
    type: "default slot"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The editor, such as an nph-field with a control, drawn only while the row is open, below an nph-separator.
      Each item takes the width of the area. The product owns the editor and may replace it, as the date input of the
      Collapsible option group does. A row with no action never draws it.
  slot-cancel:
    type: "slot cancel"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The Cancel nph-button, secondary solid, at the end of the editor, before the save action. The product owns its
      text and what a click does: the page sets open to false.
  slot-save:
    type: "slot save"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The save nph-button, primary solid, after Cancel, with the text the product gives. The product owns its loading
      and what a click does: the page sets open to false when the save succeeds. A part with nothing in its slot draws
      no space.
  nph-summary-row-toggle:
    type: event
    required: false
    default: "not_applicable"
    reflects: false
    constraint: >-
      Fires when the person opens or collapses the row with the action, with detail { open }. It bubbles and is
      composed. It is not nph-toggle, so a Collapsible option group around the row does not take it for its own.
      Setting open from code fires nothing.
  focusAction:
    type: method
    required: false
    default: "not_applicable"
    reflects: false
    constraint: "Puts the keyboard focus on the action; does nothing in a row without action."
variants:
  state:
    axis: state
    choose_when: "closed at rest; open while the person edits the value."
    do_not_combine_with: ["open with no action: the open row without action does not exist"]
  icon:
    axis: appearance
    choose_when: "with icon when a core icon says what the setting is; without when no core icon fits."
    do_not_combine_with: ["an icon outside the nph-icon core", "a tonal box around the icon"]
  action:
    axis: state
    choose_when: "with action when the person may change the value; without action when they may not."
    do_not_combine_with: ["a disabled button in a row the person cannot change"]
  layout:
    axis: appearance
    choose_when: "stacked by default; side-by-side when the rows are read as a table of settings in a wide column."
    do_not_combine_with: ["side-by-side in a column under 600 px: it becomes stacked"]
states:
  closed:
    token: "card/background, card/border, border/width, card/padding, radius/inset, text/heading-xs, text/body-md"
    changes_for_user: "The label, the value and the action with the chevron right."
  open:
    token: "card/padding, separator/border, space/inline"
    changes_for_user: "The action reads Collapse with the chevron up; the divider and the editor open below and push down what follows."
  hover:
    token: "the tokens of nph-button, button/secondary-ghost-background-hover"
    changes_for_user: "Only the action changes: the ghost hover background and the solid icons. The card takes no click."
  focus:
    token: "focus/border, focus/halo"
    changes_for_user: "The keyboard focus on the action shows the border and the halo of nph-button; nothing changes size."
  loading:
    token: "the loading of nph-button, nph-skeleton tokens"
    changes_for_user: "The action shows the spinner and no chevron; the save action the same; the value shows a skeleton."
  no_permission:
    token: "text/body-md, color/foreground"
    changes_for_user: "The row without action: only the label and the value, no disabled button and no reason."
  pending:
    token: "status/error-text"
    changes_for_user: "The value says the pending item in text and in the error color, and the action stays."
  empty_value:
    token: "text/body-md"
    changes_for_user: "A visible text such as Not provided takes the place of the value, and the action stays."
business_rules:
  - "One row per setting; each row opens by itself, and more than one may be open at the same time."
  - "The action is the only trigger: the label, the value and the card take no focus and no click."
  - "Opening pushes down what comes after it; the row covers nothing and opens no layer."
  - "Esc and a click outside do not collapse the row; only the action, Cancel and a successful save close it."
  - "Collapse without saving discards the edit, as Cancel does, with no confirmation; only the save action stores it (DP-SR12)."
  - "Saving belongs to the product: the row closes when the save succeeds and stays open with the error when it fails."
  - "A row the person cannot change has no action and never a disabled button; a pending item always keeps its action."
  - "The value and the label wrap and never truncate; there is no tooltip for a cut value."
  - "Several rows stack in a column inside the parent card with space/stack-snug between them and no divider."
domain_errors:
  - "A save that fails: the product keeps the row open with the error of the field in view; the block changes nothing."
  - "A value that cannot be read: the product writes the visible text and the pending or error state; the block draws it."
tokens:
  container: "card/background, card/border, border/width, card/padding, radius/inset"
  label: "text/heading-xs, color/foreground"
  value: "text/body-md, color/foreground, status/error-text for a pending item or an error"
  start_icon: "icon/size-sm, the label color by currentColor"
  gaps: "space/inline-loose between the icon, the text and the action; space/stack-tight between the label and the value; space/stack-snug between the line and the action below the value; space/inline between Cancel and the save action; card/padding between the line, the divider, the editor and the actions"
  divider: "separator/border, border/width, by nph-separator"
  action: "the tokens of nph-button, secondary ghost, size default or large"
  between_rows: "space/stack-snug, set by the parent"
ai_hints:
  - "Use nph-summary-row-with-action for one setting with a value and an in-place edit; give label, value and action-text already localized."
  - "Leave action-text empty for a row the person cannot change; never a disabled button."
  - "Put the editor in the default slot, and the Cancel and save nph-button in the cancel and save slots; set open to false on Cancel and after a successful save."
  - "Listen to nph-summary-row-toggle, not nph-toggle."
  - "Write an empty value as a visible text; mark a pending item with value-error and keep the action."
  - "Stack rows in a parent with space/stack-snug and no divider; the block sets no margin."
  - "Never put an nph-card or another row inside the editor."
accessibility:
  semantics: "The action is the trigger of a disclosure (WAI-ARIA APG): a nph-button with aria-expanded and controls pointing to the open area, no aria-haspopup. The row creates no landmark, no role and no list; no dl. The label is plain text, not nph-label."
  accessible_name: "The action: its visible text, Change or Collapse, in the default slot of nph-button (WCAG 2.5.3). The row label goes in its description, which nph-button draws hidden and points to with aria-describedby (P127)."
  keyboard:
    - "Tab reaches the action once per row; the label and the value take no focus."
    - "Enter and Space on the action open and collapse the row."
    - "Tab in an open row goes through the editor, Cancel and the save action, in that order; Shift+Tab goes back; the row does not trap the focus."
    - "Esc and a click outside do not collapse the row. The arrows do not move the focus between rows."
  focus: "The border and the halo of nph-button on the action, for keyboard users only. The focus stays on the action on open and on collapse, and goes back to it after Cancel and a successful save."
  contrast: "The label, the value, the action and the error text keep 4.5:1 on card/background in every brand and mode; the focus border of the action and of the save action keeps 3:1 (DP-SR14). The card outline and the divider are decorative (WCAG 1.4.11)."
  color_alternative: "Closed and open differ by the text of the action, by the chevron and by the editor in view; a pending item is written in the value, the color only reinforces it."
invalid_combinations:
  - "An empty label, a layout or size outside their lists: the block draws nothing and emits console.error in development."
  - "An icon outside the nph-icon core: no icon, and console.error in development."
  - "An open row with no action: the editor is never drawn."
  - "A disabled action, or a disabled button in a read-only row."
  - "An nph-label as the row label."
relations:
  combines_with: [nph-button, nph-icon, nph-separator, nph-skeleton, nph-field, nph-textarea, nph-input, nph-select]
  parents: ["a step", "a parent card", "collapsible-option-group"]
  children: [nph-icon, nph-button, nph-separator, nph-skeleton]
  complements_block: []
  appears_in: []
  requires:
    - "The row container, a local frame with the card tokens, not nph-card."
    - "The label and the value, as text."
    - "The action, a secondary ghost nph-button with text and an end chevron, when the person may change the value."
    - "The open area, when the row is open. nph-separator, Cancel (nph-button secondary solid) and the save action (nph-button primary solid) are optional and depend on the row having an editor."
  acceptable_variations:
    - "state: closed or open"
    - "icon: with or without"
    - "action: with or without"
    - "layout: stacked or side by side"
    - "the editor in the slot is the product's"
  layout_context: >-
    L4 Step flow, in the filling step of the sending flow, where the origin screens show the row; and inside the
    Collapsible option group block, as its row (DP-SR6). The review step stays out of this version, because no origin
    screen shows it.
  composition_goal: "The person checks the current value of a setting and changes it in place, without going to another page."
anti_patterns:
  - "A disabled button in a read-only row."
  - "A value with no text: write Not provided."
  - "A label cut with an ellipsis."
  - "An icon alone as the action: the verb and the chevron."
  - "A pending item or an error hidden in a closed row: write it in the value."
  - "The divider as a spacer between rows."
  - "Color as the only signal."
  - "A vague action such as OK."
  - "Cancel in outline next to the save action: use secondary solid."
  - "Size compact as the main target on touch."
  - "A tooltip to show a cut value."
  - "nph-label as the row label."
sources:
  design_md: "design.md, card/*, radius/inset, text/heading-xs, text/body-md, color/foreground, status/error-text, space/stack-snug and the breakpoints (no new one)"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-177; DP-SR2 and DP-SR4 decided on 2026-12-07; DP-SR1, DP-SR3 and DP-SR5 to DP-SR14 pending"
  tests: "packages/web-components/src/blocs/nph-summary-row-with-action/nph-summary-row-with-action.test.ts"
  usage_evidence: "The approved mock is the drawing accepted on page 7:11 of the blocks file; the Signature screens E1a, E3b, E2a, E1c and the options screen are a reference of use; the Collapsible option group declares this row in requires (fichas/blocos/collapsible-option-group.md)"
  storybook: "packages/web-components/src/blocs/nph-summary-row-with-action/nph-summary-row-with-action.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:11, documentation 2065:12846, annex 2065:12609, COMPONENT_SET 663:4669"
---

# summary-row-with-action

The element is `nph-summary-row-with-action`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.

## Function

**The problem it solves:** in a step with settings that most people keep and some change, the person needs to
see the current value of each setting and change it without leaving the step. The row shows one setting, with
its label and its value, and an action that opens a small editor inside the row.

**When to use:**
- A step with settings that most people keep and some change, each one with its current value.
- A setting whose change fits in a small editor opened in the row.
- Several rows stacked in a column, inside a parent card.
- A setting the person cannot change: the row without action.

**When NOT to use:**
- A read-only pair with no action: the Key and value list block.
- An editable field of a form: the Form section block.
- The status of requirements: the Validation checklist block.
- An action that goes to another page: navigation, not this row.
- Several rows under a title: the Collapsible option group block.
- A title that opens a free area: `nph-collapsible`.

## Variants

**By appearance:** icon (with, without) and layout (stacked, side by side). The block stays the same block in
all of them.
**By state:** closed, open; with action, without action.
**By size:** the size of the action, `auto` (default, large on touch), `default` or `large`; never `compact`.
**By density:** `not_applicable`.
**Choose this variant when:** with action when the person may change the value; without when they may not; side
by side when the rows are read as a table of settings in a wide column.
**Do not combine with:** an open row with no action, a disabled button, an icon outside the `nph-icon` core.

## States

| State | Token | What changes for the person |
|---|---|---|
| Closed | `card/background`, `card/border`, `radius/inset` | The label, the value and the action with the chevron right |
| Open | `card/padding`, `separator/border` | The action reads Collapse with the chevron up; divider and editor below |
| Hover on the action | `button/secondary-ghost-background-hover` | Only the button changes |
| Focus on the action | `focus/border`, `focus/halo` | The border and the halo of the button, keyboard only |
| Loading of the action | the tokens of `nph-button` | The spinner, no chevron, still focusable, the click changes nothing |
| Loading on save | the tokens of `nph-button` | The same loading on the save action |
| Loading of the value | the tokens of `nph-skeleton` | A skeleton takes the place of the value; the container is busy |
| No permission | `text/body-md`, `color/foreground` | The row without action, only the value |
| Pending or error | `status/error-text` | The value says it in text and the action stays |
| Empty value | `text/body-md` | A visible text such as Not provided and the action |
| Long value | `text/body-md` | It wraps, the row grows; a long word breaks inside the card |

**Feedback and focus:** the focus stays on the action on open and on collapse and goes back to it after Cancel
and a successful save. The product announces the result of a save with `nph-notification`; the row has no live
region.

**Business rule the piece carries:**
- One row per setting; each row opens by itself.
- The action is the only trigger; Esc and a click outside do not collapse the row.
- Collapse discards the edit, as Cancel does; only the save action stores it.
- A row the person cannot change has no action; a pending item keeps its action.

**Domain error states:** none of its own. A failed save keeps the row open with the error of the field in view,
from the product.

**Provisional decisions:** DP-SR1 (a long word wraps), DP-SR3 (the width rule, a container query at 600 px),
DP-SR5 (default on desktop, large on touch), DP-SR6 (the layouts), DP-SR7 (the identifier), DP-SR8 (no `dl`),
DP-SR9 (`Recolher`, the collapse text), DP-SR10 (the neighbor blocks), DP-SR11 (the link with the Group),
DP-SR12 (collapse discards), DP-SR13 (the interface) and DP-SR14 (the focus of the save action) follow their
recommended behavior until the code owner decides. DP-SR2 (the value in `text/body-md` and `color/foreground`,
the label in `text/heading-xs`) and DP-SR4 (the text property of the Figma button) are decided by the design
owner. The side by side layout leaves the action column unreserved in a row without action; the stacked layout
has no such column. The reserve of the Figma drawing needs a width the code does not know, and it is a limit
until a decision says how to align it.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | The action is the trigger of a disclosure: `aria-expanded` and `controls`; no `aria-haspopup`, no landmark, no list, no `dl` |
| Accessible name | The visible text of the action in the default slot of `nph-button`; the row label as its description |
| Keyboard and focus | Tab once per row; Enter and Space toggle; in an open row, the editor, Cancel and save in order; Esc and a click outside do nothing |
| Contrast | Text 4.5:1 and the focus border 3:1 on `card/background` in every brand and mode; the outline and the divider are decorative |
| Alternative to color | The text of the action, the chevron and the editor in view; the pending item in text |
| Touch target | The action is 36 px by default and 44 px on a touch screen; compact is never the main target |
| Announcement | None of its own; the product announces a save with `nph-notification` |
| Reduced motion | The block adds no animation; each piece keeps its own |

## Relations

**Combines with:** `nph-button`, `nph-icon`, `nph-separator`, `nph-skeleton`, `nph-field`, `nph-textarea`,
`nph-input`, `nph-select`.
**What is the parent:** a step, a parent card, or the Collapsible option group block.
**What is the child:** the icon, the action, the divider, the skeleton and the editor the product gives.
**Which block this piece complements:** none.
**Requires:** the row container (a local frame with the card tokens, not `nph-card`), the label and the value as
text, the action (a secondary ghost `nph-button` with text and an end chevron) when the person may change the
value, and the open area when the row is open. `nph-separator`, Cancel and the save action are optional and depend
on the editor.
**Acceptable variations:** state (closed, open), icon (with, without), action (with, without) and layout (stacked,
side by side); the editor in the slot is the product's.
**Layout context:** L4 Step flow, in the filling step of the sending flow, and inside the Collapsible option group
block as its row; the review step stays out of this version.
**Composition goal:** the person checks the current value of a setting and changes it in place, without going to
another page.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Container | `card/background`, `card/border`, `border/width`, `card/padding`, `radius/inset` |
| Label | `text/heading-xs`, `color/foreground` |
| Value | `text/body-md`, `color/foreground`; `status/error-text` for a pending item or an error |
| Start icon | `icon/size-sm`, the label color |
| Icon, text and action | `space/inline-loose` |
| Label and value | `space/stack-tight` |
| Cancel and save | `space/inline` |
| Line, divider, editor and actions | `card/padding` |
| Between rows | `space/stack-snug`, set by the parent |

**Usage restrictions:** the block creates no token and no layer of its own. The width of the container rule,
37.5rem, is written in the CSS because a container query takes no custom property; it is a width of the row, not
a breakpoint of the window.

**AI hints:**
- One `nph-summary-row-with-action` per setting, with `label`, `value` and `action-text` already localized.
- Leave `action-text` empty for a row the person cannot change.
- Put the editor in the default slot and Cancel and save in the `cancel` and `save` slots; the page sets `open` to
  false on Cancel and after a successful save.
- Listen to `nph-summary-row-toggle`.
- Write an empty value as a visible text; mark a pending item with `value-error`.
- Stack rows in a parent with `space/stack-snug` and no divider.

## Examples

**Recommended case:** the row `Mensagem do convite`, closed, with the envelope icon, the value
`Mensagem padrão, enviada em nome da União Central Brasileira` and the action `Alterar` with the chevron right.
**Alternative case:** the same row open, with the action `Recolher` and the chevron up, the divider, the field
`Mensagem` and the buttons `Cancelar` and `Salvar mensagem`; and the same row without action, with only the label
and the value.

## Anti-patterns

- **Do not use a disabled button in a read-only row** — leave the action out.
- **Do not leave the value empty** — write a visible text such as `Não informado` and keep the action.
- **Do not cut the label with an ellipsis** — it wraps and the row grows.
- **Do not use an icon alone as the action** — the verb and the chevron.
- **Do not hide a pending item in a closed row** — write it in the value, in `status/error-text`.
- **Do not use the divider as a spacer between rows** — `space/stack-snug` already separates.
- **Do not use `Cancelar` in outline** — secondary solid.
- **Do not use `nph-label` as the row label** — it names a form control.

## Sources and decisions

- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-04
  (task DSA-177); DP-SR2 and DP-SR4 decided on 2026-12-07; the other pending decisions follow their
  recommendation.
- **Tests:** `packages/web-components/src/blocs/nph-summary-row-with-action/nph-summary-row-with-action.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-summary-row-with-action/nph-summary-row-with-action.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:11`, documentation `2065:12846`, annex `2065:12609`,
  COMPONENT_SET `663:4669`.
