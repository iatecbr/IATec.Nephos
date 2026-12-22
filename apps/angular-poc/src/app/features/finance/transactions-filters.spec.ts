/**
 * The filters of the entries, the block `nph-filter-bar`: the search that applies while the person types, the kind, the statuses and the
 * category that wait for Apply, the chips and the count.
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import type { NphCheckbox } from '@iatec/nephos/nph-checkbox';
import type { NphFilterBar } from '@iatec/nephos/nph-filter-bar';
import type { NphRadio } from '@iatec/nephos/nph-radio';
import type { NphSelect } from '@iatec/nephos/nph-select';
import { appConfig } from '../../app.config';
import { fillMessage } from '../../core/messages/messages';
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { choose } from '../orders/orders-testing';
import { EMPTY_TRANSACTION_FILTER, TRANSACTION_KINDS, TRANSACTION_STATUSES, type TransactionFilter } from './finance.model';
import { FILTER_CATEGORIES } from './finance-view';
import { TransactionsFilters } from './transactions-filters';

const texts = messagesPtBr.finance;
const { filters } = texts;

async function render(filter: TransactionFilter = EMPTY_TRANSACTION_FILTER, total = 30): Promise<ComponentFixture<TransactionsFilters>> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture = TestBed.createComponent(TransactionsFilters);
  fixture.componentRef.setInput('filter', filter);
  fixture.componentRef.setInput('total', total);
  await fixture.whenStable();
  return fixture;
}
type Fixture = ComponentFixture<TransactionsFilters>;
const root = (fixture: Fixture): HTMLElement => fixture.nativeElement as HTMLElement;
const bar = (fixture: Fixture): NphFilterBar => root(fixture).querySelector('nph-filter-bar') as NphFilterBar;
const radios = (fixture: Fixture): NphRadio[] => Array.from(root(fixture).querySelectorAll<NphRadio>('nph-radio'));
const boxes = (fixture: Fixture): NphCheckbox[] => Array.from(root(fixture).querySelectorAll<NphCheckbox>('nph-checkbox'));
const select = (fixture: Fixture): NphSelect => root(fixture).querySelector('nph-select') as NphSelect;
const fire = (fixture: Fixture, name: string, detail: unknown = null): void => {
  bar(fixture).dispatchEvent(new CustomEvent(name, { detail, bubbles: true }));
};
function flip(box: NphCheckbox): void {
  box.checked = !box.checked;
  box.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('the filters of the entries', () => {
  it('names the bar, its search and its panel by the dictionary', async () => {
    const fixture = await render();
    const element = bar(fixture);
    expect([element.label, element.searchLabel, element.placeholder, element.filterLabel, element.panelTitle, element.applyLabel, element.cancelLabel]).toEqual([
      filters.label,
      filters.search,
      filters.placeholder,
      filters.filter,
      filters.panelTitle,
      filters.apply,
      filters.cancel,
    ]);
  });
  it('says how many entries it found, or that none matches', async () => {
    const fixture = await render(EMPTY_TRANSACTION_FILTER, 30);
    expect(bar(fixture).resultText).toBe(fillMessage(filters.result, { count: '30' }));
    fixture.componentRef.setInput('total', 0);
    await fixture.whenStable();
    expect(bar(fixture).resultText).toBe(filters.noResult);
  });
  it('offers the kind as radios, the statuses as checkboxes and the category as a select, all with the words of the dictionary', async () => {
    const fixture = await render();
    expect(radios(fixture).map((radio) => radio.text)).toEqual([filters.kindAll, ...TRANSACTION_KINDS.map((kind) => texts.kinds[kind])]);
    expect(boxes(fixture).map((box) => box.text)).toEqual(TRANSACTION_STATUSES.map((status) => texts.statuses[status]));
    expect(Array.from(select(fixture).querySelectorAll('nph-option')).map((option) => option.getAttribute('value'))).toEqual(['all', ...FILTER_CATEGORIES]);
    expect(Array.from(root(fixture).querySelectorAll('legend')).map((legend) => legend.textContent)).toEqual([filters.kind, filters.status, filters.category]);
  });
  it('shows the applied filter as the count and as one chip per filter, with the search left out of the count', async () => {
    const fixture = await render({ search: 'rent', kind: 'expense', statuses: ['paid'], category: 'housing' });
    expect(bar(fixture).value).toBe('rent');
    expect(bar(fixture).count).toBe(3);
    expect(bar(fixture).filters.map((chip) => chip.key)).toEqual(['kind', 'statuses', 'category']);
    expect(boxes(fixture).map((box) => box.checked)).toEqual([true, false, false, false]);
    expect(select(fixture).value).toBe('housing');
  });
  it('applies the search while the person types, and ignores the input of a control of the panel', async () => {
    const fixture = await render();
    bar(fixture).value = 'rent';
    bar(fixture).dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.filter().search).toBe('rent');
    radios(fixture)[1]?.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    await fixture.whenStable();
    expect(fixture.componentInstance.filter().search).toBe('rent');
  });
  it('keeps the kind, the statuses and the category in the panel until Apply, and keeps the search when it applies', async () => {
    const fixture = await render({ ...EMPTY_TRANSACTION_FILTER, search: 'rent' });
    const income = radios(fixture)[1] as NphRadio;
    income.checked = true;
    income.dispatchEvent(new Event('change', { bubbles: true }));
    flip(boxes(fixture)[0] as NphCheckbox);
    flip(boxes(fixture)[3] as NphCheckbox);
    choose(select(fixture), 'sales');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ ...EMPTY_TRANSACTION_FILTER, search: 'rent' });
    fire(fixture, 'nph-filter-apply');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'rent', kind: 'income', statuses: ['paid', 'overdue'], category: 'sales' });
  });
  it('takes a status out of the list when its box is cleared', async () => {
    const fixture = await render({ ...EMPTY_TRANSACTION_FILTER, statuses: ['paid', 'pending'] });
    flip(boxes(fixture)[0] as NphCheckbox);
    fire(fixture, 'nph-filter-apply');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter().statuses).toEqual(['pending']);
  });
  it('puts the panel back to the applied filter on Cancel', async () => {
    const fixture = await render({ ...EMPTY_TRANSACTION_FILTER, category: 'housing' });
    choose(select(fixture), 'sales');
    await fixture.whenStable();
    fire(fixture, 'nph-filter-cancel');
    await fixture.whenStable();
    await select(fixture).updateComplete;
    expect(select(fixture).value).toBe('housing');
    expect(fixture.componentInstance.filter().category).toBe('housing');
  });
  it('takes one filter away with the X of its chip and all of them with Clear, and keeps the search', async () => {
    const fixture = await render({ search: 'rent', kind: 'expense', statuses: ['paid'], category: 'housing' });
    fire(fixture, 'nph-filter-remove', { key: 'statuses' });
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ search: 'rent', kind: 'expense', statuses: [], category: 'housing' });
    fire(fixture, 'nph-filter-clear');
    await fixture.whenStable();
    expect(fixture.componentInstance.filter()).toEqual({ ...EMPTY_TRANSACTION_FILTER, search: 'rent' });
  });
  it('follows a filter the page replaces', async () => {
    const fixture = await render({ search: 'rent', kind: 'expense', statuses: ['paid'], category: 'housing' });
    fixture.componentRef.setInput('filter', EMPTY_TRANSACTION_FILTER);
    await fixture.whenStable();
    expect(bar(fixture).count).toBe(0);
    expect(bar(fixture).value).toBe('');
    expect(radios(fixture).find((radio) => radio.checked)?.getAttribute('value')).toBe('all');
  });
});
