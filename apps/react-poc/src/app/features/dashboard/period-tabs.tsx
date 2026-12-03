import { NphTabs } from '@iatec/nephos-react/nph-tabs';
import type { NphTab } from '@iatec/nephos/nph-tabs';
import { useMemo } from 'react';
import { useMessages } from '../../core/messages/use-messages';
import { DASHBOARD_PERIODS, type DashboardPeriod } from './dashboard.model';

/** The switch of the period of the revenue. It only says which period the person chose: what to load is the page's. */
export function PeriodTabs({ period, onPeriodChange }: { readonly period: DashboardPeriod; readonly onPeriodChange: (period: DashboardPeriod) => void }) {
  const messages = useMessages();
  const tabs = useMemo<NphTab[]>(() => DASHBOARD_PERIODS.map((value) => ({ value, text: messages.dashboard.periods[value] })), [messages]);
  return (
    <NphTabs
      slot="action"
      tabs={tabs}
      value={period}
      label={messages.dashboard.periods.label}
      onNphTabChange={(event) => {
        const chosen = DASHBOARD_PERIODS.find((candidate) => candidate === event.detail.value);
        if (chosen) onPeriodChange(chosen);
      }}
    />
  );
}
