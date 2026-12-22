/**
 * The table of the orders: the cells (the money and the date in the language, the state as a badge), the labels of the dictionary, what the
 * person chose sent up as an event, the bulk bar only with a selection, and the confirmation of the trash. The table decides nothing: the data
 * comes in already filtered, sorted and cut to the page.
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphButton } from '@iatec/nephos/nph-button';
import type { NphPaginatedTable } from '@iatec/nephos/nph-paginated-table';
import type { NphPopconfirm } from '@iatec/nephos/nph-popconfirm';
import type { NphToolbar } from '@iatec/nephos/nph-toolbar';
import { appConfig } from '../../../app.config';
import { fillMessage } from '../../../core/messages/messages';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { NO_ORDER_SORT, type OrderSort } from '../order-filter.model';
import type { Order } from '../order.model';
import { hasFocus } from '../orders-testing';
import { ORDER_STATUS_SEVERITY } from './order-status-badge';
import { OrdersTable, type OrdersPaging } from './orders-table';

const { table: texts } = messagesPtBr.orders;

const ORDERS: readonly Order[] = [
  { id: 'a', number: '#1', customer: 'Ada Lovelace', status: 'paid', total: 1234.5, createdAt: '2026-12-01' },
  { id: 'b', number: '#2', customer: 'Grace Hopper', status: 'canceled', total: 80, createdAt: '2026-11-30' },
];

interface Inputs {
  rows?: readonly Order[];
  total?: number;
  paging?: OrdersPaging;
  sort?: OrderSort;
  selected?: readonly string[];
  loading?: boolean;
  filtered?: boolean;
  trashing?: boolean;
  failed?: boolean;
}

async function render(inputs: Inputs = {}): Promise<ComponentFixture<OrdersTable>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(OrdersTable);
  const values = { rows: ORDERS, total: 27, paging: { page: 1, pageSize: 10 }, pageSizes: [10, 20, 50], sort: NO_ORDER_SORT, selected: [], ...inputs };
  for (const [name, value] of Object.entries(values)) {
    fixture.componentRef.setInput(name, value);
  }
  await fixture.whenStable();
  return fixture;
}

const table = (fixture: ComponentFixture<OrdersTable>): NphPaginatedTable => fixture.nativeElement.querySelector('nph-paginated-table') as NphPaginatedTable;
const popconfirm = (fixture: ComponentFixture<OrdersTable>): NphPopconfirm => fixture.nativeElement.querySelector('nph-popconfirm') as NphPopconfirm;

/** Collects what an output sends. */
function listen<T>(output: { subscribe(next: (value: T) => void): unknown }): T[] {
  const values: T[] = [];
  output.subscribe((value) => values.push(value));
  return values;
}

const send = (fixture: ComponentFixture<OrdersTable>, name: string, detail: unknown): void => {
  table(fixture).dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
};

describe('the table of the orders', () => {
  describe('what it draws', () => {
    it('names the table and the columns by the dictionary, and makes every column sortable', async () => {
      const fixture = await render();
      expect(table(fixture).label).toBe(texts.label);
      expect(table(fixture).columns.map((column) => [column.key, column.header, column.sortable])).toEqual([
        ['number', messagesPtBr.orders.columns.number, true],
        ['customer', messagesPtBr.orders.columns.customer, true],
        ['status', messagesPtBr.orders.columns.status, true],
        ['total', messagesPtBr.orders.columns.total, true],
        ['createdAt', messagesPtBr.orders.columns.createdAt, true],
      ]);
      expect(table(fixture).columns.find((column) => column.key === 'total')?.align).toBe('end');
    });

    it('writes the money and the date in the language, and the state as a badge with the severity of the state', async () => {
      const fixture = await render();
      const [first, second] = table(fixture).rows;
      expect(first?.key).toBe('a');
      expect(first?.name).toBe('Ada Lovelace');
      expect(String(first?.cells['total']).replace(/\s/g, ' ')).toBe('R$ 1.234,50');
      expect(first?.cells['createdAt']).toBe('01/12/2026');
      expect(first?.cells['status']).toEqual({ type: 'badge', text: messagesPtBr.orders.statuses.paid, severity: ORDER_STATUS_SEVERITY.paid });
      expect(second?.cells['status']).toEqual({ type: 'badge', text: messagesPtBr.orders.statuses.canceled, severity: ORDER_STATUS_SEVERITY.canceled });
    });

    it('is selectable, with the names of the boxes, the count and the menu of the row from the dictionary', async () => {
      const fixture = await render();
      expect(table(fixture).selectable).toBe(true);
      expect(table(fixture).selectAllLabel).toBe(texts.selectAll);
      expect(table(fixture).selectLabel).toBe(texts.select);
      expect(table(fixture).selectedText).toBe(texts.selected);
      expect(table(fixture).actionsLabel).toBe(texts.actions);
      expect(table(fixture).actions).toEqual([{ value: 'edit', text: messagesPtBr.orders.actions.edit, icon: 'pen' }]);
    });

    it('draws the footer of the page with every text of the dictionary, the sizes and the total', async () => {
      const fixture = await render({ paging: { page: 2, pageSize: 20 } });
      expect(table(fixture).page).toBe(2);
      expect(table(fixture).pageSize).toBe(20);
      expect(table(fixture).pageSizes).toEqual([10, 20, 50]);
      expect(table(fixture).totalItems).toBe(27);
      expect([
        table(fixture).paginationLabel,
        table(fixture).pageLabel,
        table(fixture).firstLabel,
        table(fixture).previousLabel,
        table(fixture).nextLabel,
        table(fixture).lastLabel,
        table(fixture).positionText,
        table(fixture).pageSizeLabel,
        table(fixture).pageStatusText,
        table(fixture).sortAscendingText,
        table(fixture).sortDescendingText,
      ]).toEqual([
        texts.pagination,
        texts.page,
        texts.first,
        texts.previous,
        texts.next,
        texts.last,
        texts.position,
        texts.pageSize,
        texts.pageStatus,
        texts.sortAscending,
        texts.sortDescending,
      ]);
    });
    it('shows the load error with Try again only while the read failed, and asks again on its action', async () => {
      const ok = await render();
      expect(table(ok).errorText).toBe('');
      TestBed.resetTestingModule();
      const fixture = await render({ failed: true });
      expect(table(fixture).errorText).toBe(texts.errorText);
      expect(table(fixture).retryLabel).toBe(messagesPtBr.states.retry);
      const retries = listen<void>(fixture.componentInstance.retry);
      table(fixture).dispatchEvent(new CustomEvent('nph-action', { detail: {}, bubbles: true }));
      expect(retries).toHaveLength(1);
    });

    it('shows the sort it was given and the skeleton while it loads', async () => {
      const fixture = await render({ sort: { key: 'total', direction: 'descending' }, loading: true });
      expect(table(fixture).sortKey).toBe('total');
      expect(table(fixture).sortDirection).toBe('descending');
      expect(table(fixture).loading).toBe(true);
    });

    it('says the list is empty, or that no order matches, and offers to clear the filters only in the second case', async () => {
      const empty = await render({ rows: [], total: 0 });
      expect(table(empty).emptyHeading).toBe(texts.emptyHeading);
      expect(table(empty).emptyDescription).toBe(texts.emptyDescription);
      expect(table(empty).clearLabel).toBe('');
      TestBed.resetTestingModule();
      const filtered = await render({ rows: [], total: 0, filtered: true });
      expect(table(filtered).emptyHeading).toBe(texts.noResultsHeading);
      expect(table(filtered).emptyDescription).toBe(texts.noResultsDescription);
      expect(table(filtered).clearLabel).toBe(texts.clearFilters);
    });

    it('has the create button in the page bar, and no bulk bar without a selection', async () => {
      const fixture = await render();
      const bar = fixture.nativeElement.querySelector('nph-toolbar[slot="toolbar"]') as NphToolbar;
      expect(bar.type).toBe('page');
      expect(bar.label).toBe(texts.toolbar);
      expect(bar.querySelector<NphButton>('#orders-create')?.textContent?.trim()).toBe(messagesPtBr.orders.actions.create);
      expect(fixture.nativeElement.querySelector('nph-toolbar[slot="bulk"]')).toBeNull();
    });

    it('has the bulk bar with Clear selection and the trash button once a row is selected', async () => {
      const fixture = await render({ selected: ['a'] });
      const bar = fixture.nativeElement.querySelector('nph-toolbar[slot="bulk"]') as NphToolbar;
      expect(bar.type).toBe('bulk');
      expect(bar.label).toBe(texts.bulkToolbar);
      expect(Array.from(bar.querySelectorAll<NphButton>('nph-button')).map((button) => button.textContent?.trim())).toEqual([texts.clearSelection, messagesPtBr.orders.actions.trash]);
      expect(bar.querySelector('#orders-trash-trigger')).not.toBeNull();
    });
  });

  describe('what the person chooses', () => {
    it('sends the create request', async () => {
      const fixture = await render();
      const requests = listen(fixture.componentInstance.create);
      (fixture.nativeElement.querySelector('#orders-create') as HTMLElement).click();
      expect(requests.length).toBe(1);
    });

    it('sends the sort of a column, and the "no sort" of the third click', async () => {
      const fixture = await render();
      const sorts = listen(fixture.componentInstance.sortChange);
      send(fixture, 'nph-sort-change', { key: 'customer', direction: 'ascending' });
      send(fixture, 'nph-sort-change', { key: '', direction: '' });
      send(fixture, 'nph-sort-change', { key: 'nonsense', direction: 'ascending' });
      expect(sorts).toEqual([{ key: 'customer', direction: 'ascending' }, NO_ORDER_SORT, NO_ORDER_SORT]);
    });

    it('sends the page, and keeps the page size when the footer says none', async () => {
      const fixture = await render({ paging: { page: 1, pageSize: 20 } });
      const pages = listen(fixture.componentInstance.pagingChange);
      send(fixture, 'nph-page-change', { page: 2, pageSize: 50 });
      send(fixture, 'nph-page-change', { page: 3, pageSize: null });
      expect(pages).toEqual([
        { page: 2, pageSize: 50 },
        { page: 3, pageSize: 20 },
      ]);
    });

    it('sends the selection, also from Clear selection', async () => {
      const fixture = await render({ selected: ['a', 'b'] });
      const selections = listen(fixture.componentInstance.selectionChange);
      send(fixture, 'nph-selection-change', { selected: ['a'] });
      (fixture.nativeElement.querySelector('nph-toolbar[slot="bulk"] nph-button') as HTMLElement).click();
      expect(selections).toEqual([['a'], []]);
    });

    it('sends the id of the order whose Edit entry was chosen, and nothing for another action', async () => {
      const fixture = await render();
      const edits = listen(fixture.componentInstance.edit);
      send(fixture, 'nph-row-action', { row: 'b', action: 'edit' });
      send(fixture, 'nph-row-action', { row: 'a', action: 'other' });
      expect(edits).toEqual(['b']);
    });

    it('sends the request to clear the filters', async () => {
      const fixture = await render({ rows: [], total: 0, filtered: true });
      const clears = listen(fixture.componentInstance.filterClear);
      send(fixture, 'nph-filter-clear', null);
      expect(clears.length).toBe(1);
    });
  });

  describe('the confirmation of the trash', () => {
    it('is destructive, names what leaves and what stays, and uses the verb of the result', async () => {
      const fixture = await render({ selected: ['a', 'b'] });
      expect(popconfirm(fixture).type).toBe('destructive');
      expect(popconfirm(fixture).for).toBe('orders-trash-trigger');
      expect(popconfirm(fixture).heading).toBe(fillMessage(messagesPtBr.orders.trash.headingMany, { count: '2' }));
      expect(popconfirm(fixture).description).toBe(messagesPtBr.orders.trash.description);
      expect(popconfirm(fixture).confirmLabel).toBe(messagesPtBr.orders.trash.confirm);
      expect(popconfirm(fixture).cancelLabel).toBe(messagesPtBr.orders.trash.cancel);
    });

    it('asks about "the order" for one and about the count for more', async () => {
      const one = await render({ selected: ['a'] });
      expect(popconfirm(one).heading).toBe(messagesPtBr.orders.trash.headingOne);
      one.componentRef.setInput('selected', ['a', 'b', 'c']);
      await one.whenStable();
      expect(popconfirm(one).heading).toBe(fillMessage(messagesPtBr.orders.trash.headingMany, { count: '3' }));
    });

    it('sends the request on Confirm and keeps the confirmation open, since the page closes it when the answer is in', async () => {
      const fixture = await render({ selected: ['a'] });
      const trashes = listen(fixture.componentInstance.trash);
      const confirm = new CustomEvent('nph-confirm', { bubbles: true, composed: true, cancelable: true });
      popconfirm(fixture).dispatchEvent(confirm);
      expect(trashes.length).toBe(1);
      expect(confirm.defaultPrevented).toBe(true);
    });

    it('loads the Confirm button while the orders go, and does not let the person give up meanwhile', async () => {
      const fixture = await render({ selected: ['a'], trashing: true });
      expect(popconfirm(fixture).loading).toBe(true);
      const giveUp = new CustomEvent('nph-cancel', { detail: { source: 'escape' }, bubbles: true, composed: true, cancelable: true });
      popconfirm(fixture).dispatchEvent(giveUp);
      expect(giveUp.defaultPrevented).toBe(true);
    });

    it('lets the person give up when nothing is going', async () => {
      const fixture = await render({ selected: ['a'] });
      const giveUp = new CustomEvent('nph-cancel', { detail: { source: 'escape' }, bubbles: true, composed: true, cancelable: true });
      popconfirm(fixture).dispatchEvent(giveUp);
      expect(giveUp.defaultPrevented).toBe(false);
    });

    it('closes after the next render when the page asks, and sends the focus to the create button once the trigger is gone', async () => {
      const fixture = await render({ selected: ['a'] });
      const trigger = fixture.nativeElement.querySelector('#orders-trash-trigger') as HTMLElement;
      trigger.focus();
      trigger.click();
      await popconfirm(fixture).updateComplete;
      expect(popconfirm(fixture).open).toBe(true);
      expect(popconfirm(fixture).returnFocusTo).toBe(fixture.nativeElement.querySelector('#orders-create'));
      await vi.waitFor(() => expect(hasFocus(popconfirm(fixture))).toBe(true));
      fixture.componentRef.setInput('selected', []);
      fixture.componentInstance.closeConfirmation();
      await fixture.whenStable();
      await vi.waitFor(() => expect(popconfirm(fixture).open).toBe(false));
      await vi.waitFor(() => expect(hasFocus(fixture.nativeElement.querySelector('#orders-create'))).toBe(true));
    });
  });
});
