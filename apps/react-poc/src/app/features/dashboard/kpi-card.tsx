import { NphBadge } from '@iatec/nephos-react/nph-badge';
import { NphCard } from '@iatec/nephos-react/nph-card';
import { NphProgress } from '@iatec/nephos-react/nph-progress';
import type { NphBadgeSeverity } from '@iatec/nephos/nph-badge';
import { formatChange, formatCurrencyWhole, formatNumber, formatPercent, formatPercentWhole } from '../../core/format';
import { useMessages } from '../../core/messages/use-messages';
import type { Kpi } from './dashboard.model';

function valueText({ format, value }: Kpi): string {
  switch (format) {
    case 'currency':
      return formatCurrencyWhole(value);
    case 'percent':
      return formatPercent(value);
    case 'number':
      return formatNumber(value);
  }
}

/** One indicator: its name, its value, how much it changed and how far it is from the goal. */
export function KpiCard({ kpi }: { readonly kpi: Kpi }) {
  const messages = useMessages();
  const severity: NphBadgeSeverity = kpi.change > 0 ? 'success' : kpi.change < 0 ? 'danger' : 'secondary';
  return (
    <NphCard heading={messages.dashboard.kpis[kpi.id]} headingLevel={2} description={messages.dashboard.comparison} density="compact">
      <NphBadge slot="status" emphasis="light" severity={severity} text={formatChange(kpi.change)} />
      <p
        style={{
          margin: '0 0 var(--nph-space-stack)',
          fontSize: 'var(--nph-text-heading-lg-font-size)',
          lineHeight: 'var(--nph-text-heading-lg-line-height)',
          fontWeight: 'var(--nph-text-heading-lg-font-weight)',
        }}
      >
        {valueText(kpi)}
      </p>
      <NphProgress size="sm" value={Math.round(kpi.goal * 100)} label={messages.dashboard.goalLabel} valueText={formatPercentWhole(kpi.goal)} />
    </NphCard>
  );
}
