<script setup lang="ts">
import { NphChart } from '@iatec/nephos-vue/nph-chart';
import type { NphChartHighlight, NphChartSeries, NphChartState } from '@iatec/nephos/nph-chart';
import { computed } from 'vue';
import { formatChange, formatCurrencyWhole, formatDay, formatMonth } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import type { Revenue } from './dashboard.model';

/**
 * The revenue of the chosen period as an area chart with the total and its change above it. The page decides whether the data is loading or
 * failed; this component turns that and the data into the state of the chart, and passes the retry of the chart up.
 */
const props = defineProps<{ readonly revenue: Revenue | undefined; readonly loading: boolean; readonly failed: boolean }>();
const emit = defineEmits<{ retry: [] }>();

const messages = useMessages();
const labels = messages.dashboard.revenue;
const state = computed<NphChartState>(() => (props.failed ? 'error' : props.loading ? 'loading' : (props.revenue?.points.length ?? 0) === 0 ? 'empty' : 'default'));
const chart = computed(() => {
  const points = props.revenue?.points ?? [];
  const format = props.revenue?.granularity === 'month' ? formatMonth : formatDay;
  const total = points.reduce((sum, point) => sum + point.amount, 0);
  const previous = props.revenue?.previousTotal ?? 0;
  const change = previous === 0 ? 0 : total / previous - 1;
  const totalText = formatCurrencyWhole(total);
  const changeText = formatChange(change);
  const highlight: NphChartHighlight = {
    value: totalText,
    change: changeText,
    changeLabel: fillMessage(labels.changeSentence, { change: changeText }),
    direction: change > 0 ? 'up' : change < 0 ? 'down' : 'steady',
    sense: change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral',
    comparison: labels.comparison,
  };
  return {
    categories: points.map((point) => format(point.date)),
    series: [{ name: labels.seriesName, values: points.map((point) => point.amount) }] satisfies NphChartSeries[],
    highlight,
    summary: fillMessage(labels.summary, { period: props.revenue ? messages.dashboard.periods[props.revenue.period] : '', total: totalText, change: changeText }),
  };
});
</script>

<template>
  <NphChart
    type="area"
    locale="pt-BR"
    :state="state"
    :categories="chart.categories"
    :series="chart.series"
    :highlight="state === 'default' ? chart.highlight : null"
    :summary="chart.summary"
    :type-label="labels.typeLabel"
    :total-label="labels.totalLabel"
    :no-data-label="labels.noDataLabel"
    :no-value-label="labels.noValueLabel"
    :category-label="labels.categoryLabel"
    :value-label="labels.valueLabel"
    :difference-label="labels.differenceLabel"
    :view-table-label="labels.viewTableLabel"
    :view-chart-label="labels.viewChartLabel"
    :retry-label="labels.retryLabel"
    :error-message="labels.errorMessage"
    :loading-label="labels.loadingLabel"
    :empty-heading="labels.emptyHeading"
    :empty-description="labels.emptyDescription"
    @nph-retry="emit('retry')"
  />
</template>
