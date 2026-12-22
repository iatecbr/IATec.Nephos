<script setup lang="ts">
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphPaginatedTable } from '@iatec/nephos-vue/nph-paginated-table';
import { NphPopconfirm } from '@iatec/nephos-vue/nph-popconfirm';
import { NphToolbar } from '@iatec/nephos-vue/nph-toolbar';
import type { NphDataTableColumn, NphDataTableRow } from '@iatec/nephos/nph-data-table';
import type { NphDropdownMenuEntry } from '@iatec/nephos/nph-dropdown-menu';
import { computed, nextTick, ref } from 'vue';
import { formatCurrency, formatFullDay } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { NO_ORDER_SORT, isOrderSortKey, type OrderSort } from './order-filter.model';
import { ORDER_STATUS_SEVERITY } from './order-status';
import type { Order } from './order.model';

/** Where the person is in the list: the page and how many orders it holds. */
export interface OrdersPaging {
  readonly page: number;
  readonly pageSize: number;
}

/**
 * The orders as a table, the block `nph-paginated-table`: sorting, selection, paging, the actions of a row and the load error. The data comes in already filtered, sorted and cut to the page;
 * the table says what the person chose and changes nothing by itself.
 */
const props = defineProps<{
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
}>();
const emit = defineEmits<{
  create: [];
  /** The person shows intent to create: the code of the dialog loads ahead of the click. */
  createIntent: [];
  edit: [id: string];
  /** The person confirmed moving the selected orders to the trash. */
  trash: [];
  sortChange: [sort: OrderSort];
  pagingChange: [paging: OrdersPaging];
  selectionChange: [selected: readonly string[]];
  filterClear: [];
  retry: [];
}>();

/** The id of the button that opens the confirmation: the popconfirm looks its trigger up by it. */
const TRASH_TRIGGER_ID = 'orders-trash-trigger';

const messages = useMessages();
const { table, columns: names, actions: actionTexts, trash } = messages.orders;
const confirmation = ref<InstanceType<typeof NphPopconfirm> | null>(null);
const createButton = ref<InstanceType<typeof NphButton> | null>(null);
const tableBlock = ref<InstanceType<typeof NphPaginatedTable> | null>(null);

defineExpose({
  /** Closes the confirmation: when the orders went away their button is already gone, and the focus goes to the create button. */
  async closeConfirmation(): Promise<void> {
    /* The button that opened the confirmation leaves with the bulk bar, and the focus inside the confirmation leaves with it, so the
     * confirmation has no focus to give back. Once the table has drawn the page bar again, after the next paint, the confirmation closes and
     * the focus goes to the create button, unless the person already moved it. */
    await nextTick();
    await (tableBlock.value?.$el as { updateComplete?: Promise<unknown> } | undefined)?.updateComplete;
    requestAnimationFrame(() => {
      if (confirmation.value) confirmation.value.$el.open = false;
      if (document.activeElement === null || document.activeElement === document.body) createButton.value?.$el.focus();
    });
  },
});

const actions: readonly NphDropdownMenuEntry[] = [{ value: 'edit', text: actionTexts.edit, icon: 'pen' }];
const columns: NphDataTableColumn[] = [
  { key: 'number', header: names.number, sortable: true },
  { key: 'customer', header: names.customer, sortable: true },
  { key: 'status', header: names.status, sortable: true },
  { key: 'total', header: names.total, align: 'end', sortable: true },
  { key: 'createdAt', header: names.createdAt, sortable: true },
];
const rows = computed<NphDataTableRow[]>(() =>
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
);
/* A property of a Lit element is compared by identity: a copy made on each render would make the table update on every keystroke of the
 * filters. The arrays are copied once per change. */
const selected = computed(() => [...props.selected]);
const pageSizes = computed(() => [...props.pageSizes]);
const trashHeading = computed(() => (props.selected.length === 1 ? trash.headingOne : fillMessage(trash.headingMany, { count: String(props.selected.length) })));

/** The confirmation stays open while the orders go: the page closes it with `closeConfirmation` when the answer is in. */
function onConfirm(event: Event): void {
  event.preventDefault();
  emit('trash');
}

function onCancel(event: Event): void {
  if (props.trashing && event.cancelable) event.preventDefault();
}

function onSortChange(detail: { readonly key: string; readonly direction: string }): void {
  if (isOrderSortKey(detail.key) && (detail.direction === 'ascending' || detail.direction === 'descending')) {
    emit('sortChange', { key: detail.key, direction: detail.direction });
  } else {
    emit('sortChange', NO_ORDER_SORT);
  }
}
</script>

<template>
  <NphPaginatedTable
    ref="tableBlock"
    selectable
    :label="table.label"
    :columns="columns"
    :rows="rows"
    :loading="loading"
    :sort-key="sort.key"
    :sort-direction="sort.direction"
    :selected="selected"
    :select-all-label="table.selectAll"
    :select-label="table.select"
    :selected-text="table.selected"
    :actions="actions"
    :actions-label="table.actions"
    :no-value-label="table.noValue"
    :empty-heading="filtered ? table.noResultsHeading : table.emptyHeading"
    :empty-description="filtered ? table.noResultsDescription : table.emptyDescription"
    :clear-label="filtered ? table.clearFilters : ''"
    :page="paging.page"
    :page-size="paging.pageSize"
    :page-sizes="pageSizes"
    :total-items="total"
    :pagination-label="table.pagination"
    :page-label="table.page"
    :first-label="table.first"
    :previous-label="table.previous"
    :next-label="table.next"
    :last-label="table.last"
    :position-text="table.position"
    :page-size-label="table.pageSize"
    :page-status-text="table.pageStatus"
    :sort-ascending-text="table.sortAscending"
    :sort-descending-text="table.sortDescending"
    :error-text="failed ? table.errorText : ''"
    :retry-label="messages.states.retry"
    @nph-sort-change="onSortChange($event.detail)"
    @nph-selection-change="emit('selectionChange', $event.detail.selected)"
    @nph-page-change="emit('pagingChange', { page: $event.detail.page, pageSize: $event.detail.pageSize ?? paging.pageSize })"
    @nph-row-action="$event.detail.action === 'edit' && emit('edit', $event.detail.row)"
    @nph-filter-clear="emit('filterClear')"
    @nph-action="emit('retry')"
  >
    <NphToolbar slot="toolbar" type="page" :label="table.toolbar">
      <NphButton
        id="orders-create"
        ref="createButton"
        slot="end"
        icon-start="plus"
        @click="emit('create')"
        @pointerenter="emit('createIntent')"
        @focus="emit('createIntent')"
      >
        {{ messages.orders.actions.create }}
      </NphButton>
    </NphToolbar>
    <NphToolbar v-if="selected.length > 0" slot="bulk" type="bulk" :label="table.bulkToolbar">
      <NphButton severity="secondary" emphasis="ghost" @click="emit('selectionChange', [])">{{ table.clearSelection }}</NphButton>
      <NphButton :id="TRASH_TRIGGER_ID" slot="end" severity="danger" emphasis="ghost" icon-start="trash">{{ messages.orders.actions.trash }}</NphButton>
    </NphToolbar>
  </NphPaginatedTable>
  <NphPopconfirm
    ref="confirmation"
    type="destructive"
    :for="TRASH_TRIGGER_ID"
    :heading="trashHeading"
    :description="trash.description"
    :confirm-label="trash.confirm"
    :cancel-label="trash.cancel"
    :return-focus-to="createButton?.$el"
    :loading="trashing"
    @nph-confirm="onConfirm"
    @nph-cancel="onCancel"
  />
</template>
