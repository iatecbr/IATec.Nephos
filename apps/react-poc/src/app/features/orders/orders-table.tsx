import { NphButton, type NphButtonElement } from '@iatec/nephos-react/nph-button';
import { NphPaginatedTable } from '@iatec/nephos-react/nph-paginated-table';
import { NphPopconfirm, type NphPopconfirmElement } from '@iatec/nephos-react/nph-popconfirm';
import { NphToolbar } from '@iatec/nephos-react/nph-toolbar';
import type { NphDataTableColumn, NphDataTableRow } from '@iatec/nephos/nph-data-table';
import type { NphDropdownMenuEntry } from '@iatec/nephos/nph-dropdown-menu';
import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { formatCurrency, formatFullDay } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { NO_ORDER_SORT, isOrderSortKey, type OrderSort } from './order-filter.model';
import type { Order } from './order.model';
import { ORDER_STATUS_SEVERITY } from './order-status-badge';

/** Where the person is in the list: the page and how many orders it holds. */
export interface OrdersPaging {
  readonly page: number;
  readonly pageSize: number;
}

export interface OrdersTableProps {
  readonly rows: readonly Order[];
  readonly total: number;
  readonly paging: OrdersPaging;
  readonly pageSizes: readonly number[];
  readonly sort: OrderSort;
  readonly selected: readonly string[];
  /** A page is on its way: the cells show a skeleton. */
  readonly loading: boolean;
  /** A filter is on, so an empty list means "no result" and offers to clear the filters. */
  readonly filtered: boolean;
  /** The orders are going to the trash: the confirmation stays open and its button loads until the page calls `closeConfirmation`. */
  readonly trashing: boolean;
  /** The page could not be read: the table keeps its header and shows the error with Try again under it. */
  readonly failed: boolean;
  readonly onCreate: () => void;
  /** The person shows intent to create: the code of the dialog loads ahead of the click. */
  readonly onCreateIntent: () => void;
  readonly onEdit: (id: string) => void;
  /** The person confirmed moving the selected orders to the trash. */
  readonly onTrash: () => void;
  readonly onSortChange: (sort: OrderSort) => void;
  readonly onPagingChange: (paging: OrdersPaging) => void;
  readonly onSelectionChange: (selected: readonly string[]) => void;
  readonly onFilterClear: () => void;
  readonly onRetry: () => void;
}

export interface OrdersTableHandle {
  /** Closes the confirmation: when the orders went away their button is already gone, and the focus goes to `returnFocusTo`. */
  closeConfirmation(): void;
}

/** The id of the button that opens the confirmation: the popconfirm looks its trigger up by it. */
const TRASH_TRIGGER_ID = 'orders-trash-trigger';

/**
 * The orders as a table, the block `nph-paginated-table`: sorting, selection, paging and the actions of a row and the load error. The data comes in already filtered, sorted and cut to the page;
 * the table says what the person chose and changes nothing by itself.
 */
export const OrdersTable = forwardRef<OrdersTableHandle, OrdersTableProps>(function OrdersTable(props, ref) {
  const messages = useMessages();
  const { table, columns: names, actions: actionTexts, trash } = messages.orders;
  const confirmation = useRef<NphPopconfirmElement>(null);
  const createButton = useRef<NphButtonElement>(null);
  useImperativeHandle(ref, () => ({
    closeConfirmation: () => {
      /* The button that opened the confirmation leaves with the bulk bar, and the focus inside the confirmation leaves with it, so the
       * confirmation has no focus to give back. After the next paint, when the table has drawn the page bar again, the confirmation closes and
       * the focus goes to the create button, unless the person already moved it. */
      requestAnimationFrame(() => {
        if (confirmation.current) confirmation.current.open = false;
        if (document.activeElement === null || document.activeElement === document.body) createButton.current?.focus();
      });
    },
  }));

  const actions = useMemo<readonly NphDropdownMenuEntry[]>(() => [{ value: 'edit', text: actionTexts.edit, icon: 'pen' }], [actionTexts]);
  const columns = useMemo<NphDataTableColumn[]>(
    () => [
      { key: 'number', header: names.number, sortable: true },
      { key: 'customer', header: names.customer, sortable: true },
      { key: 'status', header: names.status, sortable: true },
      { key: 'total', header: names.total, align: 'end', sortable: true },
      { key: 'createdAt', header: names.createdAt, sortable: true },
    ],
    [names],
  );
  const rows = useMemo<NphDataTableRow[]>(
    () =>
      props.rows.map((order) => ({
        key: order.id,
        name: order.customer,
        cells: {
          number: order.number,
          customer: order.customer,
          status: { type: 'badge', text: messages.orders.statuses[order.status], severity: ORDER_STATUS_SEVERITY[order.status] },
          total: formatCurrency(order.total),
          createdAt: formatFullDay(order.createdAt),
        },
      })),
    [props.rows, messages],
  );
  /* A property of a Lit element is compared by identity: `[...props.selected]` on each render would make the table update on every keystroke of the
   * filters. The arrays are copied once per change (rerender-memo-with-default-value). */
  const selected = useMemo(() => [...props.selected], [props.selected]);
  const pageSizes = useMemo(() => [...props.pageSizes], [props.pageSizes]);
  const count = props.selected.length;
  const trashHeading = count === 1 ? trash.headingOne : fillMessage(trash.headingMany, { count: String(count) });
  const filtered = props.filtered;

  return (
    <>
      <NphPaginatedTable
        selectable
        label={table.label}
        columns={columns}
        rows={rows}
        loading={props.loading}
        sortKey={props.sort.key}
        sortDirection={props.sort.direction}
        selected={selected}
        selectAllLabel={table.selectAll}
        selectLabel={table.select}
        selectedText={table.selected}
        actions={actions}
        actionsLabel={table.actions}
        noValueLabel={table.noValue}
        emptyHeading={filtered ? table.noResultsHeading : table.emptyHeading}
        emptyDescription={filtered ? table.noResultsDescription : table.emptyDescription}
        clearLabel={filtered ? table.clearFilters : ''}
        page={props.paging.page}
        pageSize={props.paging.pageSize}
        pageSizes={pageSizes}
        totalItems={props.total}
        paginationLabel={table.pagination}
        pageLabel={table.page}
        firstLabel={table.first}
        previousLabel={table.previous}
        nextLabel={table.next}
        lastLabel={table.last}
        positionText={table.position}
        pageSizeLabel={table.pageSize}
        pageStatusText={table.pageStatus}
        sortAscendingText={table.sortAscending}
        sortDescendingText={table.sortDescending}
        errorText={props.failed ? table.errorText : ''}
        retryLabel={messages.states.retry}
        onNphSortChange={({ detail }) => {
          if (isOrderSortKey(detail.key) && (detail.direction === 'ascending' || detail.direction === 'descending')) {
            props.onSortChange({ key: detail.key, direction: detail.direction });
          } else {
            props.onSortChange(NO_ORDER_SORT);
          }
        }}
        onNphSelectionChange={({ detail }) => props.onSelectionChange(detail.selected)}
        onNphPageChange={({ detail }) => props.onPagingChange({ page: detail.page, pageSize: detail.pageSize ?? props.paging.pageSize })}
        onNphRowAction={({ detail }) => {
          if (detail.action === 'edit') props.onEdit(detail.row);
        }}
        onNphFilterClear={props.onFilterClear}
        onNphAction={props.onRetry}
      >
        <NphToolbar slot="toolbar" type="page" label={table.toolbar}>
          <NphButton ref={createButton} slot="end" id="orders-create" iconStart="plus" onClick={props.onCreate} onPointerEnter={props.onCreateIntent} onFocus={props.onCreateIntent}>{messages.orders.actions.create}</NphButton>
        </NphToolbar>
        {count > 0 ? (
          <NphToolbar slot="bulk" type="bulk" label={table.bulkToolbar}>
            <NphButton severity="secondary" emphasis="ghost" onClick={() => props.onSelectionChange([])}>{table.clearSelection}</NphButton>
            <NphButton slot="end" severity="danger" emphasis="ghost" iconStart="trash" id={TRASH_TRIGGER_ID}>{messages.orders.actions.trash}</NphButton>
          </NphToolbar>
        ) : null}
      </NphPaginatedTable>
      <NphPopconfirm
        ref={confirmation}
        type="destructive"
        for={TRASH_TRIGGER_ID}
        heading={trashHeading}
        description={trash.description}
        confirmLabel={trash.confirm}
        cancelLabel={trash.cancel}
        returnFocusTo={createButton.current}
        loading={props.trashing}
        onNphConfirm={(event) => {
          /* The confirmation stays open while the orders go: the page closes it with `closeConfirmation` when the answer is in. */
          event.preventDefault();
          props.onTrash();
        }}
        onNphCancel={(event) => {
          if (props.trashing && event.cancelable) event.preventDefault();
        }}
      />
    </>
  );
});
