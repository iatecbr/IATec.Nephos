import { NphCard } from '@iatec/nephos-react/nph-card';
import { NphEmptyAndLoadingStates } from '@iatec/nephos-react/nph-empty-and-loading-states';
import { NphNotification } from '@iatec/nephos-react/nph-notification';
import { NphPageHeader } from '@iatec/nephos-react/nph-page-header';
import { NphSkeleton } from '@iatec/nephos-react/nph-skeleton';
import { useMemo, useState } from 'react';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { useAsync } from '../../core/data/use-async';
import { useHostEvent } from '../../core/events/use-host-event';
import { useMessages } from '../../core/messages/use-messages';
import { ActivityTimeline } from './activity-timeline';
import { createInMemorySource, type DashboardSource } from './dashboard-data';
import type { DashboardPeriod } from './dashboard.model';
import { KpiCard } from './kpi-card';
import { PeriodTabs } from './period-tabs';
import { RevenueChart } from './revenue-chart';

const kpisGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))', gap: 'var(--nph-space-stack)', marginBlockEnd: 'var(--nph-space-section)' } as const;
const PLACEHOLDERS = [0, 1, 2, 3] as const;
const panelsGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 1fr))', gap: 'var(--nph-space-stack)' } as const;

/** The dashboard: the indicators, the revenue with the switch of period and the recent activity. A test gives its own `source`. */
export default function Dashboard({ source: given }: { readonly source?: DashboardSource }) {
  const messages = useMessages();
  const source = useMemo(() => given ?? createInMemorySource(SIMULATED_LATENCY), [given]);
  const [period, setPeriod] = useState<DashboardPeriod>('30d');
  const summary = useAsync(() => source.summary(), [source]);
  const revenue = useAsync(() => source.revenue(period), [source, period]);
  const retry = useHostEvent<HTMLElement>('nph-action', summary.reload);
  const header = (
    <NphPageHeader>
      {messages.navigation.dashboard}
      <span slot="subtitle">{messages.pages.dashboardDescription}</span>
    </NphPageHeader>
  );
  const value = summary.value;

  if (summary.loading && value === undefined) {
    return (
      <>
        {header}
        <section aria-busy="true" aria-label={messages.dashboard.loading} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nph-space-section)' }}>
          <div style={{ ...kpisGrid, marginBlockEnd: 0 }}>
            {PLACEHOLDERS.map((placeholder) => (
              <NphSkeleton key={placeholder} shape="block" style={{ blockSize: 'var(--nph-chart-sparkline-height)' }} />
            ))}
          </div>
          <div style={panelsGrid}>
            <NphSkeleton shape="block" style={{ blockSize: 'var(--nph-chart-plot-height)' }} />
            <NphSkeleton shape="block" style={{ blockSize: 'var(--nph-chart-plot-height)' }} />
          </div>
        </section>
      </>
    );
  }
  if (summary.error !== undefined) {
    return (
      <>
        {header}
        <NphEmptyAndLoadingStates
          state="error"
          errorText={`${messages.states.errorHeading}. ${messages.states.errorDescription}`}
          retryLabel={messages.states.retry}
          ref={retry}
        />
      </>
    );
  }
  if (!value || (value.kpis.length === 0 && value.activities.length === 0)) {
    return (
      <>
        {header}
        <NphEmptyAndLoadingStates state="empty" heading={messages.dashboard.emptyHeading} description={messages.dashboard.emptyDescription} />
      </>
    );
  }
  const revenueFailed = revenue.error !== undefined;
  return (
    <>
      {header}
      <div style={kpisGrid}>
        {value.kpis.map((kpi) => (
          <KpiCard key={kpi.id} kpi={kpi} />
        ))}
      </div>
      <div style={panelsGrid}>
        <NphCard heading={messages.dashboard.revenue.heading} headingLevel={2} description={messages.dashboard.revenue.description}>
          <PeriodTabs period={period} onPeriodChange={setPeriod} />
          {revenueFailed ? (
            <NphNotification
              style={{ display: 'block', marginBlockEnd: 'var(--nph-space-stack)' }}
              severity="error"
              hideClose
              heading={messages.dashboard.revenue.failedHeading}
              description={messages.dashboard.revenue.failedDescription}
            />
          ) : null}
          <RevenueChart revenue={revenue.value} loading={revenue.loading} failed={revenueFailed} onRetry={revenue.reload} />
        </NphCard>
        <NphCard heading={messages.dashboard.activity.heading} headingLevel={2} description={messages.dashboard.activity.description}>
          <ActivityTimeline activities={value.activities} />
        </NphCard>
      </div>
    </>
  );
}
