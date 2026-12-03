import { useNphDialog, useNphOpenDialogs, useNphToast } from '@iatec/nephos-react';
import { useCallback, useDeferredValue, useMemo, useRef, useState } from 'react';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { useAsync } from '../../core/data/use-async';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { ErrorState } from '../../shared/components/error-state';
import { PageHeader } from '../../shared/components/page-header';
import { OrderFormDialog, type OrderFormDialogData } from './order-form-dialog';
import { EMPTY_ORDER_FILTER, NO_ORDER_SORT, hasActiveFilter, type OrderFilter, type OrderSort } from './order-filter.model';
import type { Order, OrderDraft } from './order.model';
import { ORDERS_PAGE_SIZES, createInMemoryOrders, type OrdersSource } from './orders-data';
import { OrdersFilters } from './orders-filters';
import { OrdersTable, type OrdersPaging, type OrdersTableHandle } from './orders-table';

/**
 * The orders: a list with filters, sorting, selection and paging, a dialog to create and edit, and a confirmation to move the selected
 * orders to the trash. Each result is a toast. A test gives its own `source`.
 */
export default function OrdersList({ source: given }: { readonly source?: OrdersSource }) {
  const messages = useMessages();
  const dialogs = useNphDialog();
  const open = useNphOpenDialogs();
  const toasts = useNphToast();
  const table = useRef<OrdersTableHandle>(null);
  const source = useMemo(() => given ?? createInMemoryOrders(SIMULATED_LATENCY), [given]);
  const [filter, setFilter] = useState<OrderFilter>(EMPTY_ORDER_FILTER);
  const [sort, setSort] = useState<OrderSort>(NO_ORDER_SORT);
  const [paging, setPaging] = useState<OrdersPaging>({ page: 1, pageSize: ORDERS_PAGE_SIZES[0] ?? 10 });
  const [selected, setSelected] = useState<readonly string[]>([]);
  const [trashing, setTrashing] = useState(false);
  /* The search box stays on the typed text; the list asks for the deferred one, so typing is never behind a render of the table (rerender-use-deferred-value). */
  const deferredFilter = useDeferredValue(filter);
  const list = useAsync(
    () => source.list({ filter: deferredFilter, sort, page: paging.page, pageSize: paging.pageSize }),
    [source, deferredFilter, sort, paging.page, paging.pageSize],
  );
  const rows = list.value?.rows ?? [];
  const total = list.value?.total ?? 0;

  /** The code of the dialog and of the toast loads when the person reaches for the button, not when the click needs it (bundle-preload). */
  const preloadForm = useCallback(() => {
    void dialogs.preload();
    void toasts.preload();
  }, [dialogs, toasts]);

  const notify = useCallback(
    (description: string, severity: 'success' | 'error') => {
      /* A toast that cannot be shown never undoes what was done. */
      void toasts.create({ description, severity }).then((toast) => toast.present()).catch((error: unknown) => console.error(error));
    },
    [toasts],
  );

  const saveOrder = async (draft: OrderDraft, order: Order | undefined): Promise<Order | undefined> => {
    const { toasts: texts } = messages.orders;
    try {
      const saved = order === undefined ? await source.create(draft) : await source.update(order.id, draft);
      list.reload();
      notify(fillMessage(order ? texts.updated : texts.created, { number: saved.number }), 'success');
      return saved;
    } catch {
      notify(order ? texts.updateFailed : texts.createFailed, 'error');
      return undefined;
    }
  };

  /** Opens the form in a dialog, to create an order or, with `order`, to edit it. One dialog at a time. */
  const openForm = async (order?: Order): Promise<void> => {
    if (open.length > 0) return;
    const { form } = messages.orders;
    const saving = { current: false };
    const data: OrderFormDialogData = { ...(order && { order }), saving, save: (draft) => saveOrder(draft, order) };
    const dialog = await dialogs.create<OrderFormDialogData, Order>({
      heading: order ? fillMessage(form.editHeading, { number: order.number }) : form.createHeading,
      description: order ? form.editDescription : form.createDescription,
      data,
      render: () => <OrderFormDialog />,
      /* Escape, the close button and the veil do not close it while the order is being saved. */
      canDismiss: () => !saving.current,
    });
    await dialog.present();
  };

  /** Moves the selected orders to the trash. The confirmation stays open and loading until the answer, then closes. */
  const trashSelected = async (): Promise<void> => {
    if (selected.length === 0 || trashing) return;
    const { toasts: texts } = messages.orders;
    setTrashing(true);
    try {
      await source.trash(selected);
      const lastPage = Math.max(1, Math.ceil((total - selected.length) / paging.pageSize));
      setPaging((current) => ({ ...current, page: Math.min(current.page, lastPage) }));
      setSelected([]);
      list.reload();
      notify(selected.length === 1 ? texts.trashedOne : fillMessage(texts.trashedMany, { count: String(selected.length) }), 'success');
    } catch {
      notify(texts.trashFailed, 'error');
    } finally {
      setTrashing(false);
      table.current?.closeConfirmation();
    }
  };

  return (
    <div>
      <PageHeader heading={messages.navigation.orders} description={messages.pages.ordersDescription} />
      <div style={{ marginBlockEnd: 'var(--nph-space-stack)' }}>
        <OrdersFilters
          filter={filter}
          onFilterChange={(next) => {
            setFilter(next);
            setPaging((current) => ({ ...current, page: 1 }));
          }}
        />
      </div>
      {list.error !== undefined ? (
        <ErrorState heading={messages.states.errorHeading} description={messages.states.errorDescription} retryText={messages.states.retry} onRetry={list.reload} />
      ) : (
        <div aria-busy={list.loading}>
          <OrdersTable
            ref={table}
            rows={rows}
            total={total}
            paging={paging}
            pageSizes={ORDERS_PAGE_SIZES}
            sort={sort}
            selected={selected}
            loading={list.loading}
            filtered={hasActiveFilter(deferredFilter)}
            trashing={trashing}
            onCreate={() => void openForm()}
            onCreateIntent={preloadForm}
            onEdit={(id) => {
              const order = rows.find((candidate) => candidate.id === id);
              if (order) void openForm(order);
            }}
            onTrash={() => void trashSelected()}
            onSortChange={(next) => {
              setSort(next);
              setPaging((current) => ({ ...current, page: 1 }));
            }}
            onPagingChange={(next) => setPaging(next.pageSize === paging.pageSize ? next : { page: 1, pageSize: next.pageSize })}
            onSelectionChange={setSelected}
            onFilterClear={() => {
              setFilter(EMPTY_ORDER_FILTER);
              setPaging((current) => ({ ...current, page: 1 }));
            }}
          />
        </div>
      )}
    </div>
  );
}
