---
piece: app-launcher
level: block
status: active
solves: >-
  Takes the person from the current app to another app of the suite: the panel that opens from the
  apps button of the top bar and lists the apps the person can open, grouped by area, each app a
  native link, with the footer link to see all of them.
use_when:
  - "The panel that opens from the apps button of the top bar and lists the person's apps by area."
  - "State current when the person is in an app of the suite; with no app marked, the default."
  - "Loading, empty and error when the list of apps is on its way, is empty or failed to load."
do_not_use_when:
  - "To list actions of the screen: use nph-dropdown-menu."
  - "To adjust or decide something short without leaving the page: use nph-popover with its own body."
  - "Inside a dialog: nph-popover does not cover it yet."
  - "For the navigation of one app, such as its sections: use nph-sidebar, nph-navigation-menu or nph-tabs."
api:
  for:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      The id of the element that opens the panel, the apps button of the top bar, looked up in
      the same root as the block. It stays outside the block. The inner nph-popover writes
      aria-haspopup dialog, aria-expanded and aria-controls on it (M-PD4). Empty or matching no
      element draws the panel unreachable, and nph-popover emits console.error in development.
  open:
    type: boolean
    required: false
    default: false
    reflects: true
    constraint: >-
      Whether the panel is open. The trigger turns it on and off; the consumer may set it, and
      the block follows the popover when the trigger or Esc change it.
  heading:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: >-
      The title of the panel, from the product, already localized. It is the title of the inner
      nph-popover, its accessible name, and the name of the nav of the body.
  areas:
    type: array
    required: false
    default: "[]"
    reflects: false
    constraint: >-
      Property only. The areas, each `{ label, apps }`, and each app `{ label, href, icon?,
      logo?, current? }`. One area is one list named by its title; one app is one native link.
      `icon` is a core icon name of nph-icon, `grid-2` by default; `logo` is the URL the product
      gives and wins over icon; both are decorative. `current` marks the app the person is in:
      the Figma `atual`. An area with no app draws nothing. With no app in any area, the body is the
      empty one.
  state:
    type: enum
    values: [ready, loading, error]
    required: false
    default: ready
    reflects: true
    constraint: >-
      ready draws the areas, or the empty body when there is no app; loading draws the loading
      body; error draws the inline notification with Try again. Empty is not a value (M-PD3). A
      value outside the list draws nothing and emits console.error in development.
  footer-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The text of the footer link, such as See all apps, already localized. The footer link is
      drawn only when this and footer-href are both given.
  footer-href:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "Where the footer link goes: the apps page (M-PD9). A native link, never a button."
  empty-heading:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The heading of the nph-empty of the empty body: what is missing. Required for the empty body to draw."
  empty-description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The description of the nph-empty of the empty body: what the person can do. It has no button or link."
  error-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The message of the error body: the description of the inline nph-notification. Never guesses the cause."
  retry-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The text of Try again in the error body, the action of the nph-notification. A button, since it acts on the panel and does not navigate."
  loading-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The waiting notice of the loading body, already localized: a visually hidden role=status text. Without it the body is silent."
  event-nph-action:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Try again is the nph-action of the inner nph-notification, which is composed and bubbles up
      to the host. The block adds no event of its own for it, so the consumer listens to
      nph-action on the block and loads the apps again (M-PD2).
  event-nph-close:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The nph-close of the inner nph-popover, with detail source, bubbles up to the host:
      cancelable, so preventDefault keeps the panel open.
variants:
  state:
    axis: appearance
    choose_when: "The Figma set has one property, state, with default and `atual`. In code `atual` is an app with current in areas, and default is no app marked. loading, empty and error swap only the body."
    do_not_combine_with:
      - "two bodies at once: each one replaces the grid in the same panel."
      - "a current mark without the check and aria-current."
  size:
    axis: size
    choose_when: "nph-popover lg (400) from 768 px of the window and md (320) below it. The window decides; the consumer never chooses (M-PD10)."
    do_not_combine_with: ["a fixed body height by number"]
states:
  default:
    token: "color/muted and color/border-subtle on the symbol square, text/caption and color/foreground on the label"
    changes_for_user: "The areas with their apps, three cells per row; no app is marked."
  atual:
    token: "color/primary-surface on the cell, color/primary-on-surface on the check"
    changes_for_user: "The current app has the surface, the check before its name and aria-current page."
  hover:
    token: "color/accent on the cell; the footer link underlined"
    changes_for_user: "The whole cell takes the hover surface; the footer link is underlined."
  focus:
    token: "focus/border and focus/halo, with focus/border-radius-container and focus/radius-container on the cell"
    changes_for_user: "A border and a halo around the whole cell; around the footer link, with the radii of a control."
  loading:
    token: "nph-skeleton"
    changes_for_user: "Shapes in place of the squares and labels, with the same height; aria-busy on the body and a hidden waiting notice."
  empty:
    token: "nph-empty"
    changes_for_user: "What is missing and what to do, with no button; the footer link stays."
  error:
    token: "nph-notification"
    changes_for_user: "The inline error with Try again; the footer link stays."
  scroll:
    token: "scrollbar/track, scrollbar/thumb and scrollbar/thumb-hover"
    changes_for_user: "The body scrolls in its own container, up to half the window; the footer link stays fixed outside it."
business_rules:
  - "The panel is the nph-popover: title, surface, footer with its divider, Esc, the press outside and the return of the focus to the trigger are its own."
  - "The trigger lives in the top bar, outside the block, never inside the panel."
  - "The body is a nav, with one list per area named by its title (aria-labelledby) and one native link per app. There is no menu role: changing app is navigation, not a command."
  - "The whole cell is the link and the target, 24 x 24 at least."
  - "The current app is marked by surface, check and aria-current page, never by color alone. Only one app is the current."
  - "The footer link is outside the scroll and is a native link, never an nph-button: a button does not navigate."
  - "The body scrolls in a local container up to half the window, with no fixed height by number. The container leaves border/width plus focus/ring-width on its four sides, taken back by a negative margin, so the ring of the edge cells is not cut."
  - "Loading, empty and error swap only the body; the footer stays."
  - "Each app has no color of its own: the symbol square is color/muted with a color/border-subtle outline."
  - "The texts and the logos are the product's, already localized: the block writes no word of its own."
  - "The block draws into its own light DOM, so the popover and the trigger share a root (M-PD18); its stylesheet is adopted once by the root that holds it, and every selector starts with the tag."
domain_errors:
  - "The apps could not be loaded: the error body with Try again."
  - "The person has no app: the empty body."
tokens:
  shell: "the nph-popover tokens"
  divider_between_areas: "the nph-separator tokens"
  area_title: "text/label-sm, dropdown/group-label-foreground (M-PD6)"
  space_of_the_grid: "space/stack-tight, space/stack-snug, space/inline"
  cell_corner: radius/container
  cell_hover: color/accent
  cell_focus: "focus/border, focus/halo, focus/ring-width, focus/border-radius-container, focus/radius-container"
  current_app: "color/primary-surface, color/primary-on-surface"
  symbol_square: "color/muted, color/border-subtle, border/width, radius/surface"
  symbol: icon/size-md
  app_label: "text/caption, color/foreground"
  footer_link: "text/body-md, color/link, space/inline-tight, focus/*"
  check_and_arrow: icon/size-sm
  scroll: "scrollbar/track, scrollbar/thumb, scrollbar/thumb-hover"
ai_hints:
  - "Use nph-app-launcher for the apps menu of the top bar: give it the id of the trigger in for, the title in heading and the areas in areas; words people use for it are app menu, change app, all apps and app launcher."
  - "Mark the current app with current in areas; the block draws the surface, the check and aria-current."
  - "Set state loading while the apps load, and state error with error-text and retry-label when they fail; listen to nph-action on the block to load them again."
  - "Give footer-label and footer-href for the see-all link; the footer stays outside the scroll."
  - "Never build the apps as nph-dropdown-menu items or nph-button, and never put the trigger inside the panel."
accessibility:
  semantics: "The panel is the non-modal dialog of nph-popover, named by its title. The body is a nav named by the title, with one list per area named by its title and one link per app. No menu role. Symbol, check and arrow are decorative nph-icon with no label, next to text; a logo is an image with empty alternative text (M-PD11)."
  accessible_name: "Each link is named by its visible text, the app name (WCAG 2.5.3). The trigger is named by the top bar, outside the block."
  keyboard:
    - "Enter or Space on the trigger open the panel and the focus goes to the first link of the body."
    - "Tab moves through the links in visual order, row by row, then the footer link."
    - "Enter on a link opens the app."
    - "Esc closes the panel and returns the focus to the trigger; the focus leaving the panel closes it (nph-popover)."
  focus: "Every link shows a visible focus: a border and a halo around the whole cell, and around the footer link. The scroll container leaves the room of the ring on its four sides, so the focus of the first and third column and of the first and last row is not cut."
  contrast: "The label in color/foreground, the check in color/primary-on-surface on color/primary-surface and the footer link in color/link on color/popover hold 4.5:1 in light and dark, in every brand, measured in the block tests (M-PD12). The focus border holds 3:1 by design.md rule 6."
  color_alternative: "The current app is marked by the check and aria-current, besides the surface. Loading, empty and error are text or shapes with text."
  touch_target: "The whole cell, 120 x 82 in the drawing, and the footer link, 181 x 28, are above 24 x 24 (WCAG 2.2, 2.5.8)."
invalid_combinations:
  - "A state outside ready, loading and error: the block draws nothing and emits console.error in development."
  - "More than one app with current: each one is marked; the product marks one."
  - "A current app with no check and no aria-current."
  - "An icon that is not a core icon: the default symbol is drawn and the block emits console.error in development."
  - "An nph-button in the footer, or the apps as menu items."
relations:
  combines_with: [nph-popover, nph-icon, nph-separator, nph-dropdown-menu, nph-skeleton, nph-empty, nph-notification]
  parents: ["the top bar, opened by its apps trigger"]
  children: [nph-popover, nph-icon, nph-separator, nph-skeleton, nph-empty, nph-notification]
  complements_block: []
  appears_in: []
  requires: [nph-popover, nph-icon, nph-separator, nph-dropdown-menu, nph-skeleton, nph-empty, nph-notification]
  acceptable_variations:
    - "the title, the areas and the apps"
    - "which app is current"
    - "the footer text and its destination"
    - "the logo of each app"
  layout_context: "The top bar, opened by its apps trigger (M-PD1). The apps rail and the apps page are neighbors: the footer link goes to the apps page (M-PD9); the rail is pending confirmation (M-PD13)."
  composition_goal: "Take the person to another app from the top bar."
anti_patterns:
  - "Marking the current app only by color."
  - "Putting the trigger inside the panel: it belongs to the top bar."
  - "An nph-button in the footer: it goes to another page, and a button does not navigate."
  - "The apps as nph-dropdown-menu items or with a menu role."
  - "A fixed body height by number: it would need a new token."
  - "A color of its own for each app."
  - "An nph-card inside the panel."
  - "Creating without a decision: an nph-link, a new token, a link item in nph-dropdown-menu."
sources:
  design_md: "design.md, section 9, color/muted, color/accent, color/border-subtle, color/link, color/primary-surface, radius/surface, radius/container, focus/border, focus/halo, text/caption and text/body-md"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-11-30, and her choices V2, V3 and V5 of 2026-12-01, task DSA-163; pending decisions M-PD1 to M-PD18"
  tests: "packages/web-components/src/blocs/nph-app-launcher/nph-app-launcher.test.ts"
  usage_evidence: "The pop-up `Aplicações por área` of the Signature file, shown in the origin evidence 884:1988 of the blocks file"
  storybook: "packages/web-components/src/blocs/nph-app-launcher/nph-app-launcher.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:4, documentation 903:5712, delivery 943:20434 and COMPONENT_SET 887:20058"
---
# app-launcher
The element is `nph-app-launcher`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** a person who works across several apps of the suite needs one place to go
from the current app to another. The block is the panel that opens from the apps button of the top
bar and lists the apps the person can open, grouped by area.
**When to use:**
- The panel that opens from the apps button of the top bar and lists the person's apps by area.
- State current when the person is in an app of the suite; with no app marked, the default.
- Loading, empty and error when the list is on its way, is empty or failed to load.
**When NOT to use:**
- To list actions of the screen: use `nph-dropdown-menu`.
- To adjust or decide something short without leaving the page: use `nph-popover` with its own body.
- Inside a dialog, which `nph-popover` does not cover yet.
- For the navigation of one app: use `nph-sidebar`, `nph-navigation-menu` or `nph-tabs`.
## Variants
**By appearance:** `state` of the Figma set, `default` and `atual`; in code, whether an app of
`areas` is `current`. Loading, empty and error swap only the body (M-PD3).
**By size:** the `nph-popover` `lg` (400) from 768 px of the window and `md` (320) below it. The
window decides; the consumer never chooses (M-PD10).
**By density:** `not_applicable`.
**Choose this variant when:** `current` on the app the person is in; no mark when the person is not
in an app of the suite.
**Do not combine with:** two bodies at once; a current mark without the check and `aria-current`.
## States
| State | Token | What changes for the person |
|---|---|---|
| default | `color/muted`, `color/border-subtle`, `text/caption` | The areas with their apps, three cells per row; none is marked |
| `atual` | `color/primary-surface`, `color/primary-on-surface` | The current app has the surface, the check and `aria-current` |
| hover | `color/accent` | The whole cell takes the surface; the footer link is underlined |
| focus | `focus/border`, `focus/halo`, `focus/border-radius-container`, `focus/radius-container` | A border and a halo around the whole cell and around the footer link |
| loading | `nph-skeleton` | Shapes in place of the squares and labels; `aria-busy` on the body |
| empty | `nph-empty` | What is missing and what to do, with no button; the footer stays |
| error | `nph-notification` | The inline error with Try again; the footer stays |
| scroll | `scrollbar/track`, `scrollbar/thumb`, `scrollbar/thumb-hover` | The body scrolls; the footer link stays fixed |
**Feedback and focus:** the focus is drawn around the whole cell with the radii of a container, and
around the footer link with the radii of a control, as the `nph-button` does.
**Business rule the piece carries:**
- The panel is the `nph-popover`; the trigger stays in the top bar.
- The body is a `nav` with one named list per area and one native link per app; no menu role.
- The current app has the surface, the check and `aria-current="page"`.
- The footer link is outside the scroll and is a link, never a button.
- Loading, empty and error swap only the body.
**Domain error states:** the failed load, drawn as the error body; a person with no app, drawn as
the empty body.
**Decisions:** M-PD1 to M-PD8, M-PD10 to M-PD12 and M-PD16 to M-PD18 were decided by the code owner
on 2026-12-04 (task DSA-163, `decision_refs`), as built: M-PD2 (the inline notification in the popover
body), M-PD3 (empty is `ready` with no app; error and loading are values of `state`), M-PD5 (no scroll
indicator beyond the native scrollbar), M-PD6 (local text with the group label tokens), M-PD7 (each list
named by its title), M-PD8 (the footer link in the footer slot), M-PD10 (`md` below 768 px of the window),
M-PD11 (a decorative symbol), M-PD17 (the room of the focus ring in the scroll container) and M-PD18 (the
light DOM of the block). Still open: M-PD9 (the destination, for the product), M-PD13 and M-PD14 (for the
blocks designer) and M-PD15 (the 42 px square with no token, for the design owner); a change goes back to
this spec.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | The non-modal dialog of `nph-popover`, named by its title; a `nav` named by the title; one list per area named by its title; one link per app; no menu role |
| Accessible name | Each link by its visible text; symbol, check and arrow are decorative |
| Keyboard and focus | Enter or Space on the trigger opens it and the focus goes to the first link; Tab in visual order, then the footer link; Esc closes and returns the focus to the trigger |
| Contrast | Label, check and footer link at 4.5:1 or more in light and dark, in every brand, measured in the block tests |
| Alternative to color | The current app has the check and `aria-current`, besides the surface |
| Touch target | The whole cell and the footer link, above 24 x 24 |
| Announcement | The loading notice, a `role="status"` text, hidden; the error is the alert of the `nph-notification` |
## Relations
**Combines with:** `nph-popover`, `nph-icon`, `nph-separator`, `nph-dropdown-menu` (the group label
tokens), `nph-skeleton`, `nph-empty` and `nph-notification`.
**What is the parent:** the top bar, which gives the trigger and opens the panel.
**What is the child:** `nph-popover`, `nph-icon`, `nph-separator`, `nph-skeleton`, `nph-empty` and
`nph-notification`, all drawn by the block, which has no slot. The three local pieces, the app grid,
the loading body and the footer link, stay inside the block: the Nephos has no app grid, no app tile
and no link component in this version.
**Which block this piece complements:** none.
**Appears in the layouts:** none yet.
**Requires:** `nph-popover`, `nph-icon`, `nph-separator`, the group label of `nph-dropdown-menu`
(provisional, M-PD6), `nph-skeleton`, `nph-empty` and `nph-notification`.
**Acceptable variations:** the title, the areas and the apps; which app is current; the footer text
and its destination; the logo of each app.
**Layout context:** the top bar, opened by its apps trigger (M-PD1). The footer link goes to the apps
page (M-PD9).
**Composition goal:** take the person to another app from the top bar.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Shell, title, footer and its divider | the `nph-popover` tokens |
| Divider between areas | the `nph-separator` tokens |
| Area title | `text/label-sm`, `dropdown/group-label-foreground` |
| Space of the grid | `space/stack-tight`, `space/stack-snug`, `space/inline` |
| Cell | `radius/container`, `color/accent` (hover), `color/primary-surface` (current) |
| Cell focus | `focus/border`, `focus/halo`, `focus/ring-width`, `focus/border-radius-container`, `focus/radius-container` |
| Symbol square | `color/muted`, `color/border-subtle`, `border/width`, `radius/surface` |
| App label | `text/caption`, `color/foreground` |
| Footer link | `text/body-md`, `color/link`, `space/inline-tight`, `focus/*` |
| Symbol, check and arrow | `icon/size-md`, `icon/size-sm` |
| Scroll | `scrollbar/track`, `scrollbar/thumb`, `scrollbar/thumb-hover` |
**Usage restrictions:** the block creates no token and has no token layer. The symbol square is 42 x
42 px, with no token (M-PD15); the body height is half the window, a ratio and not a measure. Any
other literal value is out.
**AI hints:**
- Use the block for the apps menu of the top bar: `for`, `heading` and `areas`.
- Mark the current app with `current`; the block draws the surface, the check and `aria-current`.
- Use `state` `loading` while the apps load, and `error` with `error-text` and `retry-label` when they
  fail; listen to `nph-action` to load them again.
- Give `footer-label` and `footer-href` for the see-all link.
- Never build the apps as menu items or buttons, and never put the trigger inside the panel.
## Examples
**Recommended case:** the default panel opened from the apps button of the top bar, with areas, apps
and the footer link.
**Alternative case:** the current app marked by surface, check and `aria-current`; and loading, with
shapes in place of the squares.
## Anti-patterns
- **Do not mark the current app only by color.**
- **Do not put the trigger inside the panel:** it belongs to the top bar.
- **Do not put an `nph-button` in the footer:** it goes to another page, and a button does not
  navigate.
- **Do not build the apps as `nph-dropdown-menu` items or with a menu role.**
- **Do not set a fixed body height by number:** it would need a new token.
- **Do not give each app a color of its own.**
- **Do not put an `nph-card` inside the panel.**
- **Do not create an `nph-link`, a new token or a link item in `nph-dropdown-menu`** without a
  decision.
## Sources and decisions
- **The repository `design.md`:** section 9 and the tokens in the table above. The uses that
  `design.md` does not list yet are M-PD16.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-11-30, and her choices V2, V3 and V5 of 2026-12-01 (task DSA-163); M-PD1 to M-PD18 pending.
- **Light DOM (M-PD18):** the inner `nph-popover` finds its trigger by `id` in its own root. Drawn in
  a shadow root of this block, it would never find the button of the top bar, so the block draws into
  its own light DOM and adopts its stylesheet once in the root that holds it. Recorded in
  `docs/decisoes-tecnicas.md`.
- **Tests:** `packages/web-components/src/blocs/nph-app-launcher/nph-app-launcher.test.ts`.
- **Usage evidence:** the pop-up `Aplicações por área` of the Signature file, shown in the origin
  evidence `884:1988` of the blocks file.
- **Storybook:** `packages/web-components/src/blocs/nph-app-launcher/nph-app-launcher.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:4`, documentation `903:5712`, delivery
  `943:20434`, set `887:20058`.
