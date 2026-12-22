---
piece: nph-dropdown-menu
level: component
status: active
solves: >-
  Gathers the secondary actions of a screen or of an item in a floating menu that opens
  attached to a button, so they take no fixed space, and closes when the person chooses
  an action.
use_when:
  - "For the secondary actions of a screen or of an item, such as rename, duplicate, move or sign out."
  - "Single choice when only one option holds at a time, such as the view mode; multiple choice when several hold together, such as filters."
  - "A tag to flag something new or a plan; a switch to turn something on or off without closing the menu; the profile header in the account menu."
  - "Compact for a long, dense list; default in the other cases."
do_not_use_when:
  - "For the main navigation of the screen: the menu gathers secondary actions."
  - "To hold a form value: use nph-select, nph-checkbox or nph-switch in the form."
  - "For a switch in an action that navigates or closes the menu: use a common item."
  - "For a destructive item on a common action: use the default type."
api:
  for:
    type: string
    required: true
    default: "empty"
    reflects: true
    constraint: >-
      The id of the element that opens the menu, looked up in the same root as the
      menu, like the native label for and nph-tooltip (P77). The button stays outside
      the component; the menu writes aria-haspopup=menu and aria-expanded on it, and an nph-button trigger draws its open look while the menu is open. Empty
      or matching no element in the same root after one frame: the menu draws nothing
      and emits console.error in development. A trigger that changes its id after the
      lookup is not followed.
  open:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The state. The menu turns it on and off by itself; the consumer may set it to show
      the menu open, with no focus move. Opening and closing fire no event.
  items:
    type: array
    required: true
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The entries, in order: an item (type absent or item), a label
      (type label, with text) that names the group after it, and a separator (type
      separator) that closes a group. The fields of an item are in the business rules.
      Without a valid item, the menu draws nothing and emits console.error in development.
  header:
    type: object
    required: false
    default: "null"
    reflects: false
    constraint: >-
      Property only. The profile header, with name, status and src (the photo of the
      nph-avatar); null hides it. With a name, it shows above the items with a separator
      below. It only informs: it has no action.
  size:
    type: enum
    values: [default, compact]
    required: false
    default: default
    reflects: true
    constraint: >-
      The size of the item in Figma, set on the whole menu: a dense list is dense as a
      whole. Reflects because the internal CSS selects the rows by it. Any other value
      draws nothing and emits console.error in development.
  align:
    type: enum
    values: [start, end]
    required: false
    default: start
    reflects: true
    constraint: >-
      The edge of the trigger the panel lines up with, as the align of nph-popover without
      center. start, the default, lines it up with the start edge of the trigger; end, with
      its end edge, so a trigger on the right opens the menu toward the inside of the window.
      The edges are logical: in a right-to-left page the start is the right and the end is
      the left. Any other value draws nothing and emits console.error in development.
  label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      Accessible name of the menu. Empty: the menu is named by its trigger.
  nph-item-select:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired only when the person activates an item, with detail { value, checked }: checked
      is the new state of a single choice, a multiple choice or a switch, and null on a common
      item. The menu then replaces items with a new list that carries the new checked; it
      never changes the objects of the consumer. Bubbles, not composed.
variants:
  severity:
    axis: appearance
    choose_when: "default for every action. destructive only for the action that deletes or ends, such as Delete or Sign out: the text, the icon and the shortcut take dropdown/item-destructive-foreground."
    do_not_combine_with:
      - "destructive on a common action: the risk warning loses its meaning."
  selection:
    axis: appearance
    choose_when: "none for an action. single when only one option of the group holds at a time: the checked one shows the check at the end and its text and icon in dropdown/item-foreground-selected. multiple when several hold together: the nph-checkbox box comes at the start."
    do_not_combine_with:
      - "switch: a switch is not a choice."
      - "submenu: a submenu item is neither a choice nor a switch."
  size:
    axis: density
    choose_when: "compact (28 px rows) for a long, dense list; default (36 px rows) in the other cases."
    do_not_combine_with: []
  align:
    axis: placement
    choose_when: "start, the default, when the trigger sits at the start of its line; end when the trigger sits at the end of a group or of a row, such as the arrow of a split button, so the menu opens on the same edge."
    do_not_combine_with: []
states:
  rest:
    token: "no background; text in dropdown/item-foreground"
    changes_for_user: "The row is quiet; the start icon is light."
  hover:
    token: "dropdown/item-background-hover; icon in dropdown/item-hover-icon-foreground. Destructive: dropdown/item-destructive-hover-background, with the label, shortcut and icon in dropdown/item-destructive-hover-foreground"
    changes_for_user: "The row takes the surface; the start icon and the submenu arrow turn solid; the label keeps its color."
  focus:
    token: "border border/width in focus/border, radius dropdown/item-focus-border-radius; halo focus/ring-width in focus/halo, radius dropdown/item-focus-halo-radius"
    changes_for_user: "For keyboard users, a border and a halo outside the row mark the focused item; the start icon turns solid."
  disabled:
    token: state/disabled-opacity
    changes_for_user: "The whole row loses opacity; it takes the focus but does not activate."
  loading:
    token: "nph-spinner sm at the end"
    changes_for_user: "The spinner takes the end of the row; the item is busy and does not activate."
business_rules:
  - "An item has value and text, both required, and optionally description, icon, avatar, severity, selection, switch, checked, shortcut, count, tag, submenu, disabled and loading. An invalid entry is left out, with one console.error per cause in development."
  - "A label entry opens a group and names it; a separator entry closes the group. Items before the first label, or after a separator with no label, form a group with no name. A group with no item is dropped, and its separator goes to the next group."
  - "Single choice is exclusive inside its group."
  - "When the person activates an item, the menu fires nph-item-select, which bubbles, with detail value and checked: the new state of a single choice, a multiple choice or a switch, and null on a common item. A single choice already checked fires again with checked true. Changing items or open from code fires nothing."
  - "After an activation, the menu replaces items with a new list that carries the new checked; the objects of the consumer are never changed."
  - "A common item and a single choice close the menu and give the focus back to the trigger; a multiple choice and a switch keep it open. A submenu item activates as a common item: the nested menu is out of scope."
  - "While the pointer is on an item that responds, the nph-checkbox or nph-switch inside it takes hover, which draws its own hover look from outside, so the box border and the track keep their contrast on the hovered item background (WCAG 1.4.11). The pieces are inert and move no state by it; leaving the item, or closing the menu, takes it away."
  - "The switch of the item is the small nph-switch, without a label, in a slot of icon/size-md: the track no longer overflows the slot and the row keeps its height in every size of the item."
  - "A disabled or loading item takes the focus but does not activate. In loading, the spinner takes the end of the item, in place of shortcut, counter, tag, switch, arrow and check."
  - "The menu opens space/inline-tight below the trigger, aligned to its start edge (or to its end edge, with align end), turns up when it does not fit below and fits above, never leaves the window and follows the trigger on scroll and resize. layout/input-width is the preferred width; a narrower window, or a larger font, holds the panel inside it. Only a menu taller than the room scrolls inside."
  - "A trigger that is disabled, aria-disabled or an nph-button in loading opens nothing, by click or by key."
  - "Opening fades in and slides space/inline-tight on motion/enter-duration and motion/enter-easing; closing on motion/exit-duration and motion/exit-easing. Under reduced motion, opacity only, on motion/reduced-duration."
domain_errors: []
tokens:
  panel: [dropdown/background, color/popover-foreground, layout/input-width, dropdown/panel-radius, elevation/dropdown]
  panel_border: [border/width, dropdown/border]
  panel_padding: space/inline-tight
  trigger_distance: space/inline-tight
  header: [space/inline, text/body-md, text/caption, dropdown/profile-meta-foreground]
  group_label: [text/label-sm, dropdown/group-label-foreground, space/inline, space/inline-tight]
  separator: [dropdown/separator, space/inline-tight]
  item: [space/inline, dropdown/item-radius, text/body-md, dropdown/item-foreground]
  item_compact: space/inline-tight
  icon: icon/size-md
  description: [text/caption, dropdown/item-muted-foreground]
  shortcut: [text/caption, dropdown/item-muted-foreground]
  counter: [dropdown/item-counter-background, dropdown/item-counter-foreground, radius/full, icon/size-md, space/inline, text/label-sm]
  switch: [icon/size-md, switch/track-width-sm, switch/track-height-sm, switch/thumb-size-sm, switch/track-padding-sm]
  single_choice: [text/label-md, dropdown/item-foreground-selected]
  destructive: [dropdown/item-destructive-foreground, dropdown/item-destructive-hover-foreground, dropdown/item-destructive-hover-background]
  hover: [dropdown/item-background-hover, dropdown/item-destructive-hover-background, dropdown/item-hover-icon-foreground]
  focus: [border/width, focus/border, dropdown/item-focus-border-radius, focus/ring-width, focus/halo, dropdown/item-focus-halo-radius]
  disabled: state/disabled-opacity
  motion: [motion/enter-duration, motion/enter-easing, motion/exit-duration, motion/exit-easing]
  motion_reduced: motion/reduced-duration
ai_hints:
  - "Use nph-dropdown-menu for secondary actions that open from a button; the button is an nph-button outside the component, named by for."
  - "Fill items with data: items, labels and separators. The item is not a tag of its own."
  - "Listen to nph-item-select on the menu and read detail.value and detail.checked."
  - "Group similar items under a label and separate the groups with a separator."
  - "Use destructive only for the action that deletes or ends, with an icon that carries the meaning, such as trash or right-from-bracket."
  - "Use the switch to turn something on or off without closing the menu; never in an action that navigates."
  - "Write the tag with one word; a longer text goes in description."
accessibility:
  semantics: "The panel is a popover in the top layer. Inside it, an element with role=menu holds the items; every group is a role=group, named by its label when it has one, because the separator is hidden from the accessibility tree. A common item is menuitem; a single choice is menuitemradio; a multiple choice and a switch are menuitemcheckbox; aria-checked follows checked. The profile header sits outside the menu: it is informative text. The inner nph-checkbox and nph-switch are inert: the item carries the role, the state and the focus."
  accessible_name: "The menu: label, or the trigger. The item: its text, through aria-labelledby; aria-describedby lists the description, the tag, the counter and the shortcut, in that order. Icons, avatar, box, switch, arrow and check are not read."
  keyboard:
    - "On the trigger, Enter, Space and the down arrow open the menu on the first item; the up arrow on the last."
    - "In the menu, the down and up arrows move, with wrap; Home and End go to the ends."
    - "A typed character goes to the next item that starts with it."
    - "The pointer over an item moves the focus to it, and the arrows go on from that item; a disabled or loading item does not take the focus from the pointer."
    - "Enter and Space activate the item."
    - "Esc closes the menu and gives the focus back to the trigger, and does not reach a dialog around it."
    - "Tab and Shift+Tab close the menu and move on from the trigger, wherever the menu sits in the DOM."
  focus: "The focus moves to the items. Keyboard only, a border of border/width in focus/border and a halo in focus/halo show outside the row; the border carries the focus, the halo is decorative. With `focus/border` the border passes 3:1 on `color/popover` in every brand and in both themes, the lowest being 4.32:1 (light, `Comercial`); `color/primary` is not used for it because it falls below 3:1 in dark in some brands (`Gerencial` 1.83:1, `Recursos Humanos` 1.94:1, `Igrejas` 2.28:1, `Educacao` 2.57:1). Opened by a mouse click, the first item takes the focus without showing it."
  contrast: "The item text passes AA on dropdown/background and on the hover dropdown/item-background-hover, in light and dark. The checked item of single choice reads dropdown/item-foreground-selected, at least 4.5:1 on dropdown/background in the seven brands, light and dark. The solid icon in dropdown/item-hover-icon-foreground on dropdown/item-background-hover measures 4.78:1 in light and 6.26:1 in dark. The destructive item measures at least 4.69:1 on the panel in dropdown/item-destructive-foreground, and in hover uses dropdown/item-destructive-hover-foreground on dropdown/item-destructive-hover-background. The menu border, the separator and the halo are decorative."
  color_alternative: "The destructive item is recognized by the icon of the action and by the text. Single choice shows the check; multiple choice shows the checked box; the switch shows the knob position; the tag carries text."
invalid_combinations:
  - "switch with a selection other than none — a switch is not a choice; the item is left out."
  - "submenu with switch or a selection — a submenu item is neither a choice nor a switch; the item is left out."
  - "An item without value or text — it has no name or nothing to report; the item is left out."
  - "for empty or matching nothing — the menu has no trigger and draws nothing."
relations:
  combines_with: [nph-button, nph-icon, nph-avatar, nph-badge, nph-checkbox, nph-switch, nph-separator, nph-spinner]
  parents: ["a toolbar", "a page header", "a table row", "a card"]
  children: [nph-icon, nph-avatar, nph-badge, nph-checkbox, nph-switch, nph-separator, nph-spinner]
  complements_block: [page-header, app-launcher, footer-action-bar, document-viewer, participant-list]
  appears_in: []
anti_patterns:
  - "Using the menu as the main navigation of the screen."
  - "Using it to hold a form value."
  - "Putting a switch in an action that navigates or closes the menu."
  - "Marking a common action as destructive."
  - "Putting a long sentence in the tag."
  - "Drawing the trigger inside the menu: it is an nph-button outside, named by for."
sources:
  design_md: "design.md, color/popover, color/popover-foreground, color/dropdown-border, color/primary-surface, color/primary-text, color/primary-hover, color/primary-foreground, color/muted-foreground, dropdown/*, layout/input-width, radius/full, elevation/dropdown, space/inline, space/inline-tight, icon/size-md, switch/*, text/body-md, text/caption, text/label-sm, text/label-md, focus/*, state/disabled-opacity and motion/*"
  decision: "P92 — API and semantics of nph-dropdown-menu, 24-10-2026"
  tests: "packages/web-components/src/components/nph-dropdown-menu/nph-dropdown-menu.test.ts"
  usage_evidence: "no screen consumes it yet"
  storybook: "packages/web-components/src/components/nph-dropdown-menu/nph-dropdown-menu.stories.ts and nph-dropdown-menu.docs.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-dropdown-menu board 1365:118, menu 1365:63, item set 1365:57 and parts 1365:58, 1365:60 and 2359:47364"
---

# nph-dropdown-menu

## Function

**The problem it solves:** gathers the secondary actions of a screen or of an item in a
floating menu that opens attached to a button, so they take no fixed space, and closes when the
person chooses an action. It holds no form value and it is not the main navigation of the
screen.

**When to use:**

- For the secondary actions of a screen or of an item, such as rename, duplicate, move or
  sign out.
- Single choice when only one option holds at a time, such as the view mode; multiple choice
  when several hold together, such as filters.
- A tag to flag something new or a plan; a switch to turn something on or off without closing
  the menu; the profile header in the account menu.
- Compact for a long, dense list; default in the other cases.

**When NOT to use:**

- **For the main navigation of the screen** — the menu gathers secondary actions.
- **To hold a form value** — use `nph-select`, `nph-checkbox` or `nph-switch` in the form.
- **For a switch in an action that navigates or closes the menu** — use a common item.
- **For a destructive item on a common action** — use the `default` type.

## Variants

**By appearance:** the type of the item, `severity`, and its choice, `selection`.

| Variant | Choose when |
|---|---|
| `severity` `default` | Every action |
| `severity` `destructive` | Only the action that deletes or ends, such as Delete or Sign out |
| `selection` `none` | An action |
| `selection` `single` | Only one option of the group holds at a time; the checked one shows the check |
| `selection` `multiple` | Several options hold together; the box comes at the start |

**By size:** `not_applicable` for the menu. The rows come from their content.

**By density:** `size`, on the whole menu: `compact` (28 px rows) for a long, dense list,
`default` (36 px rows) in the other cases. A multiple choice row is 40 px, the touch area of
the box.

**By placement:** `align`, on the whole menu: `start` (default) lines the panel up with the
start edge of the trigger, `end` with its end edge. The edges are logical, so in a
right-to-left page they swap sides. The rest of the placement does not change.

**Item options:** `icon` (start icon), `avatar`, `description`, `shortcut`, `count`, `tag`,
`switch` and `submenu`. The menu option is `header`.

**The item entry:**

| Field | Rule |
|---|---|
| `value` | Required. What `nph-item-select` reports |
| `text` | Required. The label, on one line, cut with an ellipsis; the accessible name |
| `description` | Text below the label, in `text/caption` |
| `icon` | A core name of `nph-icon`, light at `icon/size-md`; solid on highlight (hover and focus), in every type, selection and size |
| `avatar` | The photo of an `nph-avatar` sm; an empty string draws the person icon. Only without `icon` |
| `severity` | `default` or `destructive` |
| `selection` | `none`, `single` or `multiple` |
| `switch` | The small `nph-switch` at the end, without a label, in a slot of `icon/size-md` that keeps the row height |
| `checked` | The state of a choice or a switch |
| `shortcut` | Plain text at the end, in `text/caption` |
| `count` | The number in the counter pill |
| `tag` | One word in an `nph-badge` |
| `submenu` | The arrow at the end |
| `disabled`, `loading` | The two states that do not activate |

**Choose this variant when:** the tables above say it.

**Do not combine with:** a switch with a selection; a submenu with a switch or a selection.

## States

| State | Token | What changes for the person |
|---|---|---|
| Rest | no background; text in `dropdown/item-foreground` | The row is quiet; the start icon is light |
| Hover | `dropdown/item-background-hover`; icon in `dropdown/item-hover-icon-foreground`. Destructive: `dropdown/item-destructive-hover-background`, with the label, shortcut and icon in `dropdown/item-destructive-hover-foreground` | The row takes the surface; the start icon and the submenu arrow turn solid; the label keeps its color |
| Focus | border `border/width` in `focus/border`, radius `dropdown/item-focus-border-radius`; halo `focus/ring-width` in `focus/halo`, radius `dropdown/item-focus-halo-radius` | For keyboard users, a border and a halo outside the row; the start icon turns solid |
| Disabled | `state/disabled-opacity` | The whole row loses opacity; it takes the focus but does not activate |
| Loading | `nph-spinner` sm at the end | The spinner takes the end; the item is busy and does not activate |
| Open trigger | the trigger `nph-button` reads `button/secondary-solid-background-hover` (secondary solid), the same open look as the trigger of `nph-popover`; it carries `aria-haspopup` menu and `aria-expanded` | While the menu is open, the trigger keeps the hover look even with the pointer away; closed, it goes back to rest. The `nph-button` hands both attributes to its native button (DSA-67 D-2) |

**Feedback and focus:** focus appears only for keyboard users and **is not removed**. The
start icon is light at rest and when disabled, and solid on highlight (hover and focus), in every
type, selection and size. The destructive item rests in `dropdown/item-destructive-foreground`
(also in focus and disabled) and hovers in `dropdown/item-destructive-hover-background`, with the
label, shortcut and solid icon in `dropdown/item-destructive-hover-foreground`. The compact size
takes the destructive item with the color change only.

**Business rule the piece carries:**

- When the person activates an item, the menu fires `nph-item-select`, which bubbles, with
  `detail.value` and `detail.checked`: the new state of a choice or a switch, `null` on a
  common item. A single choice already checked fires again. Changing `items` or `open` from
  code fires nothing.
- After an activation, the menu replaces `items` with a new list that carries the new
  `checked`; the objects of the consumer are never changed.
- A common item and a single choice close the menu and give the focus back to the trigger; a
  multiple choice and a switch keep it open.
- A `label` entry opens a named group; a `separator` closes it; items before the first label,
  or after a separator with no label, form a group with no name. Single choice is exclusive
  inside its group.

**Domain error states:** `not_applicable`.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | A popover panel with a `role=menu` inside; every group is a `role=group`, named by its label when it has one. Items are `menuitem`, `menuitemradio` (single choice) or `menuitemcheckbox` (multiple choice and switch), with `aria-checked`. The profile header sits outside the menu. The inner `nph-checkbox` and `nph-switch` are `inert` |
| Accessible name | The menu: `label`, or the trigger. The item: its `text`; the description, the tag, the counter and the shortcut describe it, in that order. Support icons are not read |
| Keyboard | The menu button pattern of the APG: on the trigger, Enter, Space and ↓ open on the first item, ↑ on the last; in the menu, ↑ ↓ with wrap, Home, End, a typed character, Enter and Space activate, Esc closes and gives the focus back, Tab and Shift+Tab close and move on from the trigger. The pointer over an item moves the focus to it, and the arrows go on from there |
| Focus | The `focus/border` border carries the focus; it passes 3:1 on `dropdown/background` in every brand and in both themes, the lowest being 4.32:1 (light, `Comercial`); `color/primary` is not used because it falls below 3:1 in dark in some brands (`Gerencial` 1.83:1, `Recursos Humanos` 1.94:1, `Igrejas` 2.28:1, `Educacao` 2.57:1); the halo is decorative |
| Contrast | The item text passes AA on `dropdown/background` and on `dropdown/item-background-hover`; the checked item of single choice reads `dropdown/item-foreground-selected`, at least 4.5:1 on `dropdown/background` in the seven brands. The solid icon on hover measures 4.78:1 in light and 6.26:1 in dark; the destructive item measures at least 4.69:1 in `dropdown/item-destructive-foreground` |
| Alternative to color | The destructive item has the icon of the action; single choice shows the check; multiple choice the checked box; the switch the knob position; the tag carries text |
| Touch target | The whole row, above 24 by 24 in every size |
| Known limits | A nested menu is out of scope. A forced-colors mode is not handled. When the panel scrolls, the halo of a focused item is cut by 1 px on the sides. An `nph-button` that goes into `loading` while the menu is open does not close it by a press. A trigger clipped by a scrolling ancestor, still inside the window, keeps the menu drawn |

## Relations

**Combines with:** `nph-button`, the trigger, outside the component. Inside, `nph-icon`,
`nph-avatar`, `nph-badge` (the tag), `nph-checkbox` (multiple choice), `nph-switch`,
`nph-separator` and `nph-spinner`; the color of each comes from the piece itself.

**What is the parent:** a toolbar, a page header, a table row or a card, next to its trigger.

**What is the child:** `nph-icon`, `nph-avatar`, `nph-badge`, `nph-checkbox`, `nph-switch`,
`nph-separator` and `nph-spinner`, drawn by the menu. The item is not a tag of its own.

**Which block this piece complements:** `page-header`, for the More actions panel (optional), and `app-launcher`, whose area title uses the group label tokens (provisional, M-PD6), and `footer-action-bar`, for the More actions menu above three actions. It is also used by `document-viewer`, for the zoom menu and the More menu of the narrow bar. It is also used by `participant-list`, for the row menu with the move items and `Remover`, and the access menu of the phone.

**Appears in layouts:** none yet.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Panel | `dropdown/background`, `layout/input-width`, `dropdown/panel-radius`, `elevation/dropdown`, padding `space/inline-tight` |
| Panel border | `border/width` in `dropdown/border`, only on this menu |
| Distance to the trigger | `space/inline-tight` |
| Profile header | `nph-avatar` md, `space/inline` around and between; name in `text/body-md`, status in `text/caption` and `dropdown/profile-meta-foreground` |
| Group label | `text/label-sm` in `dropdown/group-label-foreground`, `space/inline` on the sides, `space/inline-tight` above and below |
| Separator | `nph-separator` in `dropdown/separator`, `space/inline-tight` above and below |
| Item | `space/inline` padding and gap (`space/inline-tight` above and below in compact), `dropdown/item-radius`, `text/body-md` in `dropdown/item-foreground` |
| Description and shortcut | `text/caption` in `dropdown/item-muted-foreground` |
| Switch | The small `nph-switch` (`size` small: track `switch/track-width-sm` by `switch/track-height-sm`, knob `switch/thumb-size-sm`, gap `switch/track-padding-sm`), in a slot of `icon/size-md` |
| Counter | `dropdown/item-counter-background`, `radius/full`, height `icon/size-md`, `space/inline` on the sides; number in `text/label-sm` and `dropdown/item-counter-foreground` |
| Single choice | `text/label-md` in `dropdown/item-foreground-selected`; check solid at `icon/size-sm` |
| Destructive | `dropdown/item-destructive-foreground`; hover `dropdown/item-destructive-hover-foreground` on `dropdown/item-destructive-hover-background` |
| Hover | `dropdown/item-background-hover`, `dropdown/item-destructive-hover-background`, `dropdown/item-hover-icon-foreground` |
| Focus | `border/width`, `focus/border`, `dropdown/item-focus-border-radius`, `focus/ring-width`, `focus/halo`, `dropdown/item-focus-halo-radius` |
| Disabled | `state/disabled-opacity` |
| Motion | `motion/enter-*` and `motion/exit-*`; `motion/reduced-duration` under reduced motion |

**Usage restrictions:** the component does not choose width, height, color, radius or
typography: everything comes from a token. The row height comes from its content. In a part
of the screen with another brand, `data-nph-brand` and `data-nph-color-scheme` go on the same
element (P67).

**AI hints:**

- Use `nph-dropdown-menu` for secondary actions that open from a button; the button is an
  `nph-button` outside the component, named by `for`.
- Fill `items` with data: items, labels and separators. The item is not a tag of its own.
- Listen to `nph-item-select` on the menu and read `detail.value` and `detail.checked`.
- Group similar items under a label and separate the groups with a separator.
- Use `destructive` only for the action that deletes or ends, with an icon that carries the
  meaning, such as `trash` or `right-from-bracket`.
- Use the switch to turn something on or off without closing the menu; never in an action
  that navigates.
- Write the tag with one word; a longer text goes in `description`.

## Examples

**Recommended case:** the account menu — the profile header, a group with Profile and
Settings, a separator and the destructive Sign out with `right-from-bracket`.

**Alternative case:** a view menu with single choice — List and Grid — and a counter on
Unread, or a list of options with a tag, a switch and a destructive Delete.

## Anti-patterns

- **Do not use it as the main navigation of the screen.**
- **Do not use it to hold a form value** — use the form pieces.
- **Do not put a switch in an action that navigates or closes the menu** — use a common item.
- **Do not mark a common action as destructive** — the risk warning loses its meaning.
- **Do not put a long sentence in the tag** — one word; the rest goes in `description`.
- **Do not draw the trigger inside the menu** — it is an `nph-button` outside, named by `for`.
- **Invalid combinations:** a switch with a selection; a submenu with a switch or a
  selection; an item without `value` or `text`; `for` empty or matching nothing.
- **Do not create without a decision:** a nested menu, an item with a link or a size per item.
  The menu of the right click is `nph-context-menu`, a piece of its own that shares the look of
  this one.

## Sources and decisions

- **The repository `design.md`:** the tokens of the table above, with `color/dropdown-border`
  (which resolves to `color/border-subtle`) and the `dropdown/*` tokens, taken with this piece and
  with DSA-69.
- **The decision that originated it:** P92, of 24-10-2026. The board was accepted by Indiane
  on 21-10-2026, with the solid icon rule of the same day.
- **Tests:** `packages/web-components/src/components/nph-dropdown-menu/nph-dropdown-menu.test.ts`.
- **Usage evidence:** no screen consumes it yet.
