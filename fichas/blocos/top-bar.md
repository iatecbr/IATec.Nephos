---
piece: top-bar
level: block
status: active
solves: >-
  Puts, in one strip at the top of the content of a signed-in screen, the breadcrumb of the page
  and the global controls: the entity selector, the notifications button, the apps button and the
  account trigger. On the phone screen it holds the menu button, the page title and the account
  trigger. The bar only lays out and triggers; each panel belongs to another block.
use_when:
  - "At the top of the content of every signed-in screen, above the page header, so the person knows where the page is."
  - "In a product inside a suite, where the person switches entity, reads notifications, opens the apps menu and reaches the account from any screen."
  - "When the bar owns the breadcrumb of the page: the page header does not repeat it."
  - "On the phone screen, below 768 px of window, with the menu button that opens the drawer of the Shell."
do_not_use_when:
  - "For the account panel: it is the User menu block, opened by the account trigger."
  - "For the apps panel: it is the App launcher block, opened by the apps button."
  - "For the side menu and its drawer: they belong to the Shell, with nph-sidebar."
  - "For the title and the actions of the page: use the page header block, which sits below the bar and has no breadcrumb."
  - "For the search, filters and create action of a list: use nph-toolbar."
api:
  phone:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      The phone screen: the menu button, the page title and the account trigger are drawn, and the
      breadcrumb, the entity selector, the notifications and the apps are not drawn, so they leave
      the Tab order. The Shell sets it below 768 px of window (design.md md), the width where its
      side menu becomes a drawer; the block does not read the window, because the strip is 616 px
      at 768 and a measure of the container could not tell the medium screen from the phone.
      Reflects because the internal CSS selects the screen by it.
  page-title:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the phone screen, already localized: the last level of the breadcrumb. Plain
      text in text/heading-xs, cut on one line with an ellipsis. It is not a heading: the page
      header keeps the one h1. Empty, nothing is drawn. Not read on the wide and medium screens.
  menu-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The accessible name and the tooltip of the menu button of the phone screen, already
      localized, such as Open menu. The block writes no word of its own. A menu button with no
      name is not drawn and emits console.error in development, once while it lasts.
  menu-open:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Whether the drawer the menu button opens is open. It is the aria-expanded of the menu button.
      The Shell sets it; the block never changes it.
  slot-breadcrumb:
    type: "slot breadcrumb"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-breadcrumb, with the levels already localized, a label and, on a collapsed trail, an
      ellipsis-label. One line, it never wraps. On the wide screen the page collapses it when the
      path does not fit; nph-breadcrumb does not collapse by itself (DP-TB1, DP-TB2).
  slot-entity:
    type: "slot entity"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-select, size default, with start icon and icon globe, and a label that names it for
      the screen reader and is never visible. It keeps layout/input-width and, on the medium
      screen, takes the space left, the entity name cut by the select (DP-TB8).
  slot-notifications:
    type: "slot notifications"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One icon-only nph-button, secondary ghost, size default, icon bell, with a label that is its
      accessible name and its tooltip. With a panel, aria-haspopup and aria-expanded come from the
      panel (DP-TB5, DP-TB11). No dot and no counter (DP-TB3).
  slot-apps:
    type: "slot apps"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One icon-only nph-button, secondary ghost, size default, icon grid-2, with a label. It is
      the trigger of the App launcher block, in the same root as the panel.
  slot-account:
    type: "slot account"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      A native button around an nph-avatar size md with no photo and aria-hidden, with an
      aria-label such as Account of Maria, and the nph-dropdown-menu (align end) that it opens, both
      in this slot and in the same root, because for looks the trigger up in that root. nph-avatar
      is not a button. The bar takes away the look of the button, draws the ring of nph-button on
      keyboard focus, and gives it a 44 px touch area on the phone screen (DP-TB12).
  nph-top-bar-menu:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires when the menu button of the phone screen is activated; bubbles and is composed, with no
      detail. The Shell opens its drawer and sets menu-open.
  focusMenuButton:
    type: "method"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Moves the focus to the menu button, for the Shell to call when the drawer closes. The block
      never calls it.
variants:
  screen:
    axis: appearance
    choose_when: "Wide and medium, the same layout, below the window width of 768 px set by the Shell; phone, with phone set, below it. The medium screen is the wide one with the selector narrower."
    do_not_combine_with:
      - "the entity selector, the notifications or the apps on the phone screen: they are not drawn."
  breadcrumb:
    axis: appearance
    choose_when: "The page chooses the depth: 2, 3 or 4 levels, or collapsed on the wide screen when the path does not fit; the last as the title on the phone."
    do_not_combine_with: []
states:
  default:
    token: "space/inline between the parts; the pieces bring their own tokens"
    changes_for_user: "The bar does not change with interaction: hover, focus, open, disabled and loading belong to the pieces in the slots."
  focus-account:
    token: "focus/border, focus/halo, focus/ring-width, focus/border-radius-control, focus/radius-control-with-border"
    changes_for_user: "The account trigger draws the ring of nph-button around a box of radius/control, with the keyboard only."
business_rules:
  - "The order never changes: breadcrumb, flexible space, entity selector, notifications, apps, account; on the phone, menu button, title, account."
  - "Only the flexible space grows or shrinks on the wide screen; the controls keep their size and order with the side menu open (strip 1072) or closed (strip 1252)."
  - "The breadcrumb stays on one line and never wraps."
  - "The bar draws no landmark and no role: in the Shell it sits in the top area, which is the banner of the page. The breadcrumb is a named nav."
  - "The bar owns the breadcrumb: the page header has none."
  - "Each panel opens in the same root as its trigger, outside the bar. A panel is never drawn inside the bar."
  - "The bar writes no word: the labels, the title and every text come already localized from the screen."
  - "The bar has no background and no outline: it sits on the background of the top area of the Shell, which has layout/header-height and centers the bar."
domain_errors: []
tokens:
  between_parts: space/inline
  entity_selector_width: layout/input-width
  phone_title: text/heading-xs
  phone_title_color: color/foreground
  phone_touch_area: control/height-large
  account_focus_border: focus/border
  account_focus_halo: focus/halo
  account_focus_ring_width: focus/ring-width
  account_box_radius: radius/control
ai_hints:
  - "Use nph-top-bar at the top of the content of every signed-in screen; put each piece in its slot and keep the account button and its menu in the account slot."
  - "Set phone from a media query on the window, below 768 px, and set page-title and menu-label; listen to nph-top-bar-menu to open the drawer."
  - "Give a label to the notifications button, the apps button and the entity selector: none has a visible label."
  - "Do not draw a panel inside the bar: the account panel is the User menu block and the apps panel is the App launcher block."
  - "Do not put a breadcrumb in the page header: the bar owns it."
accessibility:
  semantics: "The bar has no role and no landmark; in the Shell its area is the banner. The breadcrumb is a nav with a name. The account trigger is a native button with aria-haspopup=menu and aria-expanded, written by the nph-dropdown-menu."
  accessible_name: "The buttons and the selector have no visible label, so the label is required: on the buttons it is the name and the tooltip, on the selector the name only. The account trigger is named Account of the person. The menu button is named by menu-label."
  keyboard:
    - "Tab, wide and medium: the breadcrumb links, the selector, the notifications, the apps and the account trigger. The current page is text and takes no focus."
    - "Tab, phone: the menu button and the account trigger."
    - "Enter and Space activate a button or a link; Esc closes the open menu, panel or list and returns the focus to the trigger."
  focus: "The block moves no focus. The account trigger draws the ring of nph-button, keyboard only. On the phone, the Shell calls focusMenuButton() when the drawer closes."
  contrast: "Breadcrumb link 8.1:1 light and 10.0:1 dark; current page 21.0:1 and 14.2:1; selector value 21.0:1 and 14.2:1; button icons 19.2 and 14.2; avatar icon 7.6 and 6.3, measured in Figma. The top and side border of the selector measures 1.7:1 light and 1.6:1 dark, and its bottom line passes 3:1. The focus ring, hover, open, disabled and loading were not measured."
  color_alternative: "The current page is text, never a link; no state is told by color alone."
invalid_combinations:
  - "The avatar before the selector."
  - "A second breadcrumb in the page header below the bar."
  - "A panel drawn inside the bar."
  - "On the wide screen, the entity selector stretched to fill the flexible space."
  - "An icon-only button or a selector with no label."
  - "A menu button with no menu-label: it is not drawn and emits console.error in development."
relations:
  combines_with: [nph-breadcrumb, nph-select, nph-button, nph-avatar, nph-icon, nph-dropdown-menu, nph-popover, nph-tooltip, nph-skeleton]
  parents: ["the top area of the Shell"]
  children: [nph-breadcrumb, nph-select, nph-button, nph-avatar, nph-dropdown-menu]
  complements_block: []
  appears_in: []
  requires:
    - "nph-breadcrumb as the breadcrumb"
    - "nph-select as the entity selector"
    - "icon-only nph-button for the notifications and the apps"
    - "nph-avatar inside a native button as the account trigger"
    - "on the phone, an icon-only nph-button for the menu, the title as text and the account trigger"
    - "a trigger with an id in the same DOM root as each panel, because for looks the trigger up in that root"
    - "nph-icon for globe, bell, grid-2 and bars"
  acceptable_variations:
    - "the screen, wide, medium or phone"
    - "the depth of the breadcrumb, chosen by the page: 2, 3 or 4 levels or collapsed on the wide screen; the last as the title on the phone"
    - "the width of the bar with the side menu open or closed, absorbed by the flexible space"
    - "in every variation the order of the parts stays"
  layout_context: "L1 Shell, in the top area of the signed-in screen, which has layout/header-height and centers the bar; the side menu sits beside it and the page header block (DSA-133) below it. The App launcher block opens from the apps button of the bar."
  composition_goal: "Give every signed-in screen a fixed strip with the breadcrumb and the global actions, so the person knows where the page is and reaches the entity, the notifications, the apps and the account from one place."
anti_patterns:
  - "Putting the avatar before the selector."
  - "Repeating the breadcrumb in the page header."
  - "Drawing a panel inside the bar."
  - "Stretching the entity selector to fill the free space on the wide screen."
  - "Leaving an icon-only button or the selector with no label."
  - "Giving the bar a background, a border or a token of its own."
sources:
  design_md: "design.md, A2, A24, section 9, layout/header-height, layout/input-width, space/inline, text/heading-xs, color/foreground, control/height-large, focus/border, focus/halo and select/border-bottom"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-08, task DSA-194; pending decisions DP-TB1 to DP-TB12"
  tests: "packages/web-components/src/blocs/nph-top-bar/nph-top-bar.test.ts"
  usage_evidence: "Signature prototype `ZvznRQvsmolyCbpKvi1VPs`: screens E1b, G0, E5c and CF1 draw the top bar"
  storybook: "packages/web-components/src/blocs/nph-top-bar/nph-top-bar.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:9, documentation 2248:15374, Annex 2248:15380 and COMPONENT_SET 1046:1449"
---
# top-bar
The element is `nph-top-bar`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** every signed-in screen needs one place at the top of the content that says
where the page is and reaches the global controls.
**When to use:**
- At the top of the content of every signed-in screen, above the page header.
- In a product inside a suite, where the person switches entity, reads notifications, opens the apps
  menu and reaches the account.
- When the bar owns the breadcrumb of the page.
- On the phone screen, with the menu button of the Shell drawer.
**When NOT to use:**
- For the account panel: the User menu block.
- For the apps panel: the App launcher block.
- For the side menu and its drawer: the Shell.
- For the title and the actions of the page: the page header block.
## Variants
**By appearance:** the screen (wide, medium, phone) and the depth of the breadcrumb.
**By size:** `not_applicable`; the bar follows the height of its controls, 38 px on the wide and
medium screens and 44 px on the phone.
**By density:** `not_applicable`.
**Choose this variant when:** wide or medium on a window of 768 px or more, where the medium screen is
the wide one with the selector narrower; phone below 768 px. The Shell sets `phone`.
**Do not combine with:** the selector, the notifications or the apps on the phone screen.
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `space/inline` | The bar does not change with interaction |
| Account trigger in focus | `focus/border`, `focus/halo`, `focus/ring-width` | The ring of `nph-button` around the avatar, keyboard only |
**Feedback and focus:** hover, focus, open, disabled and loading come from the pieces in the slots. The
account trigger has no hover look and no open look of its own: open is told by `aria-expanded` and the
menu (DP-TB12).
**Business rule the piece carries:**
- The order of the parts never changes, and only the flexible space grows.
- The breadcrumb never wraps.
- The bar declares no landmark; the top area of the Shell is the banner.
- A panel opens in the same root as its trigger and is never drawn in the bar.
- The bar writes no word of its own.
**Domain error states:** none; the bar keeps no content of its own.
**Provisional decisions:** DP-TB1 to DP-TB12 in the task DSA-194 (the breadcrumb on the medium screen,
the passage from medium to wide, the dot of the bell, optional parts, the emphasis of the panel
triggers, disabled and loading, the first level of the breadcrumb, the accessible names, the notifications
and apps on the phone, the interface of the block, the notifications panel and the look of the account
trigger). The code follows the recommended or the drawn behavior until the deciders answer; a change
goes back to this spec. The interface of this block (DP-TB10) is the slots and the `phone`, `page-title`,
`menu-label` and `menu-open` properties above; it needs no light DOM, because each piece stays in the root
of the page.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | No role or landmark of its own; the breadcrumb is a named `nav`; the account trigger is a native `button` with `aria-haspopup` and `aria-expanded` |
| Accessible name | The buttons and the selector by their `label`; the account trigger by `Account of [name]`; the menu button by `menu-label` |
| Keyboard and focus | Tab wide and medium: links, selector, notifications, apps, account; phone: menu button, account; Esc returns the focus to the trigger |
| Contrast | Measured in Figma, light and dark: 8.1:1 or more on text and icons; selector border 1.7:1 and 1.6:1, its bottom line passes 3:1; focus, hover, open, disabled and loading not measured |
| Alternative to color | The current page is text, not a link |
| Touch target | The default controls are smaller than the touch target; on the phone the menu button is 44 px and the avatar has a 44 px area |
| Announcement | None; the bar announces nothing |
## Relations
**Combines with:** `nph-breadcrumb`, `nph-select`, `nph-button`, `nph-avatar`, `nph-icon`,
`nph-dropdown-menu`, `nph-popover`, `nph-tooltip`, `nph-skeleton`.
**What is the parent:** the top area of the Shell.
**What is the child:** `nph-breadcrumb`, `nph-select`, `nph-button` and `nph-avatar` in a native button,
with its `nph-dropdown-menu`.
**Which block this piece complements:** none.
**Appears in the layouts:** L1 Shell.
**Requires:** `nph-breadcrumb`, `nph-select`, icon-only `nph-button`, `nph-avatar` inside a native
button, `nph-icon` (`globe`, `bell`, `grid-2`, `bars`), and a trigger in the same root as each panel.
**Acceptable variations:** the screen; the depth of the breadcrumb; the width with the side menu open or
closed.
**Layout context:** L1 Shell, in the top area, with the side menu beside it and the page header below it.
The App launcher block opens from the apps button of the bar.
**Composition goal:** give every signed-in screen a strip with the breadcrumb and the global actions.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Between the parts | `space/inline` |
| Entity selector width | `layout/input-width` |
| Phone title | `text/heading-xs`, `color/foreground` |
| Touch area on the phone | `control/height-large` |
| Focus of the account trigger | `focus/border`, `focus/halo`, `focus/ring-width`, `focus/border-radius-control`, `focus/radius-control-with-border`, `border/width`, on a box of `radius/control` |
**Usage restrictions:** the block has no token layer, no background, no border and no shadow. The pieces
bring their own tokens by instance.
**AI hints:**
- Use the bar at the top of every signed-in screen, one piece in each slot.
- Set `phone` below 768 px of window, with `page-title` and `menu-label`.
- Label the buttons and the selector.
- Do not draw a panel in the bar.
- Do not repeat the breadcrumb in the page header.
## Examples
**Recommended case:** the wide screen with the full breadcrumb and the entity selector, the buttons and the
avatar.
**Alternative case:** the phone screen with the menu button, the page title and the avatar; or the short
breadcrumb with the flexible space grown.
## Anti-patterns
- **Do not put the avatar before the selector** — keep the order, the avatar last.
- **Do not repeat the breadcrumb in the page header** — the bar owns it.
- **Do not draw a panel inside the bar** — each panel opens in the root of its trigger.
- **Do not stretch the selector** — it keeps `layout/input-width`.
- **Do not leave a button or the selector with no label.**
- **Do not give the bar a background, a border or a token of its own.**
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-08 (task DSA-194); DP-TB1 to DP-TB12 pending.
- **Tests:** `packages/web-components/src/blocs/nph-top-bar/nph-top-bar.test.ts`.
- **Usage evidence:** Signature prototype, screens E1b, G0, E5c and CF1.
- **Storybook:** `packages/web-components/src/blocs/nph-top-bar/nph-top-bar.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:9`, documentation `2248:15374`, Annex
  `2248:15380`, set `1046:1449`.
