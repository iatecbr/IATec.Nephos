<script setup lang="ts">
import { NphCard } from '@iatec/nephos-vue/nph-card';
import { NphNotification } from '@iatec/nephos-vue/nph-notification';
import { NphSkeleton } from '@iatec/nephos-vue/nph-skeleton';
import { computed, ref } from 'vue';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { useAsync } from '../../core/data/use-async';
import { useMessages } from '../../core/messages/use-messages';
import EmptyState from '../../shared/components/empty-state.vue';
import ErrorState from '../../shared/components/error-state.vue';
import PageHeader from '../../shared/components/page-header.vue';
import ActivityTimeline from './activity-timeline.vue';
import { createInMemorySource, type DashboardSource } from './dashboard-data';
import type { DashboardPeriod } from './dashboard.model';
import KpiCard from './kpi-card.vue';
import PeriodTabs from './period-tabs.vue';
import RevenueChart from './revenue-chart.vue';

/** The dashboard: the indicators, the revenue with the switch of period and the recent activity. A test gives its own `source`. */
const props = defineProps<{ readonly source?: DashboardSource }>();

const messages = useMessages();
const source = computed(() => props.source ?? createInMemorySource(SIMULATED_LATENCY));
const period = ref<DashboardPeriod>('30d');
const summary = useAsync(() => source.value.summary());
const revenue = useAsync(() => source.value.revenue(period.value));
const PLACEHOLDERS = [0, 1, 2, 3] as const;
const revenueFailed = computed(() => revenue.error.value !== undefined);
const isEmpty = computed(() => {
  const value = summary.value.value;
  return !value || (value.kpis.length === 0 && value.activities.length === 0);
});
</script>

<template>
  <PageHeader :heading="messages.navigation.dashboard" :description="messages.pages.dashboardDescription" />
  <section v-if="summary.loading.value && summary.value.value === undefined" class="loading" aria-busy="true" :aria-label="messages.dashboard.loading">
    <div class="kpis loading-kpis">
      <NphSkeleton v-for="placeholder in PLACEHOLDERS" :key="placeholder" shape="block" class="sparkline" />
    </div>
    <div class="panels">
      <NphSkeleton shape="block" class="plot" />
      <NphSkeleton shape="block" class="plot" />
    </div>
  </section>
  <ErrorState
    v-else-if="summary.error.value !== undefined"
    :heading="messages.states.errorHeading"
    :description="messages.states.errorDescription"
    :retry-text="messages.states.retry"
    @retry="summary.reload"
  />
  <EmptyState v-else-if="isEmpty" :heading="messages.dashboard.emptyHeading" :description="messages.dashboard.emptyDescription" />
  <template v-else-if="summary.value.value">
    <div class="kpis">
      <KpiCard v-for="kpi in summary.value.value.kpis" :key="kpi.id" :kpi="kpi" />
    </div>
    <div class="panels">
      <NphCard :heading="messages.dashboard.revenue.heading" :heading-level="2" :description="messages.dashboard.revenue.description">
        <PeriodTabs v-model="period" />
        <NphNotification
          v-if="revenueFailed"
          class="failed"
          severity="error"
          hide-close
          :heading="messages.dashboard.revenue.failedHeading"
          :description="messages.dashboard.revenue.failedDescription"
        />
        <RevenueChart :revenue="revenue.value.value" :loading="revenue.loading.value" :failed="revenueFailed" @retry="revenue.reload" />
      </NphCard>
      <NphCard :heading="messages.dashboard.activity.heading" :heading-level="2" :description="messages.dashboard.activity.description">
        <ActivityTimeline :activities="summary.value.value.activities" />
      </NphCard>
    </div>
  </template>
</template>

<style scoped>
.kpis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
  gap: var(--nph-space-stack);
  margin-block-end: var(--nph-space-section);
}
.loading {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-section);
}
.loading-kpis {
  margin-block-end: 0;
}
.panels {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
  gap: var(--nph-space-stack);
}
.sparkline {
  block-size: var(--nph-chart-sparkline-height);
}
.plot {
  block-size: var(--nph-chart-plot-height);
}
.failed {
  display: block;
  margin-block-end: var(--nph-space-stack);
}
</style>
