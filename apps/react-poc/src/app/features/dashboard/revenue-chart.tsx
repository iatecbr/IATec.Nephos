import { NphChart } from '@iatec/nephos-react/nph-chart';
import type { NphChartHighlight, NphChartSeries, NphChartState } from '@iatec/nephos/nph-chart';
import { useMemo } from 'react';
import { formatChange, formatCurrencyWhole, formatDay, formatMonth } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import type { Revenue } from './dashboard.model';

/**
 * The revenue of the chosen period as an area chart with the total and its change above it. The page decides whether the data is loading or
 * failed; this component turns that and the data into the state of the chart, and passes the retry of the chart up.
 */
export function RevenueChart({ revenue, loading, failed, onRetry }: { readonly revenue: Revenue | undefined; readonly loading: boolean; readonly failed: boolean; readonly onRetry: () => void }) {
  const messages = useMessages();
  const labels = messages.dashboard.revenue;
  const state: NphChartState = failed ? 'error' : loading ? 'loading' : (revenue?.points.length ?? 0) === 0 ? 'empty' : 'default';
  const { categories, series, highlight, summary } = useMemo(() => {
    const points = revenue?.points ?? [];
    const format = revenue?.granularity === 'month' ? formatMonth : formatDay;
    const total = points.reduce((sum, point) => sum + point.amount, 0);
    const previous = revenue?.previousTotal ?? 0;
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
      summary: fillMessage(labels.summary, { period: revenue ? messages.dashboard.periods[revenue.period] : '', total: totalText, change: changeText }),
    };
  }, [revenue, labels, messages]);
  return (
    <NphChart
      type="area"
      locale="pt-BR"
      state={state}
      categories={categories}
      series={series}
      highlight={state === 'default' ? highlight : null}
      summary={summary}
      typeLabel={labels.typeLabel}
      totalLabel={labels.totalLabel}
      noDataLabel={labels.noDataLabel}
      noValueLabel={labels.noValueLabel}
      categoryLabel={labels.categoryLabel}
      valueLabel={labels.valueLabel}
      differenceLabel={labels.differenceLabel}
      viewTableLabel={labels.viewTableLabel}
      viewChartLabel={labels.viewChartLabel}
      retryLabel={labels.retryLabel}
      errorMessage={labels.errorMessage}
      loadingLabel={labels.loadingLabel}
      emptyHeading={labels.emptyHeading}
      emptyDescription={labels.emptyDescription}
      onNphRetry={onRetry}
    />
  );
}
