---
piece: paginated-table
level: block
status: active
solves: >-
  Gives the person one list of records to find a record, read its status and act on it without
  leaving the list: search, sortable columns, one status and one action per row, and pages. It is
  a set-up of the nph-data-table, with the load error added under the header.
use_when:
  - "A list of records that the person searches, sorts or acts on by row, such as documents to sign."
  - "Complete: the page bar with search and Filter, sortable columns, one action per row and the footer."
  - "Without bar: a short list of up to one page, with no search or filter."
  - "Without pagination: one page only; the footer is left out and the total goes to the caption."
  - "With bulk selection: the selection column and the bulk bar in place of the page bar while rows are selected."
do_not_use_when:
  - "To only read and compare data: use nph-table."
  - "To build the page layout: the block is the list, not the page."
  - "For records with a hierarchy: use nph-tree-table."
  - "For a list with infinite scroll or load more: it is not decided."
  - "To sort, filter or cut the list inside the table: the rows arrive ready."
api:
  columns:
    type: array
    required: true
    default: "[]"
    reflects: false
    constraint: >-
      The columns of the table, handed to the nph-data-table: `{ key, header, align?, group?,
      width?, sortable? }`. `sortable` makes the header a button that sorts the column. The
      signers column is the person cell of nph-table (V4), the Edit button is its button cell.
  rows:
    type: array
    required: true
    default: "[]"
    reflects: false
    constraint: >-
      The records of the page, already searched, sorted and paged: the block never cuts, sorts or
      filters a list. Each row is `{ key, name, cells }`; `name` is the record name, already
      localized, and completes the name of the box and of the more of the row. While the load
      error shows, the block hands the table no row and keeps this list.
  size:
    type: enum
    values: [default, large]
    required: false
    default: default
    reflects: false
    constraint: >-
      The size of the table: large on touch screens. There is no compact density (Q6). A value
      outside the list is the table's invalid input.
  sticky-header:
    type: boolean
    required: false
    default: "false"
    reflects: false
    constraint: "The header stays in view while the body scrolls."
  caption:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The title of the caption above the table. With one page, the caption carries the total (T-PD13)."
  description:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The description of the caption. Optional."
  total:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The total of the caption, already localized, such as `128`."
  label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The accessible name of the table when there is no caption."
  no-value-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "What a screen reader says for a cell with no value. The cell draws the no-value dash."
  loading:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: >-
      The cells hold a skeleton and the header stays. The host carries `aria-busy="true"` while it
      lasts, and only there. The load error wins over it.
  empty-heading:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      What is missing, with no row: the heading of the nph-empty in the table body. Required when
      the list can be empty. Fully empty and no results are the same body; `clear-label` makes it
      no results.
  empty-description:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "What the person can do, in the empty body. Optional."
  clear-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The text of Clear filter in no results, a button beside the nph-empty, as its sibling. With
      no text there is no button. It fires `nph-filter-clear`.
  error-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      What happened and how to solve it. With text, the load error shows in place of the rows: the
      header of the table stays, the body is left empty and the inline nph-notification (severity
      error, emphasis subtle) sits right under it, outside the table. Never guesses the cause.
  retry-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The text of Try again, in the load error. Required with `error-text`: without it the error
      is drawn with no action and the block emits console.warn in development, once.
  sort-key:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The key of the sorted column; empty, none is sorted. The block keeps what the person chose."
  sort-direction:
    type: enum
    values: ["", ascending, descending]
    required: false
    default: ""
    reflects: false
    constraint: "The direction of the sorted column; it is the value of `aria-sort` of the header."
  selectable:
    type: boolean
    required: false
    default: "false"
    reflects: true
    constraint: "Adds the selection column. The bulk bar goes in the slot `bulk`."
  selected:
    type: array
    required: false
    default: "[]"
    reflects: false
    constraint: "The keys of the selected rows. The block keeps what the person chose."
  select-all-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The name of the header box, already localized. Required with `selectable`."
  select-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The name of a row box, with `{name}`. Required with `selectable`."
  selected-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The count of the bulk bar, with `{count}` and `{total}`. The block writes it as
      `count-text` on the nph-toolbar in the slot `bulk`.
  actions:
    type: array
    required: false
    default: "[]"
    reflects: false
    constraint: >-
      The entries of the menu of the more of each row. Empty, there is no more column. Delete goes
      last, as a destructive entry.
  actions-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "The name of the more of a row, with `{name}`, such as `More actions for {name}`. Required with `actions`."
  page:
    type: number
    required: false
    default: "1"
    reflects: false
    constraint: "The page shown. The block keeps what the person chose."
  page-size:
    type: number
    required: false
    default: "null"
    reflects: false
    constraint: "Items per page. Without it, or without `total-items`, there is no footer."
  page-sizes:
    type: array
    required: false
    default: "[]"
    reflects: false
    constraint: "The sizes of the select of items per page. Without them, the wide footer is the range type."
  total-items:
    type: number
    required: false
    default: "null"
    reflects: false
    constraint: "The total of records, not of the page. With one page, no footer."
  pagination-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The name of the navigation of the nph-pagination.
      Already localized, and handed to the nph-data-table, which hands it to the nph-pagination.
  page-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The name of each page number, with `{page}`.
      Already localized, and handed to the nph-data-table, which hands it to the nph-pagination.
  first-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The name of the first arrow.
      Already localized, and handed to the nph-data-table, which hands it to the nph-pagination.
  previous-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The name of the previous arrow.
      Already localized, and handed to the nph-data-table, which hands it to the nph-pagination.
  next-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The name of the next arrow.
      Already localized, and handed to the nph-data-table, which hands it to the nph-pagination.
  last-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The name of the last arrow.
      Already localized, and handed to the nph-data-table, which hands it to the nph-pagination.
  position-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The position text, with `{start}`, `{end}` and `{total}`.
      Already localized, and handed to the nph-data-table, which hands it to the nph-pagination.
  page-size-label:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      The visible label of items per page, which also names its nph-select. Already localized,
      and handed to the nph-data-table, which draws it.
  page-status-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: >-
      What the status region says after a page change, with `{page}`, `{pages}`, `{from}`, `{to}`
      and `{total}`, such as `Page 3 of 13, rows 21 to 30` (T-PD4). Without it, nothing is said.
  sort-ascending-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "What the status region says after an ascending sort, with `{column}`. Without it, nothing is said."
  sort-descending-text:
    type: string
    required: false
    default: ""
    reflects: false
    constraint: "What the status region says after a descending sort, with `{column}`. Without it, nothing is said."
  slot-toolbar:
    type: "slot toolbar"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The page bar: an nph-toolbar type page with the search, named by what it filters, and Filter.
      Without content there is no bar, not even an empty one. The Filter bar block can sit here.
  slot-bulk:
    type: "slot bulk"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The bulk bar: an nph-toolbar type bulk, with no select all box of its own. It takes the place
      of the page bar while a row is selected. Without content, selecting leaves the page bar.
  event-nph-sort-change:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired on the host, bubbling, with `{ key, direction }`; the third click on a column gives empty key and direction."
  event-nph-page-change:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired on the host, bubbling, once, with `{ page, pageSize }`, for a page and for the items per page."
  event-nph-selection-change:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired on the host, bubbling, with `{ selected }`: the keys of every selected row."
  event-nph-row-action:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired on the host, bubbling, with `{ row, action }`: the Edit button of a row and an entry of its more."
  event-nph-filter-clear:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: "Fired on the host, bubbling, when Clear filter is pressed. It carries no detail."
  event-nph-action:
    type: "event"
    required: false
    default: "none"
    reflects: false
    constraint: >-
      The Try again event: the nph-action of the inner nph-notification, fired again on the host
      with `{ action: 'primary' }` (T-PD12). It is apart from `nph-filter-clear`.
variants:
  structure:
    axis: appearance
    choose_when: "Complete for a long list that is searched and paged; without bar for a short list; without pagination for one page; with bulk selection when the rows are acted on together. The structure is what the consumer gives, not a property (Q11)."
    do_not_combine_with:
      - "a compact density: there is none."
      - "the select all box in the bulk bar: it is in the table header."
  footer:
    axis: appearance
    choose_when: "The footer follows the width of the table area, never the window: the table type with the page size from 850 px, the page size label and select plus the range type from 420 to 849 px, and the range type only below 420 px. The block measures it on itself."
    do_not_combine_with: []
states:
  default:
    token: "data-table/stack-gap, data-table/header-background, data-table/border, table/row-height"
    changes_for_user: "The bar, the header, the rows and the footer, as the nph-data-table draws them."
  loading:
    token: "table/row-height, the skeleton of the cells"
    changes_for_user: "The header stays and skeletons take the place of the cells; the host has aria-busy."
  fully-empty:
    token: "data-table/stack-gap"
    changes_for_user: "The header stays and the nph-empty says what is missing; the status region says its heading once."
  no-results:
    token: "data-table/empty-gap"
    changes_for_user: "The nph-empty and Clear filter beside it; the status region says the heading once."
  error:
    token: "space/stack, the nph-notification tokens"
    changes_for_user: "The header stays, the body is empty and the inline notification with Try again sits under it, which is the alert."
business_rules:
  - "One nph-data-table instance draws the whole table: the block never draws a table by hand."
  - "The rows arrive ready: searched, sorted and paged by the consumer. The block never cuts, sorts or filters a list."
  - "The block keeps what the person chose (sort, selection, page and page size) and says it in the events, which it fires again on the host."
  - "The footer is chosen by the width of the table area, measured on the block."
  - "With one page, no footer, and the total goes to the caption."
  - "One status per row and the most used action in view; the others in the more menu, with Delete last."
  - "The load error is the inline nph-notification with Try again, never an nph-empty with a button. The header stays and the error is not repeated in the status region."
  - "One role=status region, always mounted and visually hidden, says the page after a page change, the sorted column after a sort and what is missing when the list becomes empty. The first render leaves it empty."
  - "aria-busy is on the host while the rows load, and only there."
  - "The block moves no focus."
  - "The texts are consumer content, already localized."
domain_errors:
  - "The load failed: the error state with Try again."
tokens:
  between_table_and_error: space/stack
  table: "the data-table/* and table/* tokens of nph-data-table and nph-table"
  load_error: "the nph-notification tokens, severity error, emphasis subtle"
ai_hints:
  - "Use nph-paginated-table for a list of records that the person searches, sorts, pages and acts on by row; hand it columns, rows already searched, sorted and paged, and the texts."
  - "Listen to nph-sort-change, nph-page-change, nph-filter-clear and nph-row-action, and with selection nph-selection-change; answer each by giving the block the rows of the new page."
  - "Show the load error with error-text and retry-label, and listen to nph-action for Try again."
  - "Put the page bar in the slot toolbar and the bulk bar in the slot bulk; leave the slot empty for a list without bar."
  - "Give each row a name, and the texts of the status region."
  - "For one page, leave page-size and total-items out and put the total in caption and total."
  - "Do not use it to only read data: use nph-table."
accessibility:
  semantics: "The table, the header, the sort, the selection and the keyboard are the nph-data-table's. The block adds aria-busy on the host while loading and one role=status region. The search is named by what it filters, such as Search document; the more of each row carries the record name; the pagination is a named nav and the current page carries aria-current=page. The load error keeps the role=alert of the nph-notification."
  accessible_name: "The table is named by the caption, or by `label`. The box of a row and the more are named with the record name. The Edit button is named by its visible text; adding the record name means a change to the nph-table button cell (T-PD3)."
  keyboard:
    - "Order: search, Filter, the sortable headers, the visible action and the more of the row, then page size and pagination. The row takes no focus, nor a header that does not sort."
    - "Enter or Space on a sortable header sorts the column; on Try again fires nph-action."
  focus: "The block draws no focus of its own and never moves it."
  contrast: "The block has no color of its own; each piece keeps its own, AA in light and dark. The status never depends on color alone: the text says which it is."
  color_alternative: "The sorted column shows the arrow of the direction and aria-sort; the selected row takes the mark at the inline start and the box is checked."
invalid_combinations:
  - "What the nph-data-table rejects — a size, a sort-direction or a column outside its rules — has the table's own result and its console.error in development."
  - "error-text with no retry-label — the error is drawn with no action and the block emits console.warn in development."
  - "The load error drawn as an nph-empty with a button."
  - "A compact density."
  - "The select all box in the bulk bar."
  - "More than one status badge in the same row."
  - "A list sorted, filtered or cut inside the table."
relations:
  combines_with: [nph-data-table, nph-table, nph-toolbar, nph-pagination, nph-notification, nph-empty, nph-skeleton, nph-avatar]
  parents: ["listing page", "page", "card"]
  children: [nph-data-table, nph-notification]
  complements_block: []
  appears_in: []
  requires: [nph-data-table]
  acceptable_variations:
    - "complete"
    - "without bar"
    - "without pagination"
    - "with bulk selection"
    - "the columns, the rows and the texts"
    - "the signers column with the count of the others"
    - "the size, default or large"
    - "the width of the table area, which chooses the footer"
  layout_context: "The listing page, together with the Empty and loading states block, whose error configuration it uses. The Filter bar block can fill the slot toolbar and the Bulk action bar block the slot bulk. Inside a card is not decided (T-PD6). It closes the Dashboard with cards and charts layout (DSA-200), in its table slot, on the wide and medium screens."
  composition_goal: "The person finds the record, reads its status and acts without leaving the list."
anti_patterns:
  - "Leaving a search with no result with a blank body."
  - "Marking a row by its background alone, with the box empty."
  - "Aligning numbers to the start."
  - "Writing an action as a link: use the button cell."
  - "More than one main action in the bar."
  - "Sorting, filtering or cutting the list inside the table."
  - "The select all box in the bulk bar."
  - "A compact density."
  - "Infinite scroll or load more without a decision."
  - "A button or a link inside the nph-empty."
  - "The load error as an nph-empty with a button."
  - "Choosing the footer by the window instead of the table area."
sources:
  design_md: "design.md, section 9, space/stack; the data-table/* and table/* tokens by the specs of nph-data-table and nph-table"
  decision: "Acceptance of the Figma documentation by the design owner, 2026-11-30, task DSA-164; the choices V4 and V6 of 2026-12-01; pending decisions T-PD1 to T-PD14 (T-PD3, T-PD4, T-PD11, T-PD13 and T-PD14 closed on 2026-12-04)"
  tests: "packages/web-components/src/blocs/nph-paginated-table/nph-paginated-table.test.ts"
  usage_evidence: "A list of documents to sign, with search, sort, row action and pages; the same list with no result for the search and with the load error"
  storybook: "packages/web-components/src/blocs/nph-paginated-table/nph-paginated-table.stories.ts"
  figma: "Blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page 2:5, documentation 783:28569, delivery 923:41690 and COMPONENT_SET 35:1131"
---
# paginated-table
The element is `nph-paginated-table`. The name of a block has no `nph-` prefix in its spec, as
`fichas/blocos/README.md` section 1 says; its Web Component keeps the prefix like every other.
## Function
**The problem it solves:** the person finds one record in a list, reads its status and acts on it
without leaving the list.
**When to use:**
- A list of records that the person searches, sorts or acts on by row.
- Complete, for a long list with search, filter, sortable columns, row action and footer.
- Without bar, for a short list of up to one page.
- Without pagination, for one page only.
- With bulk selection, when rows are acted on together.
**When NOT to use:**
- To only read and compare data: use `nph-table`.
- To build the page layout.
- For records with a hierarchy: use `nph-tree-table`.
- To sort, filter or cut the list inside the table: the rows arrive ready.
## Variants
**By appearance:** the four structures of the set, which are what the consumer gives and not a
property, and the footer, which follows the width of the table area.
**By size:** `default` or `large`, handed to the table; large on touch screens.
**By density:** `not_applicable`; there is no compact density.
**Choose this variant when:** complete for a long list; without bar for a short one; without
pagination for one page; with bulk selection when rows are acted on together. The footer is chosen
by the block from the width it measures on itself.
**Do not combine with:** a compact density; the select all box in the bulk bar.
## States
| State | Token | What changes for the person |
|---|---|---|
| default | `data-table/stack-gap`, `table/row-height` | The bar, header, rows and footer of the `nph-data-table` |
| loading | `table/row-height`, skeleton cells | The header stays and skeletons take the place of the cells; the host has `aria-busy` |
| fully empty | `data-table/stack-gap` | The header stays and the `nph-empty` says what is missing |
| no results | `data-table/empty-gap` | The `nph-empty` and Clear filter beside it |
| error | `space/stack`, the `nph-notification` tokens | The header stays, the body is empty and the inline notification with Try again sits under it |
**Feedback and focus:** hover, focus, sort, selection and disabled belong to the `nph-data-table`
and to the pieces it carries; the block adds nothing and never moves the focus.
**Business rule the piece carries:**
- One `nph-data-table` draws the whole table.
- The rows arrive ready; the block keeps what the person chose and says it in events.
- The footer follows the width of the table area.
- The load error is the inline `nph-notification` with Try again, never an `nph-empty` with a button.
- One `role="status"` region says the page, the sort and the empty list; `aria-busy` is on the host
  while loading.
**Domain error states:** the failed load, drawn as the error state.
**Decisions:** T-PD3 (the Edit button is named by its visible text), T-PD4 (the texts of the status
region), T-PD11 (the load error under the header, outside the instance), T-PD13 (the total in the caption
without pagination) and T-PD14 (the development message of the empty body is accepted) were closed by the
code owner on 2026-12-04 (task DSA-164, `decision_refs`), and so were T-PD5 (the block draws no button in
the fully empty state; when `nph-data-table` draws the sibling one, the block takes it as it is), T-PD7 (every
column stays on a narrow table area, with the horizontal scroll of `nph-table` and its focus ring, and no card
view) and T-PD8 (the width of each column is set in use; a long text goes in the truncated cell, with tooltip
and focus). The other items marked T-PD (status as text or badge, the row action, the short list inside a
card, the colors of the Composition frame, the count of the signers and the error configuration) follow the provisional behavior until the deciders answer; a change goes back to this spec.
## Accessibility
| Criterion | Rule |
|---|---|
| Semantics | The table, header, sort, selection and keyboard are the `nph-data-table`'s; the block adds `aria-busy` on the host while loading and one `role="status"` region; the error keeps the `role="alert"` of the `nph-notification` |
| Accessible name | The table by its caption or `label`; the search by what it filters; the box and the more of a row by the record name; Edit by its visible text |
| Keyboard and focus | Search, Filter, the sortable headers, the visible action and the more of the row, page size, pagination; the row takes no focus; the block does not move it |
| Contrast | Each piece keeps its own, AA in light and dark; the block has no color of its own |
| Alternative to color | The arrow and `aria-sort` for the sort; the mark and the checked box for the selection; the status is text |
| Touch target | Size `large` on touch screens; each control is the piece of its own spec |
| Announcement | The status region says the page, the sorted column and the empty list; nothing for the error |
## Relations
**Combines with:** `nph-data-table`, `nph-table`, `nph-toolbar`, `nph-pagination`,
`nph-notification`, `nph-empty`, `nph-skeleton` and `nph-avatar`.
**What is the parent:** a listing page, a page or a card, which gives the width of the table area.
**What is the child:** `nph-data-table` and `nph-notification`, both inside the block; the page bar
and the bulk bar come in the slots.
**Which block this piece complements:** none.
**Appears in the layouts:** none yet.
**Requires:** `nph-data-table` only; the inner pieces come through it.
**Acceptable variations:** complete, without bar, without pagination, with bulk selection; the
columns, rows and texts; the signers column with the count of the others; the size; the width of
the table area, which chooses the footer.
**Layout context:** the listing page, together with the Empty and loading states block, whose error
configuration it uses. The Filter bar block can fill the slot toolbar and the Bulk action bar block
the slot bulk. Inside a card is not decided.
**Composition goal:** the person finds the record, reads its status and acts without leaving the
list.
## Tokens, intent and AI hints
| Part | Token |
|---|---|
| Space between caption, bar, table and footer | `data-table/stack-gap` |
| Header and borders | `data-table/header-background`, `data-table/border` |
| No results body | `data-table/empty-gap` |
| Footer | `data-table/pagination-gap`, `data-table/page-size-label-foreground`, `data-table/page-size-width` |
| Rows and cells | `table/row-height`, `table/row-height-large`, `table/foreground`, `table/muted-foreground` |
| Between the table and the load error | `space/stack` |
| Load error | the `nph-notification` tokens |
**Usage restrictions:** the block creates no token and no `::part`, and has no background, border or
shadow. Each piece reads its own tokens by its own spec.
**AI hints:**
- Use the block for a list of records that the person searches, sorts, pages and acts on by row;
  hand it the columns, the rows already searched, sorted and paged, and the texts.
- Answer `nph-sort-change`, `nph-page-change` and `nph-filter-clear` by giving it the rows of the
  new list.
- Show the load error with `error-text` and `retry-label`, and listen to `nph-action`.
- Put the page bar in the slot `toolbar` and the bulk bar in the slot `bulk`.
- Give each row a name and the texts of the status region.
## Examples
**Recommended case:** the complete list of documents to sign, with search, filter, sortable
columns, the signers with the count of the others, status, Edit and more, and the footer.
**Alternative case:** the short list without pagination, and the search that finds nothing, with
Clear filter beside the `nph-empty`.
## Anti-patterns
- **Do not leave a search with no result with a blank body** — use the no results body.
- **Do not mark a row by its background alone** — the box is checked too.
- **Do not align numbers to the start** — align them to the end.
- **Do not write an action as a link** — use the button cell.
- **Do not sort, filter or cut the list inside the table** — the rows arrive ready.
- **Do not put the select all box in the bulk bar** — it is in the table header.
- **Do not use a compact density.**
- **Do not draw the load error as an `nph-empty` with a button** — use the inline notification.
- **Do not choose the footer by the window** — use the width of the table area.
## Sources and decisions
- **The repository `design.md`:** section 9 and the tokens in the table above.
- **The decision that originated it:** acceptance of the Figma documentation by the design owner on
  2026-11-30 (task DSA-164) and the choices V4 and V6 of 2026-12-01; T-PD1 to T-PD14 (T-PD3, T-PD4, T-PD11, T-PD13 and T-PD14 closed on 2026-12-04; the rest pending).
- **Tests:** `packages/web-components/src/blocs/nph-paginated-table/nph-paginated-table.test.ts`.
- **Usage evidence:** a list of documents to sign, with search, sort, row action and pages; the same
  list with no result for the search and with the load error.
- **Storybook:** `packages/web-components/src/blocs/nph-paginated-table/nph-paginated-table.stories.ts`.
- **Figma:** blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:5`, documentation `783:28569`, delivery
  `923:41690`, set `35:1131`.
