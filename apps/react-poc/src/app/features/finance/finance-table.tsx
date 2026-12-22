import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphPaginatedTable } from '@iatec/nephos-react/nph-paginated-table';
import { NphToolbar } from '@iatec/nephos-react/nph-toolbar';
import type { FinanceMessages } from '../../core/messages/messages';
import {
  DEFAULT_TRANSACTION_SORT,
  EMPTY_TRANSACTION_FILTER,
  isTransactionSortKey,
  type TransactionFilter,
} from './finance.model';
import type { useFinanceActions } from './use-finance-actions';
import type { FinanceQuery, useFinanceTableView } from './use-finance-query';
import { TransactionsFilters } from './transactions-filters';
/** The texts of the table that are only words, kept apart so the markup of the table shows what changes. */
function tableTextsOf(texts: FinanceMessages) {
  const table = texts.table;
  return {
    selectAllLabel: table.selectAll,
    selectLabel: table.select,
    selectedText: table.selected,
    actionsLabel: table.actions,
    noValueLabel: table.noValue,
    retryLabel: table.retry,
    paginationLabel: table.pagination,
    pageLabel: table.page,
    firstLabel: table.first,
    previousLabel: table.previous,
    nextLabel: table.next,
    lastLabel: table.last,
    positionText: table.position,
    pageSizeLabel: table.pageSize,
    pageStatusText: table.pageStatus,
    sortAscendingText: table.sortAscending,
    sortDescendingText: table.sortDescending,
  };
}
/** The empty state of the table: the first entry to create, or the filters to clear when they hide everything. */
function emptyTextsOf(texts: FinanceMessages, filtered: boolean) {
  const table = texts.table;
  return {
    emptyHeading: filtered ? table.noResultsHeading : table.emptyHeading,
    emptyDescription: filtered ? table.noResultsDescription : table.emptyDescription,
    clearLabel: filtered ? table.clearFilters : '',
  };
}
/** The filter bar of the toolbar; a new filter takes the table back to the first page. */
function FinanceFilters({ query, total }: { readonly query: FinanceQuery; readonly total: number }) {
  const { setFilter, setPage } = query;
  const change = (next: TransactionFilter): void => {
    setFilter(next);
    setPage(1);
  };
  return <TransactionsFilters filter={query.filter} total={total} onFilterChange={change} />;
}
/** The bulk toolbar, shown while rows are selected. */
function BulkToolbar({ texts, query, onMarkPaid }: { readonly texts: FinanceMessages; readonly query: FinanceQuery; readonly onMarkPaid: () => void }) {
  return (
    <NphToolbar slot="bulk" type="bulk" label={texts.table.bulkToolbar}>
      <NphButton severity="secondary" emphasis="ghost" onClick={() => query.setSelected([])}>
        {texts.table.clearSelection}
      </NphButton>
      <NphButton slot="end" severity="secondary" iconStart="check" onClick={onMarkPaid}>
        {texts.table.markPaid}
      </NphButton>
    </NphToolbar>
  );
}
export interface FinanceTableProps {
  readonly texts: FinanceMessages;
  readonly query: FinanceQuery;
  readonly view: ReturnType<typeof useFinanceTableView>;
  readonly actions: ReturnType<typeof useFinanceActions>;
  readonly onEdit: (id: string) => void;
}
/** The entries of the period in an `nph-paginated-table`, in the table slot of the dashboard, with the filter bar in its toolbar. */
export function FinanceTable({ texts, query, view, actions, onEdit }: FinanceTableProps) {
  const { sort, page, pageSize, selected, list, setSort, setPage, setPageSize, setSelected, setFilter } = query;
  return (
    <NphPaginatedTable
      slot="table"
      selectable
      label={texts.table.title}
      columns={view.columns}
      rows={view.rows}
      loading={list.loading}
      sortKey={sort.key}
      sortDirection={sort.direction}
      selected={view.selectedKeys}
      actions={view.actions}
      errorText={list.error !== undefined ? texts.table.errorText : ''}
      page={page}
      pageSize={pageSize}
      pageSizes={view.pageSizes}
      totalItems={view.total}
      {...tableTextsOf(texts)}
      {...emptyTextsOf(texts, view.filtered)}
      onNphSortChange={({ detail }) => {
        const direction = detail.direction;
        setSort(isTransactionSortKey(detail.key) && (direction === 'ascending' || direction === 'descending') ? { key: detail.key, direction } : DEFAULT_TRANSACTION_SORT);
        setPage(1);
      }}
      onNphPageChange={({ detail }) => {
        const size = detail.pageSize ?? pageSize;
        setPage(size === pageSize ? detail.page : 1);
        setPageSize(size);
      }}
      onNphSelectionChange={({ detail }) => setSelected(detail.selected)}
      onNphRowAction={({ detail }) => {
        if (detail.action === 'edit') onEdit(detail.row);
        else if (detail.action === 'duplicate') void actions.duplicate(detail.row);
        else if (detail.action === 'remove') void actions.remove(detail.row);
      }}
      onNphFilterClear={() => {
        setFilter({ ...EMPTY_TRANSACTION_FILTER });
        setPage(1);
      }}
      onNphAction={list.reload}
    >
      <FinanceFilters query={query} total={view.total} />
      {selected.length > 0 ? <BulkToolbar texts={texts} query={query} onMarkPaid={() => void actions.markSelectedPaid()} /> : null}
    </NphPaginatedTable>
  );
}
