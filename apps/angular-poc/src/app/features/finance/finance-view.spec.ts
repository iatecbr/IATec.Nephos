/** What the finance page shows, made from the data and the dictionary: the periods, the cards, the charts, the table and the chips. */
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { createInMemoryFinance } from './finance-data';
import { EMPTY_TRANSACTION_FILTER, type FinanceSummary, type Transaction, type TransactionFilter } from './finance.model';
import {
  chartsOf,
  columnsOf,
  filterChipsOf,
  formatAmount,
  formatDay,
  formatSignedAmount,
  formatTime,
  indicatorsOf,
  periodsOf,
  rowActionsOf,
  rowsOf,
  TRANSACTION_STATUS_SEVERITY,
  withoutFilter,
} from './finance-view';

const texts = messagesPtBr.finance;
let summary: FinanceSummary;
let entries: Transaction[];
beforeAll(async () => {
  const data = createInMemoryFinance(0, texts.seed);
  summary = await data.summary('quarter');
  entries = [...(await data.list({ period: 'quarter', filter: EMPTY_TRANSACTION_FILTER, sort: { key: 'date', direction: 'descending' }, page: 1, pageSize: 5 })).rows];
});

describe('the formats', () => {
  it('writes the money, the day and the time in the language of the audience', () => {
    expect(formatAmount(1234.5)).toBe('R$\u00a01.234,50');
    expect(formatDay('2026-12-05')).toBe('05/12/2026');
    expect(formatTime('2026-12-15T13:00:00Z')).toBe('10:00');
  });
  it('puts the direction of the money in the sign of the text', () => {
    expect(formatSignedAmount({ kind: 'income', amount: 10 })).toBe('+R$\u00a010,00');
    expect(formatSignedAmount({ kind: 'expense', amount: 10 })).toBe('−R$\u00a010,00');
  });
});

describe('the periods', () => {
  it('are month, quarter and year, with the words of the dictionary', () => {
    expect(periodsOf(texts)).toEqual([
      { value: 'month', label: texts.periods.month },
      { value: 'quarter', label: texts.periods.quarter },
      { value: 'year', label: texts.periods.year },
    ]);
  });
});

describe('the indicators', () => {
  it('load while there is no summary, and show the error when the read failed', () => {
    expect(indicatorsOf(undefined, texts).map((item) => [item.id, item.state])).toEqual([
      ['balance', 'loading'],
      ['income', 'loading'],
      ['expense', 'loading'],
      ['budget', 'loading'],
    ]);
    expect(indicatorsOf(undefined, texts, true).every((item) => item.state === 'error')).toBe(true);
  });
  it('are four, with the balance as income minus expense and the budget as the share spent', () => {
    const items = indicatorsOf(summary, texts);
    expect(items.map((item) => item.id)).toEqual(['balance', 'income', 'expense', 'budget']);
    expect(items[0]?.value).toBe(formatBalance(summary.income - summary.expense));
    expect(items[3]?.value).toBe(`${Math.round((summary.expense / summary.budget) * 100)}%`);
  });
  it('say the change against the previous period with its direction, and read an expense that grows as negative', () => {
    const grown: FinanceSummary = { ...summary, income: 200, previousIncome: 100, expense: 200, previousExpense: 100 };
    const [, income, expense] = indicatorsOf(grown, texts);
    expect([income?.direction, income?.sense, income?.change]).toEqual(['up', 'positive', '+100%']);
    expect([expense?.direction, expense?.sense]).toEqual(['up', 'negative']);
    const steady = indicatorsOf({ ...summary, income: 100, previousIncome: 100 }, texts)[1];
    expect([steady?.direction, steady?.changeLabel]).toEqual(['steady', texts.changeSteady]);
    const none = indicatorsOf({ ...summary, previousIncome: 0 }, texts)[1];
    expect([none?.direction, none?.change]).toEqual(['steady', '']);
  });
});

describe('the charts', () => {
  it('are the cash flow, the expense by category and the budget, loading with no summary', () => {
    expect(chartsOf(undefined, texts).map((chart) => [chart.id, chart.state])).toEqual([
      ['cash-flow', 'loading'],
      ['categories', 'loading'],
      ['budget', 'loading'],
    ]);
    expect(chartsOf(undefined, texts, true).every((chart) => chart.state === 'error')).toBe(true);
  });
  it('draw the data of the period', () => {
    const [flow, categories, budget] = chartsOf(summary, texts);
    expect([flow?.type, categories?.type, budget?.type]).toEqual(['grouped-vertical', 'donut', 'column']);
    expect(flow?.state).toBe('default');
    expect(flow?.categories).toHaveLength(summary.cashFlow.length);
    expect(flow?.series.map((series) => series.name)).toEqual([texts.charts.income, texts.charts.expense]);
    expect(budget?.goal).toBe(100);
    expect(categories?.series.length).toBeLessThanOrEqual(6);
  });
  it('are empty when the period has nothing', () => {
    const empty: FinanceSummary = { ...summary, cashFlow: [], expenseByCategory: [], budgetByCategory: [] };
    expect(chartsOf(empty, texts).map((chart) => chart.state)).toEqual(['empty', 'empty', 'empty']);
  });
  it('join the categories after the fifth in one slice of "others"', () => {
    const many: FinanceSummary = {
      ...summary,
      expenseByCategory: ['payroll', 'housing', 'software', 'travel', 'marketing', 'other', 'sales'].map((category, index) => ({
        category: category as 'payroll',
        amount: 100 - index,
      })),
    };
    const donut = chartsOf(many, texts)[1];
    expect(donut?.series).toHaveLength(6);
    expect(donut?.series.at(-1)).toMatchObject({ name: texts.charts.others, values: [95 + 94], others: true });
  });
});

describe('the table', () => {
  it('has the columns of the dictionary, with the date, the description and the amount sortable', () => {
    expect(columnsOf(texts).map((column) => [column.key, column.sortable === true])).toEqual([
      ['date', true],
      ['description', true],
      ['category', false],
      ['account', false],
      ['status', false],
      ['amount', true],
    ]);
    expect(columnsOf(texts).find((column) => column.key === 'amount')?.align).toBe('end');
  });
  it('has the menu of a row with edit, duplicate and, last, a destructive remove', () => {
    const actions = rowActionsOf(texts);
    expect(actions.map((entry) => ('value' in entry ? entry.value : entry.type))).toEqual(['edit', 'duplicate', 'separator', 'remove']);
    expect(actions.at(-1)).toMatchObject({ severity: 'destructive' });
  });
  it('writes a row per entry, with the status as a badge and the amount with its sign', () => {
    const rows = rowsOf(entries, texts);
    expect(rows.map((row) => row.key)).toEqual(entries.map((entry) => entry.id));
    const [row] = rows;
    const [entry] = entries as [Transaction];
    expect(row?.name).toBe(entry.description);
    expect(row?.cells).toEqual({
      date: formatDay(entry.date),
      description: { type: 'text', text: entry.description, secondary: texts.kinds[entry.kind] },
      category: texts.categories[entry.category],
      account: texts.accounts[entry.account],
      status: { type: 'badge', text: texts.statuses[entry.status], severity: TRANSACTION_STATUS_SEVERITY[entry.status] },
      amount: formatSignedAmount(entry),
    });
  });
});

describe('the chips of the filter', () => {
  const FILTER: TransactionFilter = { search: 'x', kind: 'income', statuses: ['paid', 'overdue'], category: 'sales' };
  it('are one per filter on, and none for the search', () => {
    expect(filterChipsOf(EMPTY_TRANSACTION_FILTER, texts)).toEqual([]);
    expect(filterChipsOf(FILTER, texts).map((chip) => chip.key)).toEqual(['kind', 'statuses', 'category']);
    expect(filterChipsOf(FILTER, texts)[1]?.text).toContain(`${texts.statuses.paid}, ${texts.statuses.overdue}`);
  });
  it('take away the filter a chip names and keep the others', () => {
    expect(withoutFilter(FILTER, 'kind')).toEqual({ ...FILTER, kind: 'all' });
    expect(withoutFilter(FILTER, 'statuses')).toEqual({ ...FILTER, statuses: [] });
    expect(withoutFilter(FILTER, 'category')).toEqual({ ...FILTER, category: 'all' });
    expect(withoutFilter(FILTER, 'unknown')).toBe(FILTER);
  });
});

function formatBalance(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }).format(value);
}
