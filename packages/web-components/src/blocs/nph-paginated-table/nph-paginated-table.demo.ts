/**
 * Demonstration frame of the `nph-paginated-table` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index
 * it. The scenery here — the framed figure and the width of the frame — is NOT a precedent for
 * component CSS: the block takes its measures from the tokens of `nph-data-table` and of the pieces
 * it carries, and measures the width of its own container to choose the footer.
 *
 * The example is the one of the accepted documentation (`783:28569`): documents to sign, with the
 * search and Filter in the page bar, the document and the deadline sortable, the signers in the
 * person cell with the count of the others (V4), one status and the Edit button per row, the more
 * of each row and the footer. The demonstration plays the consumer: it sorts and cuts the page when
 * the block says so, because the block itself never does. The functions take the visible text as
 * arguments: this file holds none, because every visible text comes from the language dictionary of
 * the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-input/nph-input';
import '../../components/nph-separator/nph-separator';
import '../../components/nph-toolbar/nph-toolbar';
import './nph-paginated-table';
import type { NphDataTableColumn, NphDataTableRow, NphDataTableSortChangeDetail } from '../../components/nph-data-table/nph-data-table';
import type { NphDropdownMenuEntry } from '../../components/nph-dropdown-menu/nph-dropdown-menu';
import type { NphPaginationChangeDetail } from '../../components/nph-pagination/nph-pagination';
import type { NphPaginatedTable } from './nph-paginated-table';

export type Scheme = 'light' | 'dark';

/** The width of the table area the frame gives: the block chooses the footer by it. */
export type TableWidth = 'wide' | 'middle' | 'narrow';

/** The four structures of the set `35:1131`, which are what the consumer gives, not a property. */
export type Structure = 'complete' | 'without-bar' | 'without-pagination' | 'bulk-selection';

/** The states of the documentation (4.4 `36:1085`). */
export type TableState = 'default' | 'loading' | 'empty' | 'no-results' | 'error';

/** The text the examples show, from the dictionary of the calling page. */
export interface PaginatedTableText {
  caption: string;
  description: string;
  document: string;
  signers: string;
  deadline: string;
  status: string;
  action: string;
  documents: string[];
  signerNames: string[];
  deadlines: string[];
  statuses: string[];
  moreSigners: string;
  moreSigner: string;
  noValue: string;
  tableActions: string;
  search: string;
  filter: string;
  edit: string;
  more: string;
  download: string;
  delete: string;
  selection: string;
  clearSelection: string;
  selectAll: string;
  select: string;
  selectedText: string;
  emptyHeading: string;
  emptyDescription: string;
  noResultsHeading: string;
  noResultsDescription: string;
  clearFilter: string;
  errorText: string;
  retryLabel: string;
  pagination: string;
  page: string;
  first: string;
  previous: string;
  next: string;
  last: string;
  position: string;
  pageSize: string;
  pageStatus: string;
  sortAscending: string;
  sortDescending: string;
}

/** One record of the example: the data the consumer keeps. */
interface DocumentRecord {
  key: string;
  name: string;
  signers: string[];
  /** The place of the deadline in the dictionary, which is in date order; `null` is a document with no deadline. */
  deadline: number | null;
  status: string;
}

const PAGE_SIZE = 5;
const PAGE_SIZES = [5, 10, 20];

/** The records of the example: the names, signers, deadlines and statuses come from the dictionary. */
function records(t: PaginatedTableText, count: number): DocumentRecord[] {
  return Array.from({ length: count }, (_, index) => {
    const how = (index % 3) + 1;
    const first = index % t.signerNames.length;
    return {
      key: `document-${index + 1}`,
      name: t.documents[index % t.documents.length] as string,
      signers: Array.from({ length: how }, (__, offset) => t.signerNames[(first + offset) % t.signerNames.length] as string),
      deadline: index % 5 === 3 ? null : index % t.deadlines.length,
      status: t.statuses[index % t.statuses.length] as string,
    };
  });
}

function format(template: string, values: Record<string, string | number>): string {
  return Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), template);
}

function columns(t: PaginatedTableText): NphDataTableColumn[] {
  return [
    { key: 'document', header: t.document, sortable: true },
    { key: 'signers', header: t.signers },
    { key: 'deadline', header: t.deadline, sortable: true },
    { key: 'status', header: t.status },
    { key: 'action', header: t.action },
  ];
}

/** The signers column (V4): the person cell, the first signer in `text` and the count of the others in `secondary`. */
function rowOf(t: PaginatedTableText, record: DocumentRecord): NphDataTableRow {
  const others = record.signers.length - 1;
  return {
    key: record.key,
    name: record.name,
    cells: {
      document: record.name,
      signers: {
        type: 'person',
        text: record.signers[0] as string,
        ...(others > 0 ? { secondary: format(others === 1 ? t.moreSigner : t.moreSigners, { count: others }) } : {}),
      },
      deadline: record.deadline === null ? null : (t.deadlines[record.deadline] as string),
      status: record.status,
      action: { type: 'button', text: t.edit, action: 'edit' },
    },
  };
}

function actions(t: PaginatedTableText): NphDropdownMenuEntry[] {
  return [
    { value: 'download', text: t.download, icon: 'download' },
    { type: 'separator' },
    { value: 'delete', text: t.delete, icon: 'trash', severity: 'destructive' },
  ];
}

/**
 * The page bar: the search, named by what it filters, and Filter. The search keeps the width of the
 * input up to its default and shrinks below it, so the bar fits in the narrow frame (the toolbar
 * is one line and never wraps).
 */
function pageBar(t: PaginatedTableText): TemplateResult {
  return html`<nph-toolbar slot="toolbar" type="page" label=${t.tableActions}>
    <nph-input
      type="search"
      label=${t.search}
      placeholder=${t.search}
      icon-start="magnifying-glass"
      style="flex: 1 1 0; inline-size: auto; min-inline-size: 0; max-inline-size: var(--nph-layout-input-width);"
    ></nph-input>
    <nph-button severity="secondary" emphasis="ghost" icon-start="filter">${t.filter}</nph-button>
  </nph-toolbar>`;
}

/** The bulk bar, without its own checkbox: the select-all box is in the table header. */
function bulkBar(t: PaginatedTableText): TemplateResult {
  return html`<nph-toolbar slot="bulk" type="bulk" label=${t.selection}>
    <nph-button severity="secondary" emphasis="ghost" @click=${clearSelection}>${t.clearSelection}</nph-button>
    <nph-button slot="end" severity="secondary" emphasis="ghost" icon-start="download">${t.download}</nph-button>
    <nph-separator slot="end" orientation="vertical"></nph-separator>
    <nph-button slot="end" severity="danger" emphasis="ghost" icon-start="trash">${t.delete}</nph-button>
  </nph-toolbar>`;
}

function clearSelection(event: Event): void {
  const table = (event.currentTarget as Element).closest('nph-paginated-table');
  if (table !== null) table.selected = [];
}

export interface TableOptions {
  structure?: Structure;
  state?: TableState;
  /** The size of the table; large on touch screens. */
  size?: 'default' | 'large';
  /** The sorted column at the start. */
  sort?: { key: string; direction: 'ascending' | 'descending' };
}

/** The rows of a page, sorted by a column the way the consumer's service would. */
function view(all: DocumentRecord[], sort: { key: string; direction: string }, page: number, size: number): DocumentRecord[] {
  const sorted = [...all];
  if (sort.key === 'document') sorted.sort((a, b) => a.name.localeCompare(b.name));
  if (sort.key === 'deadline') sorted.sort((a, b) => (a.deadline ?? Infinity) - (b.deadline ?? Infinity));
  if (sort.direction === 'descending') sorted.reverse();
  return sorted.slice((page - 1) * size, page * size);
}

/**
 * One block in the given structure and state. The consumer's part is here: it keeps the records, and
 * answers a sort and a page change by giving the block the rows of the new page.
 */
export function paginatedTable(t: PaginatedTableText, { structure = 'complete', state = 'default', size = 'default', sort }: TableOptions = {}): TemplateResult {
  const short = structure === 'without-pagination';
  const all = records(t, short ? 4 : state === 'empty' || state === 'no-results' ? 0 : 12);
  const current = { key: sort?.key ?? '', direction: sort?.direction ?? '' };
  const paged = !short;
  const first = view(all, current, 1, paged ? PAGE_SIZE : all.length);
  const bulk = structure === 'bulk-selection';

  const onSort = (event: CustomEvent<NphDataTableSortChangeDetail>): void => {
    const table = event.currentTarget as NphPaginatedTable;
    current.key = event.detail.key;
    current.direction = event.detail.direction;
    table.rows = view(all, current, table.page, table.pageSize ?? all.length).map((record) => rowOf(t, record));
  };
  const onPage = (event: CustomEvent<NphPaginationChangeDetail>): void => {
    const table = event.currentTarget as NphPaginatedTable;
    table.rows = view(all, current, event.detail.page, event.detail.pageSize ?? table.pageSize ?? all.length).map((record) => rowOf(t, record));
  };

  return html`<nph-paginated-table
    size=${size}
    caption=${t.caption}
    description=${t.description}
    total=${String(all.length)}
    no-value-label=${t.noValue}
    .columns=${columns(t)}
    .rows=${first.map((record) => rowOf(t, record))}
    .actions=${actions(t)}
    actions-label=${t.more}
    sort-key=${current.key}
    sort-direction=${current.direction}
    ?selectable=${bulk}
    .selected=${bulk ? first.slice(0, 2).map((record) => record.key) : []}
    select-all-label=${t.selectAll}
    select-label=${t.select}
    selected-text=${t.selectedText}
    empty-heading=${state === 'no-results' ? t.noResultsHeading : t.emptyHeading}
    empty-description=${state === 'no-results' ? t.noResultsDescription : t.emptyDescription}
    clear-label=${state === 'no-results' ? t.clearFilter : ''}
    ?loading=${state === 'loading'}
    error-text=${state === 'error' ? t.errorText : ''}
    retry-label=${state === 'error' ? t.retryLabel : ''}
    page="1"
    .pageSize=${paged ? PAGE_SIZE : null}
    .pageSizes=${paged ? PAGE_SIZES : []}
    .totalItems=${paged ? all.length : null}
    pagination-label=${t.pagination}
    page-label=${t.page}
    first-label=${t.first}
    previous-label=${t.previous}
    next-label=${t.next}
    last-label=${t.last}
    position-text=${t.position}
    page-size-label=${t.pageSize}
    page-status-text=${t.pageStatus}
    sort-ascending-text=${t.sortAscending}
    sort-descending-text=${t.sortDescending}
    @nph-sort-change=${onSort}
    @nph-page-change=${onPage}
  >
    ${structure === 'without-bar' ? '' : pageBar(t)} ${bulk ? bulkBar(t) : ''}
  </nph-paginated-table>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens
 * (P67). A story is never duplicated per mode. The `width` is the frame of the table area:
 * `wide` is the app width, `middle` the reading width and `narrow` the smallest window the product
 * supports, 320 px, which is also below the 768 px breakpoint.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: TableWidth = 'wide'): TemplateResult {
  const inline = width === 'narrow' ? 'var(--nph-layout-dialog-min-width)' : width === 'middle' ? 'var(--nph-layout-max-reading)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: ${inline}; max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: TableWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
