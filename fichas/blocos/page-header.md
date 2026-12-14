---
piece: page-header
level: block
status: active
solves: >-
  Names the page the person is on, with one h1, and gathers the actions that apply to the
  whole page: none, two, or the primary plus a More actions menu. With a subtitle and a
  status it is the header of an item.
use_when:
  - "At the top of every work page, even with no actions, as Home and Manage."
  - "With two actions, when the page has actions that apply to all of it, such as Save draft and Cancel."
  - "With More actions, when the page has more actions than the two visible ones."
  - "With a subtitle and a status, when the page represents an item with a state, such as a document in draft."
  - "Stacked, below 768 px of the container, which the block does by itself."
do_not_use_when:
  - "For the breadcrumb: it belongs to the shell, in the top bar, and the block never draws or repeats it."
  - "For the search, the filters and the create action of a list: use nph-toolbar, type page."
  - "For the primary action of a long form: it stays in the footer action bar."
  - "For a section or a card title: use text/heading-md in the section, never a second h1."
  - "To navigate to another destination with an action: use a link."
api:
  size:
    type: enum
    values: [default, compact]
    required: false
    default: default
    reflects: true
    constraint: >-
      The Figma `tamanho`. It changes only the title, text/heading-lg in default and
      text/heading-md in compact; the subtitle, the status, the actions, the layout and the
      gaps stay the same. Reflects because the internal CSS selects the title by it. A value
      outside the list draws nothing and emits console.error in development. The names are
      provisional (C-PD10).
  slot:
    type: "default slot"
    required: true
    default: "none"
    reflects: false
    constraint: >-
      The title, plain text already localized by the consuming application, drawn inside one
      h1. It wraps and is never truncated (C-PD2). Empty, the block renders and emits
      console.warn in development.
  slot-subtitle:
    type: "slot subtitle"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The supporting text under the title, in text/body-md. It follows the title in the DOM.
      Empty, the region takes no room.
  slot-status:
    type: "slot status"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      One nph-badge, secondary light by default (C-PD7), with text of one or two words, at the
      end of the title column and on the first line of the title (C-PD4). Never two badges.
      Empty, the region takes no room.
  slot-actions:
    type: "slot actions"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The nph-button group of the page: a secondary ghost and a primary solid, the primary last
      on the right, or the More actions trigger (secondary ghost) with its nph-dropdown-menu
      (align end) before the primary. Up to two visible actions, the trigger counting as one
      (C-PD17). The pieces go in as direct children. Empty, the region takes no room.
  focusTitle:
    type: "method"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Moves the focus to the h1, which takes tabindex -1. The block never calls it: the shell
      or the router decides whether to focus the title after a route change (C-PD1).
variants:
  size:
    axis: size
    choose_when: "default for the title of a work page; compact when the page needs a smaller title, such as the header of an item inside a dense screen. The Figma does not say when to use compact (C-PD10)."
    do_not_combine_with: []
  actions:
    axis: appearance
    choose_when: "none when the page has no action for the whole of it; two for Save draft and Cancel; More actions when there are more than two."
    do_not_combine_with:
      - "two primary solid actions in the same header."
      - "outline on a secondary action: use ghost."
      - "a single action: it is not drawn and goes back to the design owner."
  layout:
    axis: appearance
    choose_when: "Side by side from 768 px of the container; stacked below it. The block chooses by the width of its container, never by the window."
    do_not_combine_with: []
states:
  default:
    token: "color/foreground for the title, color/muted-foreground for the subtitle"
    changes_for_user: "The header does not change with interaction: hover, focus, disabled and loading belong to the pieces in the slots."
business_rules:
  - "One h1 per page, inside main. The block creates no landmark and no role."
  - "The DOM order is the title, the subtitle, the status and then the actions. The status sits on the title row although it follows the subtitle in the DOM (C-PD13)."
  - "The h1 is not in the Tab order. Tab goes through the actions in the visual order."
  - "The block does not move the focus and does not announce the route (C-PD1); document.title belongs to the page or the shell."
  - "At most one primary solid action, the last on the right. The other actions are ghost, never outline."
  - "Up to two visible actions. In the stacked layout with More actions, the primary stays visible and the rest goes to the menu; with two actions both stay visible, side by side, down to 320 px (C-PD12)."
  - "The reason an action is disabled is not shown next to it; the page states it in text elsewhere."
  - "On a touch screen the nph-button of the actions is large, 44 px, by the value the button reads."
  - "The space below the header is space/section, a margin of the block (C-PD8, provisional)."
  - "Page loading is a composition of the consumer with nph-skeleton, not a variant (C-PD14)."
domain_errors: []
tokens:
  title_default: text/heading-lg
  title_compact: text/heading-md
  title_color: color/foreground
  subtitle: text/body-md
  subtitle_color: color/muted-foreground
  title_to_subtitle: space/stack-snug
  between_actions: space/inline
  title_to_status: space/inline
  title_column_to_actions: space/stack
  stacked_title_to_actions: space/stack
  below_header: space/section
  touch_button_height: control/height-large
ai_hints:
  - "Use nph-page-header as the first thing inside main on every work page; put the title as its text and nothing else in the h1."
  - "Put Save draft and Cancel in the actions slot as nph-button, Cancel with severity secondary and emphasis ghost, Save with the default primary solid, in that order."
  - "Use the item header, a subtitle and a status, when the page is one item; do not create a second block for it."
  - "Use nph-toolbar for the search and filters of a list, never the page header."
  - "Do not put the breadcrumb in it: the shell draws the breadcrumb."
accessibility:
  semantics: "The title is one h1; the block has no role or landmark of its own and sits inside main. The slotted pieces keep their own roles: the More actions trigger carries aria-haspopup=menu and aria-expanded, written by the nph-dropdown-menu."
  accessible_name: "The h1 is named by its text. Each action is named by its visible text, as the nph-button does."
  keyboard:
    - "Tab goes through the actions in the visual order; the h1 is not a stop."
    - "Enter, Space or Arrow Down on More actions opens the menu with the focus on the first item; Esc closes it and returns the focus to the trigger."
  focus: "The block draws no focus of its own and does not move it. The h1 takes the focus only when the shell calls focusTitle()."
  contrast: "The title, the subtitle, the badge and the buttons pass 4.5:1 in light, dark and every brand by the spec of each piece; the lowest measured pair in Figma is 4.69:1. Focus ring, hover and disabled were not measured on the block (C-PD13)."
  color_alternative: "Every message is in text; the status is a word, never a color alone."
invalid_combinations:
  - "A size outside default and compact — the block draws nothing and emits console.error in development."
  - "Two primary solid actions, or outline on a secondary action."
  - "A breadcrumb, a description, tabs or a Back button inside the block: they are out of version 1."
  - "Two status badges, or a badge with no text."
  - "A truncated title with a tooltip as the only way to read it."
relations:
  combines_with: [nph-button, nph-dropdown-menu, nph-badge]
  parents: [main]
  children: [nph-button, nph-dropdown-menu, nph-badge]
  complements_block: []
  appears_in: []
  requires: pending
  acceptable_variations:
    - "size default or compact"
    - "actions none, two, or More actions with the primary"
    - "layout side by side, or stacked below 768 px"
    - "subtitle and status present or absent, which makes the item header"
  layout_context: "L2 Listing, above the filter bar, the table with pagination and the empty and loading states; L3 Dashboard; L4 Step flow; L8 Detail, L9 Form and settings and L10 Reports as proposals. It opens the Dashboard with cards and charts layout (DSA-200), in its header slot."
  composition_goal: "Give the page a name and gather the actions that apply to the whole page."
anti_patterns:
  - "Putting two h1 on a page."
  - "Truncating the title instead of letting it wrap."
  - "Using two primary solid actions, or outline on the secondary ones."
  - "Drawing the breadcrumb inside the block."
  - "Using the page header for the search and filters of a list."
  - "Showing the reason a button is disabled next to it."
  - "Giving the block a background, a border or a token of its own."
sources:
  design_md: "design.md, section 9, space/stack-snug, space/inline, space/stack, space/section, text/heading-lg, text/heading-md, text/body-md, color/foreground, color/muted-foreground and control/height-large"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-11-30, task DSA-133; pending decisions C-PD1 to C-PD18"
  tests: "packages/web-components/src/blocs/nph-page-header/nph-page-header.test.ts"
  usage_evidence: "Signature: Home and Manage use the title with no actions, Send document uses two"
  storybook: "packages/web-components/src/blocs/nph-page-header/nph-page-header.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:8, documentation 350:5015 and COMPONENT_SET 285:1333"
---
# page-header
The element is `nph-page-header`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** names the page the person is on and gathers the actions that apply
to the whole page.
**When to use:**
- At the top of every work page, even with no actions, as Home and Manage.
- With two actions, such as Save draft and Cancel.
- With More actions, when there are more than two.
- With a subtitle and a status, when the page represents an item with a state.
**When NOT to use:**
- For the breadcrumb: it belongs to the shell.
- For the search, filters and create action of a list: use `nph-toolbar`, type page.
- For the primary action of a long form: it stays in the footer action bar.
- For a section or card title: never a second h1.
## Variants
**By appearance:** actions (none, two, More actions) and layout (side by side, stacked).
**By size:** `default` and `compact`; only the title changes.
**By density:** `not_applicable`.
**Choose this variant when:** none, two or More actions by the number of actions of the whole
page; the layout follows the width of the container and is never chosen.
**Do not combine with:** two primary solid actions; outline on a secondary action; a single
action.
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `color/foreground`, `color/muted-foreground` | The header does not change with interaction |
**Feedback and focus:** hover, focus, disabled and loading come from the `nph-button` and the
`nph-dropdown-menu`; the block adds nothing.
**Business rule the piece carries:**
- One h1 per page; the block creates no landmark.
- The title wraps and is never truncated.
- At most one primary solid action, the last on the right; the others are ghost.
- The block does not move the focus and does not announce the route.
- Page loading is a composition of the consumer.
**Domain error states:** none; the header has no field.
**Provisional decisions:** the items marked C-PD in the task DSA-133 (focus after a route
change, badge position, severity of the status, token below the header, names of the sizes,
the order of the actions on a narrow screen) follow the provisional behavior until the
deciders answer; a change goes back to this spec.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | One `h1` inside `main`; no role or landmark of its own |
| Accessible name | The `h1` by its text; each action by its visible text |
| Keyboard and focus | The title is not a Tab stop; Tab goes through the actions in the visual order; More actions opens with Enter, Space or Arrow Down and Esc returns the focus to the trigger |
| Contrast | 4.5:1 or more on every measured pair, in light, dark and every brand; focus ring, hover and disabled not measured on the block |
| Alternative to color | Every message is text; the status is a word |
| Touch target | 24 px or more; the buttons are 44 px on a touch screen |
| Announcement | None; the shell announces the route |
## Relations
**Combines with:** `nph-button`, `nph-dropdown-menu`, `nph-badge`.
**What is the parent:** `main`, below the top bar.
**What is the child:** the title text, the subtitle text and, optionally, `nph-button`,
`nph-dropdown-menu` and `nph-badge`.
**Which block this piece complements:** none.
**Appears in the layouts:** L2 Listing, L3 Dashboard, L4 Step flow; L8, L9 and L10 as proposals.
**Requires:** `pending` (C-PD18). Provisional reading: no Nephos piece is required; the title
is text in a slot, and the actions, More actions and status are optional.
**Acceptable variations:** size default or compact; actions none, two or More actions;
layout side by side or stacked; subtitle and status on or off.
**Layout context:** L2 Listing above the filter bar, the table with pagination and the empty
and loading states.
**Composition goal:** give the page a name and gather the actions that apply to the whole page.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Title, default size | `text/heading-lg`, `color/foreground` |
| Title, compact size | `text/heading-md`, `color/foreground` |
| Subtitle | `text/body-md`, `color/muted-foreground` |
| Title to subtitle | `space/stack-snug` |
| Between the actions, title to status | `space/inline` |
| Title column to actions, side by side and stacked | `space/stack` |
| Below the header | `space/section` |
| Large button on a touch screen | `control/height-large` |
**Usage restrictions:** the block has no token layer, no background, no border and no shadow.
The width is the container's.
**AI hints:**
- Use the page header as the first thing inside `main`, with the page name as the only text of
  the h1.
- Put the actions in the actions slot as `nph-button`, the primary last and solid, the rest
  ghost.
- Use a subtitle and a status for an item page; do not make another block.
- Use `nph-toolbar` for the search and filters of a list.
- Do not put the breadcrumb in the block.
## Examples
**Recommended case:** Send document, the title with two actions, Cancel in ghost and Save
draft in primary solid.
**Alternative case:** Home, the title alone; or a document in draft, with a subtitle, the
status Draft and More actions before Save.
## Anti-patterns
- **Do not put two h1 on a page** — one per page.
- **Do not truncate the title** — let it wrap.
- **Do not use two primary solid actions, or outline on a secondary one** — one primary, the
  rest ghost.
- **Do not draw the breadcrumb inside the block** — the shell draws it.
- **Do not show the reason a button is disabled next to it** — state it in text elsewhere.
- **Do not give the block a background, a border or a token of its own.**
## Sources and decisions
- **The repository `design.md`:** section 9 and the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner
  on 2026-11-30 (task DSA-133); C-PD1 to C-PD18 pending.
- **Tests:** `packages/web-components/src/blocs/nph-page-header/nph-page-header.test.ts`.
- **Usage evidence:** Signature, Home and Manage (title only), Send document (two actions).
- **Storybook:** `packages/web-components/src/blocs/nph-page-header/nph-page-header.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:8`, documentation `350:5015`, set
  `285:1333`.
