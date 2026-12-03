import { NphTimeline } from '@iatec/nephos-react/nph-timeline';
import type { NphTimelineItem } from '@iatec/nephos/nph-timeline';
import { useMemo } from 'react';
import { formatDateTime } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import type { Activity, ActivityKind } from './dashboard.model';

/** How each kind of event looks in the history: the status of its circle and, for a neutral one, the icon. Icons are core names of `nph-icon`. */
const LOOK: Readonly<Record<ActivityKind, Pick<NphTimelineItem, 'status' | 'icon'>>> = {
  'order-created': { status: 'neutral', icon: 'file' },
  'order-paid': { status: 'completed' },
  'order-shipped': { status: 'neutral', icon: 'paper-plane' },
  'order-canceled': { status: 'error' },
  'customer-registered': { status: 'neutral', icon: 'user' },
  'refund-issued': { status: 'warning' },
};

/** The history of what happened, from the most recent event to the oldest. */
export function ActivityTimeline({ activities }: { readonly activities: readonly Activity[] }) {
  const messages = useMessages();
  const labels = messages.dashboard.activity;
  const items = useMemo<NphTimelineItem[]>(
    () =>
      activities.map((activity) => ({
        id: activity.id,
        title: fillMessage(labels.kinds[activity.kind], { reference: activity.reference }),
        who: labels.actors[activity.actor],
        when: formatDateTime(activity.at),
        datetime: activity.at,
        marker: 'circle',
        ...LOOK[activity.kind],
      })),
    [activities, labels],
  );
  return (
    <NphTimeline
      type="history"
      items={items}
      label={labels.label}
      completedLabel={labels.completedLabel}
      currentLabel={labels.currentLabel}
      pendingLabel={labels.pendingLabel}
      errorLabel={labels.errorLabel}
      warningLabel={labels.warningLabel}
      loadingLabel={labels.loadingLabel}
      emptyHeading={labels.emptyHeading}
      emptyDescription={labels.emptyDescription}
    />
  );
}
