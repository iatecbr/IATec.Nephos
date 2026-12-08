<script setup lang="ts">
import { NphDatePicker } from '@iatec/nephos-vue/nph-date-picker';
import { NphInput } from '@iatec/nephos-vue/nph-input';
import { NphOption } from '@iatec/nephos-vue/nph-option';
import { NphSelect } from '@iatec/nephos-vue/nph-select';
import { useMessages } from '../../core/messages/use-messages';
import type { OrderFilter } from './order-filter.model';
import { ORDER_STATUSES, isOrderStatus } from './order.model';

/**
 * The filters of the list: the search, the state and the first day, a `v-model` of the whole filter. It says what the person chose; what to do
 * with the filter, such as going back to the first page, is the page's. Each control is bound by the `v-model` of its wrapper (P151 item 5).
 */
const filter = defineModel<OrderFilter>({ required: true });

const messages = useMessages();
const { filters } = messages.orders;

function setSearch(search: string | undefined): void {
  filter.value = { ...filter.value, search: search ?? '' };
}
function setStatus(status: string | undefined): void {
  filter.value = { ...filter.value, status: status !== undefined && isOrderStatus(status) ? status : 'all' };
}
function setFrom(from: string | undefined): void {
  filter.value = { ...filter.value, from: from ?? '' };
}
</script>

<template>
  <div class="filters" role="search" :aria-label="filters.label">
    <NphInput
      class="search"
      type="search"
      icon-start="magnifying-glass"
      :label="filters.search"
      :placeholder="filters.searchPlaceholder"
      :model-value="filter.search"
      @update:model-value="setSearch"
    />
    <NphSelect :label="filters.status" :model-value="filter.status" @update:model-value="setStatus">
      <NphOption value="all">{{ filters.statusAll }}</NphOption>
      <NphOption v-for="status in ORDER_STATUSES" :key="status" :value="status">{{ messages.orders.statuses[status] }}</NphOption>
    </NphSelect>
    <NphDatePicker :label="filters.from" :labels="messages.datePicker" :model-value="filter.from" @update:model-value="setFrom" />
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--nph-space-stack);
}
.search {
  flex: 1 1 16rem;
}
</style>
