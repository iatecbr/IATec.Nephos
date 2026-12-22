<script setup lang="ts">
import { useNphDialog, useNphOpenDialogs, useNphToast } from '@iatec/nephos-vue';
import { computed, ref } from 'vue';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { useAsync } from '../../core/data/use-async';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { NphPageHeader } from '@iatec/nephos-vue/nph-page-header';
import OrderFormDialog, { type OrderFormDialogData } from './order-form-dialog.vue';
import { EMPTY_ORDER_FILTER, NO_ORDER_SORT, hasActiveFilter, type OrderFilter, type OrderSort } from './order-filter.model';
import type { Order, OrderDraft } from './order.model';
import { ORDERS_PAGE_SIZES, createInMemoryOrders, type OrdersSource } from './orders-data';
import OrdersFilters from './orders-filters.vue';
import OrdersTable, { type OrdersPaging } from './orders-table.vue';

/**
 * The orders, the listing of the screen recipes: the page header, the filter bar and the paginated table, with sorting, selection and paging, a dialog to create and edit, and a confirmation to move the selected
 * orders to the trash. Each result is a toast. A test gives its own `source`.
 */
const props = defineProps<{ readonly source?: OrdersSource }>();

const messages = useMessages();
const dialogs = useNphDialog();
const open = useNphOpenDialogs();
const toasts = useNphToast();
const table = ref<InstanceType<typeof OrdersTable> | null>(null);
const source = computed(() => props.source ?? createInMemoryOrders(SIMULATED_LATENCY));
const filter = ref<OrderFilter>(EMPTY_ORDER_FILTER);
const sort = ref<OrderSort>(NO_ORDER_SORT);
const paging = ref<OrdersPaging>({ page: 1, pageSize: ORDERS_PAGE_SIZES[0] ?? 10 });
const selected = ref<readonly string[]>([]);
const trashing = ref(false);
const list = useAsync(() => source.value.list({ filter: filter.value, sort: sort.value, page: paging.value.page, pageSize: paging.value.pageSize }));
const rows = computed(() => list.value.value?.rows ?? []);
const total = computed(() => list.value.value?.total ?? 0);

/** The code of the dialog and of the toast loads when the person reaches for the button, not when the click needs it. */
function preloadForm(): void {
  void dialogs.preload();
  void toasts.preload();
}

function notify(description: string, severity: 'success' | 'error'): void {
  /* A toast that cannot be shown never undoes what was done. */
  void toasts
    .create({ description, severity })
    .then((toast) => toast.present())
    .catch((error: unknown) => console.error(error));
}

async function saveOrder(draft: OrderDraft, order: Order | undefined): Promise<Order | undefined> {
  const { toasts: texts } = messages.orders;
  try {
    const saved = order === undefined ? await source.value.create(draft) : await source.value.update(order.id, draft);
    list.reload();
    notify(fillMessage(order ? texts.updated : texts.created, { number: saved.number }), 'success');
    return saved;
  } catch {
    notify(order ? texts.updateFailed : texts.createFailed, 'error');
    return undefined;
  }
}

/** Opens the form in a dialog, to create an order or, with `order`, to edit it. One dialog at a time. */
async function openForm(order?: Order): Promise<void> {
  if (open.value.length > 0) return;
  const { form } = messages.orders;
  const saving = { current: false };
  const data: OrderFormDialogData = { ...(order && { order }), saving, save: (draft) => saveOrder(draft, order) };
  const dialog = await dialogs.create<OrderFormDialogData, Order>({
    heading: order ? fillMessage(form.editHeading, { number: order.number }) : form.createHeading,
    description: order ? form.editDescription : form.createDescription,
    data,
    component: OrderFormDialog,
    /* Escape, the close button and the veil do not close it while the order is being saved. */
    canDismiss: () => !saving.current,
  });
  await dialog.present();
}

/** Moves the selected orders to the trash. The confirmation stays open and loading until the answer, then closes. */
async function trashSelected(): Promise<void> {
  if (selected.value.length === 0 || trashing.value) return;
  const { toasts: texts } = messages.orders;
  const ids = selected.value;
  trashing.value = true;
  try {
    await source.value.trash(ids);
    const lastPage = Math.max(1, Math.ceil((total.value - ids.length) / paging.value.pageSize));
    paging.value = { ...paging.value, page: Math.min(paging.value.page, lastPage) };
    selected.value = [];
    list.reload();
    notify(ids.length === 1 ? texts.trashedOne : fillMessage(texts.trashedMany, { count: String(ids.length) }), 'success');
  } catch {
    notify(texts.trashFailed, 'error');
  } finally {
    trashing.value = false;
    table.value?.closeConfirmation();
  }
}

function backToFirstPage(): void {
  paging.value = { ...paging.value, page: 1 };
}

function onFilterChange(next: OrderFilter): void {
  filter.value = next;
  backToFirstPage();
}

function onSortChange(next: OrderSort): void {
  sort.value = next;
  backToFirstPage();
}

function onPagingChange(next: OrdersPaging): void {
  paging.value = next.pageSize === paging.value.pageSize ? next : { page: 1, pageSize: next.pageSize };
}

function onEdit(id: string): void {
  const order = rows.value.find((candidate) => candidate.id === id);
  if (order) void openForm(order);
}

function onFilterClear(): void {
  filter.value = EMPTY_ORDER_FILTER;
  backToFirstPage();
}
</script>

<template>
  <div class="page">
    <NphPageHeader>
      {{ messages.navigation.orders }}
      <span slot="subtitle">{{ messages.pages.ordersDescription }}</span>
    </NphPageHeader>
    <OrdersFilters class="filters" :model-value="filter" :total="total" @update:model-value="onFilterChange" />
    <OrdersTable
      ref="table"
      :rows="rows"
      :total="total"
      :paging="paging"
      :page-sizes="ORDERS_PAGE_SIZES"
      :sort="sort"
      :selected="selected"
      :loading="list.loading.value"
      :filtered="hasActiveFilter(filter)"
      :trashing="trashing"
      :failed="list.error.value !== undefined"
      @create="openForm()"
      @create-intent="preloadForm"
      @edit="onEdit"
      @trash="trashSelected"
      @sort-change="onSortChange"
      @paging-change="onPagingChange"
      @selection-change="selected = $event"
      @filter-clear="onFilterClear"
      @retry="list.reload"
    />
  </div>
</template>

<style scoped>
/* The listing recipe: one column that stops at layout/max-app. The page header owns the space below it; the filter bar and the table are
 * two subjects, space/section apart. */
.page {
  max-inline-size: var(--nph-layout-max-app);
}
.filters {
  display: block;
  margin-block-end: var(--nph-space-section);
}
</style>
