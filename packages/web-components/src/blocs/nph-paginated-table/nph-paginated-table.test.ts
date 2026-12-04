/**
 * Tests of `nph-paginated-table`, the Paginated table block (DSA-164), in a real browser (P21,
 * item 5): the footer chosen by the container width, the order of focus, the status region and the
 * layout of the error only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `783:28569`, COMPONENT_SET `35:1131`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-164: the one
 * `nph-data-table` the block holds, the four structures (bar, footer and bulk bar are what the
 * consumer gives), the states and the load error under the header, the footer by the width of the
 * table area, the signers column in the person cell, the events fired again on the host, the one
 * status region and `aria-busy`, the focus order, and the token contract of the CSS.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import '../../components/nph-button/nph-button';
import '../../components/nph-input/nph-input';
import '../../components/nph-toolbar/nph-toolbar';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-paginated-table.css?raw';
import {
  NPH_PAGINATED_TABLE_MIDDLE_FROM,
  NPH_PAGINATED_TABLE_STACKED_BELOW,
  NPH_PAGINATED_TABLE_WIDE_FROM,
  NphPaginatedTable,
  footerFor,
} from './nph-paginated-table';
import type { NphDataTable, NphDataTableColumn, NphDataTableRow } from '../../components/nph-data-table/nph-data-table';
import type { NphNotification } from '../../components/nph-notification/nph-notification';
import type { NphPagination } from '../../components/nph-pagination/nph-pagination';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

const WIDE = 1000;
const MIDDLE = 600;
const NARROW = 320;
const HEADING = 'No documents here';
const ERROR_TEXT = 'The list could not be loaded. Try again in a moment.';
const RETRY = 'Try again';

const COLUMNS: NphDataTableColumn[] = [
  { key: 'document', header: 'Document', sortable: true },
  { key: 'signers', header: 'Signers' },
  { key: 'deadline', header: 'Deadline', sortable: true },
  { key: 'status', header: 'Status' },
  { key: 'action', header: 'Action' },
];

function row(index: number): NphDataTableRow {
  const others = index % 3;
  return {
    key: `document-${index + 1}`,
    name: `Document ${index + 1}`,
    cells: {
      document: `Document ${index + 1}`,
      signers: { type: 'person', text: 'Ana Souza', ...(others > 0 ? { secondary: `+${others} signers` } : {}) },
      deadline: index === 3 ? null : 'Dec 10, 2026',
      status: 'Signed',
      action: { type: 'button', text: 'Edit', action: 'edit' },
    },
  };
}
const ROWS = Array.from({ length: 5 }, (_, index) => row(index));

/** The properties of a complete list: five rows of twelve, three pages, the texts of the pieces. */
const PAGES = {
  columns: COLUMNS,
  rows: ROWS,
  caption: 'Documents',
  total: '12',
  noValueLabel: 'no deadline',
  actions: [
    { value: 'download', text: 'Download' },
    { type: 'separator' as const },
    { value: 'delete', text: 'Delete', severity: 'destructive' as const },
  ],
  actionsLabel: 'More actions for {name}',
  page: 1,
  pageSize: 5,
  pageSizes: [5, 10, 20],
  totalItems: 12,
  paginationLabel: 'Pagination',
  pageLabel: 'Page {page}',
  firstLabel: 'First page',
  previousLabel: 'Previous page',
  nextLabel: 'Next page',
  lastLabel: 'Last page',
  positionText: '{start}–{end} of {total}',
  pageSizeLabel: 'Items per page',
  pageStatusText: 'Page {page} of {pages}, rows {from} to {to}',
  sortAscendingText: 'Sorted by {column}, ascending',
  sortDescendingText: 'Sorted by {column}, descending',
  selectAllLabel: 'Select all',
  selectLabel: 'Select {name}',
  selectedText: '{count} of {total} selected',
};

const PAGE_BAR = `<nph-toolbar slot="toolbar" type="page" label="Table actions">
  <nph-input type="search" label="Search document"></nph-input>
  <nph-button severity="secondary" emphasis="ghost">Filter</nph-button>
</nph-toolbar>`;
const BULK_BAR = `<nph-toolbar slot="bulk" type="bulk" label="Selected documents">
  <nph-button severity="secondary" emphasis="ghost">Clear selection</nph-button>
</nph-toolbar>`;

type Props = Partial<Record<keyof NphPaginatedTable, unknown>>;

interface Setup {
  frame: HTMLElement;
  block: NphPaginatedTable;
}

/** One block in a frame of the given width; the block measures the frame, not the window. */
async function mount(props: Props = {}, children = '', width = WIDE): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const block = document.createElement('nph-paginated-table');
  block.innerHTML = children;
  Object.assign(block, PAGES, props);
  frame.append(block);
  document.body.append(frame);
  await settled(block);
  return { frame, block };
}

function frames(count: number): Promise<void> {
  return new Promise<void>((resolve) => {
    const step = (left: number): void => {
      if (left === 0) resolve();
      else requestAnimationFrame(() => step(left - 1));
    };
    step(count);
  });
}

/** The block, the table it holds and the pieces they draw, after their own renders. */
async function settled(block: NphPaginatedTable): Promise<void> {
  await block.updateComplete;
  await frames(2);
  await block.updateComplete;
  const table = tableOf(block);
  await table.updateComplete;
  const pieces = [
    ...(table.shadowRoot?.querySelectorAll('*') ?? []),
    ...(block.shadowRoot?.querySelectorAll('*') ?? []),
    ...block.children,
  ].filter((node): node is HTMLElement & { updateComplete: Promise<unknown> } => 'updateComplete' in node);
  await Promise.all(pieces.map((piece) => piece.updateComplete));
  await table.updateComplete;
  await frames(1);
}

function tableOf(block: NphPaginatedTable): NphDataTable {
  const table = block.shadowRoot?.querySelector<NphDataTable>('nph-data-table');
  if (table === null || table === undefined) throw new Error('no nph-data-table in the shadow root of the block');
  return table;
}
function inTable<T extends Element>(block: NphPaginatedTable, selector: string): T | null {
  return tableOf(block).shadowRoot?.querySelector<T>(selector) ?? null;
}
function allInTable<T extends Element>(block: NphPaginatedTable, selector: string): T[] {
  return [...(tableOf(block).shadowRoot?.querySelectorAll<T>(selector) ?? [])];
}
function bodyRows(block: NphPaginatedTable): HTMLTableRowElement[] {
  return allInTable<HTMLTableRowElement>(block, 'tbody tr.row');
}
function sortButton(block: NphPaginatedTable, index: number): HTMLButtonElement {
  const button = allInTable(block, 'thead th[scope="col"]')[index]?.querySelector('button');
  if (button === null || button === undefined) throw new Error(`no sort button in header ${index}`);
  return button;
}
function pagination(block: NphPaginatedTable): NphPagination | null {
  return inTable<NphPagination>(block, 'nph-pagination');
}
function notification(block: NphPaginatedTable): NphNotification {
  const note = block.shadowRoot?.querySelector<NphNotification>('nph-notification');
  if (note === null || note === undefined) throw new Error('no nph-notification in the shadow root of the block');
  return note;
}
function statusText(block: NphPaginatedTable): string {
  return (block.shadowRoot?.querySelector('[role="status"]')?.textContent ?? '').trim();
}
function shown(element: Element | null): boolean {
  if (element === null) return false;
  const style = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 0 && box.height > 0;
}

/** The element that holds focus, going down through the shadow roots. */
function deepActive(): Element | null {
  let active: Element | null = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

/** The closest ancestor that matches, going up through the shadow roots. */
function closestDeep(element: Element | null, selector: string): Element | null {
  let node: Element | null = element;
  while (node !== null) {
    const found = node.closest(selector);
    if (found !== null) return found;
    const root = node.getRootNode();
    node = root instanceof ShadowRoot ? root.host : null;
  }
  return null;
}

/** Resolves a token to what the browser computes, through a probe element. */
function resolved(property: 'marginTop', token: string): string {
  const probe = document.createElement('div');
  probe.style[property] = `var(${token})`;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
}

describe('registration and API', () => {
  it('defines nph-paginated-table exactly once', () => {
    expect(customElements.get('nph-paginated-table')).toBe(NphPaginatedTable);
  });

  it('starts with the defaults of the table and no error', async () => {
    const block = document.createElement('nph-paginated-table');
    expect(block.size).toBe('default');
    expect(block.loading).toBe(false);
    expect(block.errorText).toBe('');
    expect(block.retryLabel).toBe('');
    expect(block.selectable).toBe(false);
    expect(block.page).toBe(1);
    expect(block.pageSize).toBeNull();
    expect(block.totalItems).toBeNull();
    expect(block.sortKey).toBe('');
    expect(block.sortDirection).toBe('');
  });

  it('holds one nph-data-table and gives it the data and the texts it receives', async () => {
    const { block } = await mount();
    expect(block.shadowRoot?.querySelectorAll('nph-data-table')).toHaveLength(1);
    const table = tableOf(block);
    expect(table.columns).toBe(COLUMNS);
    expect(table.rows).toBe(ROWS);
    expect(table.caption).toBe('Documents');
    expect(table.total).toBe('12');
    expect(table.pageSizes).toEqual([5, 10, 20]);
    expect(bodyRows(block)).toHaveLength(5);
    /* The table is drawn by nph-data-table: the block has no table of its own. */
    expect(block.shadowRoot?.querySelector('table')).toBeNull();
  });
});

describe('structures: what the consumer gives', () => {
  it('complete: the page bar, the sortable columns, the row action and the footer', async () => {
    const { block } = await mount({}, PAGE_BAR);
    expect(shown(block.querySelector('[slot="toolbar"]'))).toBe(true);
    expect(allInTable(block, 'thead th.sortable')).toHaveLength(2);
    expect(inTable(block, 'td.actions nph-button')).not.toBeNull();
    expect(inTable(block, '.pagination')).not.toBeNull();
  });

  it('without bar: no content in the slot draws no bar, not even an empty one', async () => {
    const { block } = await mount();
    expect(tableOf(block).querySelector(':scope > slot[slot="toolbar"]')).toBeNull();
    expect(shown(inTable(block, '.bars'))).toBe(false);
    expect(inTable(block, 'thead')).not.toBeNull();
  });

  it('a bar that arrives later, and one that leaves, change the structure', async () => {
    const { block } = await mount();
    block.insertAdjacentHTML('beforeend', PAGE_BAR);
    await settled(block);
    expect(shown(block.querySelector('[slot="toolbar"]'))).toBe(true);
    block.querySelector('[slot="toolbar"]')?.remove();
    await settled(block);
    expect(shown(inTable(block, '.bars'))).toBe(false);
  });

  it('without pagination: no page size and no total of items draw no footer, and the total stays in the caption', async () => {
    const { block } = await mount({ pageSize: null, totalItems: null, pageSizes: [], total: '4', rows: ROWS.slice(0, 4) });
    expect(inTable(block, '.pagination')).toBeNull();
    expect(tableOf(block).total).toBe('4');
    expect(inTable(block, '.caption nph-badge')?.getAttribute('text')).toBe('4');
  });

  it('with bulk selection: the selection column, and the bulk bar takes the place of the page bar with its count', async () => {
    const { block } = await mount({ selectable: true, selected: ['document-1', 'document-2'] }, PAGE_BAR + BULK_BAR);
    expect(allInTable(block, 'tbody nph-checkbox')).toHaveLength(5);
    expect(shown(block.querySelector('[slot="bulk"]'))).toBe(true);
    expect(shown(block.querySelector('[slot="toolbar"]'))).toBe(false);
    expect(block.querySelector('[slot="bulk"]')?.getAttribute('count-text')).toBe('2 of 12 selected');
  });

  it('with bulk selection and no bulk bar, the page bar stays: an empty bulk bar is never drawn', async () => {
    const { block } = await mount({ selectable: true, selected: ['document-1'] }, PAGE_BAR);
    expect(shown(block.querySelector('[slot="toolbar"]'))).toBe(true);
  });

  it('writes the count again when the selection changes', async () => {
    const { block } = await mount({ selectable: true, selected: ['document-1'] }, PAGE_BAR + BULK_BAR);
    expect(block.querySelector('[slot="bulk"]')?.getAttribute('count-text')).toBe('1 of 12 selected');
    block.selected = ['document-1', 'document-2', 'document-3'];
    await settled(block);
    expect(block.querySelector('[slot="bulk"]')?.getAttribute('count-text')).toBe('3 of 12 selected');
  });
});

describe('signers column (V4)', () => {
  it('is the person cell of nph-table: the avatar, the first signer and the count of the others in secondary', async () => {
    const { block } = await mount();
    const cell = bodyRows(block)[2]?.cells[1] as HTMLTableCellElement;
    expect(cell.querySelector('nph-avatar')).not.toBeNull();
    expect(cell.textContent).toContain('Ana Souza');
    expect(cell.textContent).toContain('+2 signers');
    const alone = bodyRows(block)[0]?.cells[1] as HTMLTableCellElement;
    expect(alone.textContent).not.toContain('+');
  });
});

describe('states', () => {
  it('loading: skeletons in the cells, the header kept, and aria-busy on the host only while it lasts', async () => {
    const { block } = await mount({ loading: true });
    expect(block.hasAttribute('aria-busy')).toBe(true);
    expect(block.getAttribute('aria-busy')).toBe('true');
    expect(allInTable(block, 'tbody nph-skeleton').length).toBeGreaterThan(0);
    expect(shown(inTable(block, 'thead'))).toBe(true);
    /* The mark is on the container only, not repeated on the table. */
    expect(tableOf(block).hasAttribute('aria-busy')).toBe(false);
    block.loading = false;
    await settled(block);
    expect(block.hasAttribute('aria-busy')).toBe(false);
  });

  it('fully empty: the header and the nph-empty with what is missing, and no button', async () => {
    const { block } = await mount({ rows: [], totalItems: 0, emptyHeading: HEADING, emptyDescription: 'When you send one, it appears here.' });
    const empty = inTable<HTMLElement>(block, 'nph-empty');
    expect(empty?.getAttribute('heading')).toBe(HEADING);
    expect(shown(inTable(block, 'thead'))).toBe(true);
    expect(inTable(block, '.empty-search nph-button')).toBeNull();
    expect(inTable(block, '.pagination')).toBeNull();
  });

  it('no results: Clear filter beside the nph-empty fires nph-filter-clear once on the host', async () => {
    const { frame, block } = await mount({ rows: [], totalItems: 0, emptyHeading: 'No documents found', clearLabel: 'Clear filter' });
    const seen: Event[] = [];
    frame.addEventListener('nph-filter-clear', (event) => seen.push(event));
    const button = inTable<HTMLElement>(block, '.empty-search nph-button');
    expect(button?.textContent?.trim()).toBe('Clear filter');
    await userEvent.click(button as HTMLElement);
    expect(seen).toHaveLength(1);
    expect(seen[0]?.target).toBe(block);
    expect(seen[0]?.bubbles).toBe(true);
  });
});

describe('load error (V6, T-PD11, T-PD12)', () => {
  /* The table has no row and no empty-heading while the error shows (T-PD11): it says so once in development (T-PD14). */
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('is an inline nph-notification, severity error, emphasis subtle, with Try again and no close button', async () => {
    const { block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY });
    const note = notification(block);
    expect(note.getAttribute('placement')).toBe('inline');
    expect(note.getAttribute('severity')).toBe('error');
    expect(note.getAttribute('emphasis')).toBe('subtle');
    expect(note.hasAttribute('hide-close')).toBe(true);
    expect(note.getAttribute('description')).toBe(ERROR_TEXT);
    expect(note.getAttribute('action')).toBe(RETRY);
    expect(note.getAttribute('role')).toBe('alert');
  });

  it('keeps the header, leaves the body empty and draws no nph-empty, no button and no footer', async () => {
    const { block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY, emptyHeading: HEADING, clearLabel: 'Clear filter' }, PAGE_BAR);
    expect(shown(inTable(block, 'thead'))).toBe(true);
    expect(allInTable(block, 'thead th[scope="col"]')).toHaveLength(COLUMNS.length);
    expect(bodyRows(block)).toHaveLength(0);
    expect(inTable(block, 'nph-empty')).toBeNull();
    expect(inTable(block, '.empty-search')).toBeNull();
    expect(inTable(block, '.pagination')).toBeNull();
    /* The data the consumer gave is kept: the table gets it again when the error goes. */
    expect(block.rows).toBe(ROWS);
  });

  it('sits below the header of the table, outside the instance', async () => {
    const { block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY });
    const note = notification(block);
    expect(tableOf(block).contains(note)).toBe(false);
    const header = (inTable(block, 'thead') as HTMLElement).getBoundingClientRect();
    expect(note.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.bottom - 1);
    expect(parseFloat(getComputedStyle(note).marginTop)).toBe(parseFloat(resolved('marginTop', '--nph-space-stack')));
  });

  it('is single-line from 768 px of container and stacked below it, by the container and not the window', async () => {
    const { frame, block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY }, '', NPH_PAGINATED_TABLE_STACKED_BELOW);
    expect(notification(block).getAttribute('layout')).toBe('single-line');
    frame.style.inlineSize = `${NPH_PAGINATED_TABLE_STACKED_BELOW - 1}px`;
    await frames(3);
    await block.updateComplete;
    expect(notification(block).getAttribute('layout')).toBe('stacked');
    frame.style.inlineSize = `${NARROW}px`;
    await frames(3);
    await block.updateComplete;
    expect(notification(block).getAttribute('layout')).toBe('stacked');
  });

  it('wins over loading: no skeleton, no aria-busy', async () => {
    const { block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY, loading: true });
    expect(allInTable(block, 'tbody nph-skeleton')).toHaveLength(0);
    expect(block.hasAttribute('aria-busy')).toBe(false);
  });

  it('goes away with the text: the rows come back', async () => {
    const { block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY });
    block.errorText = '';
    await settled(block);
    expect(block.shadowRoot?.querySelector('nph-notification')).toBeNull();
    expect(bodyRows(block)).toHaveLength(5);
  });

  it('fires nph-action again on the host, once, with the action primary, apart from the clear filter event', async () => {
    const { frame, block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY });
    const seen: string[] = [];
    frame.addEventListener('nph-action', (event) => seen.push(`${event.type}:${(event as CustomEvent<{ action: string }>).detail.action}:${event.target === block}`));
    frame.addEventListener('nph-filter-clear', (event) => seen.push(event.type));
    notification(block).shadowRoot?.querySelector<HTMLElement>('nph-button.action')?.click();
    expect(seen).toEqual(['nph-action:primary:true']);
  });

  it('does not repeat the alert: the status region says nothing for it', async () => {
    const { block } = await mount({ rows: [], errorText: ERROR_TEXT, retryLabel: RETRY, emptyHeading: HEADING });
    expect(statusText(block)).toBe('');
    expect(block.shadowRoot?.querySelectorAll('[role="alert"]')).toHaveLength(1);
  });

  it('leaves the table body empty on purpose: the one development message is the table\'s own (T-PD14)', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    await mount({ errorText: ERROR_TEXT, retryLabel: RETRY });
    expect(error.mock.calls.map(([message]) => String(message))).toEqual([expect.stringContaining('empty-heading is empty')]);
  });

  it('warns once in development when there is no Try again', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { block } = await mount({ errorText: ERROR_TEXT });
    block.errorText = `${ERROR_TEXT} `;
    await settled(block);
    expect(warn.mock.calls.filter(([message]) => String(message).includes('retry-label'))).toHaveLength(1);
    expect(notification(block).getAttribute('action')).toBe('');
  });
});

describe('footer by the width of the table area', () => {
  it('has the breakpoints of the documentation: 850 px and 420 px', () => {
    expect(NPH_PAGINATED_TABLE_WIDE_FROM).toBe(850);
    expect(NPH_PAGINATED_TABLE_MIDDLE_FROM).toBe(420);
    expect(NPH_PAGINATED_TABLE_STACKED_BELOW).toBe(768);
    expect([1440, 850].map(footerFor)).toEqual(['wide', 'wide']);
    expect([849, 600, 420].map(footerFor)).toEqual(['middle', 'middle', 'middle']);
    expect([419, 320, 0].map(footerFor)).toEqual(['narrow', 'narrow', 'narrow']);
  });

  it('wide: the table type of the pagination with the page size', async () => {
    const { block } = await mount({}, '', WIDE);
    expect(tableOf(block).paginationLayout).toBe('wide');
    expect(pagination(block)?.type).toBe('table');
    expect(pagination(block)?.pageSizes).toEqual([5, 10, 20]);
    expect(inTable(block, '.pagination > nph-select')).toBeNull();
  });

  it('middle: the page size label and select, then the range type', async () => {
    const { block } = await mount({}, '', MIDDLE);
    expect(tableOf(block).paginationLayout).toBe('middle');
    expect(inTable(block, '.pagination > nph-select')).not.toBeNull();
    expect(pagination(block)?.type).toBe('range');
  });

  it('narrow: the range type only', async () => {
    const { block } = await mount({}, '', NARROW);
    expect(tableOf(block).paginationLayout).toBe('narrow');
    expect(inTable(block, '.pagination > nph-select')).toBeNull();
    expect(pagination(block)?.type).toBe('range');
  });

  it('follows the container as it changes, and never the window', async () => {
    const { frame, block } = await mount({}, '', WIDE);
    expect(tableOf(block).paginationLayout).toBe('wide');
    frame.style.inlineSize = `${MIDDLE}px`;
    await frames(3);
    await settled(block);
    expect(tableOf(block).paginationLayout).toBe('middle');
    frame.style.inlineSize = `${NARROW}px`;
    await frames(3);
    await settled(block);
    expect(tableOf(block).paginationLayout).toBe('narrow');
    expect(window.innerWidth).toBeGreaterThan(NARROW);
  });
});

describe('events: the table fires inside the block, the block fires again on itself', () => {
  it('sort: ascending, descending, then taken away; the block keeps the column and the header carries aria-sort', async () => {
    const { frame, block } = await mount();
    const seen: Array<{ key: string; direction: string; own: boolean }> = [];
    frame.addEventListener('nph-sort-change', (event) => {
      const { key, direction } = (event as CustomEvent<{ key: string; direction: string }>).detail;
      seen.push({ key, direction, own: event.target === block });
    });
    await userEvent.click(sortButton(block, 0));
    expect([block.sortKey, block.sortDirection]).toEqual(['document', 'ascending']);
    await settled(block);
    expect(allInTable(block, 'thead th')[0]?.getAttribute('aria-sort')).toBe('ascending');
    await userEvent.click(sortButton(block, 0));
    await userEvent.click(sortButton(block, 0));
    expect([block.sortKey, block.sortDirection]).toEqual(['', '']);
    expect(seen).toEqual([
      { key: 'document', direction: 'ascending', own: true },
      { key: 'document', direction: 'descending', own: true },
      { key: '', direction: '', own: true },
    ]);
  });

  it('sort: a column sorted at the start is drawn sorted', async () => {
    const { block } = await mount({ sortKey: 'deadline', sortDirection: 'ascending' });
    expect(allInTable(block, 'thead th')[2]?.getAttribute('aria-sort')).toBe('ascending');
  });

  it('page: one nph-page-change on the host, with the detail of the pagination, and the block keeps the page', async () => {
    const { frame, block } = await mount();
    const seen: Array<{ page: number; pageSize?: number; own: boolean }> = [];
    frame.addEventListener('nph-page-change', (event) => {
      const detail = (event as CustomEvent<{ page: number; pageSize?: number }>).detail;
      seen.push({ ...detail, own: event.target === block });
    });
    await userEvent.click(pagination(block)?.shadowRoot?.querySelector<HTMLElement>('.next') as HTMLElement);
    await settled(block);
    expect(block.page).toBe(2);
    expect(seen).toEqual([{ page: 2, pageSize: 5, own: true }]);
  });

  it('page size: the middle select fires nph-page-change once on the host', async () => {
    const { frame, block } = await mount({}, '', MIDDLE);
    const seen: unknown[] = [];
    frame.addEventListener('nph-page-change', (event) => seen.push((event as CustomEvent).detail));
    const select = inTable<HTMLElement & { value: string }>(block, '.pagination nph-select') as HTMLElement & { value: string };
    select.value = '10';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settled(block);
    expect(seen).toEqual([{ page: 1, pageSize: 10 }]);
    expect([block.page, block.pageSize]).toEqual([1, 10]);
  });

  it('selection: the box of a row fires nph-selection-change on the host and the block keeps the keys', async () => {
    const { frame, block } = await mount({ selectable: true }, PAGE_BAR + BULK_BAR);
    const seen: Array<{ selected: string[]; own: boolean }> = [];
    frame.addEventListener('nph-selection-change', (event) => {
      seen.push({ selected: [...(event as CustomEvent<{ selected: string[] }>).detail.selected], own: event.target === block });
    });
    await userEvent.click(allInTable<HTMLElement>(block, 'tbody nph-checkbox')[1] as HTMLElement);
    await settled(block);
    expect(seen).toEqual([{ selected: ['document-2'], own: true }]);
    expect(block.selected).toEqual(['document-2']);
    expect(block.querySelector('[slot="bulk"]')?.getAttribute('count-text')).toBe('1 of 12 selected');
  });

  it('row action: the Edit button of a row fires nph-row-action on the host with the row and the action', async () => {
    const { frame, block } = await mount();
    const seen: unknown[] = [];
    frame.addEventListener('nph-row-action', (event) => seen.push({ ...(event as CustomEvent).detail, own: event.target === block }));
    await userEvent.click(bodyRows(block)[1]?.querySelector('nph-button') as HTMLElement);
    expect(seen).toEqual([{ row: 'document-2', action: 'edit', own: true }]);
  });
});

describe('status region and aria-busy', () => {
  it('is one role="status" region, always mounted and empty at the start', async () => {
    const { block } = await mount();
    expect(block.shadowRoot?.querySelectorAll('[role="status"]')).toHaveLength(1);
    expect(statusText(block)).toBe('');
  });

  it('is visually hidden but not removed from the accessibility tree', async () => {
    const { block } = await mount();
    const region = block.shadowRoot?.querySelector<HTMLElement>('[role="status"]') as HTMLElement;
    expect(getComputedStyle(region).display).not.toBe('none');
    expect(getComputedStyle(region).position).toBe('absolute');
    expect(getComputedStyle(region).clipPath).not.toBe('none');
  });

  it('says the page after a page change', async () => {
    const { block } = await mount();
    await userEvent.click(pagination(block)?.shadowRoot?.querySelector<HTMLElement>('.next') as HTMLElement);
    await settled(block);
    expect(statusText(block)).toBe('Page 2 of 3, rows 6 to 10');
  });

  it('says the sorted column and the direction after a sort', async () => {
    const { block } = await mount();
    await userEvent.click(sortButton(block, 2));
    await settled(block);
    expect(statusText(block)).toBe('Sorted by Deadline, ascending');
    await userEvent.click(sortButton(block, 2));
    await settled(block);
    expect(statusText(block)).toBe('Sorted by Deadline, descending');
  });

  it('says what is missing when the list becomes empty, once, and not on the first render', async () => {
    const first = await mount({ rows: [], totalItems: 0, emptyHeading: HEADING });
    expect(statusText(first.block)).toBe('');
    const { block } = await mount({ emptyHeading: HEADING });
    block.rows = [];
    block.totalItems = 0;
    await settled(block);
    expect(statusText(block)).toBe(HEADING);
  });

  it('says nothing while the rows load', async () => {
    const { block } = await mount({ emptyHeading: HEADING });
    block.rows = [];
    block.loading = true;
    await settled(block);
    expect(statusText(block)).toBe('');
  });

  it('says nothing when it has no text for the change', async () => {
    const { block } = await mount({ pageStatusText: '', sortAscendingText: '' });
    await userEvent.click(pagination(block)?.shadowRoot?.querySelector<HTMLElement>('.next') as HTMLElement);
    await userEvent.click(sortButton(block, 0));
    await settled(block);
    expect(statusText(block)).toBe('');
  });
});

describe('focus order', () => {
  it('goes search, Filter, the sortable headers, then the buttons of the first row; the row takes no focus', async () => {
    const { block } = await mount({}, PAGE_BAR);
    const search = block.querySelector('nph-input') as HTMLElement;
    const filter = block.querySelector('nph-button') as HTMLElement;
    search.focus();
    expect(closestDeep(deepActive(), 'nph-input')).toBe(search);
    await userEvent.keyboard('{Tab}');
    expect(closestDeep(deepActive(), 'nph-button')).toBe(filter);
    await userEvent.keyboard('{Tab}');
    expect(deepActive()).toBe(sortButton(block, 0));
    await userEvent.keyboard('{Tab}');
    expect(deepActive()).toBe(sortButton(block, 2));
    await userEvent.keyboard('{Tab}');
    const [edit, more] = [...(bodyRows(block)[0]?.querySelectorAll('nph-button') ?? [])] as HTMLElement[];
    expect(closestDeep(deepActive(), 'nph-button')).toBe(edit);
    await userEvent.keyboard('{Tab}');
    expect(closestDeep(deepActive(), 'nph-button')).toBe(more);
    for (const tr of bodyRows(block)) expect(tr.hasAttribute('tabindex')).toBe(false);
  });
});

describe('the block is only a container', () => {
  it('has no background, no border and no shadow of its own, and the width of its container', async () => {
    const { frame, block } = await mount();
    const style = getComputedStyle(block);
    expect(style.display).toBe('block');
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.borderTopWidth).toBe('0px');
    expect(style.boxShadow).toBe('none');
    expect(block.getBoundingClientRect().width).toBe(frame.getBoundingClientRect().width);
  });

  it('exposes no ::part', async () => {
    const { block } = await mount({ errorText: ERROR_TEXT, retryLabel: RETRY });
    expect(block.shadowRoot?.querySelectorAll('[part]')).toHaveLength(0);
  });

  it('is hidden by the hidden attribute', async () => {
    const { block } = await mount();
    block.hidden = true;
    await block.updateComplete;
    expect(getComputedStyle(block).display).toBe('none');
  });
});

describe('token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only semantic tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });

  it('declares no token and no custom property of its own', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
  });

  it('has no literal design value; the only quantity is the clip of the status region', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('inset(50%)', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow)\b/);
  });
});
