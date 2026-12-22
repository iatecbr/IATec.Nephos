import type { NphDashboardChart, NphDashboardIndicator, NphDashboardPeriod } from '@iatec/nephos/nph-dashboard-with-cards-and-charts';
import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';
import type { NphChartDirection, NphChartSense, NphChartState } from '@iatec/nephos/nph-chart';
import type { NphDataTableColumn, NphDataTableRow } from '@iatec/nephos/nph-data-table';
import type { NphDropdownMenuEntry } from '@iatec/nephos/nph-dropdown-menu';
import type { NphFilterBarFilter } from '@iatec/nephos/nph-filter-bar';
import { fillMessage, type FinanceMessages } from '../../core/messages/messages';
import {
  FINANCE_PERIODS,
  TRANSACTION_CATEGORIES,
  type FinanceSummary,
  type Transaction,
  type TransactionFilter,
  type TransactionStatus,
} from './finance.model';

/*
 * What the finance page shows, made from the data and the dictionary: the periods, the indicators, the charts, the columns and rows of the
 * table and the chips of the filter bar. Plain functions with no framework, so the three proof applications draw the same page.
 */

const LOCALE = 'pt-BR';
const currency = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'BRL', maximumFractionDigits: 2 });
const currencyWhole = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 1 });
const percentWhole = new Intl.NumberFormat(LOCALE, { style: 'percent', maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat(LOCALE, { month: 'short', timeZone: 'UTC' });
/** UTC-3, the time zone of the audience, so the hour on screen does not depend on the machine. */
const time = new Intl.DateTimeFormat(LOCALE, { timeStyle: 'short', timeZone: 'America/Sao_Paulo' });

export const formatAmount = (value: number): string => currency.format(value);
/** The amount with its sign, so whether it comes in or goes out is in the text and never only in a color. */
export const formatSignedAmount = (transaction: Pick<Transaction, 'kind' | 'amount'>): string =>
  `${transaction.kind === 'income' ? '+' : '−'}${currency.format(transaction.amount)}`;
export const formatDay = (iso: string): string => day.format(new Date(`${iso}T00:00:00Z`));
export const formatTime = (iso: string): string => time.format(new Date(iso));
const formatMonth = (iso: string): string => month.format(new Date(`${iso}T00:00:00Z`)).replace('.', '');

/** The severity of the badge of each status: the word says it too, so the color is never the only sign. */
export const TRANSACTION_STATUS_SEVERITY: Readonly<Record<TransactionStatus, NphBadgeSeverity>> = {
  paid: 'success',
  pending: 'warn',
  scheduled: 'info',
  overdue: 'danger',
};

export function periodsOf(texts: FinanceMessages): NphDashboardPeriod[] {
  return FINANCE_PERIODS.map((value) => ({ value, label: texts.periods[value] }));
}

/** The change of a value against the period before, written with its sign, its direction and the sentence a screen reader says. */
function changeOf(current: number, previous: number, texts: FinanceMessages): { change: string; changeLabel: string; direction: NphChartDirection } {
  if (previous === 0) return { change: '', changeLabel: '', direction: 'steady' };
  /* Against the size of the previous value, so a negative balance that grows more negative goes down. */
  const ratio = (current - previous) / Math.abs(previous);
  const rounded = Math.round(ratio * 1000) / 1000;
  if (rounded === 0) return { change: percent.format(0), changeLabel: texts.changeSteady, direction: 'steady' };
  const text = percent.format(Math.abs(rounded));
  return rounded > 0
    ? { change: `+${text}`, changeLabel: fillMessage(texts.changeUp, { change: text }), direction: 'up' }
    : { change: `−${text}`, changeLabel: fillMessage(texts.changeDown, { change: text }), direction: 'down' };
}

/** The sense of a change is declared by the page, never guessed from the arrow: more income is good, more expense is not. */
function senseOf(direction: NphChartDirection, goodWhenUp: boolean): NphChartSense {
  if (direction === 'steady') return 'neutral';
  return (direction === 'up') === goodWhenUp ? 'positive' : 'negative';
}

/** The four indicators of the period, in order of importance. With no summary yet, the four cards load. */
export function indicatorsOf(summary: FinanceSummary | undefined, texts: FinanceMessages, failed = false): NphDashboardIndicator[] {
  const { indicators: t } = texts;
  const ids = ['balance', 'income', 'expense', 'budget'] as const;
  if (summary === undefined) {
    return ids.map((id) => ({ id, title: t[id].title, description: t[id].description, value: '', state: failed ? 'error' : 'loading' }));
  }
  const balance = summary.income - summary.expense;
  const previousBalance = summary.previousIncome - summary.previousExpense;
  const balanceChange = changeOf(balance, previousBalance, texts);
  const incomeChange = changeOf(summary.income, summary.previousIncome, texts);
  const expenseChange = changeOf(summary.expense, summary.previousExpense, texts);
  const used = summary.budget === 0 ? 0 : summary.expense / summary.budget;
  return [
    {
      id: 'balance',
      title: t.balance.title,
      description: t.balance.description,
      value: currencyWhole.format(balance),
      ...balanceChange,
      sense: senseOf(balanceChange.direction, true),
      comparison: texts.comparison,
    },
    {
      id: 'income',
      title: t.income.title,
      description: t.income.description,
      value: currencyWhole.format(summary.income),
      ...incomeChange,
      sense: senseOf(incomeChange.direction, true),
      comparison: texts.comparison,
    },
    {
      id: 'expense',
      title: t.expense.title,
      description: t.expense.description,
      value: currencyWhole.format(summary.expense),
      ...expenseChange,
      sense: senseOf(expenseChange.direction, false),
      comparison: texts.comparison,
    },
    { id: 'budget', title: t.budget.title, description: t.budget.description, value: percentWhole.format(used) },
  ];
}

/** The state of a chart: waiting for the summary, failed, empty with no point, or drawn. */
function chartState(summary: FinanceSummary | undefined, failed: boolean, count: number): NphChartState {
  if (summary !== undefined) return count === 0 ? 'empty' : 'default';
  return failed ? 'error' : 'loading';
}

function cashFlowChart(summary: FinanceSummary | undefined, texts: FinanceMessages, failed: boolean): NphDashboardChart {
  const { charts: t } = texts;
  const flow = summary?.cashFlow ?? [];
  return {
    id: 'cash-flow',
    title: t.cashFlow.title,
    description: t.cashFlow.description,
    state: chartState(summary, failed, flow.length),
    type: 'grouped-vertical',
    categories: flow.map((point) => (point.granularity === 'week' ? fillMessage(t.week, { week: String(point.week) }) : formatMonth(point.month))),
    series: [
      { name: t.income, values: flow.map((point) => Math.round(point.income)) },
      { name: t.expense, values: flow.map((point) => Math.round(point.expense)) },
    ],
    summary: fillMessage(t.cashFlow.summary, { income: currencyWhole.format(summary?.income ?? 0), expense: currencyWhole.format(summary?.expense ?? 0) }),
    unit: t.cashFlow.unit,
    typeLabel: t.cashFlow.typeLabel,
    viewTableLabel: t.cashFlow.viewTable,
  };
}

function categoriesChart(summary: FinanceSummary | undefined, texts: FinanceMessages, failed: boolean): NphDashboardChart {
  const { charts: t } = texts;
  const byCategory = summary?.expenseByCategory ?? [];
  const totalExpense = byCategory.reduce((sum, item) => sum + item.amount, 0);
  /* The donut has a color for five slices; the smaller categories are one "Others" slice. */
  const largest = byCategory.slice(0, 5);
  const rest = byCategory.slice(5).reduce((sum, item) => sum + item.amount, 0);
  const first = byCategory[0];
  return {
    id: 'categories',
    title: t.categories.title,
    description: t.categories.description,
    state: chartState(summary, failed, byCategory.length),
    type: 'donut',
    categories: [],
    series: [
      ...largest.map((item) => ({ name: texts.categories[item.category], values: [Math.round(item.amount)] })),
      ...(rest > 0 ? [{ name: t.others, values: [Math.round(rest)], others: true }] : []),
    ],
    summary: first ? fillMessage(t.categories.summary, { category: texts.categories[first.category], share: percentWhole.format(first.amount / totalExpense) }) : '',
    unit: t.categories.unit,
    typeLabel: t.categories.typeLabel,
    viewTableLabel: t.categories.viewTable,
  };
}

function budgetChart(summary: FinanceSummary | undefined, texts: FinanceMessages, failed: boolean): NphDashboardChart {
  const { charts: t } = texts;
  const budgets = summary?.budgetByCategory ?? [];
  const over = budgets.filter((item) => item.limit > 0 && item.used > item.limit).length;
  return {
    id: 'budget',
    title: t.budget.title,
    description: t.budget.description,
    state: chartState(summary, failed, budgets.length),
    type: 'column',
    categories: budgets.map((item) => texts.categories[item.category]),
    series: [{ name: t.budget.seriesName, values: budgets.map((item) => (item.limit === 0 ? null : Math.round((item.used / item.limit) * 100))) }],
    summary: over === 0 ? t.budget.summaryNone : fillMessage(t.budget.summary, { count: String(over) }),
    goal: 100,
    goalLabel: t.budget.goalLabel,
    showValues: true,
    unit: t.budget.unit,
    typeLabel: t.budget.typeLabel,
    viewTableLabel: t.budget.viewTable,
  };
}

/** The three charts of the period: the cash flow, where the money went and how much of each budget was used. */
export function chartsOf(summary: FinanceSummary | undefined, texts: FinanceMessages, failed = false): NphDashboardChart[] {
  return [cashFlowChart(summary, texts, failed), categoriesChart(summary, texts, failed), budgetChart(summary, texts, failed)];
}

export function columnsOf(texts: FinanceMessages): NphDataTableColumn[] {
  const { columns: c } = texts.table;
  return [
    { key: 'date', header: c.date, sortable: true },
    { key: 'description', header: c.description, sortable: true },
    { key: 'category', header: c.category },
    { key: 'account', header: c.account },
    { key: 'status', header: c.status },
    { key: 'amount', header: c.amount, align: 'end', sortable: true },
  ];
}

/** The menu of the more of each row. Delete goes last, as a destructive entry. */
export function rowActionsOf(texts: FinanceMessages): NphDropdownMenuEntry[] {
  return [
    { value: 'edit', text: texts.rowActions.edit, icon: 'pen' },
    { value: 'duplicate', text: texts.rowActions.duplicate, icon: 'files' },
    { type: 'separator' },
    { value: 'remove', text: texts.rowActions.remove, icon: 'trash', severity: 'destructive' },
  ];
}

export function rowsOf(transactions: readonly Transaction[], texts: FinanceMessages): NphDataTableRow[] {
  return transactions.map((transaction) => ({
    key: transaction.id,
    name: transaction.description,
    cells: {
      date: formatDay(transaction.date),
      description: { type: 'text', text: transaction.description, secondary: texts.kinds[transaction.kind] },
      category: texts.categories[transaction.category],
      account: texts.accounts[transaction.account],
      status: { type: 'badge', text: texts.statuses[transaction.status], severity: TRANSACTION_STATUS_SEVERITY[transaction.status] },
      amount: formatSignedAmount(transaction),
    },
  }));
}

/** One chip per filter on, `Field: value`. The key says which filter the X of the chip takes away. */
export function filterChipsOf(filter: TransactionFilter, texts: FinanceMessages): NphFilterBarFilter[] {
  const { filters: f } = texts;
  const chip = (field: string, value: string): string => fillMessage(f.chip, { field, value });
  const chips: NphFilterBarFilter[] = [];
  if (filter.kind !== 'all') chips.push({ key: 'kind', text: chip(f.kind, texts.kinds[filter.kind]) });
  if (filter.statuses.length > 0) chips.push({ key: 'statuses', text: chip(f.status, filter.statuses.map((status) => texts.statuses[status]).join(', ')) });
  if (filter.category !== 'all') chips.push({ key: 'category', text: chip(f.category, texts.categories[filter.category]) });
  return chips;
}

/** The filter without the one a chip named. */
export function withoutFilter(filter: TransactionFilter, key: string): TransactionFilter {
  switch (key) {
    case 'kind':
      return { ...filter, kind: 'all' };
    case 'statuses':
      return { ...filter, statuses: [] };
    case 'category':
      return { ...filter, category: 'all' };
    default:
      return filter;
  }
}

/** The categories the filter offers, every kind together. */
export const FILTER_CATEGORIES = TRANSACTION_CATEGORIES;
