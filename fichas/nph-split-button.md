---
piece: nph-split-button
level: component
status: active
solves: >-
  A group of two parts for one dominant action with a few variations: the main
  part runs the most common action with one click, and the arrow opens a menu
  with the variations of that same action.
use_when:
  - "When the screen has a dominant action and a few variations of it, such as Save, with Save as draft and Save and close in the menu."
  - "When the most used action must run with one click and the variations may wait one click more."
  - "In a form footer, in the header of a list or in a destructive flow whose actions are all variations of one verb."
do_not_use_when:
  - "When the actions have the same weight and no one deserves the direct click: use nph-dropdown-menu on an nph-button."
  - "For six actions or more: use nph-dropdown-menu on an nph-button."
  - "When the actions are not related: use separate nph-button buttons."
  - "When there is no variation: use nph-button alone."
  - "For an overflow of actions, the ellipsis menu: use nph-dropdown-menu on an icon-only nph-button."
api:
  text:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      The label of the main part, already localized. It is the accessible name of the main part.
      Empty draws nothing and emits console.error in development: the main part has no icon-only form.
  icon-start:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      A core name of nph-icon, the optional start icon of the main part, at icon/size-sm. There is
      no end icon. A name outside the core set draws nothing, as in nph-button.
  severity:
    type: string
    required: false
    default: secondary
    reflects: true
    constraint: >-
      The Figma type property: secondary, primary or danger. It applies to both parts. Any other value
      draws nothing and emits console.error in development.
  emphasis:
    type: string
    required: false
    default: solid
    reflects: true
    constraint: >-
      The Figma emphasis property: solid, outline, light or ghost. Light exists only in primary and
      danger exists only in outline. Any other combination draws nothing and emits console.error in development.
  size:
    type: string
    required: false
    default: default
    reflects: true
    constraint: >-
      compact (28 px), default (36 px) or large (44 px). Both parts change together, and the arrow is a
      square of the same height. Any other value draws nothing and emits console.error in development.
  menu-label:
    type: string
    required: false
    default: "More options for and the text"
    reflects: false
    constraint: >-
      The accessible name of the arrow and the text of its tooltip, already localized, such as More
      options for Save. Empty: the English phrase More options for, followed by the text of the main part.
      An application that is not in English sets the whole text.
  label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "An optional name of the group, the aria-label of its role group. Empty: the group has no name."
  items:
    type: "list of entries (property only)"
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      The entries of the nph-dropdown-menu of the arrow, the same list that menu takes (nph-dropdown-menu).
      Up to five actions is a usage guide: more renders anyway and warns in development. With no item the
      arrow is disabled and the group warns in development.
  disabled:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "The whole group, both parts, at state/disabled-opacity and out of the Tab order."
  main-disabled:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "Only the main part. The arrow stays normal."
  menu-disabled:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "Only the arrow. The main part stays normal."
  loading:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The spinner of nph-button on the main part, which stays focusable with aria-busy and does not
      let the click reach the consumer. The arrow is disabled while it lasts.
  nph-main-action:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired when the main part runs its action, by click, Enter or Space. It bubbles and crosses the
      shadow root. It never fires from the arrow, nor while the main part is disabled or loading. It has
      no detail.
  nph-item-select:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The event of the menu, re-fired out of the shadow root with the same detail: value and checked.
      It bubbles and crosses the shadow root.
variants:
  severity:
    axis: appearance
    choose_when: "secondary is the default. primary when the group is the most important action of the screen. danger, in outline, when every action of the menu is destructive."
    do_not_combine_with:
      - "different types on the two parts: the group writes the same one on both."
  emphasis:
    axis: appearance
    choose_when: "As in nph-button: solid for the action with weight (default); outline for an alternative of the same weight next to another; light, only in primary, when the outline would weigh too much; ghost for a support action."
    do_not_combine_with:
      - "light outside primary."
      - "danger in solid, light or ghost."
  size:
    axis: size
    choose_when: "The same size as the buttons next to it: compact (28 px), default (36 px, the default) or large (44 px)."
    do_not_combine_with:
      - "different sizes on the two parts: the group writes the same one on both."
states:
  default:
    token: "button/* and icon-button/* of nph-button, by type and emphasis"
    changes_for_user: "The main part runs the action with one click; the arrow opens the menu."
  hover-active:
    token: "button/* and icon-button/* hover tokens of nph-button"
    changes_for_user: "The part under the pointer takes the hover tone; the chevron of the arrow turns solid."
  open:
    token: "icon-button/* hover tokens of nph-button, the open trigger look"
    changes_for_user: "The arrow takes the hover tone with chevron-up while the menu is open; its tooltip stays hidden."
  focus:
    token: "split-button/focus-border and split-button/focus-halo"
    changes_for_user: "The part with focus shows a 1 px border and a 4 px halo, in the same color in every type, over its neighbor."
  loading:
    token: "nph-spinner of nph-button"
    changes_for_user: "The spinner shows on the main part, which stays focusable; the arrow is disabled."
  disabled:
    token: state/disabled-opacity
    changes_for_user: "The part fades, leaves the Tab order and does not respond. The group, the main part alone or the arrow alone can be disabled."
business_rules:
  - "The two parts are nph-button buttons, and the menu is an nph-dropdown-menu opened on the arrow. Colors, size, padding and text come from nph-button; the group adds the junction, the focus on top and the one focus color."
  - "The group writes the same severity, emphasis and size on both parts; the person never mixes types."
  - "A click on the main part with the menu open closes the menu and runs the action of the main part in the same click."
  - "Choosing an item closes the menu and gives the focus back to the arrow; the tooltip of the arrow does not reopen until a new hover or a new keyboard focus."
  - "Loading with the focus on the arrow moves the focus to the main part."
  - "A part that becomes disabled while it has the focus keeps it: it stays in the Tab order with aria-disabled while it has the focus, does nothing, and leaves the Tab order when it loses the focus. The focus never falls on the body."
  - "A group disabled with the menu open closes the menu with no selection and gives the focus back to the arrow, which keeps aria-disabled while it has the focus."
  - "Neither part submits a form: the native button of nph-button is always type button. A submit runs in the handler of nph-main-action."
  - "The menu opens aligned to the end edge of the group, turns up when it does not fit below and never leaves the window."
domain_errors: []
tokens:
  gap: split-button/gap
  junction_radius: split-button/inner-radius
  focus_border: split-button/focus-border
  focus_halo: split-button/focus-halo
  focus_border_junction_radius: split-button/focus-border-inner-radius
  focus_halo_junction_radius: split-button/focus-halo-inner-radius
  height: "control/height-compact, control/height-default or control/height-large, by size, from nph-button"
  disabled_opacity: state/disabled-opacity
  menu_gap: "space/inline-tight, from nph-dropdown-menu"
  tooltip_gap: "space/inline, from nph-tooltip"
ai_hints:
  - "Use nph-split-button for one dominant action with up to five variations; for actions of the same weight or six or more, use nph-dropdown-menu on an nph-button."
  - "Put the most used action on the main part with text, and only variations of it in items; never repeat the action of the main part in the menu."
  - "Give the arrow the name of the action with menu-label, such as More options for Save, in the language of the application."
  - "Listen to nph-main-action for the action and to nph-item-select for the variations; do not read the native click, which also bubbles from the arrow."
  - "Choose one severity, emphasis and size on the group; it writes them on both parts."
  - "Disable only the part that does not apply, with main-disabled or menu-disabled; disable the whole group with disabled."
  - "Use loading while the action of the main part runs; the arrow waits disabled."
  - "Inside a form, run the submit in the handler of nph-main-action: the parts are never submit buttons."
accessibility:
  semantics: "The shell is role group, named by label when given. The main part is the native button of nph-button. The arrow is the native icon-only button of nph-button, with aria-haspopup menu and aria-expanded written by the menu, which is a role menu."
  accessible_name: "The main part is named by its text. The arrow is named by menu-label, such as More options for Save; the same text is its tooltip, announced once."
  keyboard:
    - "Two Tab stops, the main part and the arrow. Left and Right Arrow do not move between the parts."
    - "On the main part, Enter and Space run the action. Down Arrow, Up Arrow, Home and End do nothing."
    - "On the arrow, Enter, Space and Down Arrow open the menu with the focus on the first item; Up Arrow opens it with the focus on the last."
    - "In the menu, the arrows move with wrap, Home and End go to the ends, a typed character goes to the next item that starts with it, Enter and Space activate, Esc closes it and gives the focus back to the arrow, Tab closes it and goes on from the arrow."
  focus: "Each part has its own ring, for the keyboard only: a 1 px border in split-button/focus-border and a 4 px halo in split-button/focus-halo, the same color in every type, danger included. At the junction corners the border has split-button/focus-border-inner-radius and the halo split-button/focus-halo-inner-radius. The part with focus is painted over its neighbor, so the ring shows whole over the gap."
  contrast: "Comes from nph-button: the label and the icon on their own background in both schemes. The focus border passes 3:1 against the background. The known limits of the focus halo in the dark scheme and of the primary solid focus border in light hold from the foundation."
  color_alternative: "Open turns the chevron up and paints the arrow in the hover tone; disabled lowers the opacity and takes the part out of the Tab order; loading shows the spinner on the main part."
invalid_combinations:
  - "A severity outside secondary, primary and danger — info, warn, help and success draw nothing."
  - "light outside primary — the group draws nothing."
  - "danger in solid, light or ghost — the group draws nothing."
  - "An empty text, that is, an icon-only main part — the group draws nothing."
  - "An emphasis or a size outside the lists — the group draws nothing."
  - "A menu with no item — the group renders with the arrow disabled and warns in development."
  - "More than five actions in the menu — the group renders and warns in development."
relations:
  combines_with: [nph-button, nph-dropdown-menu, nph-tooltip, nph-icon]
  parents: ["form footer", "list header", "nph-toolbar"]
  children: [nph-button, nph-dropdown-menu]
  complements_block: [footer-action-bar]
  appears_in: []
anti_patterns:
  - "Unrelated actions in the menu, such as Save with Print, Share and Delete."
  - "The action of the main part repeated in the menu."
  - "Different types on the two parts."
  - "Using the split for six actions or more."
  - "Using the split for an overflow ellipsis menu."
  - "Using the native click of the host to know the action ran."
sources:
  design_md: "design.md, the split-button tokens, space/inline-tight, space/inline, control/height-*, state/disabled-opacity and the focus tokens"
  decision: "DSA-109, with the approval items 1 to 13 and the accepted documentation of nph-split-button; the hooks of nph-button (DSA-110) and the end alignment of nph-dropdown-menu (DSA-111)"
  tests: "packages/web-components/src/components/nph-split-button/nph-split-button.test.ts"
  usage_evidence: "none in code yet"
  storybook: "packages/web-components/src/components/nph-split-button/nph-split-button.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-split-button documentation frame 7995:6038, root 7735:2 and set 7735:338"
---
# nph-split-button
## Function
**The problem it solves:** a dominant action with variations. The main part runs the most common
action with one click; the arrow opens a menu with the variations of that same action, up to five.
The group is a composition of two `nph-button` and one `nph-dropdown-menu`: it adds the junction of
the two parts, the focus on top, one focus color, the hidden tooltip and the loading that locks the
arrow.
**When to use:**
- When the screen has a dominant action and a few variations of it, such as Save, with Save as draft
  and Save and close in the menu.
- When the most used action must run with one click and the variations may wait one click more.
- In a form footer, in the header of a list or in a destructive flow whose actions are all variations
  of one verb.
**When NOT to use:**
- **For actions of the same weight** — use `nph-dropdown-menu` on an `nph-button`.
- **For six actions or more** — use `nph-dropdown-menu` on an `nph-button`.
- **For unrelated actions** — use separate `nph-button` buttons.
- **When there is no variation** — use `nph-button` alone.
- **For an overflow of actions** — use `nph-dropdown-menu` on an icon-only `nph-button`.
## Variants
**By appearance:** `severity` and `emphasis`, written on both parts. Eight pairs exist.
| Severity | Emphasis | Choose when |
|---|---|---|
| secondary | solid (default) | The default group |
| secondary | outline | An alternative of the same weight next to another |
| secondary | ghost | A support action |
| primary | solid | The group is the most important action of the screen |
| primary | outline | An alternative of the same weight, in primary |
| primary | light | The outline would weigh too much |
| primary | ghost | A third-level action, in primary |
| danger | outline | Every action of the menu is destructive |
**By size:** `size`: `compact` (28 px), `default` (36 px, the default) or `large` (44 px). Both
parts change together and the arrow is a square of the same height. Use the same size as the buttons
next to the group.
**By density:** `not_applicable`.
**Do not combine with:** `light` outside primary, `danger` outside outline, different types or sizes
on the two parts, an icon-only main part.
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `button/*` and `icon-button/*`, from `nph-button` | The main part runs the action; the arrow opens the menu |
| Hover and active | the hover tokens of `nph-button` | The part takes the hover tone; the chevron turns solid |
| Open | the hover tokens of `nph-button`, open trigger | The arrow in the hover tone with `chevron-up`; its tooltip hidden |
| Focus | `split-button/focus-border`, `split-button/focus-halo` | Border and halo of the part, over its neighbor |
| Loading | `nph-spinner` of `nph-button` | The spinner on the main part; the arrow disabled |
| Disabled | `state/disabled-opacity` | The part fades and leaves the Tab order |
**Feedback and focus:** the ring is for the keyboard only. It has one color in every type, danger
included. At the junction the corners are `split-button/focus-border-inner-radius` and
`split-button/focus-halo-inner-radius`, and the part with focus is on top of its neighbor, so the ring
shows whole over the gap.
**Business rule the piece carries:**
- A click on the main part with the menu open closes the menu and runs the action in the same click.
- Loading with the focus on the arrow moves the focus to the main part.
- A part that becomes disabled while it has the focus keeps it, with `aria-disabled`, until it loses
  it; then it leaves the Tab order. The focus never falls on the body.
- A group disabled with the menu open closes the menu with no selection and gives the focus back to
  the arrow.
- Neither part submits a form.
**Domain error states:** `not_applicable`.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | The shell is `role` group, named by `label` when given. The arrow carries `aria-haspopup` menu and `aria-expanded`, written by the menu |
| Accessible name | The main part by its `text`; the arrow by `menu-label`, the same text as its tooltip |
| Keyboard | Two Tab stops. Enter and Space run the action on the main part; the arrows do nothing there. On the arrow, Enter, Space and Down Arrow open the menu on the first item, Up Arrow on the last. In the menu, the APG menu pattern; Esc closes it and gives the focus back to the arrow |
| Focus | One ring per part, one color in every type, the part with focus on top |
| Contrast | Comes from `nph-button`. The focus border passes 3:1 against the background |
| Alternative to color | Open turns the chevron up; disabled lowers the opacity; loading shows the spinner |
| Touch target | The arrow is 28, 36 or 44 px on a side, above the 24 px of WCAG 2.5.8 even in compact |
## Relations
**Combines with:** `nph-button` (both parts), `nph-dropdown-menu` (the menu), `nph-tooltip` (the tooltip
of the arrow, drawn by the icon-only `nph-button`) and `nph-icon`.
**What is the parent:** a form footer, a list header or an `nph-toolbar`.
**What is the child:** two `nph-button` and one `nph-dropdown-menu`, drawn inside the group.
**Which block this piece complements:** `footer-action-bar`, as the main action with variations (an acceptable variation).
**Appears in layouts:** none yet.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Space between the parts | `split-button/gap` |
| Corner at the junction | `split-button/inner-radius` |
| Focus border and halo | `split-button/focus-border`, `split-button/focus-halo` |
| Focus corners at the junction | `split-button/focus-border-inner-radius`, `split-button/focus-halo-inner-radius` |
| Height of each part | `control/height-compact`, `control/height-default` or `control/height-large`, from `nph-button` |
| Disabled | `state/disabled-opacity` |
| Menu and tooltip distance | `space/inline-tight` and `space/inline`, from `nph-dropdown-menu` and `nph-tooltip` |
**Usage restrictions:** the group binds its `split-button/*` tokens and never the semantic each one
points to. It sets no color: colors, size, padding and text come from the two `nph-button`.
**AI hints:**
- Use `nph-split-button` for one dominant action with up to five variations; for actions of the same
  weight or six or more, use `nph-dropdown-menu` on an `nph-button`.
- Put the most used action on the main part with `text`, and only variations of it in `items`.
- Give the arrow the name of the action with `menu-label`, in the language of the application.
- Listen to `nph-main-action` for the action and to `nph-item-select` for the variations; do not read
  the native `click`, which also bubbles from the arrow.
- Choose one `severity`, `emphasis` and `size` on the group; it writes them on both parts.
- Disable only the part that does not apply, with `main-disabled` or `menu-disabled`.
- Use `loading` while the action of the main part runs.
## Examples
**Recommended case:** a form footer, primary, solid: Save on the main part; Save as draft, Save and
close and Save and create another in the menu.
**Alternative case:** the header of a list, secondary, outline, compact: Export on the main part;
Export as PDF and Export as CSV in the menu. Or a deletion, danger, outline: Delete on the main part;
Delete permanently and Delete and empty the trash in the menu, all destructive.
## Anti-patterns
- **Do not put unrelated actions in the menu** — use separate buttons.
- **Do not repeat the action of the main part in the menu** — keep only the variations.
- **Do not use different types on the two parts** — choose the type on the group.
- **Do not use the split for six actions or more, or for an overflow** — use `nph-dropdown-menu` on an
  `nph-button`.
- **Do not read the native `click` of the host** — it also bubbles from the arrow; use `nph-main-action`.
- **Invalid combinations:** a severity outside secondary, primary and danger; `light` outside primary;
  `danger` outside outline; an emphasis or a size outside the lists; an empty `text`.
- **Do not create without a decision:** an end icon or an icon-only main part, a vertical orientation, a
  side menu, a pill or circular shape, a triangle arrow, a thin line between the parts.
## Sources and decisions
- **The repository `design.md`:** the `split-button/*` tokens, `space/inline-tight`, `space/inline`,
  `control/height-*`, `state/disabled-opacity` and the focus tokens.
- **The decision that originated it:** the accepted documentation of `nph-split-button` and its approval
  items 1 to 13 (DSA-109); the hooks of `nph-button` (DSA-110) and the end alignment of
  `nph-dropdown-menu` (DSA-111).
- **Tests:** `packages/web-components/src/components/nph-split-button/nph-split-button.test.ts`.
- **Usage evidence:** none in code yet.
- **Storybook:** `packages/web-components/src/components/nph-split-button/nph-split-button.stories.ts` (Validation).
- **Figma:** `nph-split-button` documentation frame (`7995:6038`), root `7735:2` and set `7735:338` in
  `DS-IA-NEPHOS 5.0`.
