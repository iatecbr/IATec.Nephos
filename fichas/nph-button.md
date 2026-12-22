---
piece: nph-button
level: component
status: active
solves: >-
  Gives the person a clear target to start an action on the screen they are on, and
  communicates through the type and the emphasis the weight of that action.
use_when:
  - "To start an action identified by text, such as save or send."
  - "Highlighting the main action of a block over the alternatives, through emphasis."
  - "Write in the text what happens on click, as the content of the button: <nph-button>Save</nph-button>. The text property is deprecated."
  - "Choose the severity by the meaning of the action, never by color."
  - "Choose the emphasis by how much the action stands out: solid, outline, light or ghost."
  - "Use size large on touch screens."
  - "Without text, for a universal action such as close or search: give it a label, which is its accessible name and the text of its tooltip."
  - "In the actions column of a table, even when the action leads to another screen, such as view details."
do_not_use_when:
  - "To show a field error: validation belongs to the field (nph-field)."
  - "Icon only on an action with consequences, such as delete or publish, outside the actions column of a table: write the text."
  - "To navigate to another destination."
  - "Labeling a state: use nph-badge."
  - "size compact as the main target on a touch screen."
  - "Enlarging the icon to add emphasis."
  - "Using color as the only signal of intent, focus or state."
  - "Creating a severity, emphasis or size outside the matrix, or painting the button by hand."
api:
  severity:
    type: enum
    values: [primary, secondary, info, warn, help, danger, success]
    required: false
    default: primary
    reflects: true
    constraint: >-
      The Figma type. Choose by the meaning of the action, never by the color.
      Reflects because the internal CSS selects the color by it. A value outside the list
      draws nothing and emits console.error in development.
  emphasis:
    type: enum
    values: [solid, outline, light, ghost]
    required: false
    default: solid
    reflects: true
    constraint: >-
      The Figma emphasis: how much the action stands out. outline and ghost only exist
      in primary, secondary and danger, and light only in primary and danger: secondary
      has no light. In the other types, only solid. The default of secondary is also
      solid. A combination outside that, such as secondary light, draws nothing and
      emits console.error in development.
  size:
    type: enum
    values: [compact, default, large]
    required: false
    default: default
    reflects: true
    constraint: >-
      The default value default comes from P68, through T4: compact stays
      tied to the dense context. large meets the touch target
      of 44 px; compact is never the main target on a touch screen. A field and a
      button side by side use the same size. A value outside the list draws
      nothing and emits console.error in development.
  slot:
    type: "default slot"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The text of the button, written as its content: <nph-button>Save</nph-button>. It says what
      happens on click, already localized by the consuming application, and it is the accessible name,
      computed by the browser over the flat tree, so nothing is copied. Plain text only: it keeps
      text/label-md, and bold, a counter or other markup inside the label is not part of the contract.
      It stays on one line. With the slot empty, no text property and one icon, the button is the
      icon-only button, whose name is label. Only spaces count as empty. A text node edited in place,
      added or removed after the first render is read again.
  text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Deprecated (DSA-166, P149). The same text as a property, kept for one release candidate as the
      fallback of the default slot, which wins over it. Setting it emits console.error in development,
      once per page, and it will be removed before 5.0.0. Write the text as the content instead.
  icon-start:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      A name from the nph-icon core before the text, in icon/size-sm. It can
      coexist with icon-end. The property is iconStart. A name outside the core
      draws nothing and emits console.error in development.
  icon-end:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      A name from the nph-icon core after the text, in icon/size-sm. The
      property is iconEnd. A name outside the core draws nothing and emits
      console.error in development.
  label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Accessible name of the icon-only button, mandatory in it: without label, the icon-only button
      draws nothing and emits console.error in development. It is also the text of the
      nph-tooltip the icon-only button renders, which names the native button
      (relation name, P86): the name is announced once. With text, it is not
      used. The name label comes from P68 and supersedes the
      aria-label of 02-09-2026.
  disabled:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Turns the button off: it leaves the Tab order, does not fire a click and stays at
      state/disabled-opacity. It is not the only sign: state the reason in text
      when there is one.
  loading:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The Figma loading state. The nph-spinner spinner takes the place of the start
      icon, the end icon disappears and the text stays. The button remains focusable and the click
      does not reach the consumer.
  shape:
    type: enum
    values: [square, circular]
    required: false
    default: square
    reflects: true
    constraint: >-
      The Figma forma of the icon-only button (P86): square on radius/control or circular
      on radius/full. The size and the touch target do not change, and the focus border and
      halo follow the corners. Reflects because the internal CSS selects the corners by it.
      With text, only square: circular with text, or a value outside the list, draws nothing
      and emits console.error in development.
  controls:
    type: object
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The element this button opens or closes, for the aria-controls of the trigger of a
      disclosure, such as nph-collapsible (P121, amends P68 after P111 and P116). Property only: an
      id cannot cross the shadow root, so the native button takes it as ariaControlsElements.
      A button with no controls writes no aria-controls.
  description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      A text that describes the action, already localized, such as the rule and the reason of the
      drop zone of nph-file-upload (DSA-74 D-2, DSA-82; P127, amends P68). An id reference cannot
      cross the shadow root, so the button draws the text itself, hidden, in its own root and gives
      the native button an aria-describedby to it. Empty or only spaces: nothing is drawn and the
      button is exactly as without the property. With the icon only it describes the button next to
      the name the balloon gives.
variants:
  severity:
    axis: appearance
    choose_when: "By the meaning of the action, never by the color. primary: use for the main action of the block. secondary: use for the neutral action that accompanies the main one, such as Cancel next to Save; it is a color type, not a level of hierarchy, and its default is solid. danger: use for an action that deletes, revokes or cannot be undone. info: use for an action tied to neutral information, such as a system notice or a contextual tip. warn: use for an action that requires care before proceeding. help: use for an action that opens help or guidance, such as an explanation, a tour or support content. success: use for an action that confirms something succeeded. info, warn, help and success exist only in solid."
    do_not_combine_with:
      - "primary: do not use next to another primary solid action in the same block."
      - "secondary: do not use as the only main action of the block."
      - "danger: do not use with an icon only outside the actions column of a table: write the text."
      - "info: do not use for an error, a risk or a confirmation."
      - "warn: do not use for an error that has already happened; for an action that deletes or cannot be undone, use danger."
      - "help: do not use to report a system state."
      - "success: do not use to label a permanent state, such as active: use nph-badge."
  emphasis:
    axis: appearance
    choose_when: "solid for the action with weight, and it is the default, also in secondary; outline for an alternative action of the same weight, side by side with another; light, only in primary and danger, when the outline would weigh too much; ghost for the icon-only button, a table row action, a support action such as close, copy or scroll, and a third-level action such as Show all."
    do_not_combine_with:
      - "outline, light or ghost in info, warn, help or success"
      - "light in secondary: the emphasis does not exist there"
      - "outline as the default Cancel: Cancel next to Save is secondary solid"
  shape:
    axis: appearance
    choose_when: "Only in the icon-only button. square, the default, or circular: a choice of context, with no fixed rule. The shape changes neither the size nor the touch target."
    do_not_combine_with: ["circular with text: the button with text is square"]
  size:
    axis: size
    choose_when: "compact (28 px): use inside a table, toolbar or filter. default (36 px): use everywhere else; it is the default. large (44 px): use on a touch screen and in the main form; it meets the 44 px touch target."
    do_not_combine_with:
      - "compact: do not use as the main target on a touch screen, or with a different size from the field beside it."
      - "default: do not use with a different size from the field beside it."
      - "large: do not use with a different size from the field beside it."
states:
  default:
    token: "the background and the text of the type and the emphasis, in the tokens block"
    changes_for_user: "Rest. The color communicates the type of the action."
  hover-active:
    token: "the hover token of the pair: button/<type>-solid-background-hover in solid; button/<type>-tinted-background-hover and button/<type>-tinted-foreground-hover in outline and light, and button/<type>-outline-border-hover for the outline border; button/<type>-tinted-background in ghost, except secondary ghost, which takes button/secondary-ghost-background-hover with text and icon-button/secondary-ghost-background-hover in the icon only. Secondary solid takes button/secondary-solid-background-hover with text and icon-button/secondary-solid-background-hover in the icon only; secondary outline changes the border (button/secondary-outline-border-hover, icon-button/secondary-outline-border-hover) and the background (button/secondary-outline-background-hover, icon-button/secondary-outline-background-hover). The icons switch from light to solid, in the same color as the text of the type: the start and end icons of the button with text and the icon of the icon-only button (P88)"
    changes_for_user: "The surface changes and the icons turn solid, with text and in the icon only, which confirms that the target responds."
  focus:
    token: "border border/width in the color of the type (focus/border in secondary) and halo focus/ring-width in focus/halo or `focus/halo-<matiz>`; in the circular shape both follow radius/full"
    changes_for_user: "For keyboard users, a border in the color of the action and a halo outside mark the focus, without changing the size."
  disabled:
    token: state/disabled-opacity
    changes_for_user: "The whole button loses opacity, leaves the Tab order and stops responding."
  loading:
    token: "the spinner inherits the color of the pair's text; no token of its own"
    changes_for_user: "The spinner takes the place of the start icon, the text stays and the click stops counting."
  popover-open:
    token: "the same tokens as hover-active, the icons included"
    changes_for_user: "The trigger of an open popover or menu keeps the look of hover-active while it is open, even with the pointer away, and the native button carries aria-haspopup and aria-expanded."
  disclosure-trigger:
    token: "none: no token and no look of its own"
    changes_for_user: "A button whose host carries aria-expanded true or false and no aria-haspopup hands that value to its native button and looks exactly as it did: no hover-active, no solid icon, no color. It is the trigger of nph-collapsible."
business_rules: []
domain_errors: []
tokens:
  height: [control/height-compact, control/height-default, control/height-large]
  padding: space/control-padding
  icon_text_gap: space/inline-tight
  radius: [radius/control, radius/full]
  text: text/label-md
  icon: [icon/size-sm, icon/size-md, icon/size-lg]
  disabled: state/disabled-opacity
  focus: [border/width, focus/border-radius-control, focus/ring-width, focus/radius-control-with-border, focus/border, focus/halo, focus/halo-info, focus/halo-warn, focus/halo-help, focus/halo-danger, focus/halo-success, button/primary-focus-border, icon-button/primary-focus-border, button/info-focus-border, icon-button/info-focus-border, button/warn-focus-border, icon-button/warn-focus-border, button/help-focus-border, icon-button/help-focus-border, button/danger-focus-border, icon-button/danger-focus-border, button/success-focus-border, icon-button/success-focus-border]
  solid_primary: [button/primary-solid-background, icon-button/primary-solid-background, button/primary-solid-background-hover, icon-button/primary-solid-background-hover, button/primary-solid-foreground, icon-button/primary-solid-foreground]
  solid_secondary: [button/secondary-solid-background, button/secondary-solid-background-hover, icon-button/secondary-solid-background, icon-button/secondary-solid-background-hover, button/secondary-foreground, icon-button/secondary-foreground]
  solid_status: [button/info-solid-background, icon-button/info-solid-background, button/info-solid-background-hover, icon-button/info-solid-background-hover, button/info-solid-foreground, icon-button/info-solid-foreground, button/warn-solid-background, icon-button/warn-solid-background, button/warn-solid-background-hover, icon-button/warn-solid-background-hover, button/warn-solid-foreground, icon-button/warn-solid-foreground, button/help-solid-background, icon-button/help-solid-background, button/help-solid-background-hover, icon-button/help-solid-background-hover, button/help-solid-foreground, icon-button/help-solid-foreground, button/success-solid-background, icon-button/success-solid-background, button/success-solid-background-hover, icon-button/success-solid-background-hover, button/success-solid-foreground, icon-button/success-solid-foreground]
  solid_danger: [button/danger-solid-background, icon-button/danger-solid-background, button/danger-solid-background-hover, icon-button/danger-solid-background-hover, button/danger-solid-foreground, icon-button/danger-solid-foreground]
  light_primary: [button/primary-tinted-background, icon-button/primary-tinted-background, button/primary-tinted-background-hover, icon-button/primary-tinted-background-hover, button/primary-tinted-foreground, icon-button/primary-tinted-foreground, button/primary-tinted-foreground-hover, icon-button/primary-tinted-foreground-hover]
  outline_secondary: [button/secondary-outline-background, icon-button/secondary-outline-background, button/secondary-outline-border, button/secondary-outline-border-hover, button/secondary-outline-background-hover, icon-button/secondary-outline-border, icon-button/secondary-outline-border-hover, icon-button/secondary-outline-background-hover, button/secondary-foreground, icon-button/secondary-foreground]
  light_danger: [button/danger-tinted-background, icon-button/danger-tinted-background, button/danger-tinted-background-hover, icon-button/danger-tinted-background-hover, button/danger-tinted-foreground, icon-button/danger-tinted-foreground, button/danger-tinted-foreground-hover, icon-button/danger-tinted-foreground-hover]
  outline_border: [button/primary-outline-border, button/primary-outline-border-hover, icon-button/primary-outline-border, icon-button/primary-outline-border-hover, button/danger-outline-border, button/danger-outline-border-hover, icon-button/danger-outline-border, icon-button/danger-outline-border-hover]
  ghost_secondary_hover: [button/secondary-ghost-background-hover, icon-button/secondary-ghost-background-hover]
ai_hints:
  - "An action that happens on the screen is nph-button. Going to another destination is navigation, not a button."
  - "Choose severity by the meaning of the action, never by the color."
  - "One main action per block, in primary solid; the action beside it goes in secondary solid, the default of secondary. Outline is not the default Cancel, and secondary has no light."
  - "Set size large on a touch screen and the same size as the field beside it."
  - "Write the text as the content of the button, <nph-button>Save</nph-button>; the text property is deprecated and the slot wins over it."
  - "Without text, fill in label: it is the accessible name and the text of the tooltip the button renders."
  - "An action with a consequence has text, except in the actions column of a table, where the icon-only button and its tooltip give the name."
  - "While the action takes time, use loading instead of turning the button off without explanation."
  - "Do not choose the icon color: it inherits the text color."
accessibility:
  semantics: "A native button inside the component, with type=button. Never a div with a click. In loading, the native button carries aria-disabled and aria-busy."
  accessible_name: "The visible text, written in the default slot; the browser computes the name over the flat tree, so the text of the slot is the name and nothing is copied. Without text, the label, mandatory, which is also the text of the nph-tooltip the button renders: the tooltip names the native button through aria-labelledby, and the name is announced once. On touch the tooltip does not open, so the icon-only button has no visible name there, an accepted exception: the icon must be easy to recognize, and an ambiguous action uses a button with text."
  keyboard:
    - "Tab enters and leaves the button."
    - "Enter activates."
    - "Space activates."
    - "In the icon-only button, keyboard focus opens the tooltip at once and Esc closes it; Enter and Space leave it alone."
    - "In the icon-only button that opens a menu (aria-haspopup menu), the tooltip stays hidden while the menu is open and does not reopen when the focus returns; it comes back on a new hover or a new keyboard focus."
  focus: "Keyboard only: a border in the color of the type, flush, and a halo outside, without changing the size. The border is the indicator. The primary type reads button/primary-focus-border (icon-only: icon-button/primary-focus-border), which points to focus/border, so it keeps 3:1 in dark mode. One public hook, the custom property --nph-button-focus-border, sets the color of the border where a piece needs focus/border on its surface (nph-sidebar, DSA-72); unset, it changes nothing. Sibling hooks: --nph-button-focus-halo for the halo color and, per logical side, --nph-button-radius-inline-start|end, --nph-button-focus-border-radius-inline-start|end and --nph-button-focus-halo-radius-inline-start|end for the corners at a junction (P142, DSA-110); unset, they change nothing."
  contrast: "Text and icon pass 4.5:1 in every type and emphasis, in both schemes and in every brand; the lowest value is 4.78:1, in primary outline and light of the light scheme. The primary and danger outline borders pass 3:1; the secondary outline border is 1.93:1 in the light scheme and 4.18:1 in the dark one, an accepted exception because the text, or the icon with its label and tooltip, identifies the button. The focus border of primary has the limit described in `focus`."
  color_alternative: "The text says what happens on click; color is never the only sign of intent, focus or state."
invalid_combinations:
  - "outline, light or ghost in info, warn, help or success — the matrix does not have them."
  - "light in secondary — the emphasis was removed; use solid."
  - "Icon only without label — the screen reader would announce only button."
  - "Two icons without text — they do not state the action."
  - "Icon only in an action with a consequence, such as delete or publish, outside the actions column of a table — write the text."
  - "circular with text — the button with text is square."
  - "compact as the main target on a touch screen — 28 px against the recommended 44 px."
relations:
  combines_with: [nph-icon, nph-spinner, nph-tooltip, nph-input, nph-field]
  parents: ["form", "action bar", "dialog footer"]
  children: [nph-icon, nph-spinner, nph-tooltip]
  complements_block: [page-header, empty-and-loading-states, filter-bar, footer-action-bar, action-result, summary-row-with-action, document-upload, edit-panel, ai-panel, draggable-item-palette, document-viewer, top-bar, folder-picker, dashboard-with-cards-and-charts, participant-list]
  appears_in: []
anti_patterns:
  - "Showing a field error on the button."
  - "Using the button to navigate to another destination."
  - "Enlarging the icon to give emphasis."
  - "Using color as the only sign of intent, focus or state."
  - "Removing or redrawing the focus."
  - "Mixing sizes between a button and a field side by side."
  - "Painting the button by hand or creating a type, emphasis or size outside the matrix."
sources:
  design_md: "design.md, control/height-*, space/control-padding, space/inline-tight, radius/control, radius/full, text/label-md, icon/size-*, state/disabled-opacity, focus/* and the color/* and status/* colors of the tokens block; the component tokens button/secondary-solid-*, button/secondary-outline-*, button/secondary-ghost-background-hover and their icon-button/* twins are in packages/web-components/src/tokens/source/semantic.tokens.json"
  decision: "P68 — API and semantics of nph-badge and nph-button, 05-10-2026; B1, B5 and B6 of the `Registro de decisões` (Decision log); solid hover on the hover tokens, 02-10-2026; default size default and the name label, in P68; P86 — shape and tooltip of the icon-only button, which amends P68; P88 — solid icon in hover-active, 21-10-2026, which amends P68, and its amendment of 27-10-2026 for the icon-only button; the secondary ghost hover on the component tokens, decided in Figma on 27-10-2026 (DSA-60); the secondary solid and outline on the component tokens and the removal of the secondary light emphasis, accepted in Figma on 04-11-2026 (DSA-64); P111 — the trigger of an open popover draws hover-active and hands aria-haspopup and aria-expanded to the native button; P121 — the trigger of a disclosure hands aria-expanded to the native button with no new look, and controls gives it aria-controls; P142 — the corner hooks, the halo hook and the tooltip of an icon-only menu trigger (DSA-110); P127 — description, a text drawn hidden in its own root and pointed to by aria-describedby of the native button, strictly additive (DSA-82)"
  tests: "packages/web-components/src/components/nph-button/nph-button.test.ts, nph-button.first-tooltip.test.ts and nph-button.docs.test.ts"
  usage_evidence: "pending — no approved screen consumes the button yet"
  storybook: "packages/web-components/src/components/nph-button/nph-button.stories.ts and nph-button.docs.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-button documentation frame 4178:15028 and nph-icon-button documentation frame 4178:24324, which replace the boards 1197:5449 and 2122:1591; sets 461:13009 and 498:15671"
---

# nph-button

## Function

**The problem it solves:** gives the person a clear target to start an action on the screen
they are on, and communicates through the type and the emphasis the weight of that action.

**When to use:**

- To start an action identified by text, such as save or send.
- To highlight the main action of a block over the alternatives, through emphasis.
- Without text, for a universal action, such as close or search, with an accessible name and its
  tooltip.
- In the actions column of a table, even when the action leads to another screen, such as view
  details.

**When NOT to use:**

- **To go to another destination** — that is navigation, not action.
- **To show a field error** — validation belongs to the field, in `nph-field`.
- **Icon only in an action with a consequence**, such as delete or publish, outside the actions
  column of a table — write the text.
- **To label a state** — use `nph-badge`.

## Variants

**By appearance:** `severity` (the Figma type) and `emphasis` (the emphasis).

- `severity` is chosen **strictly** by the meaning of the action, never by the color.
  `info`, `warn`, `help` and `success` exist only in `solid`.

| `severity` | When to use | When not to use |
|---|---|---|
| `primary` | Use for the main action of the block. | Do not use next to another `primary` `solid` action in the same block. |
| `secondary` | Use for the neutral action that accompanies the main one, such as Cancel next to Save. It is a color type, not a level of hierarchy, and its default is `solid`. | Do not use as the only main action of the block. |
| `danger` | Use for an action that deletes, revokes or cannot be undone. | Do not use with an icon only outside the actions column of a table: write the text. |
| `info` | Use for an action tied to neutral information, such as a system notice or a contextual tip. | Do not use for an error, a risk or a confirmation. |
| `warn` | Use for an action that requires care before proceeding. | Do not use for an error that has already happened; for an action that deletes or cannot be undone, use `danger`. |
| `help` | Use for an action that opens help or guidance, such as an explanation, a tour or support content. | Do not use to report a system state. |
| `success` | Use for an action that confirms something succeeded. | Do not use to label a permanent state, such as active: use `nph-badge`. |

- `emphasis`: `solid` for the action with weight, the default also in `secondary`; `outline` for an
  alternative action of the same weight, side by side with another, and never the default Cancel;
  `light` when the outline would weigh too much; `ghost` for the icon-only button, a table row
  action, a support action such as close, copy or scroll, and a third-level action such as Show all.
  `outline` and `ghost` exist **only** in `primary`, `secondary` and `danger`, and `light` **only** in
  `primary` and `danger`: `secondary` has no `light`.

**By size:** `compact` (28), `default` (36, the default) and `large` (44). `large`
meets the touch target of 44 px. `compact` stays tied to a table, toolbar
or filter and is never the main target on a touch screen (T4).

| `size` | When to use | When not to use |
|---|---|---|
| `compact` (28 px) | Use inside a table, toolbar or filter. | Do not use as the main target on a touch screen, or with a different size from the field beside it. |
| `default` (36 px) | Use everywhere else; it is the default. | Do not use with a different size from the field beside it. |
| `large` (44 px) | Use on a touch screen and in the main form; it meets the 44 px touch target. | Do not use with a different size from the field beside it. |

**By density:** `not_applicable`.

**Without text:** the button is the icon-only button (the `nph-icon-button` set in Figma) — a box at
the control height, with the icon following the box: `sm` in `compact`, `md` in `default` and `lg`
in `large`. Its `shape` is `square` (the default, on `radius/control`) or `circular` (on
`radius/full`), a choice of context with no fixed rule; the shape changes neither the size nor the
touch target, and the focus border and halo follow the corners. With text, the button is square.

**Stretched:** a button with text whose host the parent widens, as the stacked footer of
`nph-dialog` does (P87), fills it with its native button, the content centered. The icon-only button
keeps its square box.

**Tooltip:** every icon-only button renders its own `nph-tooltip` next to the native button, with the
`label` as its text. It opens at once on keyboard focus and after `motion/hover-delay` on hover, never
on touch, and a disabled button gets none; in `loading` the button keeps the focus and the tooltip. The
tooltip names the button (`relation` `name`), so the action name is announced once. On an icon-only
button whose host carries `aria-haspopup="menu"`, the balloon stays hidden while `aria-expanded` is `true`
and does not reopen when the focus comes back as the menu closes; it returns on a new hover or a new
keyboard focus. It holds for every icon-only button that opens a menu (P142, extends P77; DSA-110).

**Do not combine with:** another `primary` `solid` action in the same block; `compact` as the main
target on a touch screen; a size different from the field beside it.

## States

| State | Token | What changes for the person |
|---|---|---|
| `default` | the background and the text of the type and the emphasis | Rest. The color communicates the type of the action |
| `hover-active` | `button/<type>-solid-background-hover` in `solid`; `button/<type>-tinted-background-hover` and `button/<type>-tinted-foreground-hover` in `outline` and `light`, with `button/<type>-outline-border-hover` for the outline border; `button/<type>-tinted-background` in `ghost`, except `secondary` `ghost`, which takes `button/secondary-ghost-background-hover` with text and `icon-button/secondary-ghost-background-hover` in the icon only; `secondary` `solid` takes `button/secondary-solid-background-hover` with text and `icon-button/secondary-solid-background-hover` in the icon only; `secondary` `outline` changes its border (`button/secondary-outline-border-hover` with text, `icon-button/secondary-outline-border-hover` in the icon only) and its background (`button/secondary-outline-background-hover` and `icon-button/secondary-outline-background-hover`). The icons switch from `light` to `solid` (the `variant` of `nph-icon`), in the same color as the text of the type: the start and end icons of the button with text and the icon of the icon-only button (P88) | The surface changes and the icons turn solid, with text and in the icon only, which confirms that the target responds |
| `focus` | border `border/width` in the color of the type (`focus/border` in `secondary`) and halo `focus/ring-width` in `focus/halo` or `focus/halo-<matiz>`; in the circular shape both follow `radius/full` | A border in the color of the action and a halo outside mark the focus, without changing the size |
| `disabled` | `state/disabled-opacity` | The whole button loses opacity, leaves the Tab order and stops responding |
| `loading` | the spinner inherits the text color | The spinner takes the place of the start icon, the text stays and the click stops counting |
| Open trigger | the same tokens as `hover-active`, the icons included | A button that carries `aria-haspopup` dialog or menu and `aria-expanded` true on the host, the trigger of an open `nph-popover` or `nph-dropdown-menu`, keeps the look of `hover-active` while it is open and hands the two attributes, with the same `aria-haspopup` value, to its native button. It is a state read from the attributes, not a variant; any other `aria-haspopup` changes nothing (P111, amends P68; DSA-67 D-2) |
| Disclosure trigger | none | A button whose host carries `aria-expanded` `true` or `false` and **no `aria-haspopup` at all**, the trigger of an `nph-collapsible`, hands that value to its native button and draws nothing new: no `hover-active`, no solid icon, no color. A host without `aria-expanded`, and any `aria-haspopup`, behave as before. `controls`, an element, is given to the native button as `ariaControlsElements`, and a button with none writes no `aria-controls` (P121, amends P68 after P111 and P116; DSA-78) |
| Description | none | `description`, a text, is drawn hidden inside the shadow root and the native button carries an `aria-describedby` to it, because an id of the page cannot reach it. Empty by default; without it the button draws and behaves exactly as before. It adds no size, no focus stop and no event (P127, amends P68; DSA-74 D-2, DSA-82) |

**Feedback and focus:** focus appears only for keyboard users and **is not removed**. The
border is the indicator; the halo is the second layer. The primary type reads
`button/primary-focus-border` (`focus/border`), so it keeps 3:1 in dark mode. The one public hook is the custom property `--nph-button-focus-border`
(DSA-72, P116): a piece that hosts a button on a surface where the color of the type falls below
3:1 sets it on that button to `focus/border`, as `nph-sidebar` does on its close button. Unset, the
border is the one of the type, as always; the halo does not change. Set it on the button, never on
a host that holds other buttons, because a custom property inherits.

**Hooks for a junction (P142, DSA-110):** the halo has its own sibling hook, `--nph-button-focus-halo`, with the
same rule as the border one. The corners have one hook per logical side and per layer:
`--nph-button-radius-inline-start` and `-inline-end` for the button,
`--nph-button-focus-border-radius-inline-start` and `-inline-end` for its focus border, and
`--nph-button-focus-halo-radius-inline-start` and `-inline-end` for its halo. Each sets the two corners of
one side, so right to left mirrors, and the circular shape keeps `radius/full` on the other side. A piece that
joins two buttons, such as `nph-split-button`, sets them on the button at the junction only. Unset, every
button draws as before.

**Business rule the piece carries:** `not_applicable`. The button fires the action the
screen defines.

**Domain error states:** `not_applicable`. An error belongs to the field, never to the button.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | A native button inside the component, with `type=button`. Never a `div` with a click. In `loading`, the native button carries `aria-disabled` and `aria-busy` |
| Accessible name | The visible text, written in the default slot: the browser computes the name over the flat tree, so the text of the slot is the name and nothing is copied. Without text, the `label`, mandatory, which is also the text of the tooltip: the tooltip names the native button and the name is announced once. On touch the tooltip does not open, an accepted exception: the icon must be easy to recognize, and an ambiguous action uses a button with text |
| Keyboard | Tab enters and leaves; Enter and Space activate. In the icon-only button, focus opens the tooltip at once and Esc closes it |
| Focus | Keyboard only: a border in the color of the type and a halo outside, without changing the size. In dark mode, the border of `primary` falls below 3:1 against the background in `Gerencial`, `Recursos Humanos` and `Igrejas` (open item of 02-10-2026) |
| Contrast | Text and icon pass 4.5:1 in every type and emphasis, in both schemes and in every brand; the lowest value is 4.78:1, in `primary` `outline` and `light` of the light scheme. The `primary` and `danger` `outline` borders pass 3:1; the `secondary` `outline` border is 1.93:1 in the light scheme and 4.18:1 in the dark one, an accepted exception, because the text, or the icon with its label and tooltip, identifies the button |
| Alternative to color | The text says what happens on click; color is never the only sign |

## Relations

**Combines with:** `nph-icon`, `nph-spinner`, `nph-tooltip`, `nph-input` and `nph-field`.

**What is the parent:** form, action bar and dialog footer.

**What is the child:** `nph-icon`, through `icon-start` and `icon-end`, `nph-spinner`, in
`loading`, and, in the icon-only button, `nph-tooltip`, with the `label`. Its only slot is the default one, which takes the text (P149).

**Which block this piece complements:** `page-header`, for the actions of the page (optional), `empty-and-loading-states`, for Clear filters next to the empty piece (optional), and `filter-bar`, for Filter, Clear filters, Cancel, Apply and the close of the side panel, and `footer-action-bar`, for the main action, Back, Cancel, Save draft, the secondary action and the More actions trigger, and `action-result`, for the secondary and the main action of the result, and `summary-row-with-action`, for the action that opens the row, as the trigger of a disclosure, and for Cancel and the save action of its editor, and `document-upload`, for the buttons inside the zone and the item, and `edit-panel`, for close, Back, Cancel, the save action and the tertiary action, and `ai-panel`, for Generate again, Copy summary and the close button and Close of its modal, and `draggable-item-palette`, for each field type, a secondary solid default button with the start icon and the reason of the disabled item in `description`. It is also used by `document-viewer`, for the icon-only buttons and the text buttons of the bar, which carry the tooltip of the icon-only button. It is also used by `top-bar`, for the icon-only notifications, apps and menu buttons. It is also used by `folder-picker`, for Cancel, the main action, New folder here and Create. It is also used by `dashboard-with-cards-and-charts`, for Try again of an indicator with an error. It is also used by `participant-list`, for the handle, the row menu, `Reordenar`, `Concluir` and the access button of the phone.

**Appears in layouts:** none yet.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Height | `control/height-compact`, `-default` or `-large` |
| Side padding | `space/control-padding` |
| Space between icon and text | `space/inline-tight` |
| Radius | `radius/control`; `radius/full` in the circular icon-only button |
| Text | `text/label-md`, the same in every size |
| Icon | `icon/size-sm` with text; `sm`, `md` or `lg` in the icon-only button |
| `solid` | `button/<type>-solid-background` (`icon-button/<type>-solid-background` in the icon-only button), with the hover and the text of the pair (`button/<type>-solid-background-hover` and `button/<type>-solid-foreground`). In `secondary`, `button/secondary-solid-background` and its hover with text, and `icon-button/secondary-solid-background` and its hover in the icon-only button, with the text in `button/secondary-foreground` and `icon-button/secondary-foreground`. Inside `nph-dialog` it keeps the same background, with no overlay (DSA-64 D-1) |
| `outline` | the light surface of the type, with the border and the text in the same color, inside. In `secondary`, the rest background is `button/secondary-outline-background` (`icon-button/secondary-outline-background` in the icon-only button), and the border and the hover are `button/secondary-outline-border`, `button/secondary-outline-border-hover` and `button/secondary-outline-background-hover` with text, and the `icon-button/secondary-outline-*` ones in the icon-only button |
| `light` | the light surface of the type, without a border; only in `primary` and `danger` |
| `ghost` | no background at rest; the surface of the type on hover. In `secondary`, the hover is `button/secondary-ghost-background-hover` with text and `icon-button/secondary-ghost-background-hover` in the icon-only button |
| Focus | `border/width`, `focus/border-radius-control`, `focus/ring-width`, `focus/radius-control-with-border`, `focus/border`, `focus/halo` and `focus/halo-<matiz>` |

**Usage restrictions:** the component does not choose height, color, radius or typography: everything
comes from a token. The exceptions are the hooks `--nph-button-focus-border`, `--nph-button-focus-halo` and
the corner hooks `--nph-button-radius-inline-*`, `--nph-button-focus-border-radius-inline-*` and
`--nph-button-focus-halo-radius-inline-*`, which are not tokens (P142). In a part of the screen with another brand,
`data-nph-brand` and `data-nph-color-scheme` go on the same element (P67). The limit L-b is
in P68: the `use` of some tokens in `design.md` does not cite this usage yet.

**AI hints:**

- An action that happens on the screen is `nph-button`. Going to another destination is navigation, not a
  button.
- Choose `severity` by the meaning of the action, never by the color.
- One main action per block, in `primary` `solid`; the action beside it goes in `secondary` `solid`, the default of `secondary`. `outline` is not the default Cancel, and `secondary` has no `light`.
- Set `size` `large` on a touch screen and the same size as the field beside it.
- Write the text as the content of the button, `<nph-button>Save</nph-button>`; the `text` property is deprecated and the slot wins over it.
- Without text, fill in `label`: it is the accessible name and the text of the tooltip.
- An action with a consequence has text, except in the actions column of a table, where the
  icon-only button and its tooltip give the name.
- While the action takes time, use `loading` instead of turning the button off without explanation.
- Do not choose the icon color: it inherits the text color.

## Examples

**Recommended case:** in the footer of a form, "Save" in `primary` `solid` next to
"Cancel" in `secondary` `solid`, both in `size` `default`.

**Alternative case:** "Delete account" in `danger` `solid`, always with text; and, for the
universal close action, the icon-only button `xmark` in `secondary` `ghost`, with `label` "Close";
the actions of a table row, in `compact`, as three `secondary` `ghost` icon-only buttons; and a
circular icon-only button in `primary` `solid`.

## Anti-patterns

- **Do not show a field error on the button** — validation belongs to `nph-field`.
- **Do not use the button to navigate** to another destination.
- **Do not enlarge the icon** to give emphasis.
- **Do not use color as the only sign** of intent, focus or state.
- **Do not remove or redraw the focus.**
- **Do not mix sizes** between a button and a field side by side.
- **Invalid combinations:** `outline`, `light` or `ghost` in `info`, `warn`, `help` or
  `success`; `light` in `secondary`; icon only without `label`; two icons without text; icon only in an action with a
  consequence outside the actions column of a table; `circular` with text; `compact` as the main
  target on a touch screen.
- **Do not create without a decision:** a type, emphasis, size or color outside the matrix.

## Sources and decisions

- **The repository `design.md`:** `control/height-*`, `space/control-padding`,
  `space/inline-tight`, `radius/control`, `radius/full`, `text/label-md`, `icon/size-*`,
  `state/disabled-opacity`, `focus/*` and the colors `color/*` and `status/*`. The component
  tokens `button/*` (one per type, emphasis and state) and their `icon-button/*` twins, which the
  icon-only button reads, are in `packages/web-components/src/tokens/source/semantic.tokens.json` (DSA-120).
- **The decision that originated it:** P68, of 05-10-2026; B1, B5 and B6 of the `Registro de decisões` (Decision log);
  the default `size` `default` and the name `label`, in P68;
  the solid hover on the hover tokens, which supersedes B4. The frame was accepted
  on 01-10-2026 and completed on 02-10-2026. On 21-10-2026, Indiane decided that
  an action with an icon in an active state switches the icon from light to
  solid: in `hover-active`, the start and end icons of the button with text turn
  solid, in the same color as the text of the type (P88, which amends P68). On
  26-10-2026, Indiane decided that the icon-only button also switches its icon to
  `solid` in `hover-active` (the amendment of P88). On 27-10-2026, Indiane decided that the
  `secondary` `ghost` hover follows the `nph-toolbar` preview: with text it takes
  `button/secondary-ghost-background-hover` and in the icon only
  `icon-button/secondary-ghost-background-hover`, both on `color/accent`, in place of
  `color/muted` (DSA-60). On 03-11-2026, Indiane removed the `secondary` `light` emphasis, and on
  04-11-2026 she fixed the `secondary` `solid` and `outline` colors on component tokens and made
  `secondary` `solid` the default of the type (DSA-64); on 09-11-2026 she decided that, inside `nph-dialog`, the `secondary` `solid` keeps its own background, with no overlay (DSA-64 D-1). P86 adds the `shape` of the icon-only button and its tooltip, from the
  `nph-icon-button` board accepted in Figma, with the textual audit approved.
- **The text in the default slot:** P149 amends P68 (DSA-166): the text is the content of the button and the `text`
  property is deprecated for one release candidate. Indiane accepted the documentation on 03/12/2026, for plain text
  only (`docs/operacao/evidencias/DSA-166/figma-docs-accepted-2026-12-03.md`); the proof that the slotted text names the
  native button is in `docs/operacao/evidencias/DSA-166/slot-name-proof-2026-12-02.md`.
- **Tests:** `packages/web-components/src/components/nph-button/nph-button.test.ts`, `nph-button.first-tooltip.test.ts` and
  `nph-button.docs.test.ts`.
- **Usage evidence:** pending — no approved screen consumes the button yet.
- **Storybook:** `packages/web-components/src/components/nph-button/nph-button.stories.ts` (Validation) and
  `nph-button.docs.stories.ts` (Docs).
- **Figma:** `nph-button` documentation frame (`4178:15028`) and `nph-icon-button` documentation
  frame (`4178:24324`), which replace the boards `1197:5449` and `2122:1591`; sets `461:13009`
  and `498:15671`, in `DS-IA-NEPHOS 5.0`.
