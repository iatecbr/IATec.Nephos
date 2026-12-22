<script setup lang="ts">
import { useNphToast } from '@iatec/nephos-vue';
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphDashboardWithCardsAndCharts } from '@iatec/nephos-vue/nph-dashboard-with-cards-and-charts';
import { NphPageHeader } from '@iatec/nephos-vue/nph-page-header';
import { NphPaginatedTable } from '@iatec/nephos-vue/nph-paginated-table';
import { NphToolbar } from '@iatec/nephos-vue/nph-toolbar';
import type { NphDashboardRetryDetail } from '@iatec/nephos/nph-dashboard-with-cards-and-charts';
import type { NphEditPanelState } from '@iatec/nephos/nph-edit-panel';
import { computed, ref } from 'vue';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { useAsync } from '../../core/data/use-async';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { FINANCE_PAGE_SIZES, createInMemoryFinance, type FinanceSource } from './finance-data';
import { EMPTY_TRANSACTION_FORM, draftOf, formOf, type TransactionForm } from './finance-form';
import { chartsOf, columnsOf, formatTime, indicatorsOf, periodsOf, rowActionsOf, rowsOf } from './finance-view';
import {
  DEFAULT_TRANSACTION_SORT,
  EMPTY_TRANSACTION_FILTER,
  hasActiveTransactionFilter,
  isFinancePeriod,
  isTransactionSortKey,
  type FinancePeriod,
  type Transaction,
  type TransactionFilter,
  type TransactionSort,
} from './finance.model';
import TransactionPanel from './transaction-panel.vue';
import TransactionsFilters from './transactions-filters.vue';

/**
 * The finance page, the block `nph-dashboard-with-cards-and-charts`: the period of the page, four indicators, three charts and, in its table
 * slot, the entries of the period in an `nph-paginated-table` with the `nph-filter-bar` in its toolbar. An entry is created and edited in an
 * `nph-edit-panel` over the table; a deleted entry can come back from the toast. A test gives its own `source`.
 */
const props = defineProps<{ readonly source?: FinanceSource }>();
const messages = useMessages();
const texts = messages.finance;
const toasts = useNphToast();
const source = computed(() => props.source ?? createInMemoryFinance(SIMULATED_LATENCY, texts.seed));

/* The quarter has pages to turn; the month of the data fits in one. */
const period = ref<FinancePeriod>('quarter');
const filter = ref<TransactionFilter>(EMPTY_TRANSACTION_FILTER);
const sort = ref<TransactionSort>(DEFAULT_TRANSACTION_SORT);
const page = ref(1);
const pageSize = ref<number>(FINANCE_PAGE_SIZES[0]);
const selected = ref<readonly string[]>([]);

const summary = useAsync(() => source.value.summary(period.value));
const list = useAsync(() =>
  source.value.list({ period: period.value, filter: filter.value, sort: sort.value, page: page.value, pageSize: pageSize.value }),
);

/* The cards wait only for a new period. After a change of an entry the numbers are read again behind the cards, which keep the last ones. */
const current = computed(() => (summary.value.value?.period === period.value ? summary.value.value : undefined));
const failed = computed(() => summary.error.value !== undefined);
const indicators = computed(() => indicatorsOf(current.value, texts, failed.value));
const charts = computed(() => chartsOf(current.value, texts, failed.value));
const updatedText = computed(() => (current.value ? fillMessage(texts.updated, { time: formatTime(current.value.updatedAt) }) : ''));
const periods = periodsOf(texts);
const columns = columnsOf(texts);
const actions = rowActionsOf(texts);
const pageSizes = [...FINANCE_PAGE_SIZES];
const rows = computed(() => rowsOf(list.value.value?.rows ?? [], texts));
const total = computed(() => list.value.value?.total ?? 0);
const filtered = computed(() => hasActiveTransactionFilter(filter.value));
const selectedKeys = computed(() => [...selected.value]);

/* The panel: open on a new entry or on one read again, with the state the page sets. */
const panelOpen = ref(false);
const editingId = ref<string | null>(null);
const panelForm = ref<TransactionForm | undefined>();
const panelState = ref<NphEditPanelState>('rest');
const panelLoadFailed = ref(false);
const panelOverdue = ref(false);

async function showToast(description: string, severity: 'success' | 'error' | 'info', undo?: () => Promise<void>): Promise<void> {
  /* A toast that cannot be shown never undoes what was done. */
  try {
    const toast = await toasts.create({ description, severity, ...(undo && { action: { text: texts.toasts.undo, handler: undo } }) });
    await toast.present();
  } catch (error: unknown) {
    console.error(error);
  }
}

function notify(description: string, severity: 'success' | 'error' | 'info', undo?: () => Promise<void>): void {
  void showToast(description, severity, undo);
}

function refresh(): void {
  list.reload();
  summary.reload();
}

function onPeriodChange(value: string): void {
  if (!isFinancePeriod(value) || value === period.value) return;
  period.value = value;
  page.value = 1;
  selected.value = [];
}

function onRetry(detail: NphDashboardRetryDetail): void {
  /* Every card comes from one read, so Try again on one card reads them all. */
  if (detail.kind === 'indicator' || detail.kind === 'chart') summary.reload();
}

function onFilterChange(next: TransactionFilter): void {
  filter.value = next;
  page.value = 1;
}

function onSortChange(detail: { readonly key: string; readonly direction: string }): void {
  sort.value =
    isTransactionSortKey(detail.key) && (detail.direction === 'ascending' || detail.direction === 'descending')
      ? { key: detail.key, direction: detail.direction }
      : DEFAULT_TRANSACTION_SORT;
  page.value = 1;
}

function onPageChange(detail: { readonly page: number; readonly pageSize: number | null }): void {
  const size = detail.pageSize ?? pageSize.value;
  page.value = size === pageSize.value ? detail.page : 1;
  pageSize.value = size;
}

function openCreate(): void {
  editingId.value = null;
  panelForm.value = { ...EMPTY_TRANSACTION_FORM };
  panelState.value = 'rest';
  panelLoadFailed.value = false;
  panelOverdue.value = false;
  panelOpen.value = true;
}

async function loadEntry(id: string): Promise<void> {
  panelForm.value = undefined;
  panelLoadFailed.value = false;
  try {
    const transaction = await source.value.get(id);
    if (editingId.value !== id) return;
    panelForm.value = formOf(transaction);
    panelOverdue.value = transaction.status === 'overdue';
  } catch {
    if (editingId.value === id) panelLoadFailed.value = true;
  }
}

function openEdit(id: string): void {
  editingId.value = id;
  panelState.value = 'rest';
  panelOverdue.value = false;
  panelOpen.value = true;
  void loadEntry(id);
}

function closePanel(): void {
  panelOpen.value = false;
  editingId.value = null;
}

async function save(form: TransactionForm): Promise<void> {
  const id = editingId.value;
  panelState.value = 'saving';
  try {
    if (id === null) await source.value.create(draftOf(form));
    else await source.value.update(id, draftOf(form));
    panelState.value = 'rest';
    closePanel();
    refresh();
    notify(id === null ? texts.toasts.created : texts.toasts.updated, 'success');
  } catch {
    /* The fields stay as they are and the panel shows the error at the top of its body. */
    panelState.value = 'save-error';
  }
}

async function remove(id: string): Promise<void> {
  try {
    const removed: Transaction = await source.value.remove(id);
    selected.value = selected.value.filter((key) => key !== id);
    refresh();
    notify(fillMessage(texts.toasts.removed, { description: removed.description }), 'success', async () => {
      await source.value.restore(removed);
      refresh();
      notify(texts.toasts.restored, 'info');
    });
  } catch {
    notify(texts.toasts.failed, 'error');
  }
}

function removeFromPanel(): void {
  const id = editingId.value;
  closePanel();
  if (id !== null) void remove(id);
}

async function duplicate(id: string): Promise<void> {
  try {
    const original = await source.value.get(id);
    await source.value.create(draftOf({ ...formOf(original), paid: false }));
    refresh();
    notify(texts.toasts.duplicated, 'success');
  } catch {
    notify(texts.toasts.failed, 'error');
  }
}

function onRowAction(detail: { readonly row: string; readonly action: string }): void {
  if (detail.action === 'edit') openEdit(detail.row);
  else if (detail.action === 'duplicate') void duplicate(detail.row);
  else if (detail.action === 'remove') void remove(detail.row);
}

async function markSelectedPaid(): Promise<void> {
  const ids = selected.value;
  if (ids.length === 0) return;
  try {
    const changed = await source.value.markPaid(ids);
    selected.value = [];
    refresh();
    notify(changed === 0 ? texts.toasts.nothingToPay : fillMessage(texts.toasts.markedPaid, { count: String(changed) }), changed === 0 ? 'info' : 'success');
  } catch {
    notify(texts.toasts.failed, 'error');
  }
}
</script>

<template>
  <NphDashboardWithCardsAndCharts
    class="finance"
    locale="pt-BR"
    :periods="periods"
    :period="period"
    :period-label="texts.periods.label"
    :updated-text="updatedText"
    :indicators="indicators"
    :charts="charts"
    :chart-texts="texts.chartTexts"
    :indicators-label="texts.indicatorsLabel"
    :charts-label="texts.chartsLabel"
    :loading-label="texts.loading"
    :error-text="texts.errorText"
    :retry-label="texts.retry"
    :table-title="texts.table.title"
    :table-description="texts.table.description"
    @nph-period-change="onPeriodChange($event.detail.value)"
    @nph-retry="onRetry($event.detail)"
  >
    <NphPageHeader slot="header">
      {{ messages.navigation.finance }}
      <span slot="subtitle">{{ messages.pages.financeDescription }}</span>
      <NphButton slot="actions" severity="secondary" emphasis="ghost" icon-start="download" @click="notify(texts.toasts.exported, 'info')">
        {{ texts.export }}
      </NphButton>
      <NphButton slot="actions" icon-start="plus" @click="openCreate">{{ texts.create }}</NphButton>
    </NphPageHeader>
    <NphPaginatedTable
      slot="table"
      selectable
      :label="texts.table.title"
      :columns="columns"
      :rows="rows"
      :loading="list.loading.value"
      :sort-key="sort.key"
      :sort-direction="sort.direction"
      :selected="selectedKeys"
      :select-all-label="texts.table.selectAll"
      :select-label="texts.table.select"
      :selected-text="texts.table.selected"
      :actions="actions"
      :actions-label="texts.table.actions"
      :no-value-label="texts.table.noValue"
      :empty-heading="filtered ? texts.table.noResultsHeading : texts.table.emptyHeading"
      :empty-description="filtered ? texts.table.noResultsDescription : texts.table.emptyDescription"
      :clear-label="filtered ? texts.table.clearFilters : ''"
      :error-text="list.error.value !== undefined ? texts.table.errorText : ''"
      :retry-label="texts.table.retry"
      :page="page"
      :page-size="pageSize"
      :page-sizes="pageSizes"
      :total-items="total"
      :pagination-label="texts.table.pagination"
      :page-label="texts.table.page"
      :first-label="texts.table.first"
      :previous-label="texts.table.previous"
      :next-label="texts.table.next"
      :last-label="texts.table.last"
      :position-text="texts.table.position"
      :page-size-label="texts.table.pageSize"
      :page-status-text="texts.table.pageStatus"
      :sort-ascending-text="texts.table.sortAscending"
      :sort-descending-text="texts.table.sortDescending"
      @nph-sort-change="onSortChange($event.detail)"
      @nph-page-change="onPageChange($event.detail)"
      @nph-selection-change="selected = $event.detail.selected"
      @nph-row-action="onRowAction($event.detail)"
      @nph-filter-clear="onFilterChange({ ...EMPTY_TRANSACTION_FILTER })"
      @nph-action="list.reload"
    >
      <TransactionsFilters slot="toolbar" :model-value="filter" :total="total" @update:model-value="onFilterChange" />
      <NphToolbar v-if="selected.length > 0" slot="bulk" type="bulk" :label="texts.table.bulkToolbar">
        <NphButton severity="secondary" emphasis="ghost" @click="selected = []">{{ texts.table.clearSelection }}</NphButton>
        <NphButton slot="end" severity="secondary" icon-start="check" @click="markSelectedPaid">{{ texts.table.markPaid }}</NphButton>
      </NphToolbar>
    </NphPaginatedTable>
  </NphDashboardWithCardsAndCharts>
  <TransactionPanel
    :open="panelOpen"
    :editing="editingId !== null"
    :initial="panelForm"
    :state="panelState"
    :load-failed="panelLoadFailed"
    :overdue="panelOverdue"
    @save="save"
    @close="closePanel"
    @remove="removeFromPanel"
    @retry="editingId !== null && loadEntry(editingId)"
  />
</template>

<style scoped>
/* The block measures its own width, so it gets the width of the content column up to layout/max-app. */
.finance {
  display: block;
  max-inline-size: var(--nph-layout-max-app);
}
</style>
