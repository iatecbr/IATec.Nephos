# Recipe: listing

A page that lists records the person searches, filters, sorts, pages and acts on by row, such as documents to sign. Sources: the sheets of the four blocks below, `design.md` §2f and the grid rules in [SKILL.md](../SKILL.md).

## Goal

Show one list of records with the title of the page above it, a bar to search and filter, the table with its pages, and a clear state for waiting, nothing to show, nothing found and a failed load.

## Blocks, in order from the top of `main`

1. [`nph-page-header`](../../nephos-choose-component/references/blocks/page-header.md). It is the first thing inside `main`. Its h1 is the title of the page. It holds the actions of the whole page, such as the create action. The search, the filters and the create action of the list are not its job: the sheet sends them to the table toolbar. Why: one h1 per page, and the block gives the space below it (`space/section`).
2. [`nph-filter-bar`](../../nephos-choose-component/references/blocks/filter-bar.md). Below the page header and above the table. It searches and filters, shows the applied filters as chips and opens the panel. Why: the person must see each applied filter and remove one or all, and the filters do not fit on the search line. For a short filter of few fields, the sheet says `nph-popover` instead, and then this recipe has no filter bar.
3. [`nph-paginated-table`](../../nephos-choose-component/references/blocks/paginated-table.md). The list itself: sortable columns, one status and one action per row, and pages. The rows arrive already searched, sorted and paged; the block cuts and sorts nothing. Why: one `nph-data-table` instance draws the whole table, and the block keeps what the person chose and says it in events.
4. [`nph-empty-and-loading-states`](../../nephos-choose-component/references/blocks/empty-and-loading-states.md). Only for a list or content area that is not an `nph-paginated-table`. The table carries its own loading, empty, no-results and error states through its own properties (`loading`, `empty-heading`, `empty-description`, `clear-label`, `error-text`, `retry-label`). Do not nest this block in the table.

## Open point of the sheets

The filter bar sheet places the bar below the page header and above the table. The paginated table sheet says the filter bar "can" fill its toolbar slot and calls the placement inside a card undecided (T-PD6). Both are written, neither is closed. Put the filter bar as a sibling above the table unless the code owner decides otherwise, and say that the placement is open.

## Layout rules

- The blocks stack in one column that spans the 12 columns, inside the page margin. The page header owns the space below it (`space/section`, a margin of the block). For the space between the filter bar and the table the sheets state no value; use the `space/section` token for different subjects (§2c) and say it was your choice.
- The table is operated, so the column stops at `layout/max-app`. Never stretch it further (A51).
- The table has no compact density. On a touch screen the size is large.

## States, one at a time, in the same area

| State | What to draw |
|---|---|
| Loading | The table `loading`: the header stays and skeleton cells take the place of the cells |
| Fully empty | The table `empty-heading`, which says what is missing. When there is no record at all, the filter bar is not shown |
| No results | The same body with `clear-label`, which adds Clear filter as a sibling of the empty piece |
| Load error | The table `error-text` with `retry-label`. The header stays, the body is empty and the inline notification with Try again sits under the table |

The load error is the inline `nph-notification` with Try again, never an `nph-empty` with a button. The table draws that notification itself from `error-text` and `retry-label`; the page writes no notification of its own. The page answers each event of the table by handing it the rows of the new page.

## Accessibility

- One h1, inside `main`, from the page header. No second h1.
- Tab order: the page actions, the search, Filter, the sortable headers, the row actions, then page size and pagination. The row itself takes no focus.
- The filter bar container is a search landmark named by its `label`. The search has its own accessible name, not only a placeholder.
- The table has one status region that says the page after a change of page, the sorted column after a sort and what is missing when the list becomes empty. The error is a `role="alert"` and is not repeated there.
- A status is a word, never a color alone. A sorted column shows the arrow and the sort state.

## Narrow width

- The page header stacks below 768 px of its container. With two actions both stay visible down to 320 px; with more, the main one stays and the rest go to a menu.
- The filter bar works down to 320 px with no horizontal scroll. The panel is a megamenu from 768 px of window width and a side panel below it. The window decides, not the code.
- The footer of the table is chosen by the width of the table area, not by the window.
- The page margin becomes `layout/margin-compact` below 768 px.

## Anti-patterns

- Two h1 on the page, or the breadcrumb inside the page header. The breadcrumb belongs to the shell.
- The search or the filters in the page header.
- Sorting, filtering or cutting the list inside the table.
- A blank table body when a search finds nothing.
- The load error as an `nph-empty` with a button.
- A button or a link inside the `nph-empty`.
- The count of filters in an `nph-badge`; it goes in the Filter label.
- Disabling the search and Filter while the list loads.
- A spinner as the only sign of waiting.

## Stories that show it

Each file has the stories listed; the titles start with `Blocs/<tag>/Validation`.

- `packages/web-components/src/blocs/nph-page-header/nph-page-header.stories.ts`: `SideBySide`, `Stacked`, `ItemHeader`, `LongTitle`, `RequiredExamples`.
- `packages/web-components/src/blocs/nph-filter-bar/nph-filter-bar.stories.ts`: `Variants`, `NarrowScreen`, `SidePanel`, `SidePanelFrame`, `RequiredExamples`.
- `packages/web-components/src/blocs/nph-paginated-table/nph-paginated-table.stories.ts`: `Structures`, `States`, `FooterByWidth`, `RequiredExamples`.
- `packages/web-components/src/blocs/nph-empty-and-loading-states/nph-empty-and-loading-states.stories.ts`: `Loading`, `EmptyStates`, `ErrorState`, `RequiredExamples`.

No story composes the four blocks on one page. The order above comes from the sheets, and the stories show each block alone.
