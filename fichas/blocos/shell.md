---
piece: shell
level: block
status: active
solves: >-
  Gives every working screen of the product the same frame: a floating side menu, the Top bar in an
  area of layout/header-height, a content area that scrolls on its own and the Footer action bar at
  the bottom of the column, over the page background color/background-sunken. The menu has four
  modes (open, collapsed, mobile drawer, top only), the frame two states (ready, loading) and three
  screens (wide, medium, phone). The frame stays the same between screens; the content is a slot.
use_when:
  - "On every working screen of the product with the product navigation: list, form, detail and dashboard."
  - "With the open menu as the default on working screens; with the collapsed menu when the screen needs width, such as a table with many columns."
  - "With the menu top only for someone who uses a screen of the product without navigating it, such as a guest who only signs."
  - "With the action bar on in a form, so save and send stay in view without scrolling; off on a screen with no save or send action."
do_not_use_when:
  - "For a full-page error: it has its own layout."
  - "For a screen without the product navigation, such as the login."
  - "For the content of the screen: it goes in the slot, with the Page header, the Form section and the other blocks."
  - "For an AI side panel on the right: it comes later as an optional area of the Shell (Pend. 4, not part of DSA-201)."
  - "For the empty, no permission and error states of a screen: they are not states of the Shell. The frame stays and the content shows the Empty and loading states block or nph-empty."
api:
  menu:
    type: "open | collapsed | mobile | top-only"
    required: false
    default: "empty: the default of the screen"
    reflects: true
    constraint: >-
      The menu mode, the Figma `menu` (`aberto`, `recolhido`, `móvel`, `só topo`). Empty takes the default of the
      screen: open on the wide screen, collapsed on the medium and the phone screens. open and collapsed
      put nph-sidebar in the modes expanded and collapsed; mobile opens it as the drawer over
      sidebar/scrim; top-only hides the side menu. On the phone both open and collapsed are the closed
      drawer (nph-sidebar mode mobile, open false) and mobile is the open drawer (open true), the
      mapping of DP-SH15. The collapse button of the menu and the close of the drawer change the value
      and fire nph-menu-change, so the page keeps it. A value outside the list draws nothing and emits
      console.error in development.
  screen:
    type: "wide | medium | phone"
    required: false
    default: "empty: follows the window"
    reflects: true
    constraint: >-
      The screen, the Figma `tela`. Empty follows the window: phone below 768 px (design.md md), medium
      from 768 px, wide from 1024 px (lg). A page sets it only to force a screen, as the stories do.
      The Shell tells the Top bar phone below 768 px. A value outside the list draws nothing and
      emits console.error in development.
  loading:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The Figma `estado=carregando`. It sets loading on nph-sidebar and aria-busy on the content area;
      the top and the action bar stay the same. The skeleton inside the slot is the page's. A page that
      slots the Empty and loading states block in its loading state leaves this off, because that block
      carries its own aria-busy and status region (the choice the Shell records, DSA-201).
  skip-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the skip to content link (DP-SH8, provisional), already localized, such as Skip to
      content. The block writes no word of its own: with no skip-label the link is not drawn and the
      block emits console.error in development, once while it lasts.
  slot-menu:
    type: "slot menu"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-sidebar, with its label (the name of the navigation region), the items and the labels of
      its buttons. The Shell writes mode, open, loading, background (neutral) and hide-corner-button on
      it: the page does not set them. Not drawn in top-only.
  slot-top:
    type: "slot top"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-top-bar. The Shell writes phone and menu-open on it. The area is the banner of the page and
      has layout/header-height, with the bar centered. The entity selector inside it shows the page
      background (DP-SH12).
  slot-default:
    type: "slot default"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The content of the screen: the Page header and the pieces of the screen. It scrolls on its own.
      A short description under the title is the subtitle slot of the Page header.
  slot-actions:
    type: "slot actions"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-footer-action-bar, the Figma boolean `barra de ações`. The bar is on when the slot holds an
      element and off otherwise, and the area takes no room while empty. The Shell writes
      background card on it. On the phone it makes the buttons large, control/height-large (DP-SH14).
  nph-menu-change:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the menu mode changed because of the collapse button of the menu, the menu button of the
      narrow top or the close of the drawer; bubbles and is composed, detail { menu }. Setting menu from
      code fires nothing.
  changeRoute:
    type: "method"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      changeRoute(title) sets document.title and calls focusTitle() of the Page header in the content,
      so the screen reader reads the new title (DP-SH10, provisional). It adds no live region of its own.
      An empty title leaves document.title alone.
  focusMain:
    type: "method"
    required: false
    default: "none"
    reflects: false
    constraint: "Moves the focus to the main region: the target of the skip link."
variants:
  menu:
    axis: appearance
    choose_when: "open by default on working screens; collapsed when the screen needs width; mobile is the drawer, opened by the menu button of the narrow top; top-only for a guest who uses a screen without navigating."
    do_not_combine_with:
      - "a brand background menu: the Shell uses the neutral nph-sidebar, floating."
      - "the `Todas as Aplicações` corner button of nph-sidebar: the applications are in the grid of the top."
  screen:
    axis: appearance
    choose_when: "wide from 1024 px, medium from 768 to 1023 px with the collapsed menu as the default, phone below 768 px with the drawer closed or open."
    do_not_combine_with:
      - "nph-sidebar in the collapsed mode on the phone: use the mobile mode, as the Shell does."
  state:
    axis: state
    choose_when: "ready by default; loading while the screen arrives."
    do_not_combine_with: []
states:
  ready:
    token: "color/background-sunken, layout/margin-*, shell/content-padding-block, shell/region-gap, layout/gutter, layout/header-height, layout/max-app"
    changes_for_user: "The frame shows the menu, the top, the content and the action bar."
  loading:
    token: "the tokens of nph-sidebar (loading) and nph-skeleton, by instance"
    changes_for_user: "The menu shows its skeleton rows and the content area is aria-busy; the top and the action bar stay the same."
  focus-skip-link:
    token: "focus/border, focus/halo, focus/ring-width, radius/control, color/card, color/foreground, text/label-md"
    changes_for_user: "The skip to content link appears at the start edge of the frame when it takes the focus, and hides again when the focus leaves."
business_rules:
  - "The frame stays the same between screens; only the content changes. Empty, no permission and error are not states of the Shell."
  - "The regions: the menu is the navigation region, named by nph-sidebar; the top is the banner; the content and the action bar are the main region."
  - "The content scrolls in its own area; the menu, the top and the action bar stay in place. The action bar sits below the scrolling area, so it never covers a focused field and needs no scroll-padding."
  - "Above layout/max-app the side menu stays at the start edge and the column beside it stops at that width and is centered in the space left (DP-SH18, provisional)."
  - "The edges: layout/margin-default with a side menu from 768 px, layout/margin-wide on a top-only page from 1280 px, layout/margin-compact below 768 px; shell/content-padding-block at the top and the bottom (compact below 768 px); layout/gutter between the menu and the column and shell/region-gap between the top, the content and the action bar (DP-SH11)."
  - "The Shell owns mode, open, loading, background and hide-corner-button of nph-sidebar, phone and menu-open of nph-top-bar, and background of nph-footer-action-bar: the page does not set them."
  - "The drawer is the modal dialog of nph-sidebar: the focus goes in, Tab is trapped, Esc, the X or a click on the dim background close it, and the focus returns to the menu button of the Top bar."
  - "The block imports no other block: the page imports the Top bar and the Footer action bar it slots."
  - "The block writes no word: the skip label and every text come already localized from the screen."
domain_errors: []
tokens:
  page_background: color/background-sunken
  edges_with_side_menu: layout/margin-default
  edges_top_only_wide: layout/margin-wide
  edges_phone: layout/margin-compact
  top_and_bottom_edges: shell/content-padding-block
  top_and_bottom_edges_phone: shell/content-padding-block-compact
  between_menu_and_column: layout/gutter
  between_areas: shell/region-gap
  top_area_height: layout/header-height
  maximum_width: layout/max-app
  skip_link_surface: color/card
  skip_link_text: text/label-md
  skip_link_focus: focus/border
  skip_link_halo: focus/halo
  skip_link_ring_width: focus/ring-width
  skip_link_radius: radius/control
  selector_background_in_top: color/background-sunken
  phone_action_height: control/height-large
ai_hints:
  - "Use nph-shell as the frame of every working screen: put the nph-sidebar in the menu slot, the nph-top-bar in the top slot, the content in the default slot and the nph-footer-action-bar in the actions slot."
  - "Give nph-shell the height of the window through its parent; the Shell fills the height it gets."
  - "Set skip-label, and listen to nph-menu-change to keep the menu mode. Do not set mode, open or loading on the nph-sidebar, or phone on the nph-top-bar: the Shell owns them."
  - "Turn the action bar off by not slotting it, and turn loading on with the loading attribute of the Shell, with the skeleton as the content."
  - "On a route change call changeRoute with the new page title."
accessibility:
  semantics: "The nph-sidebar is the navigation region, with a name; the top area is the banner; the content and the action bar are the main region. The block draws no other role and no live region."
  accessible_name: "The navigation is named by the label of nph-sidebar. The skip link is named by skip-label."
  keyboard:
    - "Tab follows the visual order: the skip link, the menu, the top, the content, the action bar."
    - "On the phone, with the drawer closed: the skip link, the menu button and the account trigger of the narrow top, the content and the action bar."
    - "The skip link moves the focus to the main region; Enter on it never changes the address."
    - "The collapse button toggles open and collapsed, and the focus stays on the button."
    - "The open drawer traps the focus; Esc, the X or a click on the dim background close it and the focus returns to the menu button of the narrow top."
  focus: "Each piece shows its own focus ring. The content area takes the room of the focus border and halo on each edge, so no ring of a piece is clipped by the scroll. The main region takes the focus by script only, with no ring of its own."
  contrast: "The texts come from the pieces (nph-sidebar, Top bar, Page header and the content) and pass 4.5:1 in both themes; the Shell changes the color of no text. The skip link uses color/foreground on color/card."
  color_alternative: "In the open menu the current item has a filled icon and a heavier weight besides the color; in the collapsed menu a background and a filled icon (nph-sidebar-item, nph-sidebar-rail-button)."
invalid_combinations:
  - "Turning on the `Todas as Aplicações` corner button of nph-sidebar."
  - "A brand background menu in the Shell."
  - "Turning off the action bar in a form."
  - "nph-sidebar in the collapsed mode on the phone."
  - "A menu or screen outside the lists: it draws nothing and emits console.error in development."
relations:
  combines_with: [nph-sidebar, nph-skeleton, nph-empty, nph-notification]
  parents: []
  children: [nph-sidebar, nph-skeleton, nph-empty, nph-notification]
  complements_block: []
  appears_in: []
  requires:
    - "nph-sidebar as the side menu, except in top-only"
    - "the Top bar block for the top"
    - "the Footer action bar block for the action bar, when it is on"
    - "the Page header and the Form section blocks are the usual content of the slot, not a requirement of the frame"
  acceptable_variations:
    - "the menu mode: open, collapsed, mobile drawer or top only"
    - "the screen: wide, medium or phone"
    - "the loading state"
    - "the action bar on or off"
    - "the short description under the title on or off"
    - "the content of the slot"
  layout_context: "Every working screen with the product navigation: list, form, detail and dashboard. Not the full-page error, which has its own layout, and not screens without the product navigation, such as the login."
  composition_goal: "Keep the menu, the top and the action bar in place and let the content of the screen scroll between them."
anti_patterns:
  - "Turning on the `Todas as Aplicações` button in the menu: the applications grid is in the top."
  - "Using the brand background menu in the Shell: use the neutral nph-sidebar, floating over the page background."
  - "Turning off the action bar in a form."
  - "Setting mode, open or loading on the nph-sidebar from the page: the Shell owns them."
  - "Putting the empty, no permission or error state in the Shell: they belong to the content."
sources:
  design_md: "design.md, section 9, color/background-sunken, layout/margin-default, layout/margin-wide, layout/margin-compact, layout/gutter, layout/header-height, layout/max-app, layout/sidebar-expanded, layout/sidebar-collapsed, control/height-large and the breakpoints md and lg"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-08, task DSA-201; pending decisions DP-SH8 to DP-SH18"
  tests: "packages/web-components/src/blocs/nph-shell/nph-shell.test.ts"
  usage_evidence: "Sketch by the design owner in the Nephos file `UuhW1qPkdkdQ6IAjOsxOua`, node `8119:21492` (screen `Enviar documento`): nph-sidebar, a top bar, a title, a form card and the action bar"
  storybook: "packages/web-components/src/blocs/nph-shell/nph-shell.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:13, Root 2819:7724, documentation 2823:14049, Annex 2823:23475 and COMPONENT_SET 2819:10121"
---
# shell
The element is `nph-shell`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other. The Shell
is the recurring spatial structure of a screen that `README.md` (Taxonomy) calls a layout; until the
verifier knows that level it keeps the block path, as DSA-200 does (DP-SH17).
## Function
**The problem it solves:** every working screen of the product needs the same frame, so the person finds
the menu, the top and the actions in the same place and only the content changes.
**When to use:**
- On every working screen with the product navigation: list, form, detail and dashboard.
- With the open menu as the default; with the collapsed menu when the screen needs width.
- With top only for someone who uses a screen without navigating it.
- With the action bar on in a form; off on a screen with no save or send action.
**When NOT to use:**
- For a full-page error, which has its own layout, or a screen without the product navigation, such as the login.
- For the content of the screen: it goes in the slot.
- For an AI side panel on the right: it comes later, as an optional area (Pend. 4).
- For empty, no permission and error: the content shows them, the frame stays.
## Variants
**By appearance:** the menu mode (open, collapsed, mobile, top only) and the screen (wide, medium, phone).
**By size:** `not_applicable`; the frame fills the height its parent gives it.
**By density:** `not_applicable`.
**Choose this variant when:** open on a working screen; collapsed when the content needs width; mobile is the
drawer on a window below 768 px, opened by the menu button; top only for a guest. Medium from 768 to 1023 px
with the collapsed menu as the default; phone below 768 px.
**Do not combine with:** a brand background menu, the `Todas as Aplicações` corner button, or nph-sidebar in the
collapsed mode on the phone.
**The names of the phone variants (DP-SH15, provisional):** the code keeps one property for the menu and one for
the screen, as Figma does. On the phone, `collapsed` (and `open`) is the closed drawer and `mobile` the open
drawer; in both nph-sidebar is in the mode `mobile`, with `open` false or true. The Figma variants
`menu=recolhido, tela=celular` and `menu=móvel, tela=celular` map to them.
## States
| State | Token | What changes for the person |
|---|---|---|
| Ready | `color/background-sunken`, `layout/margin-*`, `layout/gutter`, `layout/header-height`, `layout/max-app` | The menu, the top, the content and the action bar |
| Loading | the tokens of `nph-sidebar` and `nph-skeleton`, by instance | The menu shows its skeleton rows and the content area is `aria-busy`; the top and the action bar stay the same |
| Skip link in focus | `focus/border`, `focus/halo`, `focus/ring-width`, `color/card` | The link appears at the start edge when it takes the focus |
**Feedback and focus:** hover, focus, disabled and loading of each control belong to the pieces. The frame has no
disabled state (T11); the rule applies to the pieces inside it.
**Business rule the piece carries:**
- The regions are the navigation (named), the banner and the main region.
- The content scrolls on its own; the menu, the top and the action bar stay in place.
- The Shell owns `mode`, `open`, `loading`, `background` and `hide-corner-button` of `nph-sidebar`, `phone` and
  `menu-open` of `nph-top-bar` and `background` of `nph-footer-action-bar`.
- The block imports no other block and writes no word.
**Domain error states:** none; empty, no permission and error are states of the content.
**Provisional decisions:** DP-SH8 to DP-SH18 in the task DSA-201. The code follows the recommended or the drawn
behavior until the deciders answer; a change goes back to this spec.
- **DP-SH8, skip link:** a link visible only on focus, the first focusable item of the page, that moves the focus to
  the main region; its text is `skip-label`.
- **DP-SH9, loading to ready:** the code draws no title line while loading and the demo content reserves the height
  of the Page header title, so the card does not move.
- **DP-SH10, route change:** `changeRoute(title)` sets `document.title` and calls `focusTitle()` of the Page header;
  no live region.
- **DP-SH11, vertical gaps:** decided by the design owner, option 3: `shell/region-gap`, on `core/space/600` (24),
  between the top, the content and the action bar and between the page header and the card. `layout/gutter` stays
  only between the menu and the column.
- **DP-SH12, entity selector:** inside the top area the Shell redefines `--nph-select-background` to
  `color/background-sunken`, the way `nph-sidebar` redefines the tokens of what it holds, with no new token. The Top
  bar on its own page keeps `select/background`.
- **DP-SH13, selector in the drawer:** the drawer draws no entity selector yet (it needs a place in `nph-sidebar`), so
  on the phone the screen has no way to change the entity, and the notifications and the apps have no place either.
- **DP-SH14, action bar on the phone:** the Footer action bar stacks by itself when its row does not fit; the Shell
  redefines `--nph-control-height-default` to `control/height-large` in the actions area, so its buttons are large.
  `Fundo=card` on every Shell screen, because the page background is `color/background-sunken` and the divider
  background would paint a `color/background` strip; `footer-action-bar.md` keeps card for the cards of a form, and
  this is the use in the Shell.
- **DP-SH15, phone variants:** as above.
- **DP-SH16, skeleton over the sunken background:** no skeleton title line straight on the page background.
- **DP-SH17, level:** the spec stays in `fichas/blocos/`.
- **DP-SH18, above 1440:** as in the business rules.
**Placement of the action bar:** in the Shell the bar sits below the scrolling area, outside it, so it never covers a
focused field. `footer-action-bar.md` places it sticky at the bottom of a scroll container with a bottom
scroll-padding (F-PD4); both placements keep the drawing. The bar sits outside the form element of the slot: the
screen wires Save and Send to its form, for example through the `form` attribute of the button, and handles Enter
itself (F-PD10).
**Unconfirmed in code:** the width of the top-only page on the phone is outside the drawn matrix; the top bar then
keeps its menu button, which opens nothing, so the page leaves `menu-label` out of the Top bar.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | `nph-sidebar` is the navigation; the top area is the banner (`role="banner"`); the content and the action bar are in the `main` region |
| Accessible name | The navigation by the `label` of `nph-sidebar`; the skip link by `skip-label`; in the collapsed menu each item by its `aria-label` |
| Keyboard and focus | Tab: skip link, menu, top, content, action bar; the drawer traps the focus; Esc, the X or the dim background close it and the focus returns to the menu button |
| Contrast | From the pieces, 4.5:1 or more in both themes; the Shell changes no text color |
| Alternative to color | The current item has a filled icon and a heavier weight; in the collapsed menu a background and a filled icon |
| Touch target | The Shell reduces no target; on the phone the buttons of the action bar and the menu button are 44 px |
| Announcement | None; the content area is `aria-busy` while loading, and `nph-skeleton` is decorative |
**Scroll and focus:** the content area takes the room of the focus border and halo on each edge and gives it back with
a negative margin, so a ring at the edge is not clipped and the content stays aligned with the column.
## Relations
**Combines with:** `nph-sidebar`, `nph-skeleton`, `nph-empty`, `nph-notification`.
**What is the parent:** none; it is the outermost frame of the screen.
**What is the child:** `nph-sidebar` (menu), the Top bar block (top), the content, and the Footer action bar block
(actions).
**Which block this piece complements:** none.
**Appears in the layouts:** none; it is itself the L1 Shell layout.
**Requires:** `nph-sidebar` for the menu, except in top only; the Top bar block for the top; the Footer action bar
block for the action bar, when it is on.
**Acceptable variations:** the menu mode; the screen; the loading state; the action bar on or off; the short
description on or off; the content of the slot.
**Layout context:** every working screen with the product navigation: list, form, detail and dashboard; not the
full-page error and not the login.
**Composition goal:** keep the menu, the top and the action bar in place and let the content scroll between them.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Page background | `color/background-sunken` |
| Edges with a side menu, from 768 px | `layout/margin-default` |
| Side edges of a top-only page, from 1280 px | `layout/margin-wide` |
| Edges below 768 px | `layout/margin-compact` |
| Top and bottom edges; below 768 px | `shell/content-padding-block`; `shell/content-padding-block-compact` |
| Between the menu and the content | `layout/gutter` |
| Between the top, the content and the action bar; between the page header and the card | `shell/region-gap` |
| Height of the top area | `layout/header-height` |
| Maximum width of the column | `layout/max-app` |
| Menu width, open and collapsed | `layout/sidebar-expanded`, `layout/sidebar-collapsed`, by `nph-sidebar` |
| Skip link | `color/card`, `color/foreground`, `text/label-md`, `space/inline`, `space/inline-tight`, `radius/control`, `focus/border`, `focus/halo`, `focus/ring-width`, `border/width` |
| Buttons of the action bar on the phone | `control/height-large` |
**Usage restrictions:** the block's token layer is `shell/region-gap`, `shell/content-padding-block` and
`shell/content-padding-block-compact`, created by the design owner (B1 and DP-SH11, rule T9); it creates no other.
`color/background-sunken` is the new semantic token of this task. It redefines two existing custom properties inside its own areas
(`--nph-select-background` in the top, `--nph-control-height-default` in the actions area). The pieces bring their own
tokens by instance.
**AI hints:**
- One piece in each slot; the content in the default slot.
- Give the Shell the height of the window through its parent.
- Set `skip-label` and listen to `nph-menu-change`; do not set what the Shell owns.
- Turn the action bar off by not slotting it.
- Call `changeRoute` on a route change.
## Examples
**Recommended case:** a form, with the open menu, the content in a card and the action bar at the bottom.
**Alternative case:** a screen without a save action, with the collapsed menu and the action bar off; or the phone
screen with the drawer opened by the menu button of the narrow top over the dim background.
## Anti-patterns
- **Do not turn on the `Todas as Aplicações` button in the menu** — the applications grid is in the top.
- **Do not use the brand background menu** — use the neutral `nph-sidebar`, floating over the page background.
- **Do not turn off the action bar in a form** — keep it on, at the bottom of the column.
- **Do not set `mode`, `open` or `loading` on the `nph-sidebar` from the page** — the Shell owns them.
- **Do not put empty, no permission or error in the Shell** — they belong to the content.
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-08
  (task DSA-201); DP-SH8 to DP-SH18 pending.
- **Tests:** `packages/web-components/src/blocs/nph-shell/nph-shell.test.ts`.
- **Usage evidence:** the sketch `8119:21492` in the Nephos file.
- **Storybook:** `packages/web-components/src/blocs/nph-shell/nph-shell.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:13`, Root `2819:7724`, documentation `2823:14049`, Annex
  `2823:23475`, set `2819:10121`.
