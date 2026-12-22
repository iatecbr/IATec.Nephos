import { answerAfter } from '../../core/data/simulated-latency';
import {
  CATEGORIES_OF,
  signedAmount,
  type CashFlowPoint,
  type CategoryAmount,
  type CategoryBudget,
  type FinancePeriod,
  type FinanceSummary,
  type Transaction,
  type TransactionAccount,
  type TransactionCategory,
  type TransactionDraft,
  type TransactionFilter,
  type TransactionKind,
  type TransactionPage,
  type TransactionQuery,
  type TransactionSort,
  type TransactionStatus,
} from './finance.model';

/** Where the entries come from. The application answers from memory; a test gives its own answers. */
export interface FinanceSource {
  summary(period: FinancePeriod): Promise<FinanceSummary>;
  list(query: TransactionQuery): Promise<TransactionPage>;
  /** One entry, read again when the panel opens: the list may be older than the entry. */
  get(id: string): Promise<Transaction>;
  create(draft: TransactionDraft): Promise<Transaction>;
  update(id: string, draft: TransactionDraft): Promise<Transaction>;
  /** Deletes the entry and answers with it, so that the page can offer to undo. */
  remove(id: string): Promise<Transaction>;
  /** Puts back an entry that `remove` answered with, with the same id. */
  restore(transaction: Transaction): Promise<void>;
  /** Marks the entries as paid and answers how many changed. */
  markPaid(ids: readonly string[]): Promise<number>;
}

/**
 * The descriptions of the entries the application starts with. They are words of the interface, so they come from the dictionary;
 * `{client}`, `{city}` and `{quarter}` are replaced.
 */
export interface FinanceSeedTexts {
  readonly customerFees: string;
  readonly consulting: string;
  readonly license: string;
  readonly payroll: string;
  readonly rent: string;
  readonly utilities: string;
  readonly software: string;
  readonly travel: string;
  readonly campaign: string;
  readonly supplies: string;
}

/** The day of the data. A fixed day keeps the data, the statuses and the periods the same on every run. */
export const FINANCE_TODAY = '2026-12-15';
const TODAY = Date.parse(`${FINANCE_TODAY}T00:00:00Z`);
const DAY = 86_400_000;
/** A pending entry becomes overdue this many days after its day. */
const DAYS_TO_OVERDUE = 3;
/** The data starts a year before the year of today, so every period has a previous one. */
const FIRST_YEAR = 2025;
const MONTHS = 24;
export const FINANCE_PAGE_SIZES = [10, 20, 50] as const;

/** What each category of expense may spend in one month. */
const MONTHLY_BUDGET: Readonly<Partial<Record<TransactionCategory, number>>> = {
  payroll: 58_000,
  housing: 9_800,
  software: 5_000,
  travel: 4_000,
  marketing: 6_000,
  other: 600,
};

const MONTHS_IN: Readonly<Record<FinancePeriod, number>> = { month: 1, quarter: 3, year: 12 };

const CLIENTS = ['Acme', 'Atlas', 'Orion', 'Umbrella', 'Wayne', 'Stark'] as const;
const CITIES = ['Buenos Aires', 'Santiago', 'Lima', 'Montevideo', 'Quito', 'Caracas'] as const;

const fill = (text: string, values: Readonly<Record<string, string>>): string => text.replace(/\{(\w+)\}/g, (mark, name: string) => values[name] ?? mark);
/** The item at `index`, going round the list; a list with no item is not a list of the data. */
const pick = <T>(list: readonly [T, ...T[]], index: number): T => list[index % list.length] ?? list[0];
const isoDay = (time: number): string => new Date(time).toISOString().slice(0, 10);
const dayOf = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);

/** The status of an entry, from whether it was paid and how its day compares with today. */
export function statusOf(paid: boolean, date: string): TransactionStatus {
  if (paid) return 'paid';
  const day = dayOf(date);
  if (day > TODAY) return 'scheduled';
  return TODAY - day > DAYS_TO_OVERDUE * DAY ? 'overdue' : 'pending';
}

/** The first and the last day of a period that holds today, and of the period of the same length before it. */
export function rangeOf(period: FinancePeriod, shift = 0): { readonly from: string; readonly to: string; readonly months: number } {
  const today = new Date(TODAY);
  const months = MONTHS_IN[period];
  /* The period starts at the month of today rounded down to its length: the month itself, the first of the quarter, January. */
  const first = today.getUTCMonth() - (today.getUTCMonth() % months);
  const start = Date.UTC(today.getUTCFullYear(), first - shift * months, 1);
  const end = Date.UTC(today.getUTCFullYear(), first - shift * months + months, 1) - DAY;
  return { from: isoDay(start), to: isoDay(end), months };
}

interface SeedEntry {
  readonly description: string;
  readonly kind: TransactionKind;
  readonly category: TransactionCategory;
  readonly account: TransactionAccount;
  readonly amount: number;
  readonly day: number;
  readonly recurring: boolean;
}

/** The entries of one month of the data: fixed values, no random number. */
function entriesOfMonth(month: number, texts: FinanceSeedTexts): SeedEntry[] {
  const client = pick(CLIENTS, month);
  const entries: SeedEntry[] = [
    { description: texts.customerFees, kind: 'income', category: 'sales', account: 'checking', amount: 48_000 + ((month * 1_370) % 9_000), day: 5, recurring: true },
    {
      description: fill(texts.consulting, { client }),
      kind: 'income',
      category: 'services',
      account: 'checking',
      amount: 9_500 + ((month * 733) % 6_000),
      day: 12 + (month % 3) * 5,
      recurring: false,
    },
    { description: texts.payroll, kind: 'expense', category: 'payroll', account: 'checking', amount: 52_000 + (month >= 12 ? 4_000 : 0) + ((month * 317) % 2_500), day: 28, recurring: true },
    { description: texts.rent, kind: 'expense', category: 'housing', account: 'checking', amount: month >= 12 ? 8_600 : 8_200, day: 5, recurring: true },
    { description: texts.utilities, kind: 'expense', category: 'housing', account: 'checking', amount: 900 + ((month * 97) % 400), day: 15, recurring: true },
    { description: texts.software, kind: 'expense', category: 'software', account: 'card', amount: 4_200 + ((month * 211) % 1_800), day: 10, recurring: true },
    { description: texts.supplies, kind: 'expense', category: 'other', account: 'cash', amount: 350 + ((month * 53) % 300), day: 8, recurring: false },
  ];
  if (month % 3 === 2) {
    entries.push({ description: fill(texts.license, { client: pick(CLIENTS, month + 3) }), kind: 'income', category: 'sales', account: 'checking', amount: 15_000 + ((month * 911) % 7_000), day: 20, recurring: false });
  }
  if (month % 2 === 1) {
    entries.push({ description: fill(texts.travel, { city: pick(CITIES, month) }), kind: 'expense', category: 'travel', account: 'card', amount: 2_500 + ((month * 577) % 5_000), day: 9 + (month % 4), recurring: false });
  }
  if (month % 3 !== 1) {
    entries.push({
      description: fill(texts.campaign, { quarter: String(Math.floor((month % 12) / 3) + 1) }),
      kind: 'expense',
      category: 'marketing',
      account: 'card',
      amount: 3_000 + ((month * 431) % 7_000),
      day: 11 - (month % 2),
      recurring: false,
    });
  }
  return entries;
}

/** Whether a seeded entry was already paid. An expense of the last weeks on the card is left open, so the page shows overdue entries. */
function seededPaid(entry: SeedEntry, date: string): boolean {
  const day = dayOf(date);
  if (day > TODAY) return false;
  if (entry.kind === 'income') return true;
  if (TODAY - day <= DAYS_TO_OVERDUE * DAY) return false;
  return !(entry.account === 'card' && TODAY - day <= 40 * DAY);
}

function seedTransactions(texts: FinanceSeedTexts): Transaction[] {
  const transactions: Transaction[] = [];
  for (let month = 0; month < MONTHS; month += 1) {
    const year = FIRST_YEAR + Math.floor(month / 12);
    for (const [index, entry] of entriesOfMonth(month, texts).entries()) {
      const date = isoDay(Date.UTC(year, month % 12, entry.day));
      const paid = seededPaid(entry, date);
      transactions.push({
        id: `transaction-${month + 1}-${index + 1}`,
        description: entry.description,
        kind: entry.kind,
        category: entry.category,
        account: entry.account,
        amount: entry.amount,
        date,
        paid,
        status: statusOf(paid, date),
        recurring: entry.recurring,
        notes: '',
      });
    }
  }
  return transactions;
}

const inRange = (transaction: Transaction, range: { readonly from: string; readonly to: string }): boolean =>
  transaction.date >= range.from && transaction.date <= range.to;

const sumOf = (transactions: readonly Transaction[], kind: TransactionKind): number =>
  transactions.filter((transaction) => transaction.kind === kind).reduce((sum, transaction) => sum + transaction.amount, 0);

function matches(transaction: Transaction, filter: TransactionFilter): boolean {
  const search = filter.search.trim().toLocaleLowerCase('pt-BR');
  if (search !== '' && !transaction.description.toLocaleLowerCase('pt-BR').includes(search)) return false;
  if (filter.kind !== 'all' && transaction.kind !== filter.kind) return false;
  if (filter.statuses.length > 0 && !filter.statuses.includes(transaction.status)) return false;
  return filter.category === 'all' || transaction.category === filter.category;
}

function compare(a: Transaction, b: Transaction, key: Exclude<TransactionSort['key'], ''>): number {
  switch (key) {
    case 'amount':
      return signedAmount(a) - signedAmount(b);
    case 'description':
      return a.description.localeCompare(b.description, 'pt-BR');
    default:
      return a.date.localeCompare(b.date) || a.id.localeCompare(b.id, 'en', { numeric: true });
  }
}

/** The bars of the cash flow: the weeks of the month, or the months of the quarter or of the year. */
function cashFlowOf(period: FinancePeriod, transactions: readonly Transaction[]): CashFlowPoint[] {
  const range = rangeOf(period);
  if (period === 'month') {
    const lastDay = Number(range.to.slice(8, 10));
    const weeks = Math.ceil(lastDay / 7);
    return Array.from({ length: weeks }, (_, index) => {
      const inWeek = transactions.filter((transaction) => Math.ceil(Number(transaction.date.slice(8, 10)) / 7) === index + 1);
      return { granularity: 'week', week: index + 1, month: range.from, income: sumOf(inWeek, 'income'), expense: sumOf(inWeek, 'expense') };
    });
  }
  return Array.from({ length: range.months }, (_, index) => {
    const start = new Date(dayOf(range.from));
    const month = isoDay(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + index, 1));
    const inMonth = transactions.filter((transaction) => transaction.date.slice(0, 7) === month.slice(0, 7));
    return { granularity: 'month', week: 0, month, income: sumOf(inMonth, 'income'), expense: sumOf(inMonth, 'expense') };
  });
}

function expenseByCategoryOf(transactions: readonly Transaction[]): CategoryAmount[] {
  return CATEGORIES_OF.expense
    .map((category) => ({
      category,
      amount: transactions.filter((transaction) => transaction.kind === 'expense' && transaction.category === category).reduce((sum, transaction) => sum + transaction.amount, 0),
    }))
    .filter((item) => item.amount > 0)
    // oxlint-disable-next-line unicorn/no-array-sort -- the list is the new one filter made just above, and toSorted needs a lib past ES2022
    .sort((a, b) => b.amount - a.amount);
}

function budgetByCategoryOf(transactions: readonly Transaction[], months: number): CategoryBudget[] {
  return CATEGORIES_OF.expense.map((category) => ({
    category,
    used: transactions.filter((transaction) => transaction.kind === 'expense' && transaction.category === category).reduce((sum, transaction) => sum + transaction.amount, 0),
    limit: (MONTHLY_BUDGET[category] ?? 0) * months,
  }));
}

const withStatus = (id: string, draft: TransactionDraft): Transaction => ({ ...draft, id, status: statusOf(draft.paid, draft.date) });

function summaryOf(transactions: readonly Transaction[], period: FinancePeriod): FinanceSummary {
  const range = rangeOf(period);
  const current = transactions.filter((transaction) => inRange(transaction, range));
  const before = transactions.filter((transaction) => inRange(transaction, rangeOf(period, 1)));
  const budgetByCategory = budgetByCategoryOf(current, range.months);
  return {
    period,
    income: sumOf(current, 'income'),
    expense: sumOf(current, 'expense'),
    previousIncome: sumOf(before, 'income'),
    previousExpense: sumOf(before, 'expense'),
    budget: budgetByCategory.reduce((sum, item) => sum + item.limit, 0),
    cashFlow: cashFlowOf(period, current),
    expenseByCategory: expenseByCategoryOf(current),
    budgetByCategory,
    updatedAt: new Date().toISOString(),
  };
}

function pageOf(transactions: readonly Transaction[], query: TransactionQuery): TransactionPage {
  const range = rangeOf(query.period);
  const found = transactions.filter((transaction) => inRange(transaction, range) && matches(transaction, query.filter));
  const { key, direction } = query.sort;
  if (key !== '' && direction !== '') {
    found.sort((a, b) => (direction === 'ascending' ? compare(a, b, key) : compare(b, a, key)));
  }
  const start = (query.page - 1) * query.pageSize;
  return { rows: found.slice(start, start + query.pageSize), total: found.length };
}

const PAID = { paid: true, status: 'paid' } as const;

/** The entries of the proof application: a list in memory that answers after `latency` milliseconds. Each call makes a list of its own. */
export function createInMemoryFinance(latency: number, texts: FinanceSeedTexts): FinanceSource {
  let transactions = seedTransactions(texts);
  let lastId = 0;
  const find = (id: string): Transaction => {
    const found = transactions.find((transaction) => transaction.id === id);
    if (found === undefined) throw new Error(`No entry ${id}.`);
    return found;
  };
  return {
    summary: (period) => answerAfter(latency, () => summaryOf(transactions, period)),
    list: (query) => answerAfter(latency, () => pageOf(transactions, query)),
    get: (id) => answerAfter(latency, () => find(id)),
    create: (draft) =>
      answerAfter(latency, () => {
        lastId += 1;
        const created = withStatus(`transaction-new-${lastId}`, draft);
        transactions = [created, ...transactions];
        return created;
      }),
    update: (id, draft) =>
      answerAfter(latency, () => {
        find(id);
        const updated = withStatus(id, draft);
        transactions = transactions.map((transaction) => (transaction.id === id ? updated : transaction));
        return updated;
      }),
    remove: (id) =>
      answerAfter(latency, () => {
        const removed = find(id);
        transactions = transactions.filter((transaction) => transaction.id !== id);
        return removed;
      }),
    restore: (transaction) =>
      answerAfter(latency, () => {
        transactions = [transaction, ...transactions.filter((candidate) => candidate.id !== transaction.id)];
      }),
    markPaid: (ids) =>
      answerAfter(latency, () => {
        const open = new Set(transactions.filter((transaction) => ids.includes(transaction.id) && !transaction.paid).map((transaction) => transaction.id));
        transactions = transactions.map((transaction) => (open.has(transaction.id) ? Object.assign({}, transaction, PAID) : transaction));
        return open.size;
      }),
  };
}
