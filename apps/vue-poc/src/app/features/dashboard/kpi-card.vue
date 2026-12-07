<script setup lang="ts">
import { NphBadge } from '@iatec/nephos-vue/nph-badge';
import { NphCard } from '@iatec/nephos-vue/nph-card';
import { NphProgress } from '@iatec/nephos-vue/nph-progress';
import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';
import { computed } from 'vue';
import { formatChange, formatCurrencyWhole, formatNumber, formatPercent, formatPercentWhole } from '../../core/format';
import { useMessages } from '../../core/messages/use-messages';
import type { Kpi } from './dashboard.model';

/** One indicator: its name, its value, how much it changed and how far it is from the goal. */
const props = defineProps<{ readonly kpi: Kpi }>();

const messages = useMessages();
const severity = computed<NphBadgeSeverity>(() => (props.kpi.change > 0 ? 'success' : props.kpi.change < 0 ? 'danger' : 'secondary'));
const valueText = computed(() => {
  switch (props.kpi.format) {
    case 'currency':
      return formatCurrencyWhole(props.kpi.value);
    case 'percent':
      return formatPercent(props.kpi.value);
    case 'number':
      return formatNumber(props.kpi.value);
  }
});
</script>

<template>
  <NphCard :heading="messages.dashboard.kpis[kpi.id]" :heading-level="2" :description="messages.dashboard.comparison" density="compact">
    <NphBadge slot="status" emphasis="light" :severity="severity" :text="formatChange(kpi.change)" />
    <p class="value">{{ valueText }}</p>
    <NphProgress size="sm" :value="Math.round(kpi.goal * 100)" :label="messages.dashboard.goalLabel" :value-text="formatPercentWhole(kpi.goal)" />
  </NphCard>
</template>

<style scoped>
.value {
  margin: 0 0 var(--nph-space-stack);
  font-size: var(--nph-text-heading-lg-font-size);
  line-height: var(--nph-text-heading-lg-line-height);
  font-weight: var(--nph-text-heading-lg-font-weight);
}
</style>
