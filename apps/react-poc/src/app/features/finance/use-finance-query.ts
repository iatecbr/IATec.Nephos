import { useMemo, useState } from 'react';
import { useAsync, type AsyncState } from '../../core/data/use-async';
import { fillMessage, type FinanceMessages } from '../../core/messages/messages';
import { FINANCE_PAGE_SIZES, type FinanceSource } from './finance-data';
import { chartsOf, columnsOf, formatTime, indicatorsOf, periodsOf, rowActionsOf, rowsOf } from './finance-view';
import {
  DEFAULT_TRANSACTION_SORT,
  EMPTY_TRANSACTION_FILTER,
  hasActiveTransactionFilter,
  type FinancePeriod,
  type FinanceSummary,
  type TransactionFilter,
  type TransactionSort,
} from './finance.model';
/** What the page asks of the data: the period, the filter, the sort, the page and the selection, and the two reads they drive. */
export function useFinanceQuery(source: FinanceSource) {
  /* The quarter has pages to turn; the month of the data fits in one. */
  const [period, setPeriod] = useState<FinancePeriod>('quarter');
  const [filter, setFilter] = useState<TransactionFilter>(EMPTY_TRANSACTION_FILTER);
  const [sort, setSort] = useState<TransactionSort>(DEFAULT_TRANSACTION_SORT);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(FINANCE_PAGE_SIZES[0]);
  const [selected, setSelected] = useState<readonly string[]>([]);
  const summary = useAsync(() => source.summary(period), [source, period]);
  const list = useAsync(() => source.list({ period, filter, sort, page, pageSize }), [source, period, filter, sort, page, pageSize]);
  const refresh = (): void => {
    list.reload();
    summary.reload();
  };
  return { period, setPeriod, filter, setFilter, sort, setSort, page, setPage, pageSize, setPageSize, selected, setSelected, summary, list, refresh };
}
/** The state of the page, as `useFinanceQuery` gives it. */
export type FinanceQuery = ReturnType<typeof useFinanceQuery>;
/** What the dashboard shows of the summary: the cards wait only for a new period, and keep the last numbers while one is read again. */
export function useFinanceSummaryView(summary: AsyncState<FinanceSummary>, period: FinancePeriod, texts: FinanceMessages) {
  const current = summary.value?.period === period ? summary.value : undefined;
  const failed = summary.error !== undefined;
  const indicators = useMemo(() => indicatorsOf(current, texts, failed), [current, texts, failed]);
  const charts = useMemo(() => chartsOf(current, texts, failed), [current, texts, failed]);
  const updatedText = current ? fillMessage(texts.updated, { time: formatTime(current.updatedAt) }) : '';
  const periods = useMemo(() => periodsOf(texts), [texts]);
  return { indicators, charts, updatedText, periods };
}
/** What the table shows: the columns, the row actions and the rows of the page, each kept by identity for the elements that compare them. */
export function useFinanceTableView(query: FinanceQuery, texts: FinanceMessages) {
  const value = query.list.value;
  const columns = useMemo(() => columnsOf(texts), [texts]);
  const actions = useMemo(() => rowActionsOf(texts), [texts]);
  const pageSizes = useMemo(() => [...FINANCE_PAGE_SIZES], []);
  const rows = useMemo(() => rowsOf(value?.rows ?? [], texts), [value, texts]);
  const selectedKeys = useMemo(() => [...query.selected], [query.selected]);
  const total = value?.total ?? 0;
  return { columns, actions, pageSizes, rows, selectedKeys, total, filtered: hasActiveTransactionFilter(query.filter) };
}
