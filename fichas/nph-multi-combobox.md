---
piece: nph-multi-combobox
level: component
status: active
solves: >-
  Gives the person a field where they search a closed list and pick several options,
  shown as chips inside the field, and takes part in the form that contains it.
use_when:
  - "When the person picks several options from a closed list, such as people, teams or tags."
  - "When seeing what is already chosen, in the field itself, helps to check and to remove."
  - "Inside an nph-field, which gives the label, the help text and the error message."
  - "With counter when the field needs to stay on one line, as in a filter, a table or a toolbar; the open list shows every choice."
  - "With chip-icon when the options are of different kinds, such as tag and team."
  - "default in most forms; large when the form uses tall fields."
do_not_use_when:
  - "To pick a single option: use nph-select or nph-combobox."
  - "For free text or options that are not in the list: use nph-input."
  - "With counter when the person needs to check each choice: let the chips go to several lines."
  - "To put an avatar in the chip: mark the kind of the option with chip-icon."
  - "With a fixed width in pixels: use layout/multi-combobox-width or the width of the form."
api:
  options:
    type: array
    required: true
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The entries of the list, as in nph-combobox: an option (type absent
      or option) with value and text, and optionally secondary, start, icon, src, status,
      rich, description and disabled, drawn as an nph-option with the checkbox marker (rich
      turns on the rich look with the description below the label, as in nph-option); a label (type label,
      with text) that names the group after it; and a separator (type separator) that
      closes a group. An invalid entry is left out, with one console.error per cause in
      development.
  size:
    type: enum
    values: [default, large]
    required: false
    default: default
    reflects: true
    constraint: >-
      The minimum height of the field: multi-combobox/height or control/height-large.
      Any other value draws nothing and emits console.error in development.
  value:
    type: array
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The chosen values, in the order the person chose them, each once.
      The chips follow it. A value with no option in the list is kept until such an
      option arrives, with no chip and out of the form data. Setting it from code fires
      no event.
  defaultValue:
    type: array
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The values of form.reset(). While the person has not changed the
      choice and code has not set value, setting it moves value too, as the value
      attribute of nph-input (P80).
  query:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Property only. The typed text. Setting it from code writes it in the field and
      filters the list, and fires no event. It is never a value: leaving the field and a
      choice clear it.
  placeholder:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The invitation while nothing is chosen, already localized, such as "Search
      countries". It hides with the first choice. It is not a name.
  counter:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The Figma `conteúdo=contador`: the field stays on one line and shows subject and an
      nph-badge with how many options are chosen, instead of the chips. With nothing
      chosen, the placeholder (D-2). The typed text sits after the counter (D-4).
  subject:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The subject of the field in counter mode, already localized, such as "Countries"
      (D1). It does not change with each choice. Required with counter; without it, the
      counter is drawn alone and console.error is emitted in development.
  chip-icon:
    type: boolean
    required: false
    default: "false"
    reflects: false
    constraint: >-
      The Figma `ícone início` of the chip: each chip shows, before its label, the icon of
      its option (an option with start icon, with its icon or globe), or tag for an
      option with no icon (D-3).
  remove-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The word the remove button of each chip says before the option, already localized,
      such as "Remove": the button reads "Remove Brazil". Without it, the chips have no
      remove button and console.error is emitted in development.
  empty-heading:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The title of the nph-empty when nothing matches (the `vazio` list). Empty: with
      nothing to show, the list does not open.
  empty-description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The description of the nph-empty when nothing matches.
  open:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The list is open. The piece opens and closes it; the consumer may set it. Opening
      and closing fire no event. A disabled field, or one with nothing to show, does not
      open.
  name:
    type: string
    required: false
    default: "none"
    reflects: true
    constraint: >-
      The name of the entries in the form data: one name=value per chosen option, as a
      select multiple. Reflects because the form reads the attribute of the host. With no
      name, nothing is submitted.
  required:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      With nothing chosen, the piece is valueMissing, with the message of the browser.
      nph-field writes it.
  disabled:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The whole piece at state/disabled-opacity, on multi-combobox/background-disabled, out of the Tab order and
      of the form data; the chips take their disabled look and lose the remove button,
      and the list does not open. A disabled fieldset disables it too. It wins over
      invalid.
  invalid:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The error state: the border becomes multi-combobox/border-error and the field gets aria-invalid.
      It is not a constraint of the form. The sentence belongs to nph-field.
  label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible name in text, never visible, for a field with no associated label;
      nph-field writes it. An associated label wins over it.
  description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible description in text, never visible: the help or the error sentence
      that nph-field writes.
  input:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired by the host when the person changes the choice: an option checked or
      unchecked in the list, or a chip removed. It bubbles and crosses shadow roots.
      Typing does not fire it: the native input of the inner field stays in the shadow
      root.
  change:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired by the host right after input. It bubbles. Setting value, defaultValue,
      query or open from code fires neither event.
variants:
  size:
    axis: size
    choose_when: "default in most forms; large when the form uses tall fields. One size per form."
    do_not_combine_with:
      - "default and large fields in the same form."
  counter:
    axis: density
    choose_when: "The chips in most forms; counter when the field must stay on one line, as in a filter, a table or a toolbar."
    do_not_combine_with:
      - "counter where the person needs to check each choice."
  chip-icon:
    axis: appearance
    choose_when: "Off in general; on when the options are of different kinds and the icon helps recognize the kind."
    do_not_combine_with:
      - "An icon only to decorate."
states:
  default:
    token: "multi-combobox/border, multi-combobox/border-bottom"
    changes_for_user: "The resting border, on multi-combobox/background: the top and the sides in multi-combobox/border, the bottom line in multi-combobox/border-bottom, with the magnifying glass and the arrow in multi-combobox/muted-foreground."
  hover:
    token: multi-combobox/border-hover
    changes_for_user: "The whole border, on all four sides, goes one step darker under the pointer."
  focus:
    token: focus/border
    changes_for_user: "Focus on the text, and the list open: the border takes focus/border with the focus/halo attached outside."
  focus-remove:
    token: focus/border
    changes_for_user: "Keyboard focus on a remove button: the ring follows only the button; the field keeps its resting split border."
  error:
    token: multi-combobox/border-error
    changes_for_user: "The border is multi-combobox/border-error, also on hover; the sentence is in nph-field."
  error-focus:
    token: focus/halo-error
    changes_for_user: "The border stays multi-combobox/border-error and the halo is focus/halo-error."
  disabled:
    token: state/disabled-opacity
    changes_for_user: "The whole piece at state/disabled-opacity on multi-combobox/background-disabled, with the whole border in multi-combobox/border-disabled; the chips in multi-combobox/chip-background-disabled, with no remove button; it does not open and wins over the error."
business_rules:
  - "Typing opens the list, filters it and makes the first match active."
  - "The person checks or unchecks an option by a click on it or by Enter on the active option; the list stays open, the typed text is cleared and the option stays active."
  - "A chip is removed by its remove button, the only way to remove an option without opening the list."
  - "A change of the choice by the person fires input and then change; Escape, Tab, a click outside and code fire nothing."
  - "The chips follow the order of the choice; they stay on one line while they fit, then go down and the field grows."
  - "Tab closes the list without choosing, and the focus moves on."
  - "Enter with the list closed submits the form; with the list open, it checks or unchecks."
  - "Escape closes the open list; with the list closed, it clears the typed text."
  - "Disabled options are skipped by the keyboard and cannot be checked."
  - "disabled wins over invalid."
domain_errors:
  - "invalid: the choice needs correction, such as a required field with nothing chosen; nph-field writes the sentence and passes it as description."
tokens:
  height: "minimum multi-combobox/height or control/height-large; it grows with the lines of chips"
  width: layout/multi-combobox-width
  radius: radius/control
  border: "border/width, in multi-combobox/border (top and sides) and multi-combobox/border-bottom (bottom line) at rest, and in multi-combobox/border-hover, focus/border, multi-combobox/border-error or multi-combobox/border-disabled (disabled) on the whole border"
  background: "multi-combobox/background; multi-combobox/background-disabled when disabled"
  padding: "space/control-padding on the sides, space/inline-tight above and below"
  gap: "space/inline between the parts; space/inline-tight between the chips and the text, in both directions"
  icons: "nph-icon magnifying-glass and chevron-down, icon/size-sm in multi-combobox/muted-foreground"
  text: "text/body-md in multi-combobox/foreground, the caret in multi-combobox/caret; the placeholder in multi-combobox/muted-foreground"
  chip: "multi-combobox/chip-background, radius/full, horizontal padding space/inline, gap space/inline-tight; the label text/label-sm in multi-combobox/chip-foreground, one line with an ellipsis"
  chip_icon: "nph-icon icon/size-sm in the chip text color"
  remove: "nph-icon xmark icon/size-sm with space/inline-tight around it, a 24 × 24 target"
  chip_disabled: "multi-combobox/chip-background-disabled, the label and the icon in multi-combobox/chip-foreground-disabled, vertical padding space/inline-tight"
  counter: "the subject in text/body-md and multi-combobox/foreground; nph-badge primary solid"
  list: "the nph-combobox list: combobox/list-background, border/width in combobox/list-border, radius/container, elevation/dropdown, padding space/inline-tight, maximum height layout/max-list-height, offset space/inline-tight"
  option: "nph-option with the checkbox marker: the checked nph-checkbox, no selected background"
  focus: "focus/border, focus/halo, focus/halo-error, focus/ring-width, focus/radius-control and, on the remove button, focus/border-radius-control and focus/radius-control-with-border"
  disabled: state/disabled-opacity
ai_hints:
  - "Use nph-multi-combobox for several choices from a closed list; for one, nph-select or nph-combobox."
  - "Put nph-multi-combobox inside nph-field, which gives the label, the help text and the error message."
  - "Give the options as data in options, never as children; set value and defaultValue as lists of option values."
  - "Always set remove-label, the localized word of the remove button."
  - "Use counter with subject when the field must stay on one line; otherwise let the chips wrap."
  - "Let the field take the width of the form; do not fix it in pixels."
  - "Read the values from the host on input or change, or from the form data under its name."
  - "Never use the placeholder as the only name."
accessibility:
  semantics: "An editable combobox with list autocomplete (APG) and a list of several choices: the inner text field has role combobox, aria-autocomplete list, aria-expanded and aria-controls; the list has role listbox with aria-multiselectable, the groups role group named by their label, and each nph-option role option with aria-selected. The chips are a list of items with a native remove button each. The host is form-associated and labelable."
  accessible_name: "From the label associated with the host, which the field and the list reference. Without one, from label. The placeholder is not a name. Each remove button is named by remove-label and the option it removes. With no name at all, the field renders and warns in development."
  keyboard:
    - "Characters write in the field, open the list, filter it and make the first match active."
    - "Closed: ArrowDown and ArrowUp open on the first or the last option; Alt+ArrowDown opens without moving; Enter submits the form; Escape clears the typed text."
    - "Open: ArrowDown and ArrowUp move without wrapping; PageDown and PageUp move ten options; Enter checks or unchecks the active option and keeps the list open; Alt+ArrowUp and Escape close without choosing; Tab closes without choosing and the focus moves on."
    - "Tab reaches each remove button, before the text field; Enter or Space removes the option, and the focus goes to the remove button now in its place, or to the text field."
    - "Home and End move the cursor in the text."
  focus: "The focus stays on the text while the list is open; the active option is pointed to by aria-activedescendant, in the same shadow root. Focus on the host, and a click on an associated label, go to the text field. The field shows the focus border and the halo while the text has the focus and while the list is open; each remove button has its own ring."
  contrast: "The text, the placeholder, the chip label and the remove button meet the minimum contrast and the bottom line of the border 3:1, in light and dark mode. The disabled state is exempt."
  color_alternative: "The error is said by the sentence of nph-field; a chosen option is checked in the list; the disabled state also fades and loses the remove buttons."
invalid_combinations:
  - "A size outside default and large — the field draws nothing."
  - "Chips without remove-label — no remove button."
  - "counter without subject — the counter alone."
  - "invalid without the sentence in nph-field — red with no text."
relations:
  combines_with: [nph-field, nph-option, nph-checkbox, nph-badge, nph-empty, nph-separator, nph-icon]
  parents: [nph-field, "form"]
  children: [nph-option, nph-badge, nph-empty, nph-separator, nph-icon]
  complements_block: []
  appears_in: []
anti_patterns:
  - "Using it to pick a single option."
  - "Using it for free text or options outside the list."
  - "Cutting the chips with a fixed height."
  - "Putting an avatar in the chip."
  - "Using the counter when the person needs to check each choice."
  - "Turning chip-icon on only to decorate."
  - "Fixing the width in pixels."
  - "Writing the options as nph-option children of the field."
sources:
  design_md: "design.md, layout/multi-combobox-width, color/input, color/field-border, color/field-border-bottom, color/input-hover, color/background, color/primary-surface, color/primary-on-surface, color/muted, color/muted-foreground, color/foreground, status/error, focus/*, state/disabled-opacity, control/height-*, space/control-padding, space/inline, space/inline-tight, radius/control, radius/full, text/body-md and text/label-sm; multi-combobox/border, multi-combobox/border-bottom and multi-combobox/height in the token source"
  decision: "P96 — API and semantics of nph-multi-combobox; the form pattern is P80, the field contract is P83, the option is P91 with the marker of P96, the list is P95"
  tests: "packages/web-components/src/components/nph-multi-combobox/nph-multi-combobox.test.ts"
  usage_evidence: "the Examples section of the nph-multi-combobox Docs page"
  storybook: "packages/web-components/src/components/nph-multi-combobox/nph-multi-combobox.stories.ts and nph-multi-combobox.docs.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-multi-combobox board 1467:25660, set 1467:25652, chip 1467:24879, the nph-combobox list 1359:141 and option 1357:136"
---

# nph-multi-combobox

## Function

**The problem it solves:** gives the person a field where they search a closed list and pick
several options, shown as chips inside the field, and takes part in the form that contains
it. The list is the `nph-combobox` list, with each option in the `checkbox` marker; each
chosen option becomes a chip with a button to remove it. The label, the help and the error
message belong to `nph-field`; the field shows only the `erro` state.

**When to use:**

- When the person picks several options from a closed list, such as people, teams or tags.
- When seeing what is already chosen, in the field itself, helps to check and to remove.
- Inside an `nph-field`, which gives the label, the help text and the error message.
- With `counter` when the field needs to stay on one line, as in a filter, a table or a
  toolbar; the open list shows every choice.
- With `chip-icon` when the options are of different kinds, such as tag and team.
- `default` in most forms; `large` when the form uses tall fields.

**When NOT to use:**

- **To pick a single option** — use `nph-select` or `nph-combobox`.
- **For free text or options that are not in the list** — use `nph-input`.
- **With `counter` when the person needs to check each choice** — let the chips go to several
  lines.
- **To put an avatar in the chip** — mark the kind of the option with `chip-icon`.
- **With a fixed width in pixels** — use `layout/multi-combobox-width` or the width of the
  form.

## Variants

**By appearance:** `chip-icon`, the icon of the option before the label of each chip, or `tag`
for an option with no icon.

**By size:** `default` (`multi-combobox/height`, 38) and `large` (`control/height-large`). Only
the minimum height changes.

**By density:** the chips, which go down to more lines and make the field grow, or
`counter`, which keeps the field on one line with the subject and how many are chosen.

| Variant | Choose when |
|---|---|
| `default` | Most forms |
| `large` | The form uses tall fields |
| chips | The person checks each choice in the field |
| `counter` | The field must stay on one line: a filter, a table, a toolbar |
| `chip-icon` | The options are of different kinds |

**Do not combine with:** `default` and `large` fields in the same form; `counter` where the
person needs to check each choice; `chip-icon` only to decorate.

## States

| State | Token | What changes for the person |
|---|---|---|
| `default` | `multi-combobox/border`, `multi-combobox/border-bottom` | The resting border, on `multi-combobox/background`: top and sides in `multi-combobox/border`, the bottom line in `multi-combobox/border-bottom`, with the magnifying glass and the arrow in `multi-combobox/muted-foreground` |
| `hover` | `multi-combobox/border-hover` | The whole border goes one step darker under the pointer |
| `foco` | `focus/border`, `focus/halo` | Focus on the text, and the list open: the border takes `focus/border`, with the halo attached outside |
| `foco-remover` | `focus/border`, `focus/halo` | Keyboard focus on a remove button: the ring follows only the 24 × 24 target |
| `erro` | `multi-combobox/border-error` | The border is `multi-combobox/border-error`, also on hover |
| `erro-foco` | `multi-combobox/border-error`, `focus/halo-error` | The border stays `multi-combobox/border-error` and the halo is `focus/halo-error` |
| `disabled` | `state/disabled-opacity`, `multi-combobox/background-disabled` | The whole piece fades on `multi-combobox/background-disabled`; the chips in `multi-combobox/chip-background-disabled` without the remove button; it does not open |

**The content (the Figma `conteúdo`), derived from the state:**

| Content | What shows |
|---|---|
| `placeholder` | Nothing chosen: the placeholder |
| `itens` | The chips on one line |
| `digitando` | The chips and the typed text after them, with the list open |
| `várias linhas` | The chips go down to more lines and the field grows |
| `contador` | With `counter`: the subject and the `nph-badge` with how many are chosen |

**The chip, by state:**

| State | What changes |
|---|---|
| `default` | `multi-combobox/chip-background`, the label in `multi-combobox/chip-foreground`, the remove button |
| `foco-remover` | The focus ring around the remove button only |
| `disabled` | `multi-combobox/chip-background-disabled`, the label and the icon in `multi-combobox/chip-foreground-disabled`, no remove button |

**The list:** the `nph-combobox` list (P95) — the options that match, the typed stretch in
`text/highlight-weight`, the groups with their labels and separators, and the `nph-empty`
when nothing matches. Each option is an `nph-option` with the `checkbox` marker: a chosen
option has its box checked, without the selected background. The box sits at the start of
the option (D-1).

**Business rule the piece carries:**

- Typing opens the list, filters it and makes the first match active.
- The person checks or unchecks an option by a click on it or by Enter on the active option;
  the list stays open, the typed text is cleared and the option stays active.
- A chip is removed by its remove button, the only way to remove an option without opening
  the list.
- A change of the choice by the person fires `input` and then `change`; Escape, Tab, a click
  outside and code fire nothing.
- The chips follow the order of the choice; they stay on one line while they fit, then go
  down and the field grows.
- Tab closes the list without choosing, and the focus moves on.
- Enter with the list closed submits the form; with the list open, it checks or unchecks.
- Escape closes the open list; with the list closed, it clears the typed text.
- Disabled options are skipped by the keyboard and cannot be checked.
- `disabled` wins over `invalid`.

**Domain error states:** `invalid`, when the choice needs correction, such as a required field
with nothing chosen. `nph-field` writes the sentence and passes it to the field as
`description`.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | An editable combobox with list autocomplete (APG) and a list of several choices: the inner text field has role `combobox`, `aria-autocomplete="list"`, `aria-expanded` and `aria-controls`; the list has role `listbox` with `aria-multiselectable`; each `nph-option` has role `option` and `aria-selected`. The chips are a list with a native remove button each. The host is form-associated and labelable |
| Accessible name | From the label associated with the host, which the field and the list reference. Without one, from `label`; `nph-field` writes it. The placeholder is not a name. Each remove button is named by `remove-label` and the option it removes |
| Description | `description`, read when the field takes focus: the help or the error sentence of `nph-field` |
| Keyboard | Characters write, open, filter and activate the first match. Closed: ArrowDown and ArrowUp open on the first or the last; Alt+ArrowDown opens without moving; Enter submits the form; Escape clears the typed text. Open: the arrows move without wrapping; PageDown and PageUp move ten; Enter checks or unchecks and keeps the list open; Alt+ArrowUp and Escape close; Tab closes without choosing. Tab reaches each remove button before the text field; Enter or Space removes |
| Focus | The focus stays on the text while the list is open; the active option is pointed to by `aria-activedescendant`. Focus on the host, and a click on an associated label, go to the text field; after a remove button is pressed, the focus goes to the remove button now in its place, or to the text field |
| Live region | The empty list sits in a `status` region: the person hears that the search found nothing |
| Contrast | The text, the placeholder, the chip label and the remove button meet the minimum contrast, and the bottom line of the border 3:1, in light and dark mode. The disabled state is exempt |
| Alternative to color | The error is said by the sentence of `nph-field`; a chosen option is checked in the list; the disabled state also loses the remove buttons |
| Hidden parts | The magnifying glass, the arrow, the chip icon, the remove icon and the box of the option are hidden from the screen reader |
| Touch target | The whole field opens the list, with the minimum height of the size; each remove button has its own 24 × 24 area inside the chip |
| Known limits | Forced colors and right-to-left are not treated yet. The list does not shrink when neither side fits. The remove buttons come before the text field in the Tab order, one stop per chip. In `counter` mode the chips are not drawn: an option is removed in the list |

## Relations

**Combines with:** `nph-field`, which gives it the label, the help and the error;
`nph-option`, each option of the list, with its `nph-checkbox`; `nph-badge`, the counter;
`nph-empty` and `nph-separator`, in the list; `nph-icon`, in the magnifying glass, the arrow,
the chip icon and the remove button.

**What is the parent:** `nph-field`, or a form.

**What is the child:** `nph-option`, `nph-empty` and `nph-separator` in the list; `nph-badge`
and `nph-icon` in the field. The chip is internal markup, not a piece.

**Which block this piece complements:** none yet.

**Appears in layouts:** none yet.

**The list is shared:** it comes from `nph-combobox.list.ts` (P95) — the entries, the search,
the groups, the highlight and the style. The `checkbox` marker of the option is P96.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Field | Minimum height `multi-combobox/height` or `control/height-large`; width `layout/multi-combobox-width`; radius `radius/control`; border `border/width`, with `multi-combobox/border` on top and sides and `multi-combobox/border-bottom` below at rest; padding `space/control-padding` on the sides and `space/inline-tight` above and below; gap `space/inline`; background `multi-combobox/background` |
| Magnifying glass and arrow | `nph-icon` `magnifying-glass` and `chevron-down`, `icon/size-sm`, `multi-combobox/muted-foreground` |
| Chips and text | `space/inline-tight` between them, in both directions |
| Text | `text/body-md`, `multi-combobox/foreground`, the caret in `multi-combobox/caret`; the placeholder in `multi-combobox/muted-foreground` |
| Chip | `multi-combobox/chip-background`; `radius/full`; horizontal padding `space/inline`; gap `space/inline-tight`; the label `text/label-sm` in `multi-combobox/chip-foreground`, one line with an ellipsis |
| Chip icon | `nph-icon` `icon/size-sm` in the chip text color |
| Remove | `nph-icon` `xmark` `icon/size-sm`, `space/inline-tight` around it: a 24 × 24 target |
| Disabled chip | `multi-combobox/chip-background-disabled`; the label and the icon in `multi-combobox/chip-foreground-disabled`; vertical padding `space/inline-tight` |
| Counter | The subject in `text/body-md`, `multi-combobox/foreground`; `nph-badge` `primary` `solid` |
| List | The `nph-combobox` list: `combobox/list-background`, border `border/width` in `combobox/list-border`, `radius/container`, `elevation/dropdown`, padding `space/inline-tight`, maximum height `layout/max-list-height`, offset `space/inline-tight` |
| Option | `nph-option` with the `checkbox` marker |
| Focus | `focus/border`, `focus/halo`, `focus/halo-error`, `focus/ring-width`, `focus/radius-control`; on the remove button, `focus/border-radius-control` and `focus/radius-control-with-border` |
| Disabled | `state/disabled-opacity` on `multi-combobox/background-disabled` |

**Usage restrictions:** `layout/multi-combobox-width` is the default width of this field only;
`nph-select` and `nph-combobox` use `layout/input-width`. The width may stretch to the form.
`multi-combobox/chip-background` in the field is the chip only.

**AI hints:**

- Use `nph-multi-combobox` for several choices from a closed list; for one, `nph-select` or
  `nph-combobox`.
- Put `nph-multi-combobox` inside `nph-field`, which gives the label, the help text and the
  error message.
- Give the options as data in `options`, never as children; set `value` and `defaultValue` as
  lists of option values.
- Always set `remove-label`, the localized word of the remove button.
- Use `counter` with `subject` when the field must stay on one line; otherwise let the chips
  wrap.
- Let the field take the width of the form; do not fix it in pixels.
- Read the values from the host on `input` or `change`, or from the form data under its name.
- Never use the placeholder as the only name.

## Examples

**Recommended case:** "Two options chosen, at rest" — inside an `nph-field` with a label and
help text, two countries as chips on one line.

**Alternative case:** "In focus, with typed text and the list open" — the typed text after
the chips and the list with checkboxes. "Many options" — the chips go down to more lines and
the field grows.

## Anti-patterns

- **Do not use it to pick a single option** — use `nph-select` or `nph-combobox`.
- **Do not use it for free text or options outside the list** — use `nph-input`.
- **Do not cut the chips with a fixed height** — let the field grow, or use `counter`.
- **Do not put an avatar in the chip** — mark the kind with `chip-icon`; the name stays in the
  label.
- **Do not use the counter when the person needs to check each choice.**
- **Do not turn `chip-icon` on only to decorate.**
- **Do not fix the width in pixels** — use `layout/multi-combobox-width` or the width of the
  form.
- **Do not write the options as `nph-option` children** — the field draws them from `options`.
- **Invalid combinations:** a `size` outside the two; chips without `remove-label`; `counter`
  without `subject`; `invalid` without the sentence in `nph-field`.
- **Do not create without a decision:** free text, a create row, a search answered by a
  server, a width property, a color property, an event for opening and closing, or a
  read-only state.

## Sources and decisions

- **The repository `design.md`:** `layout/multi-combobox-width`, `color/input`,
  `color/field-border`, `color/field-border-bottom`,
  `color/input-hover`, `color/background`, `color/primary-surface`,
  `color/primary-on-surface`, `color/muted`, `color/muted-foreground`, `color/foreground`,
  `status/error`, `focus/*`, `state/disabled-opacity`, `control/height-*`,
  `space/control-padding`, `space/inline`, `space/inline-tight`, `radius/control`,
  `radius/full`, `text/body-md` and `text/label-sm`. `multi-combobox/border`,
  `multi-combobox/border-bottom` and `multi-combobox/height` are in
  `packages/web-components/src/tokens/source/semantic.tokens.json`.
- **The decision that originated it:** P96, the API and semantics of `nph-multi-combobox`; the
  form pattern is P80, the field contract is P83, the option is P91 with the marker of P96,
  and the list is P95.
- **Tests:** `packages/web-components/src/components/nph-multi-combobox/nph-multi-combobox.test.ts`.
- **Usage evidence:** the Examples section of the `nph-multi-combobox` Docs page.
- **Storybook:** `packages/web-components/src/components/nph-multi-combobox/nph-multi-combobox.stories.ts`
  (Validation) and `nph-multi-combobox.docs.stories.ts` (Docs).
- **Figma:** `nph-multi-combobox` board (`1467:25660`), set `1467:25652`, chip `1467:24879`,
  the `nph-combobox` list `1359:141` and option `1357:136` in `DS-IA-NEPHOS 5.0`.
