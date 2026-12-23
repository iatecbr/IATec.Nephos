---
piece: nph-grid
level: component
status: active
solves: >-
  Splits the width of a screen or of a block into the 12 Nephos columns, with the number of columns each item
  takes changing with the window width, so forms in columns, rows of cards and dashboards are built without
  the consumer writing CSS. It has no visual of its own.
use_when:
  - "A form in one column on the phone and in two on the desktop."
  - "A list of cards that goes from one to four per row."
  - "A dashboard with a main area and a side area."
  - "A dense panel with many blocks: the gap panel."
do_not_use_when:
  - "Giving the page a margin or limiting its width — use the Shell block, which has the margin and the maximum width."
  - "Stacking in one direction, with every item at span 12 in every band — use nph-stack."
  - "Showing data in rows and columns — use nph-table."
  - "Putting a piece directly in the grid — wrap each one in an nph-grid-item."
api:
  gap:
    type: enum
    values: [default, panel]
    required: false
    default: default
    reflects: true
    constraint: >-
      default is 24 and panel is 16, the same for columns and rows. Use panel only in a dense panel. A value
      outside the list falls back to the default and warns in development.
  align:
    type: enum
    values: [start, center, end, stretch]
    required: false
    default: stretch
    reflects: true
    constraint: "The height of the items of the same row. A value outside the list falls back to the default and warns in development."
  span:
    type: number
    required: false
    default: "12"
    reflects: false
    constraint: >-
      A property of the companion nph-grid-item, not of the nph-grid. An integer from 1 to 12, applied in the
      base band, below 768. A value outside 1 to 12 or not an integer is ignored and warns in development.
  span-md:
    type: number
    required: false
    default: "span"
    reflects: false
    constraint: "A property of the nph-grid-item. 1 to 12, from 768. If absent, it inherits span."
  span-lg:
    type: number
    required: false
    default: "span-md"
    reflects: false
    constraint: "A property of the nph-grid-item. 1 to 12, from 1024. If absent, it inherits span-md."
  span-xl:
    type: number
    required: false
    default: "span-lg"
    reflects: false
    constraint: "A property of the nph-grid-item. 1 to 12, from 1280. If absent, it inherits span-lg."
  span-xxl:
    type: number
    required: false
    default: "span-xl"
    reflects: false
    constraint: "A property of the nph-grid-item. 1 to 12, from 1600. If absent, it inherits span-xl."
variants:
  gap:
    axis: density
    choose_when: "default on screens; panel only in a dense panel with many blocks."
    do_not_combine_with: []
states:
  default:
    token: grid/gap-default
    changes_for_user: "Items are placed on the 12 columns with the gap between columns and rows; the piece has no state and does not change with interaction."
business_rules:
  - "The grid always has 12 columns, in every band of the window: what changes is how many columns each item takes, never how many columns exist."
  - "The bands follow the window width, not the width of the place where the grid sits: a grid in a narrow panel uses the band of the window."
  - "The base band starts at span 12: below 768, each item takes the whole width. Open columns in the larger bands."
  - "An item with more columns than the free ones in the row goes down to the next row."
  - "The position of an item is not a property: the content order rules, and it is the focus and reading order."
  - "A child that is not an nph-grid-item is outside the contract: the grid does not place it and warns in development."
domain_errors: []
tokens:
  columns: layout/columns
  gap_default: grid/gap-default
  gap_panel: grid/gap-panel
ai_hints:
  - "Use nph-grid when the columns must change with the window width; for one direction only, use nph-stack."
  - "Wrap every piece in an nph-grid-item and say how many of the 12 columns it takes with span, span-md, span-lg, span-xl and span-xxl."
  - "Start from span 12 and open columns in the larger bands; close each row in 12 columns when possible."
  - "Use the gap default on screens and panel only in a dense panel."
  - "Do not use nph-grid for the page margin or the maximum width: the Shell block has them."
accessibility:
  semantics: "No role and no ARIA attribute of its own; the screen reader reads the items in content order. The grid is not a data table."
  accessible_name: not_applicable
  keyboard: []
  focus: "The piece does not take focus. The items are read in content order, which is the order in which they appear; no property changes the position of an item."
  contrast: "The piece has no color nor text of its own. The contrast is that of each piece inside the items."
  color_alternative: "The piece uses no color; the columns are given by the gap between items."
invalid_combinations:
  - "A piece directly in the nph-grid, with no nph-grid-item — the grid does not place it."
  - "A span outside 1 to 12 — it is ignored."
  - "The nph-grid with every item at span 12 in every band — it is a stack; use the nph-stack."
  - "Page margin or maximum width on the nph-grid — they belong to the Shell block."
relations:
  combines_with: [nph-grid-item, nph-stack, nph-card]
  parents: [nph-grid-item, shell content area]
  children: [nph-grid-item]
  complements_block: [shell]
  appears_in: []
anti_patterns:
  - "Using the nph-grid to give the page a margin or limit its width."
  - "Using the nph-grid to stack in one direction."
  - "Putting a piece directly in the nph-grid."
  - "Reordering items by style to change what is seen but not what is read."
sources:
  design_md: "design.md, layout/columns, layout/gutter and layout/gutter-compact, grid/gap-default and grid/gap-panel, and tokens_breakpoint for the bands"
  decision: "DSA-204, 23-12-2026: GR1 to GR8 answered by the design owner; P66 item 8, the bands are media queries in rem"
  tests: "packages/web-components/src/components/nph-grid/nph-grid.test.ts"
  usage_evidence: "none in code yet; it is the Grid of the A2UI catalog, and the accepted board shows a form in two columns, a row of cards and a dense panel"
  storybook: "packages/web-components/src/components/nph-grid/nph-grid.stories.ts"
  figma: "DS-IA-NEPHOS 5.0, nph-grid and nph-grid-item documentation frame 9035:26, set 9033:387 and companion nph-grid-item 9033:35"
---
# nph-grid
## Function
**The problem it solves:** splits the width of a screen or of a block into the 12 Nephos columns, to build
forms in columns, rows of cards and dashboards without the consumer writing CSS. It is the `Grid` of the A2UI
catalog. It has no visual of its own.
**When to use:**
- A form in one column on the phone and in two on the desktop.
- A list of cards that goes from one to four per row.
- A dashboard with a main area and a side area.
- A dense panel with many blocks, with the gap `panel`.
**When NOT to use:**
- **To give the page a margin or limit its width** — the Shell block has them.
- **To stack in one direction** — use `nph-stack`.
- **To show data in rows and columns** — use `nph-table`.
- **With a piece directly inside** — wrap each one in an `nph-grid-item`.
## Variants
| Variant | Values | Choose when |
|---|---|---|
| `gap` | `default` (default, 24), `panel` (16) | `default` on screens; `panel` only in a dense panel |
**Alignment:** `align` is `start`, `center`, `end` or `stretch` (default): the height of the items of the same row.
**By size and appearance:** `not_applicable`.
**Do not combine with:** a piece directly in the grid, a page margin or a maximum width.
## The `nph-grid-item` and the span
Each child of the grid is an `nph-grid-item`, which takes 1 to 12 columns. `span` applies in the base band,
below 768, and is 12 by default. `span-md` applies from 768, `span-lg` from 1024, `span-xl` from 1280 and
`span-xxl` from 1600. A span that is not set inherits the one of the smaller band (mobile first). The bands are
the values of `tokens_breakpoint`; in code they are media queries in rem, not tokens (P66, item 8). The
`nph-grid-item` has no sheet of its own: it is documented here.
| Situation | Spans |
|---|---|
| Form in columns | `span` 12 and `span-md` 6 |
| Row of cards | `span` 12, `span-md` 6, `span-lg` 4 and `span-xl` 3 |
| Main area and side area | main: `span` 12 and `span-lg` 8; side: `span` 12 and `span-lg` 4 |
## States
| State | Token | What changes for the person |
|---|---|---|
| Default | `grid/gap-default` | Items are placed on the 12 columns; the piece does not change with interaction |
| Panel | `grid/gap-panel` | The same, with the tighter gap of a dense panel |
**Feedback and focus:** the piece does not take focus and has no feedback. An invalid value falls back to
the default and warns in development.
**Business rule the piece carries:** the grid always has 12 columns. The bands follow the window, not the width of
the place where the grid sits. An item with more columns than the free ones goes down to the next row. The
content order is the reading and focus order.
**Domain error states:** none.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | No role and no ARIA attribute of its own; the screen reader reads the items in content order; not a data table |
| Accessible name | `not_applicable` |
| Keyboard and focus | The piece does not take focus; no property changes the position of an item |
| Contrast | The piece has no color; the contrast is that of each piece inside the items |
| Alternative to color | The piece uses no color; the columns are given by the gap |
## Relations
**Combines with:** `nph-grid-item`, `nph-stack`, `nph-card`.
**What is the parent:** the content area of the Shell block, which gives the page margin and the maximum
width, or an `nph-grid-item`.
**What is the child:** the `nph-grid-item`, which holds any Nephos piece, including an `nph-stack` or an `nph-card`.
**Which block this piece complements:** `shell`, whose content area holds the grid.
**Appears in layouts:** none.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Number of columns | `layout/columns` (12, every band) |
| Gap `default` | `grid/gap-default`, alias of `layout/gutter` (24) |
| Gap `panel` | `grid/gap-panel`, alias of `layout/gutter-compact` (16) |
**Usage restrictions:** the bands md 768, lg 1024, xl 1280 and xxl 1600 are not tokens. The piece draws no color.
**AI hints:**
- Use `nph-grid` when the columns must change with the window width; for one direction, use `nph-stack`.
- Wrap every piece in an `nph-grid-item` and give it a `span`.
- Start from `span` 12 and open columns in the larger bands.
- Use the gap `default` on screens and `panel` only in a dense panel.
## Examples
**Recommended case:** a form in two columns from `md`: two fields in `nph-grid-item` with `span` 12 and
`span-md` 6, and one field with `span` 12.
**Alternative case:** a row of cards: `nph-card` in `nph-grid-item` with `span` 12, `span-md` 6, `span-lg` 4 and
`span-xl` 3. A dense panel: the gap `panel`, with three indicators per row from `lg`.
## Anti-patterns
- **Do not use for the page margin or maximum width** — the Shell block has them.
- **Do not use to stack in one direction** — use `nph-stack`.
- **Do not put a piece directly in the grid** — wrap it in an `nph-grid-item`.
- **Do not reorder items by style** — the focus order must be the order seen.
## Sources and decisions
- **The repository `design.md`:** `layout/columns`, `layout/gutter`, `layout/gutter-compact`, `grid/gap-default`,
  `grid/gap-panel` and `tokens_breakpoint`.
- **The decision that originated it:** DSA-204, of 23-12-2026 (DP-GR1 to DP-GR8), and P66 item 8 for the bands.
- **Tests:** `packages/web-components/src/components/nph-grid/nph-grid.test.ts`.
- **Usage evidence:** none in code yet. The accepted board shows a form in two columns, a row of cards and a
  dense panel.
- **Storybook:** `packages/web-components/src/components/nph-grid/nph-grid.stories.ts`.
- **Figma:** `nph-grid` and `nph-grid-item` documentation frame (`9035:26`), set `9033:387` and companion
  `nph-grid-item` (`9033:35`) in `DS-IA-NEPHOS 5.0`.
