---
piece: dashboard-with-cards-and-charts
level: block
status: active
solves: >-
  Sums up one period on one report page: the main numbers in indicator cards, how they changed and how they
  compare in chart cards, and below them the items of the period in a table. One period selector for the whole
  page, with the time of the last update, and each card loads, stays empty and fails on its own. It is the first
  layout of the repository and keeps the block piece path for now (PC-PD8).
use_when:
  - "A report or follow-up screen: usage, billing, storage use, progress of a process."
  - "An indicator when one number answers; a chart when the question is how it changed or how it compares; the table when the person needs to find the item."
  - "Inside the content area of the Shell, below the Page header block, with the Paginated table block closing the page."
do_not_use_when:
  - "One number alone inside another screen: use nph-card with the nph-chart highlight."
  - "A list the person filters and edits: use the Paginated table block."
  - "The page of a single chart: use nph-chart in an nph-card."
  - "A data editing screen or a form."
api:
  periods:
    type: "NphDashboardPeriod[]"
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The options of the one period selector of the page, each { value, label }, already localized.
      With no option and no update text the period row is not drawn.
  period:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The value of the chosen period. A value that is not in periods emits console.warn in development, once.
      Kept in step with the selector when the person chooses.
  period-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The accessible name of the period selector, which has no visible label, such as `Período`. The property is periodLabel."
  updated-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The update text at the end of the period row, already localized, with the time and the closing rule of the
      period, such as `Atualizado hoje, 08:00`. When it changes after the first render, a status region says it once
      (PC-PD4). The property is updatedText.
  indicators:
    type: "NphDashboardIndicator[]"
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The indicator cards, in order of importance: { id, title, description?, value, change?,
      changeLabel?, direction?, sense?, comparison?, state? }. value and change come already formatted and
      localized. direction is up (default), down or steady; sense is neutral (default), positive or negative and is
      declared by the page. changeLabel is the whole change as a sentence for a screen reader. state is ready
      (default), loading or error. An indicator empty in the period is ready with the value zero and no change. A
      state outside the three leaves the indicator out and emits console.error in development.
  charts:
    type: "NphDashboardChart[]"
    required: false
    default: "empty list"
    reflects: false
    constraint: >-
      Property only. The chart cards: { id, title, description?, state?, type, categories, series, summary, goal?,
      goalLabel?, showValues?, unit?, typeLabel?, viewTableLabel? }. type, state, categories, series, goal and
      summary are the ones of nph-chart, which draws its own loading, empty, no result and error under the card
      header. viewTableLabel names the `Ver como tabela` button of that card and should include the title. A type or
      a state outside nph-chart's lists leaves the card out and emits console.error in development.
  chart-texts:
    type: NphDashboardChartTexts
    required: false
    default: "empty object"
    reflects: false
    constraint: >-
      Property only. The visible texts every chart shares, already localized, with the names of the nph-chart text
      properties in camelCase: othersLabel, seriesLabel, totalLabel, noDataLabel, noValueLabel, categoryLabel,
      valueLabel, differenceLabel, viewTableLabel, viewChartLabel, retryLabel, errorMessage, loadingLabel,
      emptyHeading, emptyDescription, noResultHeading, noResultDescription, noSeriesHeading and
      noSeriesDescription. The property is chartTexts.
  locale:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The locale of the numbers of the charts. Empty takes the one of the browser."
  indicators-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The name of the list of indicators, already localized. The property is indicatorsLabel."
  charts-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The name of the list of chart cards, already localized. The property is chartsLabel."
  loading-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The hidden word of an indicator that loads, passed to the loading state of nph-card. The property is loadingLabel."
  error-text:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The sentence of an indicator with an error, such as `Não foi possível carregar`. The property is errorText."
  retry-label:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The action of an indicator with an error, such as `Tentar de novo`. The property is retryLabel."
  table-title:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: >-
      The title of the table section, an h2 written by the block, and the text to give the label property of the
      Paginated table block. Empty with a table given emits console.warn in development. The property is tableTitle.
  table-description:
    type: string
    required: false
    default: "empty"
    reflects: false
    constraint: "The description under the title of the table section. The property is tableDescription."
  header:
    type: slot
    required: false
    default: "none"
    reflects: false
    constraint: "The Page header block. Its h1 is the one title of the page. The block only removes the margin below it, because the gap of the page takes its place."
  table:
    type: slot
    required: false
    default: "none"
    reflects: false
    constraint: "The Paginated table block of the period, named through its label property with the text of table-title and with no caption. Not drawn below 768 px of container (PC-PD3)."
  nph-period-change:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires on the host (bubbles, composed) when the person chooses a period, with detail { value }. The block
      loads nothing: the page sets every chart state to loading, gives the data back and sets the new
      updated-text. The focus stays on the selector. The input event of the select does not leave the block.
  nph-retry:
    type: event
    required: false
    default: "none"
    reflects: false
    constraint: >-
      Fires on the host (bubbles, composed) when Try again of one card is activated, with detail { kind, id }:
      kind is indicator or chart, id is the id of the card. It loads only that card again. The nph-retry of the
      chart has no id and does not leave the shadow root.
variants:
  screen:
    axis: appearance
    choose_when: "Not a property: the width of the block decides. Wide from 1024 px, medium from 768 to 1023 px, phone below 768 px, measured on the layout container and not on the window (PC-PD7)."
    do_not_combine_with:
      - "the table section on the phone screen."
  content:
    axis: appearance
    choose_when: "One indicator or more and one chart card or more, with or without the table section."
    do_not_combine_with:
      - "a period in a card, unless that card has its own period."
states:
  default:
    token: "space/section between the bands, space/stack between the cards; the cards bring their own card/* and chart/* tokens"
    changes_for_user: "The page does not change with interaction: hover and focus belong to the pieces."
  loading:
    token: "chart/plot-height, and card/* for the loading state of nph-card"
    changes_for_user: "Each chart card shows the skeleton of nph-chart with its header in view; an indicator that loads uses the loading state of nph-card, which draws no title. A period change sets every chart to loading and back."
  empty:
    token: "chart/plot-height"
    changes_for_user: "Empty in the period: the indicators show zero with no change and the charts show the empty state with their header in view. Empty in the period wins over no result."
  no-result:
    token: "chart/plot-height"
    changes_for_user: "The charts say there is no data for the filter, and the indicators keep the period."
  error:
    token: "chart/error-icon-foreground, chart/error-icon-size, chart/error-gap, chart/error-stack-gap"
    changes_for_user: "Only the card that failed shows the error and Try again; the rest of the page goes on. An indicator keeps its title and description and shows the sentence in place of the value."
business_rules:
  - "One period for the whole page, at the top, with the update time: cards with different periods confuse the comparison."
  - "Each card loads, stays empty and fails on its own; a card with an error never hides the rest, and a card in error loads again on a period change."
  - "Every chart card keeps its header in every state of nph-chart, and keeps `Ver como tabela`."
  - "The change is shown with an arrow, a number and the comparison base, never by color alone; the sense is declared by the page."
  - "The indicators are in order of importance: the first one is read first and, on the phone, takes the whole row."
  - "From 1024 px of container the indicators split the row into equal cards with a 220 px minimum, wrapping what does not fit; six give five and one, and the sixth stretches across the row."
  - "From 768 to 1023 px the indicators are two per row and the one left over takes the row; the charts are one below the other."
  - "Below 768 px the first indicator takes the row and the others are two per row; the period is full width and large; the table section is not drawn."
  - "Cards in the same row have the same height. The chart follows the width of its card, not of the window."
  - "The cards wrap instead of scrolling sideways."
  - "The block loads nothing: the page gives the data, sets the states and listens to nph-period-change and nph-retry."
domain_errors: []
tokens:
  indicator_min_width: dashboard/indicator-min-width
  between_bands: space/section
  between_cards: space/stack
  table_title_to_description: space/stack-tight
  period_and_update_on_phone: space/stack-snug
  update_text: color/muted-foreground, text/caption
  table_title: color/foreground, text/heading-sm
  table_description: color/muted-foreground, text/body-sm
  highlight: chart/highlight-gap, chart/delta-gap, chart/delta-icon-size, chart/delta-icon-positive, chart/delta-icon-negative, chart/delta-icon-neutral, chart/foreground, chart/label-foreground
  indicator_error: chart/error-icon-foreground, chart/error-gap, chart/error-stack-gap
  focus_room: card/border-width, border/width, focus/ring-width
ai_hints:
  - "Use nph-dashboard-with-cards-and-charts as the report page; put the Page header block in the header slot and the Paginated table block in the table slot."
  - "Give it periods, period and updated-text; on nph-period-change set every chart state to loading, give the data back and set the new updated-text."
  - "Pass indicators and charts as properties, with an id each, and every visible text already localized, with chart-texts for the charts."
  - "Declare the sense of each change on the page; never paint a series or a value by the situation."
  - "Listen to nph-retry and load only the card named by its kind and id."
  - "Give the block a width: it measures its own width, so the screen follows the container and not the window."
  - "Words people use for it: report page, dashboard, consumption report, indicators and charts."
accessibility:
  semantics: "The indicators and the charts are two lists, one li per card, named by indicators-label and charts-label. The Page header gives the one h1; every card title is a heading of level 2 and the table section title is an h2, with no skipped level (PC-PD5). One role status region, always mounted and visually hidden, says the new update text once."
  accessible_name: "The period selector is named by period-label. Each chart card carries a title and a description, and the chart area is named by the summary of nph-chart. The Paginated table block is named by its label property with the text of table-title."
  keyboard:
    - "Tab follows the page: the Page header actions, the period, then in each chart card the chart, the legend and `Ver como tabela`, then the search, the filters, the rows and the pagination of the table."
    - "The indicator card takes no focus: it does nothing."
    - "Esc and click outside do not apply: the layout opens no layer; the period list and the chart tooltip follow their own specs."
  focus: "The period, the Page header actions, the marks and the legend of the chart, `Ver como tabela` and the table controls show the focus of their own piece. The page leaves card/border-width plus border/width plus focus/ring-width on its four sides, so no card clips a ring. After a period change the focus stays on the selector."
  contrast: "The layout creates no color: texts and controls use the colors of the Nephos pieces and blocks; the chart series follow nph-chart, where chart/2 is 1.92:1 in light by choice, with color never alone."
  color_alternative: "The change goes with an arrow, a number and the comparison base; the chart series have a legend or a direct label, and every chart card has `Ver como tabela`."
invalid_combinations:
  - "A list property that is not a list: the block draws nothing."
  - "An indicator state outside ready, loading and error, or a chart type or state outside nph-chart's lists: that card is left out."
  - "A period in a card besides the one of the page, unless that card has its own period."
  - "The table section on the phone screen."
relations:
  combines_with: [nph-page-header, nph-select, nph-card, nph-chart, nph-button, nph-paginated-table, nph-skeleton, nph-empty, nph-icon]
  parents: ["the content area of the Shell"]
  children: [nph-page-header, nph-select, nph-card, nph-chart, nph-button, nph-paginated-table, nph-icon]
  complements_block: []
  appears_in: ["report", "dashboard"]
  requires:
    - "the Page header block, in the header slot, for the title, the description and the actions"
    - "nph-select for the period, with the calendar icon"
    - "nph-card for the indicator cards (outlined, compact) and the chart cards (outlined, default)"
    - "nph-chart for the charts, `Ver como tabela` and the states of the chart cards; the highlight of the indicator uses its tokens"
    - "nph-button for Try again of an indicator"
    - "the Paginated table block in the table slot, for the period table on the wide and medium screens"
  acceptable_variations:
    - "the screen, wide, medium or phone, set by the width of the block"
    - "how many indicators (one or more) and how many chart cards (one or more)"
    - "the chart type of each card, from nph-chart"
    - "with or without the period table"
  layout_context: "The content area of the Shell, in report and follow-up screens (usage, billing, storage, progress of a process). The Page header block opens the page and the Paginated table block closes it."
  composition_goal: "Let the person check the numbers of one period and see where they come from, on one page."
anti_patterns:
  - "Removing `Ver como tabela` from a chart card: whoever does not read the chart is left without the numbers."
  - "Showing the change with the number only: with no arrow and no comparison base, nobody knows whether it went up or down, nor compared to what."
  - "Removing the title and the description of a chart card: the chart does not say what it shows."
  - "Putting a period in each card when the page has one."
  - "Scrolling the row of cards sideways instead of wrapping it."
sources:
  design_md: "design.md, section 9, breakpoints md and lg, space/section, space/stack, space/stack-snug, space/stack-tight, text/caption, text/heading-sm and text/body-sm"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-12-08, task DSA-200; pending decisions PC-PD1 to PC-PD11"
  tests: "packages/web-components/src/blocs/nph-dashboard-with-cards-and-charts/nph-dashboard-with-cards-and-charts.test.ts"
  usage_evidence: "Report screen of a signature product prototype, a reference of function only (see the task DSA-200)"
  storybook: "packages/web-components/src/blocs/nph-dashboard-with-cards-and-charts/nph-dashboard-with-cards-and-charts.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:11, Root 2820:14414, documentation 3172:5704, Annex 3174:14659 and COMPONENT_SET 2823:22061"
---
# dashboard-with-cards-and-charts
The element is `nph-dashboard-with-cards-and-charts`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other. It is the first
layout of the blocks file and takes the block piece path `blocos/dashboard-with-cards-and-charts` for now
(PC-PD8). Its code lives in `packages/web-components/src/blocs/nph-dashboard-with-cards-and-charts/`.
## Function
**The problem it solves:** a report page sums up one period, so the person checks the main numbers, sees how they
changed and how they compare, and finds the items of the period in the table below, all on one page.
**When to use:**
- A report or follow-up screen: usage, billing, storage use, progress of a process.
- An indicator when one number answers; a chart when the question is how it changed or how it compares; the
  table when the person needs to find the item.
- Inside the content area of the Shell, below the Page header block.
**When NOT to use:**
- One number alone inside another screen: `nph-card` with the `nph-chart` highlight.
- A list the person filters and edits: the Paginated table block.
- The page of a single chart.
- A data editing screen or a form.
## Variants
**By appearance:** the screen, which is the width of the block and not a property, and the content: how many
indicators and chart cards, the chart type of each card, with or without the period table.
**By size:** `not_applicable`; the period selector is large on the phone and the titles wrap there.
**By density:** the indicator cards take the compact density and the chart cards the default one; the block sets
both.
**Choose this variant when:** the screen follows the width of the container: wide from 1024 px, medium from 768 to
1023 px, phone below 768 px (PC-PD7).
**Do not combine with:** the table section on the phone; a period in a card, unless that card has its own.
### The screens
| Screen | Indicators | Charts | Table |
|---|---|---|---|
| Wide, from 1024 px (drawn at 1280) | One row of equal cards with a 220 px minimum, wrapping what does not fit; what is left over stretches across the row | Half and half | Drawn |
| Medium, 768 to 1023 px | Two per row, the one left over takes the row | One below the other | Drawn |
| Phone, below 768 px | The first indicator takes the row, the others are two per row | Full width | Not drawn (PC-PD3) |
A chart card alone takes the full width on every screen. The cards of a row have the same height.
## States
| State | Token | What changes for the person |
|---|---|---|
| Ready | `space/section`, `space/stack` | The indicators, the charts and the table |
| Loading | `chart/plot-height` | The chart card shows the skeleton with its header in view; the indicator uses the loading state of `nph-card` |
| Empty in the period | `chart/plot-height` | Indicators at zero with no change, charts with the empty state |
| No result | `chart/plot-height` | Charts with the no result state; the indicators keep the period |
| Error in one card | `chart/error-icon-foreground` | Only that card shows the error and Try again; the rest of the page goes on |
**Feedback and focus:** hover and focus belong to the pieces. A period change keeps the focus on the selector and
sets every card to loading; one status region says only the new update time, once (PC-PD4).
**Business rule the piece carries:**
- One period for the whole page, with the update time at the end of the row.
- Each card loads, stays empty and fails on its own, with the header of the chart card in view.
- The change is an arrow, a number and the comparison base, never color alone.
- Wrap the row of cards instead of scrolling sideways.
**Domain error states:** none; a list that is not a list draws nothing and says why in development.
**Provisional decisions:** PC-PD1 to PC-PD11 in the task DSA-200, all open. The code follows the recommended or
provisional behavior until the deciders answer:
- The chart follows the width of its card (PC-PD1).
- The indicator with an error shows an error icon, the sentence and Try again in place of the value, with no new
  variant in `nph-card` (PC-PD2).
- The table section is not drawn below 768 px (PC-PD3).
- The focus stays on the selector, one status region says the update time once, and the period in the address of the
  page is the page's job (PC-PD4).
- The level of the headings is 2 for every card and for the table section (PC-PD5).
- Titles keep one line with an ellipsis on the wide and medium screens and wrap on the phone through `wrap-heading`,
  with the full title in the DOM; the two line limit waits for the property of `nph-card` (PC-PD6).
- The limits are measured on the container (PC-PD7), and the minimum of 220 px is the token
  `dashboard/indicator-min-width` (B1 closed).
- The piece keeps the block path and its folder among the blocks (PC-PD8).
- The indicator draws its highlight with the `chart/highlight-gap` and `chart/delta-*` tokens until `nph-chart` offers
  the highlight-only use (PC-PD9).
- `Ver como tabela` is the compact button of `nph-chart` on touch (PC-PD10).
- The table section title is `text/heading-sm` with `space/stack-tight`, as drawn (PC-PD11).
A change goes back to this spec.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | Two lists, one `li` per card, named by `indicators-label` and `charts-label`; the `h1` from the Page header, the card titles and the table title at level 2; one `role="status"` region for the update time |
| Accessible name | The period by `period-label`; each chart card by its title and description, the chart area by its `summary`; the table by `label` with the text of `table-title` |
| Keyboard and focus | Tab follows the page order; the indicator takes no focus; the focus stays on the period selector after a change |
| Contrast | The layout creates no color; the pieces carry theirs |
| Alternative to color | The change has an arrow, a number and the comparison base; the series have a legend or a direct label; `Ver como tabela` in every chart card |
| Touch target | On the phone the period is large (44 px) and the Page header buttons follow their block; `Ver como tabela` follows `nph-chart` (PC-PD10) |
| Loading | The chart area that loads has `aria-busy`, and the live region of `nph-chart` announces the states |
| No sideways scroll | The cards wrap (WCAG 1.4.10) |
## Relations
**Combines with:** the Page header block, `nph-select`, `nph-card`, `nph-chart`, `nph-button`, the Paginated table block, `nph-skeleton`, `nph-empty` and `nph-icon`.
**What is the parent:** the content area of the Shell.
**What is the child:** the Page header block, `nph-select`, `nph-card`, `nph-chart`, `nph-button`, `nph-icon` and the Paginated table block.
**Which block this piece complements:** none. **Appears in layouts:** report and dashboard screens.
**Requires:** the Page header block; `nph-select` for the period; `nph-card` for the indicator and the chart cards; `nph-chart` for the charts, `Ver como tabela` and the card states; `nph-button`; the Paginated table block for the period table.
**Acceptable variations:** the screen, wide, medium or phone; how many indicators and chart cards; the chart type of each card; with or without the period table.
**Layout context:** the content area of the Shell, in report and follow-up screens. The Page header block opens the page and the Paginated table block closes it.
**Composition goal:** let the person check the numbers of one period and see where they come from, on one page.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Minimum width of an indicator on the wide screen | `dashboard/indicator-min-width` |
| Between the bands of the page | `space/section` |
| Between the cards | `space/stack` |
| Table title to its description | `space/stack-tight` |
| Period and update text on the phone | `space/stack-snug` |
| Update text | `color/muted-foreground`, `text/caption` |
| Table section title and description | `text/heading-sm`, `color/foreground`, `text/body-sm`, `color/muted-foreground` |
| Highlight of the indicator | `chart/highlight-gap`, `chart/delta-gap`, `chart/delta-icon-size`, `chart/delta-icon-positive`, `chart/delta-icon-negative`, `chart/delta-icon-neutral`, `chart/foreground`, `chart/label-foreground`, `text/heading-lg`, `text/label-sm`, `text/caption` |
| Error of an indicator | `chart/error-icon-foreground`, `chart/error-gap`, `chart/error-stack-gap`, `text/body-md` |
| Room of the focus ring | `card/border-width`, `border/width`, `focus/ring-width` |
**Usage restrictions:** the layout's own token layer is one semantic token, `dashboard/indicator-min-width`, the
220 px minimum of an indicator, created by the design owner (B1 of DSA-200); it creates no other. The cards, the
chart, the select, the button and the table bring their own tokens by instance.
**AI hints:** see the YAML.
## Examples
**Recommended case:** the consumption report on the wide screen. One period for the page, the indicators in one row,
packages per month beside storage per folder, and the table of the period.
**Alternative case:** the same page on the medium screen, with the indicators two per row and the charts one below
the other, and the phone, with the main indicator at full width, the others two per row, period and charts at full
width and the page ending after the charts.
## Anti-patterns
- **Do not remove `Ver como tabela` from a chart card** — whoever does not read the chart is left without the numbers.
- **Do not show the change with the number only** — use the arrow, the number and the comparison base.
- **Do not remove the title and the description of a chart card** — the chart does not say what it shows.
- **Do not put a period in each card** when the page has one.
- **Do not scroll the row of cards sideways** — wrap it.
## Sources and decisions
- **The repository `design.md`:** the tokens in the table above and the breakpoints.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on 2026-12-08 (task
  DSA-200); PC-PD1 to PC-PD11 pending.
- **Tests:** `packages/web-components/src/blocs/nph-dashboard-with-cards-and-charts/nph-dashboard-with-cards-and-charts.test.ts`.
- **Usage evidence:** the report screen of a signature product prototype, a reference of function only.
- **Storybook:** `packages/web-components/src/blocs/nph-dashboard-with-cards-and-charts/nph-dashboard-with-cards-and-charts.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:11`, Root `2820:14414`, documentation `3172:5704`,
  Annex `3174:14659`, set `2823:22061`.
- **Notes outside the layout (owners in the task):** the Paginated table instance on the Figma medium screen needs
  the narrower footer (design owner); the two `Ver como tabela` buttons need their own names through
  `viewTableLabel`; `nph-chart` lacks the highlight-only use and a touch size.
