---
piece: nph-switch
level: component
status: active
solves: >-
  Gives the person a switch that turns a setting on or off, with an immediate effect,
  and shows the state by the position of the knob, with the name of the setting next
  to it.
use_when:
  - "For a setting that turns on or off, with an immediate effect, outside a toolbar."
  - "Several settings stack, one nph-switch per line: there is no group component."
  - "Without text only when the name is already in the context, such as a table cell, always with label."
  - "The small size only in the switch slot of the nph-dropdown-menu item, without a label."
do_not_use_when:
  - "In a form, when the choice only counts on submission: use nph-checkbox."
  - "In a toolbar, among other buttons: use nph-togglebutton."
  - "To paint the track or the knob by hand: use checked, invalid and disabled."
  - "To hide the label by deleting its text: leave text empty and give label."
  - "The small size outside the nph-dropdown-menu item: alone, its target is below 24 by 24 (WCAG 2.5.8)."
api:
  checked:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The Figma property marcado. Reflects because the internal CSS selects the
      state by it; the piece is not associated with a form. A click, Enter or Space
      by the person toggles it and fires input and then change; setting it from code
      fires nothing. The name and the mapping from marcado are a technical proposal
      of P79.
  size:
    type: enum
    values: [default, small]
    required: false
    default: default
    reflects: true
    constraint: >-
      The size variant of the Figma set. Reflects because the internal CSS
      selects the small track by it. Small is the track 32 by 16, the knob 12 and the gap 2,
      in a piece 20 high, for the switch slot of the nph-dropdown-menu item; alone, its target is
      below 24 by 24 (WCAG 2.5.8), so everywhere else the size is default. A value outside the
      two draws nothing and emits console.error in development. The name of the property
      and its values are a technical choice of the code.
  text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The label, already localized by the consuming application, after the track.
      It is the accessible name and wraps to the available width. Without text (the
      Figma boolean that shows the label, off), the piece is only the track and requires label.
  label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Accessible name of the piece without text, mandatory in it: it becomes the
      aria-label of the native button. Without text and without label, the piece
      draws nothing and emits console.error in development. With text, it is not
      used.
  invalid:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The Figma error state, with or without focus. The track outline becomes switch/border-error,
      on or off, and on focus the halo becomes focus/halo-error. It sets aria-invalid
      on the native button. The error sentence stays outside the piece, written by
      whoever uses it. disabled wins over it.
  hover:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Shows the hover look from outside, for a host that owns the pointer, such as the item of
      nph-dropdown-menu: the track takes switch/track-background-hover when off and switch/track-background-checked-hover
      when on, as on its own hover. It is not state: it moves no value and fires nothing.
      disabled still wins over it.
  disabled:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The Figma disabled state. Turns the piece off: it leaves the Tab order, does
      not toggle, fires nothing and stays at state/disabled-opacity. A disabled
      fieldset around the piece does the same, except inside its first legend, and
      the property does not change. It is not the only sign: state the reason in text
      when there is one.
variants:
  checked:
    axis: appearance
    choose_when: "false for a setting that is off: the knob on the left, the track in switch/track-background. true for a setting that is on: the knob on the right, the track in switch/track-background-checked with an outline."
    do_not_combine_with: []
  size:
    axis: size
    choose_when: "default everywhere: the track 40 by 24. small only in the switch slot of the nph-dropdown-menu item, without a label: the track 32 by 16 in a piece 20 high, so the row keeps its height."
    do_not_combine_with:
      - "small outside the nph-dropdown-menu item: the target is below 24 by 24 (WCAG 2.5.8)."
  label:
    axis: appearance
    choose_when: "With text, the default, when the name of the setting must be visible. Only the track when the name is already in the context, such as a table cell; it takes label."
    do_not_combine_with:
      - "only the track without label: the screen reader would announce only switch."
states:
  unchecked:
    token: "switch/track-background for the track, with no outline; switch/thumb-background for the knob"
    changes_for_user: "The knob is on the left and the track is quiet."
  checked:
    token: "switch/track-background-checked for the track, with an outline in switch/track-border-checked; switch/thumb-background-checked for the knob"
    changes_for_user: "The knob slides to the right and the track takes the brand color."
  hover:
    token: "switch/track-background-hover when off and switch/track-background-checked-hover when on"
    changes_for_user: "Over the whole piece, the fill goes one step up; the outline stays."
  focus:
    token: "outline border/width in focus/border and halo focus/ring-width in focus/halo, both radius/full; when invalid, switch/border-error and focus/halo-error"
    changes_for_user: "For keyboard users, the track outline and a halo outside the track mark the focus, without changing the size."
  invalid:
    token: switch/border-error
    changes_for_user: "The track outline becomes switch/border-error, on or off; the error sentence stays outside the piece."
  disabled:
    token: state/disabled-opacity
    changes_for_user: "The whole piece loses opacity, leaves the Tab order and stops responding."
  hover_from_outside:
    token: "switch/track-background-hover when off and switch/track-background-checked-hover when on"
    changes_for_user: "With hover set by the host that owns the pointer, the track looks as it does under the pointer, so it keeps its contrast on the hovered item background."
business_rules:
  - "The piece holds one boolean, checked. Only a click, Enter or Space by the person toggles it and fires input and then change; setting checked from code fires nothing."
  - "input bubbles and crosses shadow roots; change bubbles and does not, as on a native control. The new value is read from event.target.checked. There is no nph event."
  - "disabled wins over invalid: a disabled piece draws no error outline and has no aria-invalid. It is not an error case."
  - "A disabled fieldset around the piece disables it as disabled does, except inside the first legend of that fieldset, as the browser does."
  - "The knob slides by transform, never by layout position, and the track fill and outline change on motion/state-duration and motion/state-easing."
  - "Under reduced motion the knob does not slide: it changes side by opacity on motion/reduced-duration, and the color still changes."
  - "Inside nph-field, the piece is one option of a group: nphFieldRole is option, and the field writes invalid and disabled on it."
  - "In the default size the label drops by switch/label-offset (2), so its first line is centered on the 24 track; the track stays at the top, so a label that wraps keeps the track on the first line. The small size has no offset."
  - "The small size changes only the measures: the track, the knob and the gap, in a piece icon/size-md high with the track centered. Colors, states, focus, radius and the knob travel rule (track width minus the knob minus twice the gap) are the same."
domain_errors:
  - "invalid: the value of the setting is not accepted by the screen. The piece shows the outline; the sentence is written outside it."
tokens:
  track_width: switch/track-width
  track_height: icon/size-lg
  track_radius: radius/full
  track_off: switch/track-background
  track_on: switch/track-background-checked
  track_hover: [switch/track-background-hover, switch/track-background-checked-hover]
  track_outline: [border/width, switch/track-border-checked]
  knob: [icon/size-sm, radius/full, space/inline-tight]
  small: [switch/track-width-sm, switch/track-height-sm, switch/thumb-size-sm, switch/track-padding-sm, icon/size-md]
  knob_color: [switch/thumb-background, switch/thumb-background-checked]
  label_gap: space/inline
  text: text/label-md
  text_color: switch/label-foreground
  label_offset: switch/label-offset
  invalid: switch/border-error
  disabled: state/disabled-opacity
  focus: [border/width, focus/border, focus/ring-width, focus/halo, radius/full, switch/border-error, focus/halo-error]
  motion: [motion/state-duration, motion/state-easing]
  motion_reduced: motion/reduced-duration
ai_hints:
  - "Use nph-switch for a setting that turns on or off with an immediate effect, outside a toolbar; in a toolbar, use nph-togglebutton; in a form, use nph-checkbox."
  - "Stack several settings, one nph-switch per line; there is no group component."
  - "Without text, fill in label; the piece is only the track and has no other name."
  - "Use size small only in the switch slot of the nph-dropdown-menu item; everywhere else, the default size."
  - "Read the new value from event.target.checked in the change event; there is no nph event."
  - "Write the error sentence outside the piece; invalid only changes the track outline."
  - "Do not paint the track or the knob: checked, invalid and disabled draw every state."
accessibility:
  semantics: "A native button inside the component, with type=button, role=switch and aria-checked following checked; the track is aria-hidden. invalid sets aria-invalid, which role=switch supports. The piece is not associated with a form."
  accessible_name: "The label text. Without text, the label, mandatory, as the aria-label of the native button."
  keyboard:
    - "Tab enters and leaves the piece."
    - "Space toggles."
    - "Enter toggles."
  focus: "Keyboard only: the track outline turns focus/border and a halo in focus/halo shows outside the track, both radius/full, without changing the size; when invalid, switch/border-error and focus/halo-error. The label gets no ring. focus/border against focus/halo passes 3:1 in every brand and scheme, measured in the test."
  contrast: "The rule is 3:1 for the track edge on the page background and for the knob on its track, in every brand and in both schemes; the test measures both. switch/track-background on switch/thumb-background measures 3.23:1 in light and 6.58:1 in dark. switch/track-border-checked on switch/thumb-background measures at least 4.96:1 in light and 4.91:1 in dark. switch/thumb-background on switch/track-background measures 3.23:1 in light and 6.58:1 in dark, and switch/thumb-background-checked on switch/track-background-checked at least 4.96:1. The error outline, switch/border-error on switch/thumb-background, measures 6.88:1 in light and 5.01:1 in dark. The label, switch/label-foreground on switch/thumb-background, passes 4.5:1."
  color_alternative: "On and off show in the knob position, not only in the track color. The invalid piece changes its outline; the error sentence stays outside."
invalid_combinations:
  - "disabled with invalid — disabled wins, and the error outline is not drawn."
  - "Only the track without label — the screen reader would announce only switch."
  - "No text and no label — the piece has no accessible name and draws nothing."
relations:
  combines_with: [nph-field]
  parents: ["settings list", "table cell", "nph-field"]
  children: []
  complements_block: [participant-list]
  appears_in: []
anti_patterns:
  - "Using the piece in a form whose choice only counts on submission."
  - "Using the piece among toolbar buttons."
  - "Painting the track or the knob by hand."
  - "Deleting the label text to hide it without giving label."
  - "Using the small size outside the nph-dropdown-menu item."
  - "Putting the error sentence inside the piece."
  - "Grouping several pieces in a component of its own: they stack, one per line."
sources:
  design_md: "design.md, switch/track-width, switch/track-width-sm, switch/track-height-sm, switch/thumb-size-sm, switch/track-padding-sm, icon/size-lg, icon/size-md, icon/size-sm, radius/full, color/input, color/input-hover, color/primary, color/primary-hover, color/primary-border, color/primary-foreground, color/background, color/foreground, border/width, status/error, space/inline, space/inline-tight, text/label-md, focus/*, state/disabled-opacity and motion/*"
  decision: "P79 — API and semantics of nph-switch, 22-10-2026"
  tests: "packages/web-components/src/components/nph-switch/nph-switch.test.ts"
  usage_evidence: "nph-dropdown-menu uses the small size in the switch slot of its item, without a label"
  storybook: "packages/web-components/src/components/nph-switch/nph-switch.stories.ts and nph-switch.docs.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-switch frame 1549:2 and set 1548:56"
---

# nph-switch

## Function

**The problem it solves:** gives the person a switch that turns a setting on or off, with an
immediate effect, and shows the state by the position of the knob, with the name of the
setting next to it. It does not replace `nph-togglebutton`, which holds a state in a toolbar,
nor `nph-checkbox`, whose choice goes with a form submission.

**When to use:**

- For a setting that turns on or off, with an immediate effect, outside a toolbar.
- Several settings stack, one `nph-switch` per line: there is no group component.
- Without text only when the name is already in the context, such as a table cell, always
  with `label`.
- The small size only in the switch slot of the `nph-dropdown-menu` item, without a label.

**When NOT to use:**

- **In a form, when the choice only counts on submission** — use `nph-checkbox`.
- **In a toolbar, among other buttons** — use `nph-togglebutton`.
- **To paint the track or the knob by hand** — use `checked`, `invalid` and `disabled`.
- **To hide the label by deleting its text** — leave `text` empty and give `label`.
- **The small size outside the `nph-dropdown-menu` item** — alone, its target is below 24 by 24
  (WCAG 2.5.8).

## Variants

**By appearance:** `checked` (the Figma property `marcado`) and the label, with text or only
the track (the Figma property `mostrar rótulo`).

| Variant | Choose when |
|---|---|
| `checked` false | The setting is off: the knob on the left, the track in `switch/track-background` |
| `checked` true | The setting is on: the knob on the right, the track in `switch/track-background-checked` with an outline |
| With text | The default, when the name of the setting must be visible |
| Only the track | The name is already in the context, such as a table cell; the piece takes `label` |

**By size:** `size`, the size variant of the Figma set: default and small.

| Size | Track | Knob | Gap | Choose when |
|---|---|---|---|---|
| `default` | `switch/track-width` by `icon/size-lg`, 40 by 24 | `icon/size-sm`, 16 | `space/inline-tight`, 4 | Everywhere |
| `small` | `switch/track-width-sm` by `switch/track-height-sm`, 32 by 16 | `switch/thumb-size-sm`, 12 | `switch/track-padding-sm`, 2 | Only in the switch slot of the `nph-dropdown-menu` item, without a label |

The small piece is `icon/size-md` high (20), with the track vertically centered, so it fits
the 20 px slot of the item and the row keeps its height in every size of the item. The label,
when shown, is the same in both sizes. Colors, states, focus, radius and the knob travel rule
do not change.

**By density:** `not_applicable`.

**Choose this variant when:** the table above says it.

**Do not combine with:** only the track without `label`; the small size outside the
`nph-dropdown-menu` item.

## States

| State | Token | What changes for the person |
|---|---|---|
| Off | `switch/track-background` for the track, with no outline; `switch/thumb-background` for the knob | The knob is on the left and the track is quiet |
| On | `switch/track-background-checked` for the track, with an outline in `switch/track-border-checked` drawn inside; `switch/thumb-background-checked` for the knob | The knob slides to the right and the track takes the brand color |
| Hover | `switch/track-background-hover` when off and `switch/track-background-checked-hover` when on | Over the whole piece, the fill goes one step up; the outline stays |
| Focus | outline `border/width` in `focus/border` and halo `focus/ring-width` in `focus/halo`, both `radius/full` | The track outline and a halo outside the track mark the focus, without changing the size |
| Invalid | `switch/border-error`, and on focus `switch/border-error` with `focus/halo-error` | The track outline becomes `switch/border-error`, on or off; the sentence stays outside the piece |
| Disabled | `state/disabled-opacity` | The whole piece loses opacity, leaves the Tab order and stops responding |

**Feedback and focus:** focus appears only for keyboard users, on the track, and **is not
removed**. `disabled` **always wins** over `invalid`: a disabled piece draws no error outline,
and that is not an error case. A disabled `<fieldset>` around the piece disables it the same
way, except inside its first `<legend>`, as the browser does. The knob slides by transform and the track fill and outline
change on `motion/state-duration` and `motion/state-easing`, both ways; width, height and
layout position never animate. Under reduced motion the knob does not slide: it changes side
by opacity on `motion/reduced-duration`, and the color still changes: reducing motion does not
remove the feedback.

**Business rule the piece carries:**

- The piece holds one boolean, `checked`. Only a click, Enter or Space by the person toggles
  it and fires `input` and then `change`; setting `checked` from code fires nothing.
- `input` bubbles and crosses shadow roots; `change` bubbles and does not, as on a native
  control. The new value is read from `event.target.checked`. There is no `nph-*` event.
- Inside `nph-field`, the piece is one option of a group: `nphFieldRole` is `option`, and the
  field writes `invalid` and `disabled` on it.
- In the default size the label drops by `switch/label-offset` (2), so its first line is centered on
  the 24 track; the track stays at the top, so a label that wraps keeps the track on the first line.
  The small size has no offset.
- The small size changes only the measures; the knob travel is the track width minus the knob
  and the two gaps, in both sizes.

**Domain error states:** `invalid`. The value of the setting is not accepted by the screen.
The piece shows the outline; the sentence is written outside it, by whoever uses the piece.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | A native button inside the component, with `type=button`, `role=switch` and `aria-checked` following `checked`; the track is `aria-hidden`. `invalid` sets `aria-invalid`, which `role=switch` supports. The piece is not associated with a form |
| Accessible name | The label text. Without text, the `label`, mandatory, as the `aria-label` of the native button |
| Keyboard | Tab enters and leaves; Space and Enter toggle |
| Focus | Keyboard only: the track outline turns `focus/border` and a halo in `focus/halo` shows outside the track, both `radius/full`, without changing the size; when invalid, `switch/border-error` and `focus/halo-error`. `focus/border` against `focus/halo` passes 3:1 in every brand and scheme, measured in the test |
| Contrast | 3:1 for the track edge on the page background and for the knob on its track, in every brand and in both schemes; the test measures both. `switch/track-background` on `switch/thumb-background` measures 3.23:1 in light and 6.58:1 in dark; `switch/track-border-checked` at least 4.96:1 in light and 4.91:1 in dark. `switch/thumb-background` on `switch/track-background` measures 3.23:1 in light and 6.58:1 in dark, and `switch/thumb-background-checked` on `switch/track-background-checked` at least 4.96:1. The error outline, `switch/border-error` on `switch/thumb-background`, measures 6.88:1 in light and 5.01:1 in dark |
| Alternative to color | On and off show in the knob position, not only in the track color. The invalid piece changes its outline |
| Touch target | The whole track, 40 by 24 px; with a label, the whole piece. The small track, 32 by 16 px, is below 24 by 24 (WCAG 2.5.8): it is only for the `nph-dropdown-menu` item, where the whole row is the target |
| Motion | Under reduced motion the knob changes side by opacity on `motion/reduced-duration`, and the color still changes |
| Known limits | A forced-colors mode and a right-to-left page are not handled yet. The error sentence outside the piece cannot be tied to it by `aria-describedby` across the shadow root; inside `nph-field`, the field describes the group |

## Relations

**Combines with:** `nph-field`, which names and describes a group of these pieces. In a
toolbar, among other buttons, the piece is `nph-togglebutton`; in a form whose choice only
counts on submission, it is `nph-checkbox`.

**What is the parent:** a list of settings, a table cell or `nph-field`.

**What is the child:** none. The piece has no slot.

**Which block this piece complements:** `participant-list`, for `Seguir ordem`, at the end of the title line.

**Appears in layouts:** none yet.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Track | `switch/track-width` by `icon/size-lg`, `radius/full`; `switch/track-background` off and `switch/track-background-checked` on |
| Track hover | `switch/track-background-hover` and `switch/track-background-checked-hover` |
| Track outline | `border/width` in `switch/track-border-checked` when on, drawn inside |
| Track, small | `switch/track-width-sm` by `switch/track-height-sm`, centered in a piece `icon/size-md` high |
| Knob | `icon/size-sm`, `radius/full`, `space/inline-tight` from the track edge; `switch/thumb-background` off and `switch/thumb-background-checked` on |
| Knob, small | `switch/thumb-size-sm`, `switch/track-padding-sm` from the track edge |
| Label | `text/label-md` in `switch/label-foreground`, `space/inline` from the track |
| Invalid | `switch/border-error` |
| Disabled | `state/disabled-opacity` |
| Focus | `border/width`, `focus/border`, `focus/ring-width`, `focus/halo`, `radius/full`, `switch/border-error` and `focus/halo-error` |
| Motion | `motion/state-duration` and `motion/state-easing`; `motion/reduced-duration` under reduced motion |

**Usage restrictions:** the component does not choose width, height, color, radius or
typography: everything comes from a token. The knob travel is the track width minus the knob
and the two gaps. In a part of the screen with another brand, `data-nph-brand` and
`data-nph-color-scheme` go on the same element (P67). The `use` of some tokens in `design.md`
is narrower than the accepted Figma (`color/input` as the track fill and `icon/size-lg` as the
track height): P79 records it for review.

**AI hints:**

- Use `nph-switch` for a setting that turns on or off with an immediate effect, outside a
  toolbar; in a toolbar, use `nph-togglebutton`; in a form, use `nph-checkbox`.
- Stack several settings, one `nph-switch` per line; there is no group component.
- Without text, fill in `label`; the piece is only the track and has no other name.
- Use `size` small only in the switch slot of the `nph-dropdown-menu` item; everywhere else,
  the default size.
- Read the new value from `event.target.checked` in the `change` event; there is no `nph-*`
  event.
- Write the error sentence outside the piece; `invalid` only changes the track outline.
- Do not paint the track or the knob: `checked`, `invalid` and `disabled` draw every state.

## Examples

**Recommended case:** a list of preferences — "Email notifications" on, "Push notifications"
off and "Weekly summary" on — one `nph-switch` per line, each with its label.

**Alternative case:** a table with a column of settings, where each cell holds only the
track, with `label` naming the row.

## Anti-patterns

- **Do not use it in a form whose choice only counts on submission** — use `nph-checkbox`.
- **Do not use it among toolbar buttons** — use `nph-togglebutton`.
- **Do not paint the track or the knob by hand** — use `checked`, `invalid` and `disabled`.
- **Do not delete the label text to hide it without a name** — leave `text` empty and give
  `label`.
- **Do not put the error sentence inside the piece** — it stays outside, written by whoever
  uses the piece.
- **Do not group several pieces in a component of their own** — they stack, one per line.
- **Invalid combinations:** `disabled` with `invalid`, where `disabled` wins; only the track
  without `label`; no text and no `label`.
- **Do not use the small size alone** — its target is below 24 by 24 (WCAG 2.5.8).
- **Do not create without a decision:** a size other than the two, a variant, a slot, a group
  or a form association.

## Sources and decisions

- **The repository `design.md`:** `switch/track-width`, `switch/track-width-sm`,
  `switch/track-height-sm`, `switch/thumb-size-sm`, `switch/track-padding-sm`, `icon/size-lg`,
  `icon/size-md`, `icon/size-sm`,
  `radius/full`, `color/input`, `color/input-hover`, `color/primary`, `color/primary-hover`,
  `color/primary-border`, `color/primary-foreground`, `color/background`, `color/foreground`,
  `border/width`, `status/error`, `space/inline`, `space/inline-tight`, `text/label-md`,
  `focus/*`, `state/disabled-opacity` and `motion/*`.
- **The decision that originated it:** P79, of 22-10-2026. The frame was accepted by Indiane
  on 08-10-2026; the answers D1 to D4, of 19-10-2026.
- **Tests:** `packages/web-components/src/components/nph-switch/nph-switch.test.ts`.
- **Usage evidence:** `nph-dropdown-menu` uses the small size in the switch slot of its item,
  without a label.
- **Storybook:** `packages/web-components/src/components/nph-switch/nph-switch.stories.ts` (Validation) and
  `nph-switch.docs.stories.ts` (Docs).
- **Figma:** `nph-switch` frame (`1549:2`) and set `1548:56` in `DS-IA-NEPHOS 5.0`.
