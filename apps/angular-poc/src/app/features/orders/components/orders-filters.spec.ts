/**
 * The filters of the list, the block `nph-filter-bar`: the labels from the dictionary, the search that applies while the person types, the
 * state and the first day that wait for Apply, the chips, and what the person changes written back to the filter.
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphDatePicker } from '@iatec/nephos/nph-date-picker';
import type { NphFilterBar } from '@iatec/nephos/nph-filter-bar';
import type { NphRadio } from '@iatec/nephos/nph-radio';
import { appConfig } from '../../../app.config';
import { fillMessage } from '../../../core/messages/messages';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { EMPTY_ORDER_FILTER, type OrderFilter } from '../order-filter.model';
import { ORDER_STATUSES } from '../order.model';
import { pickDate } from '../orders-testing';
import { OrdersFilters } from './orders-filters';

const { filters } = messagesPtBr.orders;

async function render(filter: OrderFilter = EMPTY_ORDER_FILTER, total = 27): Promise<ComponentFixture<OrdersFilters>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(OrdersFilters);
  fixture.componentRef.setInput('filter', filter);
  fixture.componentRef.setInput('total', total);
  await fixture.whenStable();
  return fixture;
}
const bar = (fixture: ComponentFixture<OrdersFilters>): NphFilterBar => fixture.nativeElement.querySelector('nph-filter-bar') as NphFilterBar;
const radios = (fixture: ComponentFixture<OrdersFilters>): NphRadio[] => Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<NphRadio>('nph-radio'));
const picker = (fixture: ComponentFixture<OrdersFilters>): NphDatePicker => fixture.nativeElement.querySelector('nph-date-picker') as NphDatePicker;
/** The person types in the search of the bar: the bar fires `input` on its host with the text in `value`. */
function type(fixture: ComponentFixture<OrdersFilters>, text: string): void {
  bar(fixture).value = text;
  bar(fixture).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
}
/** The person checks a radio of the panel. */
function check(radio: NphRadio): void {
  radio.checked = true;
  radio.dispatchEvent(new Event('change', { bubbles: true }));
}
const fire = (fixture: ComponentFixture<OrdersFilters>, name: string, detail: unknown = null): void => {
  bar(fixture).dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
};

describe('the filters of the orders', () => {
  it('names the bar, its search, its panel and its buttons by the dictionary', async () => {
    const fixture = await render();
    const element = bar(fixture);
    expect([element.label, element.searchLabel, element.placeholder, element.filterLabel, element.panelTitle, element.panelDescription]).toEqual([
      filters.label,
      filters.search,
      filters.searchPlaceholder,
      filters.filter,
      filters.panelTitle,
      filters.panelDescription,
    ]);
    expect([element.closeLabel, element.clearLabel, element.cancelLabel, element.applyLabel, element.appliedLabel, element.removeLabel]).toEqual([
      filters.close,
      filters.clear,
      filters.cancel,
      filters.apply,
      filters.applied,
      filters.remove,
    ]);
    expect([element.removedText, element.clearedText]).toEqual([filters.removed, filters.cleared]);
  });
  it('says how many orders the filter found, or that none did', async () => {
    const fixture = await render(EMPTY_ORDER_FILTER, 27);
    expect(bar(fixture).resultText).toBe(fillMessage(filters.result, { count: '27' }));
    fixture.componentRef.setInput('total', 0);
    await fixture.whenStable();
    expect(bar(fixture).resultText).toBe(filters.noResult);
  });
  it('offers "all" and every state as radios and the first day as a date picker, with the texts of the dictionary', async () => {
    const fixture = await render();
    expect(radios(fixture).map((radio) => radio.getAttribute('value') ?? radio.value)).toEqual(['all', ...ORDER_STATUSES]);
    expect(radios(fixture).map((radio) => radio.text)).toEqual([filters.statusAll, ...ORDER_STATUSES.map((status) => messagesPtBr.orders.statuses[status])]);
    expect(picker(fixture).label).toBe(filters.from);
    expect(picker(fixture).labels).toEqual(messagesPtBr.datePicker);
    expect(fixture.nativeElement.querySelectorAll('legend').length).toBe(2);
  });
  it('shows the applied filter as the search text, the count and one chip per filter', async () => {
    const fixture = await render({ search: 'ada', status: 'paid', from: '2026-11-30' });
    expect(bar(fixture).value).toBe('ada');
    expect(bar(fixture).count).toBe(2);
    expect(bar(fixture).filters).toEqual([
      { key: 'status', text: fillMessage(filters.chip, { field: filters.status, value: messagesPtBr.orders.statuses.paid }) },
      { key: 'from', text: fillMessage(filters.chip, { field: filters.from, value: '30/11/2026' }) },
    ]);
    expect(radios(fixture).find((radio) => radio.checked)?.getAttribute('value')).toBe('paid');
    expect(picker(fixture).value).toBe('2026-11-30');
  });
  it('applies the search while the person types, with no Apply', async () => {
    const fixture = await render();
    type(fixture, 'grace');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ ...EMPTY_ORDER_FILTER, search: 'grace' });
  });
  it('ignores the input of a control of the panel that bubbles up to the bar', async () => {
    const fixture = await render({ ...EMPTY_ORDER_FILTER, search: 'ada' });
    radios(fixture)[1]?.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.filter().search).toBe('ada');
  });
  it('keeps the state and the first day in the panel until Apply, and then writes both and keeps the search', async () => {
    const fixture = await render({ ...EMPTY_ORDER_FILTER, search: 'ada' });
    check(radios(fixture)[2] as NphRadio);
    pickDate(picker(fixture), '2026-12-01');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'ada', status: 'all', from: '' });
    fire(fixture, 'nph-filter-apply');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'ada', status: ORDER_STATUSES[1], from: '2026-12-01' });
  });
  it('puts the panel back to the applied filter on Cancel and when the panel opens again', async () => {
    const fixture = await render({ ...EMPTY_ORDER_FILTER, status: 'paid' });
    check(radios(fixture)[3] as NphRadio);
    await fixture.whenStable();
    fire(fixture, 'nph-filter-cancel');
    await fixture.whenStable();
    expect(radios(fixture).find((radio) => radio.checked)?.getAttribute('value')).toBe('paid');
    check(radios(fixture)[3] as NphRadio);
    await fixture.whenStable();
    fire(fixture, 'nph-filter-open-change', { open: true });
    await fixture.whenStable();
    expect(radios(fixture).find((radio) => radio.checked)?.getAttribute('value')).toBe('paid');
    expect(fixture.componentInstance.filter().status).toBe('paid');
  });
  it('takes one filter away with the X of its chip, and all of them with Clear, and keeps the search', async () => {
    const fixture = await render({ search: 'ada', status: 'paid', from: '2026-11-30' });
    fire(fixture, 'nph-filter-remove', { key: 'status' });
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'ada', status: 'all', from: '2026-11-30' });
    fire(fixture, 'nph-filter-remove', { key: 'from' });
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'ada', status: 'all', from: '' });
    fixture.componentRef.setInput('filter', { search: 'ada', status: 'shipped', from: '2026-11-30' });
    await fixture.whenStable();
    fire(fixture, 'nph-filter-clear');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'ada', status: 'all', from: '' });
  });
  it('tells the page about each change through filterChange', async () => {
    const fixture = await render();
    const seen: OrderFilter[] = [];
    fixture.componentInstance.filter.subscribe((value) => seen.push(value));
    type(fixture, 'linus');
    await fixture.whenStable();
    expect(seen).toEqual([{ ...EMPTY_ORDER_FILTER, search: 'linus' }]);
  });
  it('follows a filter the page replaces, such as the one that clears them all', async () => {
    const fixture = await render({ search: 'ada', status: 'paid', from: '2026-11-30' });
    fixture.componentRef.setInput('filter', EMPTY_ORDER_FILTER);
    await fixture.whenStable();
    await bar(fixture).updateComplete;
    expect(bar(fixture).value).toBe('');
    expect(bar(fixture).count).toBe(0);
    expect(radios(fixture).find((radio) => radio.checked)?.getAttribute('value')).toBe('all');
    expect(picker(fixture).value).toBe('');
  });
});
