/** The data of the finance page in memory: the status of an entry, the periods, the list with its filter, sort and page, and each write. */
import { messagesPtBr } from '../../core/messages/messages.pt-BR';
import { createInMemoryFinance, FINANCE_PAGE_SIZES, FINANCE_TODAY, rangeOf, statusOf, type FinanceSource } from './finance-data';
import { DEFAULT_TRANSACTION_SORT, EMPTY_TRANSACTION_FILTER, type TransactionDraft, type TransactionQuery } from './finance.model';

const seed = messagesPtBr.finance.seed;
const query = (patch: Partial<TransactionQuery> = {}): TransactionQuery => ({
  period: 'quarter',
  filter: EMPTY_TRANSACTION_FILTER,
  sort: DEFAULT_TRANSACTION_SORT,
  page: 1,
  pageSize: 10,
  ...patch,
});
const DRAFT: TransactionDraft = {
  kind: 'expense',
  description: 'Coffee',
  amount: 12.5,
  category: 'other',
  account: 'cash',
  date: '2026-12-14',
  paid: false,
  recurring: false,
  notes: '',
};
const source = (): FinanceSource => createInMemoryFinance(0, seed);

describe('the status of an entry', () => {
  it('is paid when it was paid, scheduled after today, pending for three days and overdue after that', () => {
    expect(FINANCE_TODAY).toBe('2026-12-15');
    expect(statusOf(true, '2026-01-01')).toBe('paid');
    expect(statusOf(false, '2026-12-16')).toBe('scheduled');
    expect(statusOf(false, '2026-12-15')).toBe('pending');
    expect(statusOf(false, '2026-12-12')).toBe('pending');
    expect(statusOf(false, '2026-12-11')).toBe('overdue');
  });
});

describe('the periods', () => {
  it('holds today and goes back one period of the same length with the shift', () => {
    expect(rangeOf('month')).toEqual({ from: '2026-12-01', to: '2026-12-31', months: 1 });
    expect(rangeOf('quarter')).toEqual({ from: '2026-10-01', to: '2026-12-31', months: 3 });
    expect(rangeOf('year')).toEqual({ from: '2026-01-01', to: '2026-12-31', months: 12 });
    expect(rangeOf('quarter', 1)).toEqual({ from: '2026-07-01', to: '2026-09-30', months: 3 });
  });
});

describe('the finance data in memory', () => {
  it('has the page sizes of the table', () => {
    expect(FINANCE_PAGE_SIZES).toEqual([10, 20, 50]);
  });
  it('answers the summary of a period with the income, the expense, the previous ones and the parts of the charts', async () => {
    const summary = await source().summary('quarter');
    expect(summary.period).toBe('quarter');
    expect(summary.income).toBeGreaterThan(0);
    expect(summary.expense).toBeGreaterThan(0);
    expect(summary.previousIncome).toBeGreaterThan(0);
    expect(summary.cashFlow.length).toBeGreaterThan(0);
    expect(summary.expenseByCategory.reduce((sum, item) => sum + item.amount, 0)).toBeCloseTo(summary.expense, 2);
    expect(summary.budget).toBeGreaterThan(0);
    expect(Date.parse(summary.updatedAt)).not.toBeNaN();
  });
  it('lists the entries of the period, the newest first, in pages that add up to the total', async () => {
    const data = source();
    const first = await data.list(query());
    expect(first.rows).toHaveLength(10);
    expect(first.total).toBeGreaterThan(10);
    const dates = first.rows.map((row) => row.date);
    /* The newest first: each day is the same as the one before it or older. */
    expect(dates.every((date, index) => index === 0 || date <= (dates[index - 1] ?? date))).toBe(true);
    const second = await data.list(query({ page: 2 }));
    expect(second.rows[0]?.id).not.toBe(first.rows[0]?.id);
    const all = await data.list(query({ pageSize: 1000 }));
    expect(all.rows).toHaveLength(first.total);
    expect(all.rows.every((row) => row.date >= '2026-10-01' && row.date <= '2026-12-31')).toBe(true);
  });
  it('filters by text, kind, status and category, and sorts by the amount', async () => {
    const data = source();
    const incomes = await data.list(query({ pageSize: 1000, filter: { ...EMPTY_TRANSACTION_FILTER, kind: 'income' } }));
    expect(incomes.rows.every((row) => row.kind === 'income')).toBe(true);
    const housing = await data.list(query({ pageSize: 1000, filter: { ...EMPTY_TRANSACTION_FILTER, category: 'housing' } }));
    expect(housing.rows.length).toBeGreaterThan(0);
    expect(housing.rows.every((row) => row.category === 'housing')).toBe(true);
    const overdue = await data.list(query({ pageSize: 1000, filter: { ...EMPTY_TRANSACTION_FILTER, statuses: ['overdue', 'scheduled'] } }));
    expect(overdue.rows.every((row) => row.status === 'overdue' || row.status === 'scheduled')).toBe(true);
    const found = await data.list(query({ pageSize: 1000, filter: { ...EMPTY_TRANSACTION_FILTER, search: seed.rent.toLocaleLowerCase('pt-BR') } }));
    expect(found.rows.length).toBeGreaterThan(0);
    expect(found.rows.every((row) => row.description.toLocaleLowerCase('pt-BR').includes(seed.rent.toLocaleLowerCase('pt-BR')))).toBe(true);
    const sorted = await data.list(query({ pageSize: 1000, sort: { key: 'amount', direction: 'ascending' } }));
    const amounts = sorted.rows.map((row) => (row.kind === 'income' ? row.amount : -row.amount));
    expect([...amounts].sort((a, b) => a - b)).toEqual(amounts);
  });
  it('creates an entry with a status the data derives, and reads it back', async () => {
    const data = source();
    const before = (await data.list(query())).total;
    const created = await data.create(DRAFT);
    expect(created.status).toBe('pending');
    expect(await data.get(created.id)).toEqual(created);
    expect((await data.list(query())).total).toBe(before + 1);
  });
  it('updates an entry and derives its status again', async () => {
    const data = source();
    const created = await data.create(DRAFT);
    const updated = await data.update(created.id, { ...DRAFT, paid: true });
    expect([updated.id, updated.status]).toEqual([created.id, 'paid']);
    expect((await data.get(created.id)).paid).toBe(true);
  });
  it('removes an entry and answers with it, and puts it back with the same id', async () => {
    const data = source();
    const created = await data.create(DRAFT);
    const removed = await data.remove(created.id);
    expect(removed).toEqual(created);
    await expect(data.get(created.id)).rejects.toThrow();
    await data.restore(removed);
    expect(await data.get(created.id)).toEqual(created);
  });
  it('refuses to read, change or remove an entry that does not exist', async () => {
    const data = source();
    await expect(data.get('nope')).rejects.toThrow();
    await expect(data.update('nope', DRAFT)).rejects.toThrow();
    await expect(data.remove('nope')).rejects.toThrow();
  });
  it('marks entries as paid and counts only the ones that changed', async () => {
    const data = source();
    const a = await data.create(DRAFT);
    const b = await data.create({ ...DRAFT, paid: true });
    expect(await data.markPaid([a.id, b.id])).toBe(1);
    expect((await data.get(a.id)).status).toBe('paid');
    expect(await data.markPaid([a.id, b.id])).toBe(0);
  });
  it('makes a memory of its own on each call', async () => {
    const one = source();
    const other = source();
    const created = await one.create(DRAFT);
    await expect(other.get(created.id)).rejects.toThrow();
  });
});
