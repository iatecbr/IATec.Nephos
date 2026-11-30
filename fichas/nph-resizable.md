---
piece: nph-resizable
level: component
status: active
solves: >-
  Lets the person give more room to one of two or three neighbor contents by dragging, or
  moving by keyboard, the handle between them, in a desktop work area.
use_when:
  - "In a desktop work area, for long sessions, when the person needs to adjust the space between neighbor contents, such as an editor beside a preview or a list beside a reading pane."
  - "Horizontal for contents side by side; vertical for content over detail, such as an editor over a console."
  - "Three panels when navigation, list and reading pane share the screen; for more panels, nest groups."
  - "Keep the collapse button on when a panel can get out of the way; turn it off only when the screen already offers another one-tap way to resize."
  - "Give each panel a minimum and a maximum from the width of its content, so the handle stops there and the content does not break."
  - "Store the chosen sizes from the nph-resize event and give them back through sizes."
  - "Offer a one-tap way out, such as sizes in a menu, a size field or step buttons, when the handle is the only way to resize."
do_not_use_when:
  - "To show or hide a side area without resizing: use nph-sidebar."
  - "To separate two contents without dragging: use nph-separator."
  - "On a mobile screen, below the tablet breakpoint: stack the panels or turn them into tabs; v1 draws no handle there."
  - "On a reading page or in a form."
  - "For more than three panels in one group: nest groups, the panel of one group takes another group in the other direction."
  - "Hiding the grip and leaving the line alone, putting an outline around the group or giving a panel a background of its own."
api:
  direction:
    type: enum
    values: [horizontal, vertical]
    required: false
    default: horizontal
    reflects: true
    constraint: >-
      The Figma property `direcao`. horizontal puts the panels side by side, with the vertical handle;
      vertical stacks them, with the horizontal handle. Reflects because the internal CSS selects the
      handle by it. A value outside the list, or padded with whitespace, draws nothing and emits
      console.error in development.
  disabled:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Turns the whole group off, every handle at once: the handle takes state/disabled-opacity and the
      default cursor, leaves the Tab order, answers to no pointer and no key, and its collapse button is
      disabled with it. It is a property of the group, not of each handle. Reflects because the internal
      CSS selects the look by it.
  hide-collapse-button:
    type: boolean
    required: false
    default: false
    reflects: false
    constraint: >-
      The Figma boolean `botão recolher` is on by default, so the property turns it off. With it, the
      handle shows the line and the grip, and Enter on the handle still collapses and restores the panel.
      The property is hideCollapseButton.
  collapse-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible name and the tooltip of the collapse button while the panel is open, already
      localized by the consuming application, such as Collapse panel. The attribute collapse-label of a
      panel replaces it on the button of that panel. Without a name for both states the button is not
      drawn and the group emits console.error in development. The property is collapseLabel.
  expand-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible name and the tooltip of the collapse button while the panel is collapsed, such as
      Expand panel. The attribute expand-label of a panel replaces it on the button of that panel. The
      property is expandLabel.
  sizes:
    type: "list of numbers (attribute: numbers separated by spaces)"
    required: false
    default: "the default sizes of the panels"
    reflects: false
    constraint: >-
      The size of each panel in percent of the length the group has on its axis without the handles, one
      number per panel, adding up to 100. The attribute reads sizes="30 70"; the property is a list of
      numbers and always holds the current sizes. The product stores it from nph-resize and gives it
      back. Setting it from code never fires the event. A list that does not match the number of panels
      is dropped, with a warning in development, and the default sizes are used.
  default-size:
    type: "size, on each panel"
    required: false
    default: "an equal share of what the other panels leave"
    reflects: false
    constraint: >-
      An attribute of a panel: a number in percent, or a number with px, such as 30 or 240px. The panels
      that declare it take it; the others share the rest equally. A double click on the handle restores
      it. A value that is not a number is ignored, with a warning in development.
  min-size:
    type: "size, on each panel"
    required: false
    default: "0"
    reflects: false
    constraint: >-
      An attribute of a panel: the smallest size the handle gives it, in percent or in px, from the width
      of its content. Home on the handle takes the panel to it. A pointer that moves the handle under it
      settles on the nearer of the minimum and the collapsed size. With a minimum above the maximum, the
      maximum is raised to the minimum, with a warning in development.
  max-size:
    type: "size, on each panel"
    required: false
    default: "100"
    reflects: false
    constraint: >-
      An attribute of a panel: the largest size the handle gives it, in percent or in px. End on the
      handle takes the panel to it, or to what the minimum of the panel across the handle leaves.
  collapsed-size:
    type: "size, on each panel"
    required: false
    default: "0"
    reflects: false
    constraint: >-
      An attribute of a panel: the size the panel has while collapsed, in percent or in px. With 0 the
      panel leaves the screen and the accessibility tree; with another size it stays visible and clips
      what does not fit. A panel is collapsed when its size equals this one. Only the main panel of a
      handle collapses.
  panel-collapse-label:
    type: "string, on each panel"
    required: false
    default: "the collapse-label of the group"
    reflects: false
    constraint: >-
      The attribute collapse-label of a panel: the name of its collapse button while the panel is open,
      such as Collapse the list. It tells which panel the button collapses when a group has two handles.
  panel-expand-label:
    type: "string, on each panel"
    required: false
    default: "the expand-label of the group"
    reflects: false
    constraint: >-
      The attribute expand-label of a panel: the name of its collapse button while the panel is
      collapsed, such as Expand the list.
  slot:
    type: "default slot"
    required: true
    default: "none"
    reflects: false
    constraint: >-
      The panels: the direct element children of the group, two or three, with free content. The group
      puts each one in its place by manual slot assignment and writes no attribute on it. A panel with no
      background of its own and no outline gets the padding of space/container-padding from the group.
      The panel a handle controls needs a role that takes a name, such as region through section, group,
      navigation or complementary, and an aria-label or an aria-labelledby: the handle takes that name. A
      text or a comment between the panels is not a panel. The group needs a length on its axis from its
      container: a width, or a height when it is vertical.
  nph-resize:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fired when the person changes the sizes, by drag, keyboard, collapse button or double click, once
      per change. It bubbles, crosses the shadow root and is not cancelable. detail.sizes is the list of
      sizes in percent, adding up to 100. A movement that changes nothing fires nothing, and setting
      sizes from code never fires it.
variants:
  direction:
    axis: appearance
    choose_when: "horizontal for contents side by side, such as a list and a reading pane or an editor and a preview. vertical for content over detail, such as an editor over a console."
    do_not_combine_with: []
  panels:
    axis: appearance
    choose_when: "Two panels by default. Three when navigation, list and reading pane share the screen. For more, nest groups: the panel of a horizontal group takes a vertical group."
    do_not_combine_with:
      - "more than three panels in one group: nest groups."
  collapse-button:
    axis: appearance
    choose_when: "On by default, because a panel that can get out of the way needs a one-tap way to do it. Off only when the screen already offers another one-tap way to resize."
    do_not_combine_with: []
states:
  default:
    token: "resizable/handle-color, resizable/handle-width, resizable/grip-foreground and resizable/grip-size"
    changes_for_user: "A thin line with the grip and the collapse button on it. The grip is what tells the handle can be dragged, because the line at rest does not reach 3:1 in the light scheme."
  hover:
    token: "resizable/handle-color-hover, which is color/border-strong"
    changes_for_user: "The line gets stronger and the cursor becomes the resize cursor of the axis. Hover does not move focus."
  dragging:
    token: "resizable/handle-color-hover, resizable/grip-background-active and resizable/grip-foreground-active"
    changes_for_user: "While the pointer drags, the line is as in hover and the grip box takes a background and a stronger icon. The panels change size under the pointer. Keyboard shows only the focus look."
  focus:
    token: "resizable/focus-border-width and focus/border"
    changes_for_user: "By keyboard only, the line becomes a border of resizable/focus-border-width in focus/border, with no halo, and no panel shifts because the handle column has a fixed width. A pointer press focuses the handle without showing the border."
  disabled:
    token: state/disabled-opacity
    changes_for_user: "The whole handle loses opacity, takes the default cursor, leaves the Tab order and stops answering; the collapse button is disabled with it. Disabled wins over hover, dragging and focus."
  collapsed:
    token: "none: it is a size of a panel, not a look of the handle"
    changes_for_user: "The main panel of the handle has its collapsed size, the chevron flips to point away, and the panel across the handle takes the space. The button, Enter or a drag restores it."
business_rules:
  - "Each handle controls the panel at its start: the left panel in a horizontal group, the top panel in a vertical group, the right panel in right-to-left text. With three panels, the first handle controls the first panel and the second handle controls the second. aria-controls, aria-valuenow, Enter, Home, End and the collapse button refer to that main panel."
  - "The space a collapsed panel frees goes to the panel across the same handle; with three panels, the second handle gives the space of the second panel to the third. aria-valuenow of a collapsed main panel is its collapsed size."
  - "While the main panel of a handle is collapsed, the maximum of the panel across the handle yields, so a collapse is kept whatever that maximum says; restoring the panel brings the maximum back, and the sizes the event reports are the ones the group keeps."
  - "A handle moves the pair of panels it separates and keeps their sum. The main panel stays inside its minimum and maximum and the panel across the handle inside its own, or where it already was when it was outside them."
  - "Dragging from a collapsed panel restores it as the handle moves. A pointer that lands under the minimum settles on the nearer of the minimum and the collapsed size; the arrow key collapses the panel when it pushes it under the minimum, and brings it back to the minimum from the collapsed size."
  - "Restoring takes the size the panel had before the collapse, or its default size, never less than its minimum."
  - "The collapse button and the double click do not reach a chosen size. When the handle is the only way to resize, the product offers a one-tap way out, such as sizes in a menu, a size field or step buttons."
  - "The nph-resize event is the persistence of the product: the component stores nothing, and the product gives the stored sizes back through sizes."
  - "There is no animation: the panels change size at once, so there is nothing to reduce under prefers-reduced-motion."
  - "Right-to-left text mirrors the horizontal group: the start panel is on the right, the chevron mirrors, the arrows follow the visual side and a drag to the left grows the main panel. The vertical group does not mirror."
  - "Below the tablet breakpoint the product swaps the layout, stacking the panels or turning them into tabs; the component has no mobile layout in v1."
domain_errors: []
tokens:
  handle_line: "resizable/handle-color, resizable/handle-color-hover, resizable/handle-width"
  focus_line: "resizable/focus-border-width, focus/border"
  grip: "resizable/grip-foreground, resizable/grip-foreground-active, resizable/grip-background-active, resizable/grip-radius, resizable/grip-size"
  gap: resizable/handle-gap
  handle_column: "control/height-compact, and control/height-large for the hit area on a coarse pointer"
  panel_padding: space/container-padding
  disabled: state/disabled-opacity
  collapse_button: "the tokens of nph-button secondary ghost compact"
ai_hints:
  - "Use nph-resizable for two or three neighbor contents whose space the person adjusts on a desktop screen; to show or hide a side area without resizing, use nph-sidebar."
  - "Put the panels as direct children of the group and name each panel a handle controls with a role that takes a name, such as section, and an aria-label."
  - "Set direction vertical for stacked panels; the group and its handle follow."
  - "Give the group a width, or a height when it is vertical: the panels share the length of the group."
  - "Give each panel a min-size and a max-size from the width of its content, in percent or in px, and a default-size when it should not start equal."
  - "Set collapse-label and expand-label, already localized, or hide-collapse-button; without them the button is not drawn."
  - "Read the new sizes from detail.sizes of nph-resize, store them, and give them back through sizes; the component keeps nothing."
  - "Do not put a text, an outline or a background on the group or on the handle: the panels take the surface where the group lives."
  - "For more than three panels, nest groups in the other direction."
accessibility:
  semantics: "Each handle is a separator that receives focus, with aria-orientation of its line, aria-valuenow, aria-valuemin and aria-valuemax as the percent of the main panel, an integer from 0 to 100, and aria-controls pointing to the main panel. The collapse button is the nph-button icon only, beside the separator and not inside it, because the children of a separator are presentational in ARIA 1.2. The grip is hidden from assistive technology. The group has no role of its own."
  accessible_name: "The handle takes the name of the panel it controls: its aria-label, or the elements its aria-labelledby names, never the whole text of the panel. The collapse button takes collapse-label while the panel is open and expand-label while it is collapsed, with aria-expanded and aria-controls to the panel."
  keyboard:
    - "Tab: the handle and the collapse button are separate stops, in document order; a disabled handle leaves the Tab order."
    - "The arrows on the handle axis (left and right, or up and down in a vertical group) move the handle 1 percent; the arrows of the other axis do nothing. The arrows follow the visual side in right-to-left text."
    - "Shift with an arrow moves the handle 10 percent."
    - "Enter collapses the main panel and, again, restores it, also with the collapse button off."
    - "Home takes the main panel to its minimum and End to its maximum."
    - "F6 is not used in v1: the browser circulates its own panes with it."
    - "On the collapse button, Enter or Space collapses and restores the panel, and the focus stays on the button."
  focus: "By keyboard, the handle line becomes a border of resizable/focus-border-width in focus/border, with no halo; it passes 3:1 over color/background and color/card in both schemes and every brand. On the collapse button the focus is the one of nph-button, with rounded corners. On collapse and restore, the focus stays on the piece used. A pointer press focuses the handle without showing the border."
  contrast: "The grip, in resizable/grip-foreground, passes 3:1 over color/background, color/card and color/muted in both schemes. The line at rest, in resizable/handle-color, does not reach 3:1 in the light scheme: the grip is what tells the handle can be dragged, so it shows in every state. In hover and dragging the line in resizable/handle-color-hover passes 3:1, and the grip icon passes 3:1 over its background while dragging. The disabled handle is exempt."
  color_alternative: "Dragging adds the resize cursor and the panels changing size to the colored grip box; hover adds the resize cursor to the stronger line; focus grows the line to a border of resizable/focus-border-width; disabled adds the default cursor to the opacity. With forced colors the line keeps the system colors."
invalid_combinations:
  - "A direction that is not horizontal or vertical — the group draws nothing and emits console.error in development."
  - "Fewer than two panels, or more than three — the group still renders and warns in development; nest groups for more."
  - "A panel a handle controls with no name — the handle has no name and the group warns in development."
  - "A size that is not a number, sizes that do not match the panels, a min-size above the max-size, or a group with no length on its axis — the group still renders and warns in development."
  - "No collapse-label or expand-label with the collapse button on — the button is not drawn and the group emits console.error in development."
  - "A handle in a collapsed variant, a second handle size or a mobile layout — they do not exist in v1."
relations:
  combines_with: [nph-button, nph-icon, nph-skeleton, nph-separator, nph-sidebar]
  parents: ["a desktop work area", "a panel of another nph-resizable, for nested groups"]
  children: ["the panels, with free content", "nph-resizable, nested in a panel in the other direction"]
  complements_block: []
  appears_in: []
anti_patterns:
  - "Hiding the grip and leaving the line alone: the line at rest does not show that it can be dragged."
  - "Putting an outline around the group, or giving a panel a background of its own."
  - "Using the group to show or hide a side area without resizing, where nph-sidebar is the choice."
  - "Using the group as a plain divider, where nph-separator is the choice."
  - "Using it on a mobile screen: stack the panels or turn them into tabs."
  - "Leaving the handle as the only way to resize, with no one-tap way out."
  - "Putting more than three panels in one group instead of nesting groups."
  - "Persisting the sizes inside the component instead of storing detail.sizes in the product."
sources:
  design_md: "design.md, the resizable/* tokens, color/border-strong, focus/border, state/disabled-opacity, control/height-compact, control/height-large and space/container-padding"
  decision: "P128 — API and semantics of nph-resizable, 17-11-2026"
  tests: "packages/web-components/src/components/nph-resizable/nph-resizable.test.ts and nph-resizable.docs.test.ts"
  usage_evidence: "none in code yet; the accepted frame shows a list and reading pane, a nested group and a collapsed panel with skeleton content"
  storybook: "packages/web-components/src/components/nph-resizable/nph-resizable.stories.ts and nph-resizable.docs.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-resizable documentation frame 5123:2641, root 5112:1850, set 5112:1849 and handle set 5099:172"
---

# nph-resizable

## Function

**The problem it solves:** lets the person give more room to one of two or three neighbor
contents by dragging, or moving by keyboard, the handle between them. It follows the WAI-ARIA
Window Splitter pattern. It is for a desktop work area, such as an editor with a preview or a
list with a reading pane, and it is out of mobile in v1.

**When to use:**

- In a desktop work area, for long sessions, when the person needs to adjust the space between
  neighbor contents.
- Horizontal for contents side by side; vertical for content over detail.
- Three panels when navigation, list and reading pane share the screen; for more panels, nest
  groups.
- Keep the collapse button on when a panel can get out of the way; turn it off only when the
  screen already offers another one-tap way to resize.
- Give each panel a minimum and a maximum from the width of its content.
- Store the chosen sizes from `nph-resize` and give them back through `sizes`.
- Offer a one-tap way out when the handle is the only way to resize.

**When NOT to use:**

- **To show or hide a side area without resizing** — use `nph-sidebar`.
- **To separate two contents without dragging** — use `nph-separator`.
- **On a mobile screen, below the tablet breakpoint** — stack the panels or turn them into
  tabs; v1 draws no handle there.
- **On a reading page or in a form.**
- **For more than three panels in one group** — nest groups.
- **Hiding the grip, putting an outline around the group or giving a panel a background.**

## Variants

| Variant | Values | Choose when |
|---|---|---|
| `direction` | `horizontal` (default), `vertical` | `horizontal` for contents side by side, with the vertical handle; `vertical` for content over detail, with the horizontal handle |
| Panels | two (default), three | Three when navigation, list and reading pane share the screen; for more, nest groups |
| Collapse button | on (default), off with `hide-collapse-button` | On whenever a panel can get out of the way; off only when the screen has another one-tap way to resize |

`direction` is the Figma property `direcao`; the panel count is the Figma property `paineis`; the
collapse button is the boolean `botão recolher`.

**By size and density:** `not_applicable`. The handle has one size, the width of the compact
button, and the group takes the size of its container.

**Do not combine with:** more than three panels in one group.

## States

| State | Token | What changes for the person |
|---|---|---|
| Default | `resizable/handle-color`, `resizable/handle-width`, `resizable/grip-foreground`, `resizable/grip-size` | A thin line with the grip and the collapse button; the grip shows that the handle can be dragged |
| Hover | `resizable/handle-color-hover` | The line gets stronger and the cursor becomes the resize cursor |
| Dragging | `resizable/handle-color-hover`, `resizable/grip-background-active`, `resizable/grip-foreground-active` | The grip box takes a background while the pointer drags |
| Focus | `resizable/focus-border-width`, `focus/border` | By keyboard, the line becomes a border with no halo, and nothing shifts |
| Disabled | `state/disabled-opacity` | The whole handle loses opacity, takes the default cursor, leaves the Tab order and its button is disabled |
| Collapsed | none: a size of the panel | The chevron flips and the panel across the handle takes the space |

**Feedback and focus:** hover only paints the line and shows the cursor; it does not move focus.
On a pointer press the handle receives focus and the border shows only by keyboard. The arrows move
the handle with the focus look only; the dragging look is of the pointer. Disabled wins over
hover, dragging and focus.

**Business rule the piece carries:**

- Each handle controls the panel at its start: the left panel in a horizontal group, the top panel
  in a vertical group, the right panel in right-to-left text. With three panels, the first handle
  controls the first panel and the second handle the second.
- The space a collapsed panel frees goes to the panel across the same handle, and the maximum of
  that panel yields while the collapse lasts.
- A handle moves the pair of panels it separates and keeps their sum, inside the limits of both.
- Dragging from a collapsed panel restores it as the handle moves; restoring takes the size before
  the collapse, or the default size, never less than the minimum.
- The collapse button and the double click do not reach a chosen size: the product offers a
  one-tap way out when the handle is the only way to resize.
- The component stores nothing: the product stores `detail.sizes` of `nph-resize` and gives it
  back through `sizes`.
- There is no animation, so there is nothing to reduce under reduced motion.
- Right-to-left text mirrors the horizontal group; the vertical group does not mirror.
- Below the tablet breakpoint the product stacks the panels or turns them into tabs.

**Domain error states:** none.

## Accessibility

| Criterion | Rule |
|---|---|
| Semantics | Each handle is a `separator` that receives focus, with `aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-controls` to the main panel. The collapse button sits beside it, not inside. The grip is `aria-hidden` |
| Accessible name | The handle takes the name of the panel it controls (`aria-label`, or the elements its `aria-labelledby` names); the collapse button takes `collapse-label` or `expand-label`, with `aria-expanded` |
| Keyboard | Arrows on the axis 1 percent; Shift with an arrow 10 percent; Enter collapses and restores; Home and End go to the minimum and the maximum; F6 is not used; the handle and the button are separate Tab stops |
| Focus | By keyboard, the line becomes a `resizable/focus-border-width` border in `focus/border`, no halo, no shift |
| Contrast | The grip passes 3:1 in both schemes; the line at rest does not in light, so the grip shows in every state; hover and dragging pass 3:1; disabled is exempt |
| Alternative to color | Cursor, line thickness and panel size back every color change; with forced colors the line keeps the system colors |
| Touch target | The handle column is `control/height-compact`, above 24 px, and on a coarse pointer an invisible extension takes the drag area to `control/height-large`; the collapse button is 28 px, a T4 exception of this handle |
| Alternative to dragging | The collapse button and the double click; the product offers a one-tap way out for a chosen size |
| Motion | There is no animation |

The panel a handle controls needs a role that takes a name and an `aria-label` or an
`aria-labelledby`: the handle takes that name, and a panel with no name leaves the handle with none.

## Relations

**Combines with:** `nph-button`, the collapse button, and `nph-icon`, the grip and the chevron;
`nph-skeleton` as panel content in the examples; `nph-separator` and `nph-sidebar`, which it does
not replace.

**What is the parent:** a desktop work area, or a panel of another `nph-resizable`.

**What is the child:** the panels, with free content, and an `nph-resizable` of the other
direction, nested in a panel.

**Which block this piece complements:** none.

**Appears in layouts:** none.

## Tokens, intent and AI hints

| Part | Token |
|---|---|
| Line | `resizable/handle-color`, `resizable/handle-color-hover`, `resizable/handle-width` |
| Focus line | `resizable/focus-border-width`, `focus/border` |
| Grip | `resizable/grip-foreground`, `resizable/grip-foreground-active`, `resizable/grip-background-active`, `resizable/grip-radius`, `resizable/grip-size` |
| Gap | `resizable/handle-gap` |
| Handle column and hit area | `control/height-compact`, `control/height-large` |
| Panel padding | `space/container-padding` |
| Disabled | `state/disabled-opacity` |

**Usage restrictions:** the sizes of the panels are not tokens: they belong to the product and
come in through `default-size`, `min-size`, `max-size`, `collapsed-size` and `sizes`. The group
takes the width, or the height when it is vertical, from its container. The panel has no
background of its own and the group has no outline.

**AI hints:**

- Use `nph-resizable` for two or three neighbor contents whose space the person adjusts on a
  desktop screen; to show or hide a side area without resizing, use `nph-sidebar`.
- Put the panels as direct children of the group, and name each panel a handle controls with a
  role that takes a name, such as `section`, and an `aria-label`.
- Set `direction="vertical"` for stacked panels.
- Give the group a width, or a height when it is vertical.
- Give each panel a `min-size` and a `max-size` from the width of its content, and a
  `default-size` when it should not start equal.
- Set `collapse-label` and `expand-label`, already localized, or `hide-collapse-button`.
- Read the new sizes from `detail.sizes` of `nph-resize`, store them, and give them back through
  `sizes`.
- Do not put an outline or a background on the group or on the handle.
- For more than three panels, nest groups in the other direction.

## Examples

**Recommended case:** a list and a reading pane side by side, in a horizontal group. The list is
a `section` with an `aria-label`, `default-size="35"`, `min-size="20"` and its own
`collapse-label` and `expand-label`; the group stores `detail.sizes` and gives it back through
`sizes`.

**Alternative case:** a group nested in a panel: the right panel of a horizontal group takes a
vertical group, an editor over a console. A third case is the collapsed panel: the left panel has
its collapsed size, the chevron points away and the button restores it.

## Anti-patterns

- **Do not hide the grip and leave the line alone** — the line at rest does not show that it can
  be dragged.
- **Do not put an outline around the group or give a panel a background** — the panel takes the
  surface where the group lives.
- **Do not use it to show or hide a side area** — use `nph-sidebar`.
- **Do not use it as a plain divider** — use `nph-separator`.
- **Do not use it on a mobile screen** — stack the panels or turn them into tabs.
- **Do not leave the handle as the only way to resize** — offer a one-tap way out.
- **Do not put more than three panels in one group** — nest groups.
- **Do not persist the sizes inside the component** — store `detail.sizes` in the product.

## Sources and decisions

- **The repository `design.md`:** the `resizable/*` tokens, `color/border-strong`,
  `focus/border`, `state/disabled-opacity`, `control/height-compact`, `control/height-large` and
  `space/container-padding`.
- **The decision that originated it:** P128, of 17-11-2026.
- **Tests:** `packages/web-components/src/components/nph-resizable/nph-resizable.test.ts` and
  `nph-resizable.docs.test.ts`.
- **Usage evidence:** none in code yet. The accepted frame shows a list and reading pane, a nested
  group and a collapsed panel.
- **Storybook:** `packages/web-components/src/components/nph-resizable/nph-resizable.stories.ts` and
  `nph-resizable.docs.stories.ts`.
- **Figma:** the documentation frame `5123:2641`, the root `5112:1850`, the set `5112:1849` and
  the handle set `5099:172` in `DS-IA-NEPHOS 5.0`.
