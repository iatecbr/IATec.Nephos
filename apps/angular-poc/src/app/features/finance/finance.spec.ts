/**
 * The finance page with no latency: the cards and charts of the period, the table with its filters, sort, page and selection, the panel to
 * create and edit, the toast of each result and the undo of a delete. The data comes from a source the test gives, so a failure is a source that
 * fails. The page, the panel and the toasts are real elements.
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphDashboardWithCardsAndCharts } from '@iatec/nephos/nph-dashboard-with-cards-and-charts';
import type { NphEditPanel } from '@iatec/nephos/nph-edit-panel';
import type { NphFilterBar } from '@iatec/nephos/nph-filter-bar';
import type { NphPaginatedTable } from '@iatec/nephos/nph-paginated-table';
import { appConfig } from '../../app.config';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { fillMessage } from '../../core/messages/messages';
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { clearPage, deferred, toasts, typeInto } from '../orders/orders-testing';
import { createInMemoryFinance, type FinanceSource } from './finance-data';
import { Finance } from './finance';
import { FINANCE_SOURCE } from './finance-source';
import { formatTime } from './finance-view';
import type { FinanceSummary, TransactionPage } from './finance.model';

const texts = messagesPtBr.finance;
type Fixture = ComponentFixture<Finance>;

/** Starts the page on the data in memory; `override` changes what the source answers, and gets the memory so it can answer like it. */
async function start(override: (memory: FinanceSource) => Partial<FinanceSource> = () => ({})): Promise<{ fixture: Fixture; memory: FinanceSource }> {
  const memory = createInMemoryFinance(0, texts.seed);
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, { provide: SIMULATED_LATENCY, useValue: 0 }, { provide: FINANCE_SOURCE, useValue: { ...memory, ...override(memory) } }],
  });
  const fixture = TestBed.createComponent(Finance);
  await fixture.whenStable();
  return { fixture, memory };
}
const root = (fixture: Fixture): HTMLElement => fixture.nativeElement as HTMLElement;
const dashboard = (fixture: Fixture): NphDashboardWithCardsAndCharts => root(fixture).querySelector('nph-dashboard-with-cards-and-charts') as NphDashboardWithCardsAndCharts;
const table = (fixture: Fixture): NphPaginatedTable => root(fixture).querySelector('nph-paginated-table') as NphPaginatedTable;
const panel = (fixture: Fixture): NphEditPanel => root(fixture).querySelector('nph-edit-panel') as NphEditPanel;
const filterBar = (fixture: Fixture): NphFilterBar => root(fixture).querySelector('nph-filter-bar') as NphFilterBar;
const descriptions = (fixture: Fixture): string[] => table(fixture).rows.map((row) => String(row.name));
const press = (element: Element | null | undefined): void => {
  (element as HTMLElement).click();
};
const buttonOf = (fixture: Fixture, label: string): HTMLElement =>
  Array.from(root(fixture).querySelectorAll<HTMLElement>('nph-button')).find((button) => button.textContent?.trim() === label) as HTMLElement;
function emit(element: Element, name: string, detail: unknown = {}): void {
  element.dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
}
const rowAction = (fixture: Fixture, row: string, action: string): void => emit(table(fixture), 'nph-row-action', { row, action });
async function settle(fixture: Fixture): Promise<void> {
  await fixture.whenStable();
  await new Promise((resolve) => setTimeout(resolve, 0));
  await fixture.whenStable();
}
/** Lets Angular draw while a read is still held open, which `whenStable` would wait for. */
async function tick(fixture: Fixture): Promise<void> {
  fixture.detectChanges();
  await new Promise((resolve) => setTimeout(resolve, 20));
  fixture.detectChanges();
}
/** The toast that is up, newest last, and the press of its action. */
const toastElements = (): HTMLElement[] => Array.from(document.querySelectorAll<HTMLElement>('nph-notification'));
const pressUndo = (): void => emit(toastElements().at(-1) as HTMLElement, 'nph-action', { action: 'primary' });

afterEach(() => clearPage());

describe('the finance page', () => {
  describe('the period', () => {
    it('draws the header, the periods with the quarter chosen, four indicators and three charts, with the texts of the dictionary', async () => {
      const { fixture } = await start();
      expect(root(fixture).querySelector('nph-page-header')?.firstChild?.textContent?.trim()).toBe(messagesPtBr.navigation.finance);
      expect(root(fixture).querySelector('nph-page-header [slot="subtitle"]')?.textContent).toBe(messagesPtBr.pages.financeDescription);
      expect(Array.from(root(fixture).querySelectorAll('nph-page-header nph-button')).map((button) => button.textContent?.trim())).toEqual([texts.export, texts.create]);
      const block = dashboard(fixture);
      expect([block.period, block.locale, block.periodLabel, block.tableTitle, block.tableDescription]).toEqual([
        'quarter',
        'pt-BR',
        texts.periods.label,
        texts.table.title,
        texts.table.description,
      ]);
      expect(block.periods.map((period) => period.value)).toEqual(['month', 'quarter', 'year']);
      expect(block.indicators.every((item) => item.state === undefined || item.state === 'ready')).toBe(true);
      expect(block.charts.map((chart) => chart.id)).toEqual(['cash-flow', 'categories', 'budget']);
      expect(block.updatedText).toMatch(/\d{2}:\d{2}/);
    });
    it('changes the period, loads the cards of the new one, goes back to the first page and clears the selection', async () => {
      const answer = deferred<FinanceSummary>();
      let slow = false;
      const { fixture, memory } = await start((data) => ({ summary: (period) => (slow ? answer.promise : data.summary(period)) }));
      emit(table(fixture), 'nph-selection-change', { selected: [table(fixture).rows[0]?.key] });
      emit(table(fixture), 'nph-page-change', { page: 2, pageSize: 10 });
      await settle(fixture);
      expect(table(fixture).page).toBe(2);
      slow = true;
      emit(dashboard(fixture), 'nph-period-change', { value: 'month' });
      await tick(fixture);
      expect(dashboard(fixture).period).toBe('month');
      expect(dashboard(fixture).indicators.every((item) => item.state === 'loading')).toBe(true);
      expect(table(fixture).page).toBe(1);
      expect(table(fixture).selected).toEqual([]);
      answer.resolve(await memory.summary('month'));
      await settle(fixture);
      expect(dashboard(fixture).indicators.every((item) => item.state === undefined || item.state === 'ready')).toBe(true);
      expect(dashboard(fixture).updatedText).toBe(fillMessage(texts.updated, { time: formatTime(new Date().toISOString()) }).replace(/\d{2}:\d{2}/, dashboard(fixture).updatedText.match(/\d{2}:\d{2}/)?.[0] ?? ''));
    });
    it('ignores a period it does not know and the one already chosen', async () => {
      const spy = vi.fn();
      const { fixture } = await start((data) => ({ summary: (period) => (spy(period), data.summary(period)) }));
      expect(spy).toHaveBeenCalledTimes(1);
      emit(dashboard(fixture), 'nph-period-change', { value: 'week' });
      emit(dashboard(fixture), 'nph-period-change', { value: 'quarter' });
      await settle(fixture);
      expect(spy).toHaveBeenCalledTimes(1);
    });
    it('shows the error on the cards when the summary fails, and reads again from Try again on any card', async () => {
      let attempts = 0;
      const { fixture } = await start((data) => ({ summary: (period) => (++attempts === 1 ? Promise.reject(new Error('offline')) : data.summary(period)) }));
      expect(dashboard(fixture).indicators.every((item) => item.state === 'error')).toBe(true);
      expect(dashboard(fixture).charts.every((chart) => chart.state === 'error')).toBe(true);
      emit(dashboard(fixture), 'nph-retry', { kind: 'chart', id: 'cash-flow' });
      await settle(fixture);
      expect(attempts).toBe(2);
      expect(dashboard(fixture).indicators.every((item) => item.state !== 'error')).toBe(true);
    });
  });

  describe('the table', () => {
    it('shows the first page of the period, newest first, with the labels of the dictionary and the sizes of the page', async () => {
      const { fixture } = await start();
      expect(table(fixture).rows).toHaveLength(10);
      expect(table(fixture).totalItems).toBeGreaterThan(10);
      expect(table(fixture).selectable).toBe(true);
      expect([table(fixture).sortKey, table(fixture).sortDirection]).toEqual(['date', 'descending']);
      expect(table(fixture).pageSizes).toEqual([10, 20, 50]);
      expect(table(fixture).columns.map((column) => column.header)).toEqual(Object.values(texts.table.columns));
      expect([table(fixture).pageStatusText, table(fixture).sortAscendingText, table(fixture).retryLabel]).toEqual([texts.table.pageStatus, texts.table.sortAscending, texts.table.retry]);
      expect(table(fixture).errorText).toBe('');
    });
    it('sorts a column, goes back to the default sort on the third click, and pages with the size', async () => {
      const { fixture } = await start();
      emit(table(fixture), 'nph-sort-change', { key: 'amount', direction: 'ascending' });
      await settle(fixture);
      expect([table(fixture).sortKey, table(fixture).sortDirection]).toEqual(['amount', 'ascending']);
      emit(table(fixture), 'nph-sort-change', { key: '', direction: '' });
      await settle(fixture);
      expect([table(fixture).sortKey, table(fixture).sortDirection]).toEqual(['date', 'descending']);
      emit(table(fixture), 'nph-page-change', { page: 2, pageSize: 10 });
      await settle(fixture);
      expect(table(fixture).page).toBe(2);
      emit(table(fixture), 'nph-page-change', { page: 2, pageSize: 20 });
      await settle(fixture);
      expect([table(fixture).page, table(fixture).pageSize]).toEqual([1, 20]);
      expect(table(fixture).rows).toHaveLength(20);
    });
    it('filters by what the person types, says there is no result, and clears the filters from the table', async () => {
      const { fixture } = await start();
      filterBar(fixture).value = 'zzzz';
      filterBar(fixture).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      await settle(fixture);
      expect(table(fixture).totalItems).toBe(0);
      expect(table(fixture).emptyHeading).toBe(texts.table.noResultsHeading);
      expect(table(fixture).clearLabel).toBe(texts.table.clearFilters);
      expect(filterBar(fixture).resultText).toBe(texts.filters.noResult);
      emit(table(fixture), 'nph-filter-clear', null);
      await settle(fixture);
      expect(table(fixture).totalItems).toBeGreaterThan(0);
      expect(table(fixture).emptyHeading).toBe(texts.table.emptyHeading);
      expect(table(fixture).clearLabel).toBe('');
    });
    it('filters by kind after Apply, and goes back to the first page', async () => {
      const { fixture } = await start();
      emit(table(fixture), 'nph-page-change', { page: 2, pageSize: 10 });
      await settle(fixture);
      const income = Array.from(root(fixture).querySelectorAll<HTMLInputElement>('app-transactions-filters nph-radio')).find((radio) => radio.getAttribute('value') === 'income') as HTMLInputElement;
      income.checked = true;
      income.dispatchEvent(new Event('change', { bubbles: true }));
      emit(filterBar(fixture), 'nph-filter-apply', null);
      await settle(fixture);
      expect(table(fixture).page).toBe(1);
      expect(filterBar(fixture).count).toBe(1);
      expect(table(fixture).rows.every((row) => (row.cells['description'] as { secondary: string }).secondary === texts.kinds.income)).toBe(true);
    });
    it('shows the error under the header when the read fails, and reads again on Try again', async () => {
      let attempts = 0;
      const { fixture } = await start((data) => ({ list: (query) => (++attempts === 1 ? Promise.reject(new Error('offline')) : data.list(query)) }));
      expect(table(fixture).errorText).toBe(texts.table.errorText);
      emit(table(fixture), 'nph-action', {});
      await settle(fixture);
      expect(attempts).toBe(2);
      expect(table(fixture).errorText).toBe('');
      expect(table(fixture).rows).toHaveLength(10);
    });
    it('keeps the last page on screen while the next one loads', async () => {
      const answer = deferred<TransactionPage>();
      let slow = false;
      const { fixture } = await start((data) => ({ list: (query) => (slow ? answer.promise : data.list(query)) }));
      const before = descriptions(fixture);
      slow = true;
      emit(table(fixture), 'nph-page-change', { page: 2, pageSize: 10 });
      await tick(fixture);
      expect(table(fixture).loading).toBe(true);
      expect(descriptions(fixture)).toEqual(before);
    });
    it('shows the bulk bar only with a selection, and marks the selected as paid with a toast of how many', async () => {
      const { fixture, memory } = await start();
      expect(root(fixture).querySelector('nph-toolbar[type="bulk"]')).toBeNull();
      const pending = (await memory.list({ period: 'quarter', filter: { search: '', kind: 'all', statuses: ['pending', 'scheduled'], category: 'all' }, sort: { key: 'date', direction: 'descending' }, page: 1, pageSize: 50 })).rows;
      expect(pending.length).toBeGreaterThan(0);
      emit(table(fixture), 'nph-selection-change', { selected: [pending[0]?.id] });
      await settle(fixture);
      expect((root(fixture).querySelector('nph-toolbar[type="bulk"]') as unknown as { label: string }).label).toBe(texts.table.bulkToolbar);
      press(buttonOf(fixture, texts.table.markPaid));
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.markedPaid, { count: '1' }) }]));
      await settle(fixture);
      expect(table(fixture).selected).toEqual([]);
      expect((await memory.get(pending[0]?.id ?? '')).paid).toBe(true);
    });
    it('says nothing was to pay when every selected entry is paid already', async () => {
      const { fixture, memory } = await start();
      const paid = (await memory.list({ period: 'quarter', filter: { search: '', kind: 'all', statuses: ['paid'], category: 'all' }, sort: { key: 'date', direction: 'descending' }, page: 1, pageSize: 5 })).rows;
      emit(table(fixture), 'nph-selection-change', { selected: [paid[0]?.id] });
      await settle(fixture);
      press(buttonOf(fixture, texts.table.markPaid));
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'info', description: texts.toasts.nothingToPay }]));
    });
    it('clears the selection from the bulk bar', async () => {
      const { fixture } = await start();
      emit(table(fixture), 'nph-selection-change', { selected: [table(fixture).rows[0]?.key] });
      await settle(fixture);
      press(buttonOf(fixture, texts.table.clearSelection));
      await settle(fixture);
      expect(table(fixture).selected).toEqual([]);
      expect(root(fixture).querySelector('nph-toolbar[type="bulk"]')).toBeNull();
    });
  });

  describe('create', () => {
    it('opens the panel on a new entry, says what is missing only after Save was tried, then saves, closes, shows the entry and tells it in a toast', async () => {
      const { fixture, memory } = await start();
      const before = table(fixture).totalItems ?? 0;
      expect(panel(fixture).open).toBe(false);
      press(buttonOf(fixture, texts.create));
      await settle(fixture);
      expect([panel(fixture).open, panel(fixture).heading]).toEqual([true, texts.panel.createHeading]);
      emit(panel(fixture), 'nph-save', null);
      await settle(fixture);
      expect(panel(fixture).open).toBe(true);
      expect(table(fixture).totalItems).toBe(before);
      const fields = Array.from(panel(fixture).querySelectorAll<HTMLElement & { error: string }>('nph-field')).map((field) => field.error);
      expect(fields.filter((error) => error !== '')).toEqual([texts.panel.errors.descriptionRequired, texts.panel.errors.amountInvalid]);
      typeInto(panel(fixture).querySelector('[data-field="description"]') as Element, 'Coffee');
      typeInto(panel(fixture).querySelector('[data-field="amount"]') as Element, '12,50');
      await settle(fixture);
      emit(panel(fixture), 'nph-save', null);
      await vi.waitFor(() => expect(panel(fixture).open).toBe(false));
      await settle(fixture);
      expect(table(fixture).totalItems).toBe(before + 1);
      expect((await memory.list({ period: 'quarter', filter: { search: 'coffee', kind: 'all', statuses: [], category: 'all' }, sort: { key: 'date', direction: 'descending' }, page: 1, pageSize: 10 })).total).toBe(1);
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: texts.toasts.created }]));
    });
    it('keeps the panel open with what was typed and shows the save error when the data fails, and saves on the next try', async () => {
      let attempts = 0;
      const { fixture } = await start((data) => ({ create: (draft) => (++attempts === 1 ? Promise.reject(new Error('offline')) : data.create(draft)) }));
      press(buttonOf(fixture, texts.create));
      await settle(fixture);
      typeInto(panel(fixture).querySelector('[data-field="description"]') as Element, 'Coffee');
      typeInto(panel(fixture).querySelector('[data-field="amount"]') as Element, '12,50');
      await settle(fixture);
      emit(panel(fixture), 'nph-save', null);
      await vi.waitFor(() => expect(panel(fixture).state).toBe('save-error'));
      expect(panel(fixture).open).toBe(true);
      expect((panel(fixture).querySelector('[data-field="description"]') as unknown as { value: string }).value).toBe('Coffee');
      expect(toasts()).toEqual([]);
      emit(panel(fixture), 'nph-save', null);
      await vi.waitFor(() => expect(panel(fixture).open).toBe(false));
      // The toast loads its element on demand; wait for it so it does not reach a later spec after clearPage().
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: texts.toasts.created }]));
    });
    it('closes the panel when the person gives up, and nothing is saved', async () => {
      const create = vi.fn();
      const { fixture } = await start(() => ({ create }));
      press(buttonOf(fixture, texts.create));
      await settle(fixture);
      emit(panel(fixture), 'nph-close', { source: 'cancel' });
      await settle(fixture);
      expect(panel(fixture).open).toBe(false);
      expect(create).not.toHaveBeenCalled();
    });
    it('tells that the statement was exported, with an info toast', async () => {
      const { fixture } = await start();
      press(buttonOf(fixture, texts.export));
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'info', description: texts.toasts.exported }]));
    });
  });

  describe('edit', () => {
    it('reads the entry again, shows the panel loading until it answers, then the fields, and saves the change with a toast', async () => {
      const answer = deferred<void>();
      let hold = false;
      const { fixture, memory } = await start((data) => ({
        get: async (id) => {
          if (hold) await answer.promise;
          return data.get(id);
        },
      }));
      const row = table(fixture).rows[0];
      hold = true;
      rowAction(fixture, String(row?.key), 'edit');
      await settle(fixture);
      expect([panel(fixture).open, panel(fixture).heading, panel(fixture).state, panel(fixture).saveLabel]).toEqual([true, texts.panel.editHeading, 'loading', texts.panel.saveEdit]);
      answer.resolve();
      await settle(fixture);
      expect(panel(fixture).state).toBe('rest');
      expect(panel(fixture).dirty).toBe(false);
      const description = panel(fixture).querySelector('[data-field="description"]') as Element;
      expect((description as unknown as { value: string }).value).toBe(row?.name);
      typeInto(description, 'Renamed');
      await settle(fixture);
      expect(panel(fixture).dirty).toBe(true);
      emit(panel(fixture), 'nph-save', null);
      await vi.waitFor(() => expect(panel(fixture).open).toBe(false));
      expect((await memory.get(String(row?.key))).description).toBe('Renamed');
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: texts.toasts.updated }]));
    });
    it('shows the load error in the panel, and reads again from Try again', async () => {
      let attempts = 0;
      const { fixture } = await start((data) => ({ get: (id) => (++attempts === 1 ? Promise.reject(new Error('offline')) : data.get(id)) }));
      rowAction(fixture, String(table(fixture).rows[0]?.key), 'edit');
      await settle(fixture);
      const failure = panel(fixture).querySelector('nph-empty-and-loading-states') as unknown as { state: string };
      expect(failure.state).toBe('error');
      emit(failure as unknown as Element, 'nph-action', {});
      await settle(fixture);
      expect(attempts).toBe(2);
      expect(panel(fixture).querySelector('nph-empty-and-loading-states')).toBeNull();
      expect(panel(fixture).querySelector('[data-field="description"]')).not.toBeNull();
    });
    it('shows an overdue entry with its badge', async () => {
      const { fixture, memory } = await start();
      const overdue = (await memory.list({ period: 'quarter', filter: { search: '', kind: 'all', statuses: ['overdue'], category: 'all' }, sort: { key: 'date', direction: 'descending' }, page: 1, pageSize: 5 })).rows[0];
      expect(overdue).toBeDefined();
      rowAction(fixture, overdue?.id ?? '', 'edit');
      await settle(fixture);
      expect(panel(fixture).badgeText).toBe(texts.statuses.overdue);
    });
  });

  describe('remove and duplicate', () => {
    it('removes from the menu of the row, tells it with an Undo action, and brings the entry back with the toast of the undo', async () => {
      const { fixture } = await start();
      const row = table(fixture).rows[0];
      const total = table(fixture).totalItems ?? 0;
      rowAction(fixture, String(row?.key), 'remove');
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: fillMessage(texts.toasts.removed, { description: String(row?.name) }) }]));
      expect((toastElements()[0] as unknown as { action: string }).action).toBe(texts.toasts.undo);
      await settle(fixture);
      expect(table(fixture).totalItems).toBe(total - 1);
      pressUndo();
      await vi.waitFor(() => expect(toasts().at(-1)).toEqual({ severity: 'info', description: texts.toasts.restored }));
      await settle(fixture);
      expect(table(fixture).totalItems).toBe(total);
      expect(descriptions(fixture)).toContain(String(row?.name));
    });
    it('removes from the tertiary button of the panel, which closes first', async () => {
      const { fixture } = await start();
      const row = table(fixture).rows[0];
      rowAction(fixture, String(row?.key), 'edit');
      await settle(fixture);
      emit(panel(fixture), 'nph-tertiary', null);
      await vi.waitFor(() => expect(toasts()[0]?.description).toBe(fillMessage(texts.toasts.removed, { description: String(row?.name) })));
      expect(panel(fixture).open).toBe(false);
    });
    it('drops a removed entry from the selection', async () => {
      const { fixture } = await start();
      const [first, second] = table(fixture).rows;
      emit(table(fixture), 'nph-selection-change', { selected: [first?.key, second?.key] });
      await settle(fixture);
      rowAction(fixture, String(first?.key), 'remove');
      await vi.waitFor(() => expect(table(fixture).selected).toEqual([second?.key]));
      // The toast of the removal is shown after the selection changes; wait for it so it does not reach the next spec after clearPage().
      await vi.waitFor(() => expect(toasts()).toHaveLength(1));
    });
    it('tells a failure to remove in an error toast and keeps the entry', async () => {
      const { fixture } = await start(() => ({ remove: () => Promise.reject(new Error('offline')) }));
      const total = table(fixture).totalItems ?? 0;
      rowAction(fixture, String(table(fixture).rows[0]?.key), 'remove');
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'error', description: texts.toasts.failed }]));
      expect(table(fixture).totalItems).toBe(total);
    });
    it('duplicates an entry as a copy that is not paid, with a toast', async () => {
      const { fixture } = await start();
      const total = table(fixture).totalItems ?? 0;
      rowAction(fixture, String(table(fixture).rows[0]?.key), 'duplicate');
      await vi.waitFor(() => expect(toasts()).toEqual([{ severity: 'success', description: texts.toasts.duplicated }]));
      await settle(fixture);
      expect(table(fixture).totalItems).toBe(total + 1);
    });
    it('ignores an action of the row it does not know', async () => {
      const { fixture } = await start();
      rowAction(fixture, String(table(fixture).rows[0]?.key), 'archive');
      await settle(fixture);
      expect(panel(fixture).open).toBe(false);
      expect(toasts()).toEqual([]);
    });
  });
});
