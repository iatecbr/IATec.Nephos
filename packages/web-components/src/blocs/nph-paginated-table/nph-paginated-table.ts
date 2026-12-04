/**
 * `nph-paginated-table` — the Paginated table block: a list of records that the person searches,
 * sorts, pages and acts on by row, built from one `nph-data-table` and nothing drawn by hand.
 *
 * It is the fifth block of the repository (DSA-164). A block is a Web Component like any other, so
 * the element carries the `nph-` prefix; only its spec and its task name it without it
 * (`blocos/paginated-table`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame `783:28569`,
 * delivery `923:41690`, COMPONENT_SET `35:1131`), recorded as text in the evidence of the
 * `figma-docs-accepted` gate of DSA-164, and the spec `fichas/blocos/paginated-table.md`:
 * - it is a recipe of the `nph-data-table` (`requires: [nph-data-table]`): the block holds one
 *   instance in its shadow root and hands it the data and the texts it receives, with the same names
 *   and the same meaning. The data is controlled, as in the table: `rows` arrive already searched,
 *   sorted and paged, and the block never cuts, sorts or filters a list. What the person chose
 *   (`sort-key`, `sort-direction`, `selected`, `page` and `page-size`) is kept here and said in the
 *   events, which the table fires inside the block and the block fires again on itself;
 * - the four structures of the set (complete, without bar, without pagination, with bulk selection)
 *   are not a property (question Q11): the structure is what the consumer gives. The slot `toolbar`
 *   holds the page bar (the nph-toolbar `page` type) and a block with no content in it has no bar;
 *   `selectable` and the slot `bulk` hold the bulk bar; without `page-size` and `total-items` there
 *   is no footer, and the total goes to `caption` and `total` (T-PD13);
 * - the states are the table's: `loading` (skeletons, header visible), fully empty (`empty-heading`),
 *   no results (`empty-heading` with `clear-label`, which fires `nph-filter-clear`). The load error
 *   is the block's: `error-text` and `retry-label` draw one inline `nph-notification`, severity
 *   `error`, emphasis `subtle`, single-line from 768 px of container and stacked below it, right
 *   under the header of the table, which stays; the table body is left empty while it shows
 *   (T-PD11). It is the configuration of the Empty and loading states block (T-PD12). Try again is
 *   the `nph-action` of the notification, fired again on the host;
 * - the footer follows the width of the table area, never the window: from 850 px of container the
 *   table type of the `nph-pagination` with the page size, from 420 to 849 px the page size label
 *   and select plus the range type, below 420 px the range type only. It is measured on the host;
 * - the signers column (V4) is the person cell of `nph-table` in `columns` and `rows`
 *   (`{ type: 'person', text: first signer, secondary: '+2 signatários', src }`): the block adds
 *   no cell and changes no piece (T-PD10);
 * - one `role="status"` region, always mounted and visually hidden, says the page after a page change
 *   (`page-status-text`), the sorted column after a sort (`sort-ascending-text` and
 *   `sort-descending-text`) and the empty heading when the list becomes empty (Q10, T-PD4). The error
 *   is not said there, because the notification is a `role="alert"`. The first render leaves it empty;
 * - `aria-busy="true"` goes on the host while the rows load, and only there: the block is the
 *   container, so the mark is not repeated on each piece;
 * - events, all on the host and bubbling: `nph-sort-change`, `nph-selection-change`, `nph-row-action`,
 *   `nph-filter-clear` and `nph-page-change`, with the detail of the table; and `nph-action` for Try
 *   again. The block moves no focus;
 * - the bulk bar writes its own count: a `nph-toolbar` in the slot `bulk` receives `count-text` from
 *   `selected-text` (`{count}`, `{total}`), as the table does for the toolbars it holds itself;
 * - the block has no color, no space and no radius of its own: every value comes from the table and
 *   the pieces it carries, and the only space it adds, between the table and the error, is
 *   `space/stack`. It creates no token and no `::part`;
 * - invalid input is the table's: a `size`, `sort-direction` or column outside its list renders what
 *   the table renders, with its `console.error` in development. A `error-text` with no `retry-label`
 *   renders the error with no action and emits one `console.warn` in development.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-data-table/nph-data-table';
import '../../components/nph-notification/nph-notification';
import type {
  NphDataTableColumn,
  NphDataTableRow,
  NphDataTableSelectionChangeDetail,
  NphDataTableSortChangeDetail,
  NphDataTableSortDirection,
} from '../../components/nph-data-table/nph-data-table';
import type { NphDropdownMenuEntry } from '../../components/nph-dropdown-menu/nph-dropdown-menu';
import type { NphNotificationActionDetail } from '../../components/nph-notification/nph-notification';
import type { NphPaginationChangeDetail } from '../../components/nph-pagination/nph-pagination';
import type { NphTableRowActionDetail, NphTableSize } from '../../components/nph-table/nph-table';
import tableCss from './nph-paginated-table.css?inline';

const TAG = 'nph-paginated-table';

/**
 * The details of the events the block fires again on itself. They are the table's and the
 * notification's own, named for the block so its module exports what its events carry.
 */
export type NphPaginatedTableSortChangeDetail = NphDataTableSortChangeDetail;
export type NphPaginatedTableSelectionChangeDetail = NphDataTableSelectionChangeDetail;
export type NphPaginatedTableRowActionDetail = NphTableRowActionDetail;
export type NphPaginatedTablePageChangeDetail = NphPaginationChangeDetail;
export type NphPaginatedTableActionDetail = NphNotificationActionDetail;

/** The footer of the `nph-data-table` the width of the table area asks for. */
export type NphPaginatedTableFooter = 'wide' | 'middle' | 'narrow';

/** From this width of the table area, the table type of the pagination with the page size. */
export const NPH_PAGINATED_TABLE_WIDE_FROM = 850;
/** From this width, the page size label and select plus the range type; below it, the range type only. */
export const NPH_PAGINATED_TABLE_MIDDLE_FROM = 420;
/** The 768 px breakpoint of `design.md`: below it the error is stacked. */
export const NPH_PAGINATED_TABLE_STACKED_BELOW = 768;

/** The events of the block, the names of the ones the `nph-data-table` fires and of Try again. */
export const NPH_SORT_CHANGE_EVENT = 'nph-sort-change';
export const NPH_SELECTION_CHANGE_EVENT = 'nph-selection-change';
export const NPH_ROW_ACTION_EVENT = 'nph-row-action';
export const NPH_FILTER_CLEAR_EVENT = 'nph-filter-clear';
export const NPH_PAGE_CHANGE_EVENT = 'nph-page-change';
export const NPH_ACTION_EVENT = 'nph-action';

/** The footer for the width of the table area, measured on the block and never on the window. */
export function footerFor(width: number): NphPaginatedTableFooter {
  if (width >= NPH_PAGINATED_TABLE_WIDE_FROM) return 'wide';
  if (width >= NPH_PAGINATED_TABLE_MIDDLE_FROM) return 'middle';
  return 'narrow';
}

/** The same list for every render with no rows, so the table is not handed a new one each time. */
const NO_ROWS: readonly NphDataTableRow[] = Object.freeze([]);

/** Development message; outside a bundler with `import.meta.env`, it stays silent. */
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

/** The text with the spaces at both ends removed; anything that is not text becomes empty. */
function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** A whole number from `min`, or `null`. */
function whole(value: unknown, min: number): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= min ? value : null;
}

export class NphPaginatedTable extends LitElement {
  static override styles = unsafeCSS(tableCss);

  static override properties = {
    size: { type: String },
    stickyHeader: { type: Boolean, attribute: 'sticky-header' },
    caption: { type: String },
    description: { type: String },
    total: { type: String },
    label: { type: String },
    noValueLabel: { type: String, attribute: 'no-value-label' },
    columns: { attribute: false },
    rows: { attribute: false },
    emptyHeading: { type: String, attribute: 'empty-heading' },
    emptyDescription: { type: String, attribute: 'empty-description' },
    clearLabel: { type: String, attribute: 'clear-label' },
    loading: { type: Boolean, reflect: true },
    errorText: { type: String, attribute: 'error-text' },
    retryLabel: { type: String, attribute: 'retry-label' },
    sortKey: { type: String, attribute: 'sort-key' },
    sortDirection: { type: String, attribute: 'sort-direction' },
    selectable: { type: Boolean, reflect: true },
    selected: { attribute: false },
    selectAllLabel: { type: String, attribute: 'select-all-label' },
    selectLabel: { type: String, attribute: 'select-label' },
    selectedText: { type: String, attribute: 'selected-text' },
    actions: { attribute: false },
    actionsLabel: { type: String, attribute: 'actions-label' },
    page: { type: Number },
    pageSize: { type: Number, attribute: 'page-size' },
    pageSizes: { type: Array, attribute: 'page-sizes' },
    totalItems: { type: Number, attribute: 'total-items' },
    paginationLabel: { type: String, attribute: 'pagination-label' },
    pageLabel: { type: String, attribute: 'page-label' },
    firstLabel: { type: String, attribute: 'first-label' },
    previousLabel: { type: String, attribute: 'previous-label' },
    nextLabel: { type: String, attribute: 'next-label' },
    lastLabel: { type: String, attribute: 'last-label' },
    positionText: { type: String, attribute: 'position-text' },
    pageSizeLabel: { type: String, attribute: 'page-size-label' },
    pageStatusText: { type: String, attribute: 'page-status-text' },
    sortAscendingText: { type: String, attribute: 'sort-ascending-text' },
    sortDescendingText: { type: String, attribute: 'sort-descending-text' },
    width: { state: true },
    hasToolbar: { state: true },
    hasBulk: { state: true },
    status: { state: true },
  };

  /** `default` or `large`; large on touch screens. There is no compact density (Q6). */
  declare size: NphTableSize;
  /** The header stays in view while the body scrolls. */
  declare stickyHeader: boolean;
  /** The title of the caption above the table, such as `Documentos`. Optional. */
  declare caption: string;
  /** The description of the caption. Optional. */
  declare description: string;
  /** The total of the caption, such as `128`. With one page, it is where the total goes (T-PD13). */
  declare total: string;
  /** The accessible name of the table when there is no caption. */
  declare label: string;
  /** What a screen reader says for a cell with no value. */
  declare noValueLabel: string;
  /** The columns of the table; `sortable` makes a header a button that sorts. */
  declare columns: readonly NphDataTableColumn[];
  /** The records of the page, already searched, sorted and paged; each row has a `name`. */
  declare rows: readonly NphDataTableRow[];
  /** What is missing, such as `Nenhum documento por aqui`: the empty body and no results. */
  declare emptyHeading: string;
  /** What the person can do in the empty body. Optional. */
  declare emptyDescription: string;
  /** The text of the button that clears the search in the empty body; with it, the empty body is no results. */
  declare clearLabel: string;
  /** The cells hold a skeleton while the rows load; `aria-busy` goes on the host. */
  declare loading: boolean;
  /** What happened and how to solve it, in the load error. With text, the error shows in place of the rows. */
  declare errorText: string;
  /** The text of Try again in the load error. Required with `error-text`. */
  declare retryLabel: string;
  /** The key of the sorted column; empty, none is sorted. */
  declare sortKey: string;
  /** `ascending` or `descending`, for the column of `sort-key`. */
  declare sortDirection: NphDataTableSortDirection | '';
  /** Adds the selection column, and the bulk bar when the slot `bulk` has one. */
  declare selectable: boolean;
  /** The keys of the selected rows. */
  declare selected: readonly string[];
  /** The name of the header box, already localized. */
  declare selectAllLabel: string;
  /** The name of a row box, with `{name}`. */
  declare selectLabel: string;
  /** The count of the bulk bar, with `{count}` and `{total}`. */
  declare selectedText: string;
  /** The entries of the menu of the ⋮ of each row; empty, there is no actions column. */
  declare actions: readonly NphDropdownMenuEntry[];
  /** The name of the ⋮ of a row, with `{name}`, such as `Mais ações de {name}`. */
  declare actionsLabel: string;
  declare page: number;
  declare pageSize: number | null;
  declare pageSizes: readonly number[];
  declare totalItems: number | null;
  declare paginationLabel: string;
  declare pageLabel: string;
  declare firstLabel: string;
  declare previousLabel: string;
  declare nextLabel: string;
  declare lastLabel: string;
  declare positionText: string;
  declare pageSizeLabel: string;
  /** What the status region says after a page change, with `{page}`, `{pages}`, `{from}`, `{to}` and `{total}`. */
  declare pageStatusText: string;
  /** What the status region says after an ascending sort, with `{column}`. */
  declare sortAscendingText: string;
  /** What the status region says after a descending sort, with `{column}`. */
  declare sortDescendingText: string;

  private declare width: number;
  private declare hasToolbar: boolean;
  private declare hasBulk: boolean;
  private declare status: string;

  private resizeObserver: ResizeObserver | undefined;
  private wasEmpty = false;
  private retryWarned = false;

  constructor() {
    super();
    this.size = 'default';
    this.stickyHeader = false;
    this.caption = '';
    this.description = '';
    this.total = '';
    this.label = '';
    this.noValueLabel = '';
    this.columns = [];
    this.rows = [];
    this.emptyHeading = '';
    this.emptyDescription = '';
    this.clearLabel = '';
    this.loading = false;
    this.errorText = '';
    this.retryLabel = '';
    this.sortKey = '';
    this.sortDirection = '';
    this.selectable = false;
    this.selected = [];
    this.selectAllLabel = '';
    this.selectLabel = '';
    this.selectedText = '';
    this.actions = [];
    this.actionsLabel = '';
    this.page = 1;
    this.pageSize = null;
    this.pageSizes = [];
    this.totalItems = null;
    this.paginationLabel = '';
    this.pageLabel = '';
    this.firstLabel = '';
    this.previousLabel = '';
    this.nextLabel = '';
    this.lastLabel = '';
    this.positionText = '';
    this.pageSizeLabel = '';
    this.pageStatusText = '';
    this.sortAscendingText = '';
    this.sortDescendingText = '';
    this.width = 0;
    this.hasToolbar = false;
    this.hasBulk = false;
    this.status = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    /* The footer is chosen before the first paint, not one frame after it. */
    this.width = this.getBoundingClientRect().width;
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (entry !== undefined) this.width = entry.contentRect.width;
      });
      this.resizeObserver.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
  }

  /** Whether the load error shows: it needs text, and it takes the place of the rows. */
  private get failed(): boolean {
    return trimmed(this.errorText) !== '';
  }

  private get records(): readonly NphDataTableRow[] {
    return Array.isArray(this.rows) ? this.rows : [];
  }

  protected override willUpdate(changed: PropertyValues): void {
    /* The block is the container: aria-busy is on the host, only while the rows load. */
    if (this.loading && !this.failed) this.setAttribute('aria-busy', 'true');
    else this.removeAttribute('aria-busy');

    if (this.failed && trimmed(this.retryLabel) === '') {
      if (!this.retryWarned) {
        this.retryWarned = true;
        devWarn('"error-text" needs "retry-label": the load error always has the action Try again.');
      }
    } else {
      this.retryWarned = false;
    }

    /* The list becomes empty: the heading is said once. The first render says nothing. */
    const empty = !this.loading && !this.failed && this.records.length === 0 && trimmed(this.emptyHeading) !== '';
    if (this.hasUpdated && empty && !this.wasEmpty && (changed.has('rows') || changed.has('loading') || changed.has('errorText'))) {
      this.status = trimmed(this.emptyHeading);
    }
    this.wasEmpty = empty;
  }

  protected override updated(): void {
    this.writeBulkCount();
  }

  /** The number as the page language writes it; the nearest `lang`, as the table reads it. */
  private format(value: number): string {
    try {
      return new Intl.NumberFormat(this.closest('[lang]')?.getAttribute('lang') || undefined).format(value);
    } catch {
      return String(value);
    }
  }

  /** A bulk bar of the consumer carries the count of the selection, written from `selected-text`. */
  private writeBulkCount(): void {
    const template = trimmed(this.selectedText);
    if (template === '') return;
    const count = Array.isArray(this.selected) ? this.selected.length : 0;
    const total = whole(this.totalItems, 0) ?? this.records.length;
    const text = template.replaceAll('{count}', this.format(count)).replaceAll('{total}', this.format(total));
    for (const bar of this.children) {
      if (bar.getAttribute('slot') === 'bulk' && bar.localName === 'nph-toolbar' && bar.getAttribute('count-text') !== text) {
        bar.setAttribute('count-text', text);
      }
    }
  }

  private fill(template: string, values: Record<string, string>): string {
    return Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, value), template.trim());
  }

  protected override render(): TemplateResult {
    const failed = this.failed;
    const footer = footerFor(this.width);
    return html`
      <div class="status" role="status">${this.status}</div>
      <nph-data-table
        .size=${this.size}
        .stickyHeader=${this.stickyHeader}
        .caption=${this.caption}
        .description=${this.description}
        .total=${this.total}
        .label=${this.label}
        .noValueLabel=${this.noValueLabel}
        .columns=${this.columns}
        .rows=${failed ? NO_ROWS : this.rows}
        .emptyHeading=${failed ? '' : this.emptyHeading}
        .emptyDescription=${failed ? '' : this.emptyDescription}
        .clearLabel=${failed ? '' : this.clearLabel}
        .loading=${this.loading && !failed}
        .sortKey=${this.sortKey}
        .sortDirection=${this.sortDirection}
        .selectable=${this.selectable}
        .selected=${this.selected}
        .selectAllLabel=${this.selectAllLabel}
        .selectLabel=${this.selectLabel}
        .actions=${this.actions}
        .actionsLabel=${this.actionsLabel}
        .page=${this.page}
        .pageSize=${this.pageSize}
        .pageSizes=${this.pageSizes}
        .totalItems=${failed ? null : this.totalItems}
        .paginationLayout=${footer}
        .paginationLabel=${this.paginationLabel}
        .pageLabel=${this.pageLabel}
        .firstLabel=${this.firstLabel}
        .previousLabel=${this.previousLabel}
        .nextLabel=${this.nextLabel}
        .lastLabel=${this.lastLabel}
        .positionText=${this.positionText}
        .pageSizeLabel=${this.pageSizeLabel}
        @nph-sort-change=${this.onSort}
        @nph-selection-change=${this.onSelection}
        @nph-row-action=${this.onRowAction}
        @nph-filter-clear=${this.onFilterClear}
        @nph-page-change=${this.onPage}
      >
        <slot name="toolbar" slot=${this.hasToolbar ? 'toolbar' : nothing} @slotchange=${this.onSlotChange}></slot>
        <slot name="bulk" slot=${this.hasBulk ? 'bulk' : nothing} @slotchange=${this.onSlotChange}></slot>
      </nph-data-table>
      ${failed
        ? html`<nph-notification
            placement="inline"
            severity="error"
            emphasis="subtle"
            layout=${this.width < NPH_PAGINATED_TABLE_STACKED_BELOW ? 'stacked' : 'single-line'}
            description=${trimmed(this.errorText)}
            action=${trimmed(this.retryLabel)}
            hide-close
            @nph-action=${this.onRetry}
          ></nph-notification>`
        : nothing}
    `;
  }

  /**
   * A bar of the consumer goes through to the table only while there is one: a slot element the table
   * finds assigned would otherwise be an empty bar.
   */
  private onSlotChange = (event: Event): void => {
    const slot = event.currentTarget as HTMLSlotElement;
    const filled = slot.assignedElements({ flatten: true }).length > 0;
    if (slot.name === 'bulk') this.hasBulk = filled;
    else this.hasToolbar = filled;
  };

  private onSort = (event: CustomEvent<NphDataTableSortChangeDetail>): void => {
    event.stopPropagation();
    const { key, direction } = event.detail;
    this.sortKey = key;
    this.sortDirection = direction;
    const column = (Array.isArray(this.columns) ? this.columns : []).find((candidate) => candidate.key.trim() === key);
    const template = direction === 'ascending' ? this.sortAscendingText : direction === 'descending' ? this.sortDescendingText : '';
    if (column !== undefined && trimmed(template) !== '') {
      this.status = this.fill(template, { column: String(column.header) });
    }
    this.dispatchEvent(new CustomEvent<NphPaginatedTableSortChangeDetail>(NPH_SORT_CHANGE_EVENT, { detail: event.detail, bubbles: true }));
  };

  private onSelection = (event: CustomEvent<NphDataTableSelectionChangeDetail>): void => {
    event.stopPropagation();
    this.selected = event.detail.selected;
    this.dispatchEvent(new CustomEvent<NphPaginatedTableSelectionChangeDetail>(NPH_SELECTION_CHANGE_EVENT, { detail: event.detail, bubbles: true }));
  };

  private onRowAction = (event: CustomEvent<NphTableRowActionDetail>): void => {
    event.stopPropagation();
    this.dispatchEvent(new CustomEvent<NphPaginatedTableRowActionDetail>(NPH_ROW_ACTION_EVENT, { detail: event.detail, bubbles: true }));
  };

  private onFilterClear = (event: Event): void => {
    event.stopPropagation();
    this.dispatchEvent(new CustomEvent(NPH_FILTER_CLEAR_EVENT, { bubbles: true }));
  };

  private onPage = (event: CustomEvent<NphPaginationChangeDetail>): void => {
    event.stopPropagation();
    const { page, pageSize } = event.detail;
    this.page = page;
    if (pageSize !== undefined) this.pageSize = pageSize;
    this.announcePage();
    this.dispatchEvent(new CustomEvent<NphPaginatedTablePageChangeDetail>(NPH_PAGE_CHANGE_EVENT, { detail: event.detail, bubbles: true }));
  };

  /** "Page 3 of 13, rows 21 to 30": the person moved to a page that the table now draws. */
  private announcePage(): void {
    const template = trimmed(this.pageStatusText);
    const size = whole(this.pageSize, 1);
    const total = whole(this.totalItems, 0);
    if (template === '' || size === null || total === null) return;
    const pages = Math.max(1, Math.ceil(total / size));
    const page = Math.min(Math.max(1, whole(this.page, 1) ?? 1), pages);
    this.status = this.fill(template, {
      page: this.format(page),
      pages: this.format(pages),
      from: this.format(total === 0 ? 0 : (page - 1) * size + 1),
      to: this.format(Math.min(page * size, total)),
      total: this.format(total),
    });
  }

  /** Try again is the `nph-action` of the notification, fired again on the block. */
  private onRetry = (event: CustomEvent<NphNotificationActionDetail>): void => {
    event.stopPropagation();
    this.dispatchEvent(new CustomEvent<NphPaginatedTableActionDetail>(NPH_ACTION_EVENT, { detail: event.detail, bubbles: true }));
  };
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphPaginatedTable);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-paginated-table': NphPaginatedTable;
  }
}
