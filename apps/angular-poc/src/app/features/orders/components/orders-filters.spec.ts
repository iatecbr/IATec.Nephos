/** The filters of the list: the labels from the dictionary, the values of the filter on the controls, and what the person changes written back. */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphDatePicker } from '@iatec/nephos/nph-date-picker';
import type { NphInput } from '@iatec/nephos/nph-input';
import type { NphOption } from '@iatec/nephos/nph-option';
import type { NphSelect } from '@iatec/nephos/nph-select';
import { appConfig } from '../../../app.config';
import { messagesPtBr } from '../../../core/messages/messages.pt-BR';
import { EMPTY_ORDER_FILTER, type OrderFilter } from '../order-filter.model';
import { ORDER_STATUSES } from '../order.model';
import { choose, pickDate, typeInto } from '../orders-testing';
import { OrdersFilters } from './orders-filters';

const { filters } = messagesPtBr.orders;

async function render(filter: OrderFilter = EMPTY_ORDER_FILTER): Promise<ComponentFixture<OrdersFilters>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(OrdersFilters);
  fixture.componentRef.setInput('filter', filter);
  await fixture.whenStable();
  return fixture;
}

const input = (fixture: ComponentFixture<OrdersFilters>): NphInput => fixture.nativeElement.querySelector('nph-input') as NphInput;
const select = (fixture: ComponentFixture<OrdersFilters>): NphSelect => fixture.nativeElement.querySelector('nph-select') as NphSelect;
const picker = (fixture: ComponentFixture<OrdersFilters>): NphDatePicker => fixture.nativeElement.querySelector('nph-date-picker') as NphDatePicker;

describe('the filters of the orders', () => {
  it('is a search region named by the dictionary, with the three controls named by it', async () => {
    const fixture = await render();
    const region = fixture.nativeElement.querySelector('[role="search"]') as HTMLElement;
    expect(region.getAttribute('aria-label')).toBe(filters.label);
    expect(input(fixture).label).toBe(filters.search);
    expect(input(fixture).placeholder).toBe(filters.searchPlaceholder);
    expect(select(fixture).label).toBe(filters.status);
    expect(picker(fixture).label).toBe(filters.from);
  });

  it('offers every state and "all", with the words of the dictionary', async () => {
    const fixture = await render();
    const options = Array.from(select(fixture).querySelectorAll<NphOption & HTMLElement>('nph-option'));
    expect(options.map((option) => option.getAttribute('value'))).toEqual(['all', ...ORDER_STATUSES]);
    expect(options.map((option) => option.textContent?.trim())).toEqual([filters.statusAll, ...ORDER_STATUSES.map((status) => messagesPtBr.orders.statuses[status])]);
  });

  it('draws the date picker with all the texts of the dictionary', async () => {
    const fixture = await render();
    expect(picker(fixture).labels).toEqual(messagesPtBr.datePicker);
  });

  it('shows the values of the filter it was given', async () => {
    const fixture = await render({ search: 'ada', status: 'paid', from: '2026-11-30' });
    expect(input(fixture).value).toBe('ada');
    expect(select(fixture).value).toBe('paid');
    expect(picker(fixture).value).toBe('2026-11-30');
  });

  it('writes what the person types, chooses and picks into the filter, one field at a time', async () => {
    const fixture = await render();
    typeInto(input(fixture), 'grace');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ ...EMPTY_ORDER_FILTER, search: 'grace' });
    choose(select(fixture), 'shipped');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'grace', status: 'shipped', from: '' });
    pickDate(picker(fixture), '2026-12-01');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'grace', status: 'shipped', from: '2026-12-01' });
    pickDate(picker(fixture), '');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter().from).toBe('');
  });

  it('tells the page about each change through filterChange', async () => {
    const fixture = await render();
    const seen: OrderFilter[] = [];
    fixture.componentInstance.filter.subscribe((value) => seen.push(value));
    typeInto(input(fixture), 'linus');
    await fixture.whenStable();
    expect(seen).toEqual([{ ...EMPTY_ORDER_FILTER, search: 'linus' }]);
  });

  it('follows a filter the page replaces, such as the one that clears them all', async () => {
    const fixture = await render({ search: 'ada', status: 'paid', from: '2026-11-30' });
    fixture.componentRef.setInput('filter', EMPTY_ORDER_FILTER);
    await fixture.whenStable();
    await input(fixture).updateComplete;
    expect(input(fixture).value).toBe('');
    expect(select(fixture).value).toBe('all');
    expect(picker(fixture).value).toBe('');
  });
});
