---
piece: app-grid
level: block
status: active
solves: >-
  Shows, as the body of the apps page, the apps the person can open as clickable nph-card cards, so
  the person finds an app by its area and opens it in one click. The cards are grouped by area, each
  in an outlined container, or in one flat grid, and the number of columns follows the width of the
  block. Loading, empty, no result and error are the Empty and loading states block in place of the
  grid. The search, the filter and the total count belong to the page.
use_when:
  - "The body of the apps page, to show the apps of the person and let the person open one."
  - "Grouped, when there are several areas and the person looks by area."
  - "Flat, when the apps are few or already cut, such as the favorites or the result of a filter."
  - "The screen follows the width of the block: wide from 1024 px, medium from 768 to 1023 px, phone below 768 px."
do_not_use_when:
  - "To change apps from inside another app: use the App launcher block."
  - "For recent items by date: that is a list, not a grid."
  - "For integration or template cards that have an action of their own: that is another block."
  - "To replace the search and the filter: they belong to the page, with the Filter bar or the Page header block."
api:
  areas:
    type: "NphAppGridArea[]"
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The grouped grid: a list of areas, each { label, description?, count?, icon?,
      apps }. The count is a text already localized and in the right number, such as 6 apps; the
      page counts only the cards it gives (GC-PD2, GC-PD3). The icon is a core name of nph-icon. An
      area with no app is not drawn, with its title. The order of the areas and of the apps is the
      order the page passes: the block does not sort. When areas has an area with an app, the grid is
      grouped and apps is ignored, with a console.warn in development.
  apps:
    type: "NphAppGridApp[]"
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The flat grid, used when areas draws no area: a list of apps, each { label,
      href, description?, logo?, icon?, badge?, detail?, meta? }. label is the title and the link of
      the card, href its destination, description one short sentence, logo the URL of the app logo
      (decorative, empty alt, it wins over icon), icon a core name of nph-icon for the start when
      there is no logo, badge the text of a secondary light nph-badge, detail the optional body and
      meta the optional footer, short lines drawn on the wide and medium screens only. Logos and
      icons mixed in one grid emit a console.warn in development. The same app shape is the one of
      the apps of an area.
  state:
    type: enum
    values: [ready, loading, empty, no-results, error]
    required: false
    default: ready
    reflects: true
    constraint: >-
      The content (ready) or one of the four states of the Empty and loading states block, in place
      of the grid, which draws the loading with one announcement only (GC-PD5). A value outside the
      five draws nothing and emits console.error in development. ready with no app draws nothing
      and emits console.warn in development: use empty when the person has no app. Reflects because
      the internal CSS and the page read it.
  heading-level:
    type: enum
    values: [2, 3, 4, 5]
    required: false
    default: 2
    reflects: false
    constraint: >-
      The level of the area title, which is a role heading with aria-level; the card title is one
      level below (3 by default, the default of nph-card), up to 6. In the flat grid it is the level
      the page gives the title of the place that holds the grid, and the cards are one below it
      (GC-PD4). The property is headingLevel. A value outside the list draws nothing and emits
      console.error in development.
  list-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The name of the one list of the flat grid, already localized: the title of the place that holds
      it, such as Favorites (GC-PD4). The property is listLabel. Not read in the grouped grid, where
      each list is named by its area title.
  search-for:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The id of the search field of the page, looked up in the root of the block. After Clear filters,
      when the grid comes back, the focus goes to that field; with no id or no element, it goes to the
      block (GC-PD12). The property is searchFor.
  loading-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The waiting text of the loading state, already localized. Passed to the Empty and loading states block. The property is loadingLabel."
  empty-heading:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The heading of the empty state, already localized. The property is emptyHeading."
  empty-description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The description of the empty state, already localized. The property is emptyDescription."
  no-results-heading:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The heading of the no-result state, already localized. The property is noResultsHeading."
  no-results-description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The description of the no-result state, already localized. The property is noResultsDescription."
  clear-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The text of Clear filters in the no-result state. With no text there is no button. The property is clearLabel."
  error-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The message of the error state, already localized. The property is errorText."
  retry-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The text of Try again in the error state, already localized, required there. The property is retryLabel."
  nph-filter-clear:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires on the host (bubbles, no detail) when Clear filters is activated, with the name and the
      meaning of the Empty and loading states block's own, which does not leave the shadow root of the
      block. The page clears the search and the filter and sets state back to ready; the block clears
      nothing.
  nph-action:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Try again, the action of the inline nph-notification of the error state; it bubbles and is
      composed, so the page listens to it on the host, as for the Empty and loading states block and
      the App launcher. The page loads again and sets state; the block loads nothing.
variants:
  content:
    axis: appearance
    choose_when: "Grouped, derived from areas, when the person looks by area, with outlined cards in an outlined container per area; flat, derived from apps, when the apps are few or already cut, with elevated cards on the page background."
    do_not_combine_with:
      - "outlined and elevated cards in one grid: the block draws one surface per grid."
      - "logos and icons at the start in one grid."
  screen:
    axis: appearance
    choose_when: "Not a property: the width of the block decides. Phone below 768 px, one column; medium from 768 to 1023 px, two; wide from 1024 px, three, and four from 1280 px."
    do_not_combine_with:
      - "the compact density on the wide or medium screen."
states:
  default:
    token: "space/section between the areas, space/stack between the cards, space/container-padding and color/border-subtle on the area container; the cards bring their own card/* tokens"
    changes_for_user: "The grid does not change with interaction: hover and focus belong to the card, which paints card/border-hover and draws its own focus ring."
  loading:
    token: "the tokens of the Empty and loading states block"
    changes_for_user: "Skeleton lines in place of the grid, one announcement, aria-busy on the states block."
  empty:
    token: "the tokens of the Empty and loading states block"
    changes_for_user: "The empty state says there is no app here yet."
  no-results:
    token: "the tokens of the Empty and loading states block"
    changes_for_user: "The no-result state with Clear filters."
  error:
    token: "the tokens of the Empty and loading states block"
    changes_for_user: "The inline error notification with Try again, single-line from 768 px of block width and stacked below it."
business_rules:
  - "The whole card is the link, with nothing interactive inside: a button inside the card is not drawn."
  - "One surface and one density per grid: outlined inside an area, elevated in the flat grid; the default density on the wide and medium screens and the compact one on the phone."
  - "The columns come from the width of the block, not of the window: one below 768 px, two from 768, three from 1024 and four from 1280 px."
  - "The cards of a row have the same height. On the phone the description is cut at 2 lines with description-lines of nph-card (GC-PD11), and the detail and the meta line are not drawn."
  - "One list per area, named by the area title; the flat grid is one list named by list-label. The card title is a heading one level below the area title."
  - "Tab goes card by card, area by area, one stop per card; Enter opens the app and Space does nothing."
  - "An area with no card is not drawn, and the page gives only the cards the person can open (GC-PD3)."
  - "The logo is decorative, with an empty alternative text, because the card title names the app; with no logo the start is the icon, never both."
  - "The block loads nothing and clears nothing: the page does, from the events."
  - "After Try again the focus goes to the block, and after Clear filters to the search field of the page, never to the start of the page (GC-PD12)."
  - "The block has no scroll and no pagination of its own: the grid wraps and the page scrolls."
domain_errors: []
tokens:
  between_areas: space/section
  between_cards: space/stack
  area_header_to_grid: space/stack-snug
  area_title_to_meta: space/stack-tight
  area_icon_to_title: space/inline-tight
  area_padding: space/container-padding
  area_radius: radius/surface
  area_outline: color/border-subtle
  area_outline_width: border/width
  area_title: text/heading-sm
  area_title_color: color/foreground
  area_meta: text/body-md
  area_meta_color: color/muted-foreground
  area_icon_color: color/muted-foreground
  focus_room: card/border-width, border/width, focus/ring-width
ai_hints:
  - "Use nph-app-grid as the body of the apps page; give it areas for the grouped grid or apps for the flat one, and set state for loading, empty, no result and error."
  - "Give the block a width: it measures its own width, so the columns and the phone screen follow the width of the container, not of the window."
  - "Filter the apps the person cannot open before passing them, and give the count text already localized and in the right number."
  - "Listen to nph-filter-clear and nph-action on the host, clear or load again, and set state; set search-for to the id of the search field."
  - "Do not put a button inside the card and do not mix logos and icons: one kind of start for the whole grid."
  - "Words people use for it: apps page, all apps, app catalog and modules."
accessibility:
  semantics: "One ul per area, named by the area title with aria-labelledby; the flat grid is one ul named by list-label. The area title and the card title are role heading with aria-level. Each card is a native link: the title is the link, stretched over the card with CSS only. The block draws no landmark."
  accessible_name: "The card is named by its title, the name of the app. The list is named by the area title or by list-label. The logo and the area icon are decorative, with an empty alternative text."
  keyboard:
    - "Tab and Shift+Tab: card by card, in reading order, area by area; the title inside the heading is the only Tab stop of a card."
    - "Enter opens the app. Space does nothing, as on a link."
    - "Esc and click outside do not apply: the grid opens no layer."
  focus: "Every card draws the visible focus of nph-card, from the Tab only. The grid leaves card/border-width plus border/width plus focus/ring-width on its four sides, also on the phone where the area has no padding, so the ring is not cut. After Try again the focus goes to the block, which takes it with tabindex -1; after Clear filters it goes to the search field of the page (search-for), and to the block when there is none. When the new try fails, the Empty and loading states block shows the error and keeps the focus."
  contrast: "Measured in Figma: card title 19.23:1 light and 11.67:1 dark; card description 8.07:1 and 8.20:1; area title 21:1 and 14.17:1; area description 8.07:1 and 9.96:1; card arrow 19.23:1 and 11.67:1; card focus 4.32 to 12.61:1 and 7.43 to 13.19:1 across the brands. The area outline is decorative, 1.34:1 light and 1.59:1 dark."
  color_alternative: "No state is told by color alone: the card is a link with its title, and the badge carries its text."
invalid_combinations:
  - "A button, a link or a menu inside the card."
  - "Logos and icons mixed in one grid."
  - "The compact density on the wide or medium screen."
  - "Outlined and elevated cards in one grid."
  - "An area with no card drawn as an empty container."
relations:
  combines_with: [nph-card, nph-image, nph-icon, nph-badge, nph-empty-and-loading-states]
  parents: ["the body of the apps page, in the Shell"]
  children: [nph-card, nph-image, nph-icon, nph-badge, nph-empty-and-loading-states]
  complements_block: []
  appears_in: []
  requires:
    - "nph-card, type clickable, one per app, with nph-image in the leading slot or the icon of the start"
    - "nph-icon for the area icon"
    - "nph-badge in the status slot when the app is new"
    - "the Empty and loading states block for loading, empty, no result and error"
  acceptable_variations:
    - "grouped by area or flat"
    - "the screen, wide, medium or phone, set by the width of the block"
    - "the optional card body (detail and meta) on the wide and medium screens"
    - "the logo or the icon at the start, one kind for the whole grid"
  layout_context: "The body of the apps page, below the page header (DSA-133) and the search and filter of the page; inside the Shell, beside the side menu and below the top bar (DSA-194). The App launcher (DSA-163) links to this page (M-PD9)."
  composition_goal: "Let the person see every app they can open, find it by area and open it in one click."
anti_patterns:
  - "Putting a button inside the card, such as Enter or more actions: the whole card is the link."
  - "Mixing logos and icons in one grid."
  - "Using the compact density on the wide or medium screen."
  - "Mixing surfaces or densities among the cards of a grid."
  - "Putting the search, the filter or the total count in the block: they belong to the page."
  - "Drawing a card inside a card: the area container is not an nph-card."
  - "Writing the count text out of agreement with the number."
sources:
  design_md: "design.md, section 9, breakpoints md, lg and xl, radius/surface, color/border-subtle, space/container-padding, space/section, space/stack, space/stack-snug, space/stack-tight, space/inline-tight, text/heading-sm and text/body-md"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-08, task DSA-195; pending decisions GC-PD1 to GC-PD12"
  tests: "packages/web-components/src/blocs/nph-app-grid/nph-app-grid.test.ts"
  usage_evidence: "Signature prototype (see the task DSA-195): the apps screen, A0 759:1664 and first delivery 1838:78559"
  storybook: "packages/web-components/src/blocs/nph-app-grid/nph-app-grid.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 7:6, Root 2818:25023, documentation 2215:7054, Annex 2215:7056 and COMPONENT_SET 2818:25026"
---
# app-grid
The element is `nph-app-grid`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** the apps page needs a body that shows every app the person can open, so the
person finds an app by its area and opens it in one click.
**When to use:**
- The body of the apps page.
- Grouped, when there are several areas and the person looks by area; flat, when the apps are few or
  already cut, such as the favorites or the result of a filter.
- The screen follows the width of the block: wide from 1024 px, medium from 768 to 1023 px, phone below
  768 px.
**When NOT to use:**
- To change apps from inside another app: the App launcher block.
- For recent items by date: that is a list.
- For integration or template cards with an action of their own: another block.
- To replace the search and the filter of the page.
## Variants
**By appearance:** the content, grouped or flat, derived from the data (`areas` or `apps`), and the
screen, which is the width of the block and not a property.
**By size:** `not_applicable`; the columns are one, two, three or four by the width of the block.
**By density:** the cards take the default density on the wide and medium screens and the compact one on
the phone; the block sets it, one per grid.
**Choose this variant when:** grouped when the person looks by area; flat for a short or already cut list.
**Do not combine with:** outlined and elevated cards, or logos and icons, in one grid; the compact density
on the wide or medium screen.
## States
| State | Token | What changes for the person |
|---|---|---|
| Ready | `space/section`, `space/stack`, `space/container-padding`, `color/border-subtle` | The cards, grouped or flat |
| Loading | the Empty and loading states block | Skeleton lines in place of the grid, one announcement |
| Empty | the Empty and loading states block | The person has no app yet |
| No result | the Empty and loading states block | Nothing found, with Clear filters |
| Error | the Empty and loading states block | The inline error with Try again |
**Feedback and focus:** hover and focus belong to the card (`card/border-hover` and the ring of
`nph-card`). The block adds no state to the card. The focus returns to the block after Try again and to
the search of the page after Clear filters (GC-PD12).
**Business rule the piece carries:**
- The whole card is the link; nothing interactive sits inside it.
- One surface and one density per grid; the columns come from the width of the block.
- The cards of a row have the same height; on the phone the description is cut at 2 lines.
- One list per area, named by its title; the flat grid is one named list.
- An area with no card is not drawn.
**Domain error states:** none; a `state` or a `heading-level` outside its list draws nothing and says why in
development.
**Provisional decisions:** GC-PD1 to GC-PD12 in the task DSA-195. The code follows the recommended behavior
until the deciders answer: the card header as `nph-card` draws it, centered (GC-PD1); the word of the count
given by the page (GC-PD2); the app with no access not drawn, and the page filters it (GC-PD3); one list per
area and the area title one level above the card title (GC-PD4); the states block in place of the grid
(GC-PD5); one column at 768 px of window, because the Shell leaves 616 px (GC-PD6); the logo at the size of
the piece (GC-PD7); the area with no outline and no padding on the phone (GC-PD8); the states on the medium
and phone screens following the Empty and loading states block (GC-PD9); the interface of the block
(GC-PD10), which is the properties and events above; the line limit of the description, `description-lines`
of `nph-card` (GC-PD11); and the focus after Try again and Clear filters (GC-PD12). A change goes back to
this spec.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | One `ul` per area named by its title, or one `ul` named by `list-label`; headings by `aria-level`; each card a native link |
| Accessible name | The card by its title; the list by the area title or `list-label`; the logo and the area icon are decorative |
| Keyboard and focus | Tab card by card, area by area, one stop per card; Enter opens the app, Space does nothing; the focus returns to the block or to the search of the page |
| Contrast | Measured in Figma, light and dark: card title 19.23:1 and 11.67:1, description 8.07:1 and 8.20:1, area title 21:1 and 14.17:1, area description 8.07:1 and 9.96:1; the area outline is decorative |
| Alternative to color | No state by color alone |
| Touch target | The whole card, above 24 by 24 px |
| Announcement | The Empty and loading states block announces each state once |
## Relations
**Combines with:** `nph-card`, `nph-image`, `nph-icon`, `nph-badge` and the Empty and loading states block.
**What is the parent:** the body of the apps page, in the Shell.
**What is the child:** `nph-card`, with `nph-image` or the icon at the start and `nph-badge` in the status;
`nph-icon` in the area header; the Empty and loading states block.
**Which block this piece complements:** none.
**Appears in the layouts:** the body of the apps page, in the Shell, with the App launcher block linking to it.
**Requires:** `nph-card` clickable, one per app; `nph-icon`; `nph-badge` when the app is new; the Empty and
loading states block.
**Acceptable variations:** grouped or flat; the screen by the width of the block; the optional card body on the
wide and medium screens; the logo or the icon at the start, one kind for the grid.
**Layout context:** the body of the apps page, below the page header and the search and filter of the page,
beside the side menu and below the top bar. The App launcher links to this page (M-PD9).
**Composition goal:** let the person see every app they can open, find it by area and open it in one click.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Between the areas | `space/section` |
| Between the cards | `space/stack` |
| Area header to its grid | `space/stack-snug` |
| Area title to its description and count | `space/stack-tight` |
| Area icon to the title | `space/inline-tight` |
| Padding of the area container, wide and medium | `space/container-padding` |
| Corner of the area container | `radius/surface` |
| Outline of the area container, wide and medium | `color/border-subtle`, `border/width` |
| Area title | `text/heading-sm`, `color/foreground` |
| Area description and count | `text/body-md`, `color/muted-foreground` |
| Area icon | `icon/size-sm`, `color/muted-foreground`, by `nph-icon` |
| Room of the focus ring | `card/border-width`, `border/width`, `focus/ring-width` |
**Usage restrictions:** the block has no token layer of its own and creates no token. The cards, the logo,
the badge and the states come with their own tokens by instance. On the phone the area has no outline and
no padding, which needs no token.
**AI hints:**
- Use the block as the body of the apps page, with `areas` or `apps`.
- Give it a width; filter the apps the person cannot open; pass the count text already localized.
- Listen to `nph-filter-clear` and `nph-action` and set `state`; set `search-for`.
- Do not put a button inside the card and do not mix logos and icons.
## Examples
**Recommended case:** grouped, wide screen, six areas in outlined containers with three columns of cards.
**Alternative case:** flat, three elevated cards, such as the favorites; grouped on the phone screen with one
column of compact cards; and the four states.
## Anti-patterns
- **Do not put a button inside the card** — the whole card is the link; an action on the app stays outside
  the grid.
- **Do not mix logos and icons in one grid** — one kind of start.
- **Do not use the compact density on the wide or medium screen** — the default density; compact only on the
  phone.
- **Do not mix surfaces or densities among the cards of a grid.**
- **Do not put the search, the filter or the total count in the block** — they belong to the page.
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above and the breakpoints.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-12-08 (task DSA-195); GC-PD1 to GC-PD12 pending.
- **Tests:** `packages/web-components/src/blocs/nph-app-grid/nph-app-grid.test.ts`.
- **Usage evidence:** Signature prototype, the apps screen (A0 `759:1664`, first delivery `1838:78559`).
- **Storybook:** `packages/web-components/src/blocs/nph-app-grid/nph-app-grid.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:6`, Root `2818:25023`, documentation `2215:7054`,
  Annex `2215:7056`, set `2818:25026`.
