<script setup lang="ts">
import { NphTabs } from '@iatec/nephos-vue/nph-tabs';
import type { NphTab } from '@iatec/nephos/nph-tabs';
import { useMessages } from '../../core/messages/use-messages';
import { DASHBOARD_PERIODS, type DashboardPeriod } from './dashboard.model';

/** The switch of the period of the revenue, a `v-model`. It only says which period the person chose: what to load is the page's. */
const period = defineModel<DashboardPeriod>({ required: true });

const messages = useMessages();
const tabs: NphTab[] = DASHBOARD_PERIODS.map((value) => ({ value, text: messages.dashboard.periods[value] }));

function onTabChange(event: CustomEvent<{ readonly value: string }>): void {
  const chosen = DASHBOARD_PERIODS.find((candidate) => candidate === event.detail.value);
  if (chosen) period.value = chosen;
}
</script>

<template>
  <NphTabs slot="action" :tabs="tabs" :value="period" :label="messages.dashboard.periods.label" @nph-tab-change="onTabChange" />
</template>
