/**
 * The orders page with no latency: the list, the dialog to create and edit, the confirmation to move to the trash and the toast of each
 * result. The data comes from a source the test gives, so a failure or a slow answer is a source that behaves that way. The page, the dialog
 * and the toasts are real elements, so the focus is the one the browser keeps.
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphPaginatedTable } from '@iatec/nephos/nph-paginated-table';
import type { NphDialog } from '@iatec/nephos/nph-dialog';
import type { NphField } from '@iatec/nephos/nph-field';
import type { NphPopconfirm } from '@iatec/nephos/nph-popconfirm';
import type { NphFilterBar } from '@iatec/nephos/nph-filter-bar';
import type { NphRadio } from '@iatec/nephos/nph-radio';
import type { NphSelect } from '@iatec/nephos/nph-select';
import type { NphDatePicker } from '@iatec/nephos/nph-date-picker';
import { appConfig } from '../../app.config';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { fillMessage } from '../../core/messages/messages';
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import type { Order } from './order.model';
import { OrdersList } from './orders-list';
import { createInMemoryOrders, ORDERS_SOURCE, type OrdersSource } from './orders-data';
import { choose, clearPage, deferred, dialogGone, footerButtons, hasFocus, openDialog, pickDate, toasts, typeInto } from './orders-testing';

const { orders: texts } = messagesPtBr;

/** Starts the page on the orders in memory; `override` changes what the source answers, and gets the memory so it can answer like it. */
async function start(override: (memory: OrdersSource) => Partial<OrdersSource> = () => ({})): Promise<ComponentFixture<OrdersList>> {
  const memory = createInMemoryOrders(0);
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, { provide: SIMULATED_LATENCY, useValue: 0 }, { provide: ORDERS_SOURCE, useValue: { ...memory, ...override(memory) } }],
  });
  const fixture = TestBed.createComponent(OrdersList);
  await fixture.whenStable();
  return fixture;
}

const root = (fixture: ComponentFixture<OrdersList>): HTMLElement => fixture.nativeElement as HTMLElement;
const table = (fixture: ComponentFixture<OrdersList>): NphPaginatedTable => root(fixture).querySelector('nph-paginated-table') as NphPaginatedTable;
const createButton = (fixture: ComponentFixture<OrdersList>): HTMLElement => root(fixture).querySelector('#orders-create') as HTMLElement;
const popconfirm = (fixture: ComponentFixture<OrdersList>): NphPopconfirm => root(fixture).querySelector('nph-popconfirm') as NphPopconfirm;
const customers = (fixture: ComponentFixture<OrdersList>): unknown[] => table(fixture).rows.map((row) => row.cells['customer']);

const filterBar = (fixture: ComponentFixture<OrdersList>): NphFilterBar => root(fixture).querySelector('nph-filter-bar') as NphFilterBar;
/** The person types in the search of the filter bar, which fires `input` on its host. */
function typeSearch(fixture: ComponentFixture<OrdersList>, text: string): void {
  filterBar(fixture).value = text;
  filterBar(fixture).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}
/** The person presses Apply in the panel of the filter bar. */
function applyFilters(fixture: ComponentFixture<OrdersList>): void {
  filterBar(fixture).dispatchEvent(new CustomEvent('nph-filter-apply', { bubbles: true }));
}
/** The person focuses the button and presses it, as a click does. */
function press(button: HTMLElement): void {
  button.focus();
  button.click();
}

/** The person selects rows in the table. */
async function select(fixture: ComponentFixture<OrdersList>, keys: string[]): Promise<void> {
  table(fixture).dispatchEvent(new CustomEvent('nph-selection-change', { detail: { selected: keys }, bubbles: true }));
  await fixture.whenStable();
}

/** The fields of the open form, in the order they are drawn. */
function fields(dialog: NphDialog): { customer: HTMLElement; status: NphSelect; total: HTMLElement; createdAt: NphDatePicker; nphFields: NphField[] } {
  const inputs = dialog.querySelectorAll<HTMLElement>('nph-input');
  return {
    customer: inputs[0] as HTMLElement,
    total: inputs[1] as HTMLElement,
    status: dialog.querySelector('nph-select') as NphSelect,
    createdAt: dialog.querySelector('nph-date-picker') as NphDatePicker,
    nphFields: Array.from(dialog.querySelectorAll<NphField>('nph-field')),
  };
}

function fill(dialog: NphDialog, values: { customer: string; status: string; total: string; createdAt: string }): void {
  const form = fields(dialog);
  typeInto(form.customer, values.customer);
  choose(form.status, values.status);
  typeInto(form.total, values.total);
  pickDate(form.createdAt, values.createdAt);
}

afterEach(() => clearPage());

describe('the orders page', () => {
  describe('the list', () => {
    it('shows the first page of orders with the total, sorted by the data and with the labels of the dictionary', async () => {
      const fixture = await start();
      expect(root(fixture).querySelector('nph-page-header')?.firstChild?.textContent?.trim()).toBe(messagesPtBr.navigation.orders);
      expect(root(fixture).querySelector('nph-page-header [slot="subtitle"]')?.textContent).toBe(messagesPtBr.pages.ordersDescription);
      expect(table(fixture).rows.length).toBe(10);
      expect(table(fixture).totalItems).toBe(27);
      expect(table(fixture).rows[0]?.cells['number']).toBe('#1027');
      expect(table(fixture).columns.map((column) => column.header)).toEqual(Object.values(texts.columns));
      expect(table(fixture).selectable).toBe(true);
    });
  });

  describe('create', () => {
    it('opens the dialog, says what is missing only after the person tried to save, then saves, closes and tells it in a toast', async () => {
      const fixture = await start();
      press(createButton(fixture));
      const dialog = await openDialog();
      expect(dialog.heading).toBe(texts.form.createHeading);
      const form = fields(dialog);
      expect(form.nphFields.map((field) => field.error)).toEqual(['', '', '']);
      footerButtons(dialog).save.click();
      await fixture.whenStable();
      await vi.waitFor(() => expect(fields(dialog).nphFields.map((field) => field.error)).toEqual([texts.form.customerRequired, texts.form.statusRequired, texts.form.totalInvalid]));
      expect(dialog.open).toBe(true);
      expect(table(fixture).totalItems).toBe(27);
      fill(dialog, { customer: 'New Customer', status: 'paid', total: '99,5', createdAt: '2026-12-02' });
      footerButtons(dialog).save.click();
      await dialogGone();
      await fixture.whenStable();
      expect(table(fixture).totalItems).toBe(28);
      expect(table(fixture).rows[0]?.cells['customer']).toBe('New Customer');
      expect(table(fixture).rows[0]?.cells['number']).toBe('#1028');
      /* The toast controller loads its element on demand: the toast comes after the list changed. */
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.created, { number: '#1028' }) }]));
    });

    it('brings the focus back to the button that opened the dialog', async () => {
      const fixture = await start();
      press(createButton(fixture));
      const dialog = await openDialog();
      expect(hasFocus(dialog)).toBe(true);
      footerButtons(dialog).cancel.click();
      await dialogGone();
      expect(hasFocus(createButton(fixture))).toBe(true);
    });
  });

  describe('create, validation and failure', () => {
    it('explains a name that is too short and a total that is not above zero, and keeps the dialog open', async () => {
      const fixture = await start();
      press(createButton(fixture));
      const dialog = await openDialog();
      fill(dialog, { customer: 'ab', status: 'paid', total: '0', createdAt: '2026-12-02' });
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(fields(dialog).nphFields.map((field) => field.error)).toEqual([texts.form.customerShort, '', texts.form.totalInvalid]));
      expect(dialog.open).toBe(true);
      expect(table(fixture).totalItems).toBe(27);
      expect(toasts()).toEqual([]);
    });

    it('asks for the date of the order in the date picker itself', async () => {
      const fixture = await start();
      press(createButton(fixture));
      const dialog = await openDialog();
      fill(dialog, { customer: 'New Customer', status: 'paid', total: '10', createdAt: '' });
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(fields(dialog).createdAt.error).toBe(texts.form.createdAtRequired));
      expect(toasts()).toEqual([]);
    });

    it('tells the failure in an error toast, keeps the dialog open with what was typed, and saves on the next try', async () => {
      let attempts = 0;
      const fixture = await start((memory) => ({ create: (draft) => (++attempts === 1 ? Promise.reject(new Error('offline')) : memory.create(draft)) }));
      press(createButton(fixture));
      const dialog = await openDialog();
      fill(dialog, { customer: 'New Customer', status: 'pending', total: '10', createdAt: '2026-12-02' });
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'error', description: texts.toasts.createFailed }]));
      expect(dialog.open).toBe(true);
      expect(fields(dialog).customer.getAttribute('value') ?? (fields(dialog).customer as unknown as { value: string }).value).toBe('New Customer');
      footerButtons(dialog).save.click();
      await dialogGone();
      expect(attempts).toBe(2);
      /* The toast controller loads its element on demand: the success toast comes after the dialog left. */
      await vi.waitFor(() => expect(toasts().at(-1)).toEqual({ severity: 'success', description: fillMessage(texts.toasts.created, { number: '#1028' }) }));
    });
  });

  describe('while it saves', () => {
    it('keeps the dialog open on Escape, the close button and the veil, loads the primary button and blocks Cancel, until the answer', async () => {
      const answer = deferred<void>();
      const fixture = await start((memory) => ({ create: (draft) => answer.promise.then(() => memory.create(draft)) }));
      press(createButton(fixture));
      const dialog = await openDialog();
      fill(dialog, { customer: 'New Customer', status: 'paid', total: '10', createdAt: '2026-12-02' });
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(footerButtons(dialog).save.hasAttribute('loading')).toBe(true));
      expect(footerButtons(dialog).cancel.hasAttribute('disabled')).toBe(true);
      for (const source of ['escape', 'close-button', 'backdrop']) {
        const close = new CustomEvent('nph-close', { detail: { source }, bubbles: true, composed: true, cancelable: true });
        dialog.dispatchEvent(close);
        await Promise.resolve();
        expect(close.defaultPrevented).toBe(true);
      }
      expect(dialog.open).toBe(true);
      answer.resolve();
      await dialogGone();
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(28));
      /* The toast controller loads its element on demand: the test waits for the toast it caused, so it does not reach the next test. */
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.created, { number: '#1028' }) }]));
    });

    it('lets the person close it with Escape when nothing is being saved', async () => {
      const fixture = await start();
      press(createButton(fixture));
      const dialog = await openDialog();
      dialog.dispatchEvent(new CustomEvent('nph-close', { detail: { source: 'escape' }, bubbles: true, composed: true, cancelable: true }));
      await dialogGone();
      expect(hasFocus(createButton(fixture))).toBe(true);
      expect(toasts()).toEqual([]);
    });
  });

  describe('cancel with pending changes', () => {
    it('closes the dialog and drops what was typed: nothing is saved and no toast is shown', async () => {
      const fixture = await start();
      press(createButton(fixture));
      const dialog = await openDialog();
      fill(dialog, { customer: 'New Customer', status: 'paid', total: '10', createdAt: '2026-12-02' });
      footerButtons(dialog).cancel.click();
      await dialogGone();
      expect(table(fixture).totalItems).toBe(27);
      expect(toasts()).toEqual([]);
      press(createButton(fixture));
      const again = await openDialog();
      expect((fields(again).customer as unknown as { value: string }).value).toBe('');
    });
  });

  describe('edit', () => {
    it('opens the dialog with the order, saves the change and updates the row', async () => {
      const fixture = await start();
      const first = table(fixture).rows[0];
      table(fixture).dispatchEvent(new CustomEvent('nph-row-action', { detail: { row: first?.key, action: 'edit' }, bubbles: true }));
      const dialog = await openDialog();
      expect(dialog.heading).toBe(fillMessage(texts.form.editHeading, { number: String(first?.cells['number']) }));
      expect((fields(dialog).customer as unknown as { value: string }).value).toBe(first?.cells['customer']);
      expect(dialog.querySelector('app-order-status-badge')).not.toBeNull();
      typeInto(fields(dialog).customer, 'Another Person');
      footerButtons(dialog).save.click();
      await dialogGone();
      await fixture.whenStable();
      expect(table(fixture).rows[0]?.cells['customer']).toBe('Another Person');
      expect(table(fixture).totalItems).toBe(27);
      /* The toast controller loads its element on demand: the toast comes after the list changed. */
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.updated, { number: String(first?.cells['number']) }) }]));
    });

    it('tells a failure to save in an error toast and keeps the dialog open', async () => {
      const fixture = await start(() => ({ update: () => Promise.reject(new Error('offline')) }));
      const first = table(fixture).rows[0];
      table(fixture).dispatchEvent(new CustomEvent('nph-row-action', { detail: { row: first?.key, action: 'edit' }, bubbles: true }));
      const dialog = await openDialog();
      footerButtons(dialog).save.click();
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'error', description: texts.toasts.updateFailed }]));
      expect(dialog.open).toBe(true);
    });

    it('opens from the menu of the row and brings the focus back to it', async () => {
      const fixture = await start();
      await table(fixture).updateComplete;
      /* The block draws the table of the components inside its own shadow root. */
      const inner = table(fixture).shadowRoot?.querySelector('nph-data-table') as HTMLElement;
      await (inner as unknown as { updateComplete: Promise<unknown> }).updateComplete;
      const menuButton = inner.shadowRoot?.querySelector<HTMLElement>('nph-button[icon-start="ellipsis-vertical"]') as HTMLElement;
      expect(menuButton.getAttribute('label')).toBe(fillMessage(texts.table.actions, { name: String(table(fixture).rows[0]?.name) }));
      const menu = inner.shadowRoot?.querySelector('nph-dropdown-menu') as HTMLElement;
      press(menuButton);
      await vi.waitFor(() => expect(menu.shadowRoot?.querySelector('[role="menuitem"]')).not.toBeNull());
      const items = Array.from(menu.shadowRoot?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
      expect(items.map((item) => item.textContent?.trim())).toEqual([texts.actions.edit]);
      items[0]?.click();
      const dialog = await openDialog();
      expect(dialog.heading).toBe(fillMessage(texts.form.editHeading, { number: String(table(fixture).rows[0]?.cells['number']) }));
      footerButtons(dialog).cancel.click();
      await dialogGone();
      await vi.waitFor(() => expect(hasFocus(menuButton)).toBe(true));
    });
  });

  describe('move to the trash', () => {
    it('shows the bulk bar only with a selection, asks with a destructive popconfirm, and on confirm removes the orders and tells it', async () => {
      const fixture = await start();
      expect(root(fixture).querySelector('nph-toolbar[type="bulk"]')).toBeNull();
      const keys = table(fixture).rows.slice(0, 2).map((row) => row.key);
      await select(fixture, keys);
      const trigger = root(fixture).querySelector<HTMLElement>('#orders-trash-trigger');
      expect(trigger).not.toBeNull();
      expect(popconfirm(fixture).type).toBe('destructive');
      expect(popconfirm(fixture).heading).toBe(fillMessage(messagesPtBr.orders.trash.headingMany, { count: '2' }));
      expect(popconfirm(fixture).confirmLabel).toBe(texts.trash.confirm);
      press(trigger as HTMLElement);
      await popconfirm(fixture).updateComplete;
      expect(popconfirm(fixture).open).toBe(true);
      popconfirm(fixture).shadowRoot?.querySelector<HTMLElement>('nph-button.confirm')?.click();
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(25));
      await fixture.whenStable();
      expect(table(fixture).selected).toEqual([]);
      expect(root(fixture).querySelector('nph-toolbar[type="bulk"]')).toBeNull();
      /* The toast controller loads its element on demand: the toast comes after the list changed. */
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.trashedMany, { count: '2' }) }]));
      await vi.waitFor(() => expect(popconfirm(fixture).open).toBe(false));
      await vi.waitFor(() => expect(hasFocus(createButton(fixture))).toBe(true));
    });

    it('says "the order" for a single selection', async () => {
      const fixture = await start();
      await select(fixture, [table(fixture).rows[0]?.key ?? '']);
      expect(popconfirm(fixture).heading).toBe(texts.trash.headingOne);
    });

    it('keeps the confirmation open and loading while the orders go, and refuses to close it', async () => {
      const answer = deferred<void>();
      const fixture = await start(() => ({ trash: () => answer.promise }));
      await select(fixture, table(fixture).rows.slice(0, 2).map((row) => row.key));
      press(root(fixture).querySelector<HTMLElement>('#orders-trash-trigger') as HTMLElement);
      await popconfirm(fixture).updateComplete;
      popconfirm(fixture).shadowRoot?.querySelector<HTMLElement>('nph-button.confirm')?.click();
      await vi.waitFor(() => expect(popconfirm(fixture).loading).toBe(true));
      const giveUp = new CustomEvent('nph-cancel', { detail: { source: 'escape' }, bubbles: true, composed: true, cancelable: true });
      popconfirm(fixture).dispatchEvent(giveUp);
      expect(giveUp.defaultPrevented).toBe(true);
      expect(popconfirm(fixture).open).toBe(true);
      answer.resolve();
      await vi.waitFor(() => expect(popconfirm(fixture).open).toBe(false));
      expect(popconfirm(fixture).loading).toBe(false);
      /* The toast controller loads its element on demand: the test waits for the toast it caused, so it does not reach the next test. */
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.trashedMany, { count: '2' }) }]));
    });

    it('returns the focus to the button that opened the confirmation when the person gives up, and changes nothing', async () => {
      const fixture = await start();
      await select(fixture, table(fixture).rows.slice(0, 2).map((row) => row.key));
      const trigger = root(fixture).querySelector<HTMLElement>('#orders-trash-trigger') as HTMLElement;
      press(trigger);
      await popconfirm(fixture).updateComplete;
      await vi.waitFor(() => expect(hasFocus(popconfirm(fixture))).toBe(true));
      popconfirm(fixture).shadowRoot?.querySelector<HTMLElement>('nph-button.cancel')?.click();
      await vi.waitFor(() => expect(hasFocus(trigger)).toBe(true));
      expect(table(fixture).totalItems).toBe(27);
      expect(table(fixture).selected.length).toBe(2);
      expect(toasts()).toEqual([]);
    });

    it('tells a failure in an error toast, keeps the orders and the selection, and closes the confirmation', async () => {
      const fixture = await start(() => ({ trash: () => Promise.reject(new Error('offline')) }));
      await select(fixture, table(fixture).rows.slice(0, 2).map((row) => row.key));
      press(root(fixture).querySelector<HTMLElement>('#orders-trash-trigger') as HTMLElement);
      await popconfirm(fixture).updateComplete;
      popconfirm(fixture).shadowRoot?.querySelector<HTMLElement>('nph-button.confirm')?.click();
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'error', description: texts.toasts.trashFailed }]));
      await vi.waitFor(() => expect(popconfirm(fixture).open).toBe(false));
      expect(table(fixture).totalItems).toBe(27);
      expect(table(fixture).selected.length).toBe(2);
    });

    it('goes back a page when the last order of the last page leaves', async () => {
      const fixture = await start();
      table(fixture).dispatchEvent(new CustomEvent('nph-page-change', { detail: { page: 3, pageSize: 10 }, bubbles: true }));
      await fixture.whenStable();
      expect(table(fixture).rows.length).toBe(7);
      await select(fixture, table(fixture).rows.map((row) => row.key));
      press(root(fixture).querySelector<HTMLElement>('#orders-trash-trigger') as HTMLElement);
      await popconfirm(fixture).updateComplete;
      popconfirm(fixture).shadowRoot?.querySelector<HTMLElement>('nph-button.confirm')?.click();
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(20));
      await fixture.whenStable();
      expect(table(fixture).page).toBe(2);
      expect(table(fixture).rows.length).toBe(10);
      /* The toast controller loads its element on demand: the test waits for the toast it caused, so it does not reach the next test. */
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.trashedMany, { count: '7' }) }]));
    });
  });

  describe('filters, sorting and paging', () => {
    it('filters by name or number, by state and by first day, and goes back to the first page', async () => {
      const fixture = await start();
      table(fixture).dispatchEvent(new CustomEvent('nph-page-change', { detail: { page: 2, pageSize: 10 }, bubbles: true }));
      await fixture.whenStable();
      expect(table(fixture).page).toBe(2);
      typeSearch(fixture, 'ada');
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(3));
      expect(table(fixture).page).toBe(1);
      expect(new Set(customers(fixture))).toEqual(new Set(['Ada Lovelace']));
      typeSearch(fixture, '');
      await fixture.whenStable();
      /* The state waits in the panel until Apply. */
      const canceled = Array.from(root(fixture).querySelectorAll<NphRadio>('app-orders-filters nph-radio')).find((radio) => radio.getAttribute('value') === 'canceled') as NphRadio;
      canceled.checked = true;
      canceled.dispatchEvent(new Event('change', { bubbles: true }));
      await fixture.whenStable();
      expect(table(fixture).totalItems).toBe(27);
      applyFilters(fixture);
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(4));
      expect(table(fixture).rows.every((row) => (row.cells['status'] as { text: string }).text === texts.statuses.canceled)).toBe(true);
      expect(filterBar(fixture).count).toBe(1);
      filterBar(fixture).dispatchEvent(new CustomEvent('nph-filter-remove', { detail: { key: 'status' }, bubbles: true }));
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(27));
      pickDate(root(fixture).querySelector('app-orders-filters nph-date-picker') as NphDatePicker, '2026-11-30');
      applyFilters(fixture);
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(2));
    });
    it('says there is no result and offers to clear the filters, which brings the list back', async () => {
      const fixture = await start();
      typeSearch(fixture, 'zzz');
      await vi.waitFor(() => expect(table(fixture).emptyHeading).toBe(texts.table.noResultsHeading));
      expect(table(fixture).clearLabel).toBe(texts.table.clearFilters);
      table(fixture).dispatchEvent(new CustomEvent('nph-filter-clear', { bubbles: true }));
      await vi.waitFor(() => expect(table(fixture).totalItems).toBe(27));
      expect(table(fixture).clearLabel).toBe('');
    });

    it('sorts a column, cycles back to the original order, and pages', async () => {
      const fixture = await start();
      table(fixture).dispatchEvent(new CustomEvent('nph-sort-change', { detail: { key: 'total', direction: 'descending' }, bubbles: true }));
      await fixture.whenStable();
      expect(table(fixture).sortKey).toBe('total');
      expect(table(fixture).sortDirection).toBe('descending');
      const totals = table(fixture).rows.map((row) => String(row.cells['total']));
      expect(totals[0]).not.toBe(totals[9]);
      table(fixture).dispatchEvent(new CustomEvent('nph-sort-change', { detail: { key: '', direction: '' }, bubbles: true }));
      await fixture.whenStable();
      expect(table(fixture).sortKey).toBe('');
      expect(table(fixture).rows[0]?.cells['number']).toBe('#1027');
      table(fixture).dispatchEvent(new CustomEvent('nph-page-change', { detail: { page: 2, pageSize: 10 }, bubbles: true }));
      await fixture.whenStable();
      expect(table(fixture).rows[0]?.cells['number']).toBe('#1017');
      table(fixture).dispatchEvent(new CustomEvent('nph-page-change', { detail: { page: 1, pageSize: 20 }, bubbles: true }));
      await fixture.whenStable();
      expect(table(fixture).rows.length).toBe(20);
      expect(table(fixture).page).toBe(1);
    });
  });

  describe('loading and error', () => {
    it('shows the skeleton in the table until the first page arrives', async () => {
      const answer = deferred<{ rows: Order[]; total: number }>();
      TestBed.configureTestingModule({
        providers: [...appConfig.providers, { provide: SIMULATED_LATENCY, useValue: 0 }, { provide: ORDERS_SOURCE, useValue: { ...createInMemoryOrders(0), list: () => answer.promise } }],
      });
      const fixture = TestBed.createComponent(OrdersList);
      fixture.detectChanges();
      expect(table(fixture).loading).toBe(true);
      answer.resolve({ rows: [], total: 0 });
      await fixture.whenStable();
      expect(table(fixture).loading).toBe(false);
      expect(table(fixture).emptyHeading).toBe(texts.table.emptyHeading);
    });

    it('shows the error with a retry that asks again and shows the list when it works', async () => {
      let attempts = 0;
      const fixture = await start((memory) => ({ list: (query) => (++attempts === 1 ? Promise.reject(new Error('offline')) : memory.list(query)) }));
      /* The table keeps its header and shows the error under it: the page has no error state of its own. */
      expect(table(fixture).errorText).toBe(texts.table.errorText);
      expect(table(fixture).retryLabel).toBe(messagesPtBr.states.retry);
      table(fixture).dispatchEvent(new CustomEvent('nph-action', { detail: {}, bubbles: true }));
      await fixture.whenStable();
      expect(attempts).toBe(2);
      expect(table(fixture).errorText).toBe('');
      expect(table(fixture).totalItems).toBe(27);
    });
  });
});
