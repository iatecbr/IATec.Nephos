<script setup lang="ts">
import { NphDatePicker } from '@iatec/nephos-vue/nph-date-picker';
import { NphFilterBar } from '@iatec/nephos-vue/nph-filter-bar';
import { NphRadio } from '@iatec/nephos-vue/nph-radio';
import type { NphFilterBarFilter } from '@iatec/nephos/nph-filter-bar';
import { computed, ref } from 'vue';
import { formatFullDay } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import type { OrderFilter } from './order-filter.model';
import { ORDER_STATUSES, isOrderStatus, type OrderStatus } from './order.model';

/**
 * The filters of the list, the block `nph-filter-bar`: the search applies while the person types, and the state and the first day wait in the
 * panel until Apply. Each applied filter is a chip the person can remove. It says what the person chose; what to do with the filter, such as
 * going back to the first page, is the page's.
 */
const filter = defineModel<OrderFilter>({ required: true });
defineProps<{ readonly total: number }>();
const messages = useMessages();
const { filters: f } = messages.orders;

/** What the panel shows before Apply: a copy of the applied filter, put back on Cancel. */
const pendingStatus = ref<OrderStatus | 'all'>(filter.value.status);
const pendingFrom = ref<string>(filter.value.from);

const count = computed(() => (filter.value.status === 'all' ? 0 : 1) + (filter.value.from === '' ? 0 : 1));
const chips = computed<NphFilterBarFilter[]>(() => {
  const list: NphFilterBarFilter[] = [];
  if (filter.value.status !== 'all') list.push({ key: 'status', text: fillMessage(f.chip, { field: f.status, value: messages.orders.statuses[filter.value.status] }) });
  if (filter.value.from !== '') list.push({ key: 'from', text: fillMessage(f.chip, { field: f.from, value: formatFullDay(filter.value.from) }) });
  return list;
});

function discard(): void {
  pendingStatus.value = filter.value.status;
  pendingFrom.value = filter.value.from;
}

function setPendingStatus(value: string | undefined): void {
  pendingStatus.value = value !== undefined && isOrderStatus(value) ? value : 'all';
}

function onSearch(event: Event): void {
  const value = (event.currentTarget as HTMLElement & { value: string }).value;
  if (value !== filter.value.search) filter.value = { ...filter.value, search: value };
}

function apply(): void {
  filter.value = { ...filter.value, status: pendingStatus.value, from: pendingFrom.value };
}

function remove(key: string): void {
  filter.value = key === 'status' ? { ...filter.value, status: 'all' } : { ...filter.value, from: '' };
  discard();
}

function clear(): void {
  filter.value = { ...filter.value, status: 'all', from: '' };
  discard();
}
</script>

<template>
  <NphFilterBar
    :label="f.label"
    :search-label="f.search"
    :placeholder="f.searchPlaceholder"
    :value="filter.search"
    :filter-label="f.filter"
    :count="count"
    :filters="chips"
    :panel-title="f.panelTitle"
    :panel-description="f.panelDescription"
    :close-label="f.close"
    :clear-label="f.clear"
    :cancel-label="f.cancel"
    :apply-label="f.apply"
    :applied-label="f.applied"
    :remove-label="f.remove"
    :removed-text="f.removed"
    :cleared-text="f.cleared"
    :result-text="total === 0 ? f.noResult : fillMessage(f.result, { count: String(total) })"
    @input="onSearch"
    @nph-filter-open-change="$event.detail.open && discard()"
    @nph-filter-apply="apply"
    @nph-filter-cancel="discard"
    @nph-filter-remove="remove($event.detail.key)"
    @nph-filter-clear="clear"
  >
    <fieldset slot="filters" class="group">
      <legend class="legend">{{ f.status }}</legend>
      <NphRadio :model-value="pendingStatus" name="orders-filter-status" value="all" :text="f.statusAll" @update:model-value="setPendingStatus" />
      <NphRadio
        v-for="status in ORDER_STATUSES"
        :key="status"
        :model-value="pendingStatus"
        name="orders-filter-status"
        :value="status"
        :text="messages.orders.statuses[status]"
        @update:model-value="setPendingStatus"
      />
    </fieldset>
    <fieldset slot="filters" class="group">
      <legend class="legend">{{ f.from }}</legend>
      <NphDatePicker :model-value="pendingFrom" :label="f.from" :labels="messages.datePicker" @update:model-value="pendingFrom = $event ?? ''" />
    </fieldset>
  </NphFilterBar>
</template>

<style scoped>
.group {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-stack-snug);
  min-inline-size: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.legend {
  margin-block-end: var(--nph-space-stack-tight);
  padding: 0;
  font-family: var(--nph-text-label-md-strong-font-family);
  font-size: var(--nph-text-label-md-strong-font-size);
  font-weight: var(--nph-text-label-md-strong-font-weight);
  line-height: var(--nph-text-label-md-strong-line-height);
  color: var(--nph-color-foreground);
}
</style>
