<script setup lang="ts">
import { NphCheckbox } from '@iatec/nephos-vue/nph-checkbox';
import { NphFilterBar } from '@iatec/nephos-vue/nph-filter-bar';
import { NphOption } from '@iatec/nephos-vue/nph-option';
import { NphRadio } from '@iatec/nephos-vue/nph-radio';
import { NphSelect } from '@iatec/nephos-vue/nph-select';
import { computed, ref } from 'vue';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { FILTER_CATEGORIES, filterChipsOf, withoutFilter } from './finance-view';
import {
  EMPTY_TRANSACTION_FILTER,
  TRANSACTION_KINDS,
  TRANSACTION_STATUSES,
  activeFilterCount,
  isTransactionCategory,
  isTransactionKind,
  type TransactionFilter,
  type TransactionStatus,
} from './finance.model';

/**
 * The filters of the entries, the block `nph-filter-bar` in the toolbar of the table: the search applies while the person types; the kind,
 * the statuses and the category wait in the panel until Apply. Each applied filter is a chip.
 */
const filter = defineModel<TransactionFilter>({ required: true });
defineProps<{ readonly total: number }>();
const messages = useMessages();
const texts = messages.finance;
const f = texts.filters;

/** What the panel shows before Apply: a copy of the applied filter, put back on Cancel and when the panel opens. */
const pending = ref<TransactionFilter>(filter.value);
const chips = computed(() => filterChipsOf(filter.value, texts));

function discard(): void {
  pending.value = filter.value;
}

function setKind(value: string | undefined): void {
  pending.value = { ...pending.value, kind: value !== undefined && isTransactionKind(value) ? value : 'all' };
}

function setStatus(status: TransactionStatus, on: boolean): void {
  const others = pending.value.statuses.filter((candidate) => candidate !== status);
  pending.value = { ...pending.value, statuses: on ? [...others, status] : others };
}

function setCategory(value: string | undefined): void {
  pending.value = { ...pending.value, category: value !== undefined && isTransactionCategory(value) ? value : 'all' };
}

function onSearch(event: Event): void {
  const value = (event.currentTarget as HTMLElement & { value: string }).value;
  if (value !== filter.value.search) filter.value = { ...filter.value, search: value };
}

function apply(): void {
  filter.value = { ...pending.value, search: filter.value.search };
}

function remove(key: string): void {
  filter.value = withoutFilter(filter.value, key);
  discard();
}

function clear(): void {
  filter.value = { ...EMPTY_TRANSACTION_FILTER, search: filter.value.search };
  discard();
}
</script>

<template>
  <NphFilterBar
    :label="f.label"
    :search-label="f.search"
    :placeholder="f.placeholder"
    :value="filter.search"
    :filter-label="f.filter"
    :count="activeFilterCount(filter)"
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
      <legend class="legend">{{ f.kind }}</legend>
      <NphRadio :model-value="pending.kind" name="finance-filter-kind" value="all" :text="f.kindAll" @update:model-value="setKind" />
      <NphRadio
        v-for="kind in TRANSACTION_KINDS"
        :key="kind"
        :model-value="pending.kind"
        name="finance-filter-kind"
        :value="kind"
        :text="texts.kinds[kind]"
        @update:model-value="setKind"
      />
    </fieldset>
    <fieldset slot="filters" class="group">
      <legend class="legend">{{ f.status }}</legend>
      <NphCheckbox
        v-for="status in TRANSACTION_STATUSES"
        :key="status"
        :model-value="pending.statuses.includes(status)"
        :text="texts.statuses[status]"
        @update:model-value="setStatus(status, $event === true)"
      />
    </fieldset>
    <fieldset slot="filters" class="group">
      <legend class="legend">{{ f.category }}</legend>
      <NphSelect :label="f.category" :model-value="pending.category" @update:model-value="setCategory">
        <NphOption value="all">{{ f.categoryAll }}</NphOption>
        <NphOption v-for="category in FILTER_CATEGORIES" :key="category" :value="category">{{ texts.categories[category] }}</NphOption>
      </NphSelect>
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
