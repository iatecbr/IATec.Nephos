---
piece: draggable-item-palette
level: block
status: active
solves: >-
  Lets a person place fields on a document: a narrow panel beside the document viewer with the field types, in groups
  with a title, for one person at a time. Each item is dragged to the sheet or inserted with a click, Enter or Space, so
  dragging is never the only way.
use_when:
  - "The step where the person places signature and data fields on a document, after choosing the participant the fields belong to."
  - "A narrow panel beside the document viewer, with the field types in groups."
  - "The same field types must be reachable by pointer, by touch and by keyboard."
do_not_use_when:
  - "The sheet, the drop target and the place where the field lands: they belong to the Document viewer block."
  - "Setting up a field after the drop, such as required or change of person: that is the field panel, another block."
  - "Choosing the person: that is the participant list, another block."
  - "A general shortcut of the product opened by the keyboard: use nph-command."
  - "A grid of two columns of field types: the list of one column is the only layout."
api:
  person:
    type: "string"
    required: false
    default: "empty"
    reflects: true
    constraint: >-
      The name of the person the fields belong to. Empty means no person: the notice shows at the top and every item is
      disabled. A name draws the marker and the title with the name, and turns the items active (DP-PD7).
  groups:
    type: "{ title: string; items: { id: string; label: string; icon?: string }[] }[]"
    required: true
    default: "[]"
    reflects: false
    constraint: >-
      A property, not an attribute. The groups of field types, already localized: the block has no list of types of its
      own, because the step of the product chooses which types show (DP-PD7). `icon` is a core name of nph-icon. The
      minimum is one group with one item. A value that is not a list draws no group and emits console.error in
      development; an item with no id or no label is skipped; a repeated id keeps the first; an icon that is not a core
      name draws no icon.
  heading:
    type: "string"
    required: false
    default: "by the language"
    reflects: false
    constraint: >-
      The title with a person, a template with {name}, already localized. Without it the block writes
      `Campos de {name}`, `Fields of {name}` or `Campos de {name}` by the lang nearest to it.
  empty-heading:
    type: "string"
    required: false
    default: "by the language"
    reflects: false
    constraint: "The title with no person, already localized. Without it: `Campos`, `Fields` or `Campos`."
  notice:
    type: "string"
    required: false
    default: "by the language"
    reflects: false
    constraint: >-
      The sentence of the state with no person, already localized. It is also the `description` of every disabled button,
      so the reason reaches the screen reader. Without it: `Escolha um participante para posicionar campos`,
      `Choose a participant to place fields` or `Elija un participante para colocar campos`.
  announcement:
    type: "string"
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The result of the last insertion, already localized, such as `Assinatura de Ana inserida na página 2`. Only the page
      knows the page number, so the page gives the text; the block owns the status region (role status, polite, present
      before the change) that says it (DP-PD5).
  nph-field-insert:
    type: "CustomEvent<{ type: string }>"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired once when the person inserts a field with a click, Enter or Space on an active item; bubbles and composed, not
      cancelable. `type` is the id of the item. Not fired by a click on the grip, by a disabled item, by the arrows, or by
      a drag. The page inserts the field and gives back `announcement` (DP-PD3, DP-PD5, DP-PD7).
variants:
  state:
    axis: appearance
    choose_when: "with a person, once the participant is chosen; without a person, before that. The Figma property is `estado`, `com pessoa` or `sem pessoa`. It is not a property in code: an empty `person` is the state without a person."
    do_not_combine_with: ["a notice with a person", "active items with no person"]
  layout:
    axis: appearance
    choose_when: "the list, one column. The grid of two columns exists in the Figma set `1993:862`, was refused in the acceptance and is not implemented."
    do_not_combine_with: ["a grid of two columns"]
states:
  rest:
    token: "button/secondary-solid-background, button/secondary-foreground, color/muted-foreground (grip)"
    changes_for_user: "The grip in view and the secondary solid button with the icon and the name of the type."
  hover:
    token: "button/secondary-solid-background-hover"
    changes_for_user: "The background of the button changes; no growth. The focus does not move."
  focus:
    token: "focus/border, focus/halo, focus/ring-width"
    changes_for_user: "With the keyboard only: the border and the halo of the button."
  dragging-source:
    token: "0.4 (no token yet, DP-PD9)"
    changes_for_user: "The item stays in place at 0.4 opacity while its copy follows the pointer."
  disabled:
    token: "state/disabled-opacity"
    changes_for_user: "The button and the grip at half opacity; the item leaves the Tab order, does not drag and does not insert. The reason is the notice."
business_rules:
  - "The block places no field: it says which type was chosen (`nph-field-insert`) or carries it in a drag, and the page or the Document viewer receives it."
  - "Dragging is never the only way: a click, Enter and Space insert the field."
  - "The keyboard never drags. A disabled item does not drag and does not insert (P119 item 3)."
  - "The name of the person is always text, in the title: the marker never shows alone (WCAG 1.4.1)."
  - "The block does not set up a field after the drop and does not draw the sheet or the drop target."
domain_errors:
  - "No person chosen: the notice says what to do and every item is disabled. This is a state, not an error."
tokens:
  surface: "the tokens of nph-card, base, outlined, compact: card/background, card/border, card/border-width, card/radius, card/padding-compact"
  spacing: "space/stack, space/stack-snug, space/inline, space/inline-tight (also set as the card hook card/header-item-gap)"
  text: "text/heading-xs, text/body-md, color/card-foreground, color/muted-foreground"
  item: "the tokens of nph-button secondary solid, default size, with the start icon"
  marker: "radius/full, border/width, skeleton/background, color/muted-foreground"
  grip_and_notice_icon: "icon/size-sm"
  disabled: "state/disabled-opacity"
  preview: "elevation/dropdown"
ai_hints:
  - "Give `person` (empty with no person) and `groups` (a title and the items with id, label and icon, already localized); listen to nph-field-insert and insert the field on the visible page."
  - "After inserting, write `announcement` with the result, such as the type, the person and the page."
  - "A drag carries the JSON { type, person } under the type `application/x-nph-field`; the Document viewer reads it on drop."
  - "Keep the three states of the page apart: no person, with a person, and inserting."
  - "Do not add a built-in list of field types or a grid layout."
accessibility:
  semantics: "A vertical toolbar (role toolbar, aria-orientation vertical) named by the same text as the card title, through aria-label. Each group is a role group named by its own title (aria-labelledby). The group title is plain text, not a heading. Each item is an nph-button named by the type."
  accessible_name: "The toolbar, the title (`Campos de Ana`). Each group, its title. Each button, the type, plus the notice as description when disabled."
  keyboard:
    - "One Tab stop by a roving tabindex on the host of each button. Tab enters on the first active item or, when the person comes back, on the last one that had the focus; Shift+Tab leaves."
    - "Up and Down move the focus to the previous and the next active item across the groups, and wrap at the ends. Home and End go to the first and the last active item. Left and Right do nothing. A key with a modifier is left alone."
    - "Enter, Space and click insert the field once; the focus stays on the item."
    - "With no person every item is disabled, so the palette has no Tab stop and the notice is read in the reading order."
  focus: "Border focus/border and halo focus/halo, from nph-button. The border over the card: 5.37:1 in light and 8.73:1 in dark."
  contrast: "Button label 16.63:1 in light and 6.68:1 in dark; title and notice 19.23:1 and 11.67:1; grip 8.07:1 and 8.20:1."
  color_alternative: "The name of the person is in the title; the marker never shows alone."
  announcements: "A status region (role status, polite) says the `announcement` the page gives after an insertion; the focus stays on the item. The preview shows with the pointer only; with the keyboard the signal is the focus."
invalid_combinations:
  - "A grid layout."
  - "A hidden grip."
  - "A separate Insert button: the item itself inserts."
  - "A secondary outline button for the items."
  - "Groups hidden behind a `see all` button."
  - "An end icon on the item button: the palette sets only icon-start (DP-PD6)."
relations:
  combines_with: [nph-card, nph-button, nph-icon]
  parents: ["the field step of the signature flow", "a narrow panel beside the document viewer"]
  children: [nph-card, nph-button, nph-icon]
  complements_block: []
  appears_in: []
  requires:
    - "nph-card, base, outlined, compact, as the surface and the scroll area; nph-button, secondary solid, one for each field type; and nph-icon, for the grip, the notice and the type. Without the items that insert on a click, it is not this block."
  acceptable_variations:
    - "with a person or without a person"
    - "from one group with one item to every type in the three groups"
    - "the width of its panel, from 262 px"
    - "the long name of the person, which wraps in the title"
  layout_context: >-
    In a narrow panel beside the document viewer, in the step where the person places the fields on the document, after
    choosing the person in the participant list.
  composition_goal: "Put signature and data fields on a document, dragging or clicking, for one person at a time. Dragging is never the only way."
anti_patterns:
  - "Making dragging the only way to place a field."
  - "Hiding the grip because it is only visible on hover: touch has no hover."
  - "Showing the person only by a color."
  - "Leaving a disabled item with no reason in text."
  - "Setting up the field or drawing the sheet inside the palette."
sources:
  design_md: "design.md, color/card, color/border-subtle, color/card-foreground, color/muted-foreground, space/*, text/heading-xs, text/body-md, elevation/dropdown, `icones_nucleo` and the A24 rule (no literal value)"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-04, task DSA-173; DP-PD1 to DP-PD8 and DP-PD12 follow their recommendation until the code owner decides; DP-PD9 to DP-PD11 decided on 2026-12-07"
  tests: "packages/web-components/src/blocs/nph-draggable-item-palette/nph-draggable-item-palette.test.ts"
  usage_evidence: "The approved mock is the drawing accepted on page 7:16 of the blocks file; the screens E4a (1838:47679) and `todos os campos` (1838:50889) of the Signature prototype are a reference of function"
  storybook: "packages/web-components/src/blocs/nph-draggable-item-palette/nph-draggable-item-palette.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:16, documentation 2526:6459, annex 2526:6461, COMPONENT_SET 1993:862"
---
# draggable-item-palette
The element is `nph-draggable-item-palette`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other. The working name in
Figma is `Paleta de itens arrastáveis`.
## Function
**The problem it solves:** a person who prepares a document for signature needs to place fields on it: a signature, the
initials, a date, a name, a box to fill. The block is the narrow panel beside the document viewer with those field
types, in groups with a title, for the person chosen before. Each item is dragged to the sheet or inserts the field
with a click, Enter or Space.
**When to use:**
- The step where the person places signature and data fields on a document, after choosing the participant.
- A narrow panel beside the document viewer.
**When NOT to use:**
- The sheet, the drop target and where the field lands: the Document viewer block.
- Setting up a field after the drop: the field panel. Choosing the person: the participant list.
- A general shortcut of the product: `nph-command`.
## Variants
**By appearance:** the state, with a person or without a person (Figma `estado`), and the layout, the list of one column
(Figma `layout`, `lista`; the grid is not implemented). In code the state is the `person` property: empty is the state
without a person.
**By size:** `not_applicable`; the item is `control/height-default`, 36 px high, above the 24 by 24 px minimum of WCAG 2.5.8.
**By density:** `not_applicable`; the card is compact.
**Choose this variant when:** a person is chosen, with a person; no one is chosen yet, without a person.
**Do not combine with:** a notice with a person, active items with no person, a grid of two columns.
## States
| State | Token | What changes for the person |
|---|---|---|
| Rest | `button/secondary-solid-background`, `color/muted-foreground` (grip) | The grip and the button with the icon and the name of the type |
| Hover | `button/secondary-solid-background-hover` | The background of the button; no growth |
| Focus | `focus/border`, `focus/halo` | With the keyboard: the border and the halo of the button |
| Dragging, at the source | `0.4`, no token yet (DP-PD9) | The item stays in place, faded, while the copy follows the pointer |
| Disabled | `state/disabled-opacity` | The button and the grip dimmed; out of the Tab order; no drag, no insert |
**Feedback and focus:** the focus stays on the item after an insertion, and a status region says the result the page
gives. The preview follows the pointer in the theme of the application and, in light, takes `elevation/dropdown`
(DP-PD10).
**Business rule the piece carries:**
- Dragging is never the only way: a click, Enter and Space insert the field.
- The keyboard never drags; a disabled item does not drag or insert.
- The block places no field and sets none up.
**Domain error states:** none. No person chosen is a state: the notice and the disabled items.
**Provisional decisions:** DP-PD1 (the width of the container, with a minimum of 262 px), DP-PD2 (one outlined compact
card, the title as its heading, the marker in its leading slot, 4 px apart, the toolbar named by `aria-label`), DP-PD3
(the field is born on the visible page; the block only says the type), DP-PD4 (the vertical toolbar keyboard), DP-PD5
(the status region and the focus kept), DP-PD6 (only `icon-start`), DP-PD7 (the interface: properties, event, texts),
DP-PD8 (native drag and drop, the preview as the drag image) and DP-PD12 (the card is the scroll area) follow their
recommended behavior until the code owner decides. DP-PD9 (the source opacity 0.4, with the future token
`state/drag-source-opacity`), DP-PD10 (the preview keeps `elevation/dropdown`) and DP-PD11 (a color per person, the
series `color/participant-1` to `color/participant-8`) were decided on 2026-12-07; until the tokens enter in Figma and
in the repository the code keeps the literal 0.4 and the skeleton marker. The touch gesture of the drag (a long press
starts it, a swipe scrolls) is the browser's and must be checked on real devices; Firefox does not start a native drag
from a button, which the code owner must check too (DP-PD8).
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | A vertical toolbar named by the same text as the title; each group a `role="group"` named by its own title; each item an `nph-button` |
| Accessible name | The toolbar by the title (`Campos de Ana`); each group by its title; each button by the type, with the notice as description when disabled |
| Keyboard and focus | One Tab stop; Up and Down with wrap; Home and End; a disabled item skipped; Enter, Space and click insert; the focus stays on the item |
| Contrast | Button label 16.63:1 light and 6.68:1 dark; title and notice 19.23:1 and 11.67:1; focus border 5.37:1 and 8.73:1 |
| Alternative to color | The name of the person is in the title; the marker never shows alone |
| Touch target | The item is 36 px high, above the 24 by 24 px minimum |
| Alternative to dragging | Click, Enter and Space insert the field (WCAG 2.5.7) |
| Announcement | A status region (polite) says the `announcement` the page gives after an insertion |
| Reduced motion | The block animates nothing: hover changes the background, with no growth |
## Relations
**Combines with:** `nph-card`, `nph-button`, `nph-icon`.
**What is the parent:** the field step of the signature flow, a narrow panel beside the document viewer.
**What is the child:** `nph-card` as the surface, `nph-button` for each field type and `nph-icon` for the grip, the notice and the type.
**Which block this piece complements:** none.
**Requires:** `nph-card`, `nph-button` and `nph-icon`. Without the items that insert on a click, it is not this block.
**Acceptable variations:** with a person or without a person; from one group with one item to every type in the three groups; the width of its panel, from 262 px; the long name of the person, which wraps in the title.
**Layout context:** in a narrow panel beside the document viewer, in the step where the person places the fields on the document, after choosing the person in the participant list.
**Composition goal:** put signature and data fields on a document, dragging or clicking, for one person at a time. Dragging is never the only way.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Surface | the tokens of `nph-card` base, outlined, compact: `card/background`, `card/border`, `card/border-width`, `card/radius`, `card/padding-compact` |
| Spacing | `space/stack` (16 px between header, notice and groups), `space/stack-snug` (title to items), `space/inline` (between items), `space/inline-tight` (grip to button, marker to title, notice icon to sentence) |
| Text | `text/heading-xs` (title and group titles), `text/body-md` (notice), `color/card-foreground`, `color/muted-foreground` (grip) |
| Item | the tokens of `nph-button` secondary solid, default size, with the start icon |
| Marker | `radius/full`, `border/width`, `skeleton/background`, `color/muted-foreground` |
| Icons | `icon/size-sm` |
| Disabled | `state/disabled-opacity` |
| Preview | `elevation/dropdown` |
**Usage restrictions:** the block creates no token and no layer of its own, and writes no literal color, spacing, radius
or motion. The two written values that no token carries yet are the 262 px minimum inline size (DP-PD1) and the 0.4 of
the source (DP-PD9), each with its comment in the CSS.
**AI hints:**
- Give `person` and `groups`; listen to `nph-field-insert`; write `announcement` after the page inserts the field.
- A drag carries `{ type, person }` as JSON under `application/x-nph-field`; the Document viewer reads it on drop.
- Do not add a built-in list of field types, a grid layout or a setup of the field after the drop.
## Examples
**Recommended case:** Ana is chosen; the palette shows `Campos de Ana` with the three groups; the person drags
`Assinatura` to the sheet or clicks it, and the page says `Assinatura de Ana inserida na página 2`.
**Alternative case:** no person is chosen yet; the title is `Campos`, the notice says to choose a participant and every
item is disabled; and a narrow, short panel of 262 px where the list scrolls inside the card.
## Anti-patterns
- **Do not make dragging the only way** — a click, Enter and Space insert the field.
- **Do not hide the grip** — touch has no hover.
- **Do not show the person only by color** — the name is in the title.
- **Do not leave a disabled item with no reason** — the notice is the description of each button.
- **Do not set up the field or draw the sheet here** — the field panel and the Document viewer own them.
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above and the `icones_nucleo` list, which gained
  `calendar-check`, `hashtag`, `id-card`, `input-text` and `square-check` with this block.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-04 (task
  DSA-173); the pending decisions DP-PD1 to DP-PD8 and DP-PD12 follow their recommendation; DP-PD9 to DP-PD11 were
  decided on 2026-12-07.
- **Tests:** `packages/web-components/src/blocs/nph-draggable-item-palette/nph-draggable-item-palette.test.ts`.
- **Storybook:** `packages/web-components/src/blocs/nph-draggable-item-palette/nph-draggable-item-palette.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:16`, documentation `2526:6459`, annex `2526:6461`,
  COMPONENT_SET `1993:862`.
