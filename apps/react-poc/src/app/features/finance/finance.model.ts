/** The period of the finance page: the current month, quarter or year. */
export const FINANCE_PERIODS = ['month', 'quarter', 'year'] as const;
export type FinancePeriod = (typeof FINANCE_PERIODS)[number];

export const TRANSACTION_KINDS = ['income', 'expense'] as const;
export type TransactionKind = (typeof TRANSACTION_KINDS)[number];

/**
 * The status is never chosen: the data derives it from `paid` and the day. Paid is `paid`; not paid is `scheduled` before its day, `pending`
 * from its day and for three days more, then `overdue`.
 */
export const TRANSACTION_STATUSES = ['paid', 'pending', 'scheduled', 'overdue'] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const TRANSACTION_CATEGORIES = ['sales', 'services', 'payroll', 'housing', 'software', 'travel', 'marketing', 'other'] as const;
export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

/** The categories of each kind, in the order of the select. */
export const CATEGORIES_OF: Readonly<Record<TransactionKind, readonly TransactionCategory[]>> = {
  income: ['sales', 'services', 'other'],
  expense: ['payroll', 'housing', 'software', 'travel', 'marketing', 'other'],
};

export const TRANSACTION_ACCOUNTS = ['checking', 'card', 'cash'] as const;
export type TransactionAccount = (typeof TRANSACTION_ACCOUNTS)[number];

/** One entry of the cash book. `amount` is always positive: the kind says whether it comes in or goes out. `date` is an ISO day. */
export interface Transaction {
  readonly id: string;
  readonly description: string;
  readonly kind: TransactionKind;
  readonly category: TransactionCategory;
  readonly account: TransactionAccount;
  readonly amount: number;
  readonly date: string;
  readonly paid: boolean;
  /** Derived from `paid` and `date` by the data. */
  readonly status: TransactionStatus;
  /** The entry repeats every month. */
  readonly recurring: boolean;
  readonly notes: string;
}

/** What the panel sends: the entry with no id and no status, which the data derives. */
export type TransactionDraft = Omit<Transaction, 'id' | 'status'>;

export interface TransactionFilter {
  readonly search: string;
  readonly kind: TransactionKind | 'all';
  /** Empty is every status. */
  readonly statuses: readonly TransactionStatus[];
  readonly category: TransactionCategory | 'all';
}

export const EMPTY_TRANSACTION_FILTER: TransactionFilter = { search: '', kind: 'all', statuses: [], category: 'all' };

/** The amount sorts by its sign, so the largest expense and the largest income are at the two ends. */
export const TRANSACTION_SORT_KEYS = ['date', 'description', 'amount'] as const;
export type TransactionSortKey = (typeof TRANSACTION_SORT_KEYS)[number];

export interface TransactionSort {
  readonly key: TransactionSortKey | '';
  readonly direction: 'ascending' | 'descending' | '';
}

/** The newest first, until the person sorts by a column. */
export const DEFAULT_TRANSACTION_SORT: TransactionSort = { key: 'date', direction: 'descending' };

export interface TransactionQuery {
  readonly period: FinancePeriod;
  readonly filter: TransactionFilter;
  readonly sort: TransactionSort;
  readonly page: number;
  readonly pageSize: number;
}

export interface TransactionPage {
  readonly rows: readonly Transaction[];
  /** How many entries match the filter, on every page. */
  readonly total: number;
}

/** One bar of the cash flow: a week of the month or a month of the quarter or the year. */
export interface CashFlowPoint {
  /** `week` points are numbered from 1; `month` points carry the first ISO day of the month. */
  readonly granularity: 'week' | 'month';
  readonly week: number;
  readonly month: string;
  readonly income: number;
  readonly expense: number;
}

export interface CategoryAmount {
  readonly category: TransactionCategory;
  readonly amount: number;
}

export interface CategoryBudget {
  readonly category: TransactionCategory;
  /** What went out in the period. */
  readonly used: number;
  /** What was planned for the period. */
  readonly limit: number;
}

/** Everything the indicators and the charts of one period need. The previous values are of the period of the same length just before. */
export interface FinanceSummary {
  readonly period: FinancePeriod;
  readonly income: number;
  readonly expense: number;
  readonly previousIncome: number;
  readonly previousExpense: number;
  /** The planned expense of the period, every category together. */
  readonly budget: number;
  readonly cashFlow: readonly CashFlowPoint[];
  /** The expense of the period by category, the largest first. */
  readonly expenseByCategory: readonly CategoryAmount[];
  readonly budgetByCategory: readonly CategoryBudget[];
  /** When the data was read, an ISO instant. */
  readonly updatedAt: string;
}

export const isFinancePeriod = (value: string): value is FinancePeriod => (FINANCE_PERIODS as readonly string[]).includes(value);
export const isTransactionKind = (value: string): value is TransactionKind => (TRANSACTION_KINDS as readonly string[]).includes(value);
export const isTransactionStatus = (value: string): value is TransactionStatus => (TRANSACTION_STATUSES as readonly string[]).includes(value);
export const isTransactionCategory = (value: string): value is TransactionCategory => (TRANSACTION_CATEGORIES as readonly string[]).includes(value);
export const isTransactionAccount = (value: string): value is TransactionAccount => (TRANSACTION_ACCOUNTS as readonly string[]).includes(value);
export const isTransactionSortKey = (value: string): value is TransactionSortKey => (TRANSACTION_SORT_KEYS as readonly string[]).includes(value);

/** How many filters are on, for the label of Filter. The search is not a filter. */
export function activeFilterCount(filter: TransactionFilter): number {
  return (filter.kind === 'all' ? 0 : 1) + (filter.statuses.length === 0 ? 0 : 1) + (filter.category === 'all' ? 0 : 1);
}

export const hasActiveTransactionFilter = (filter: TransactionFilter): boolean => filter.search.trim() !== '' || activeFilterCount(filter) > 0;

/** The amount with its sign: what comes in adds, what goes out takes away. */
export const signedAmount = (transaction: Pick<Transaction, 'kind' | 'amount'>): number =>
  transaction.kind === 'income' ? transaction.amount : -transaction.amount;
