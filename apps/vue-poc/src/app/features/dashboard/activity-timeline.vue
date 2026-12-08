<script setup lang="ts">
import { NphTimeline } from '@iatec/nephos-vue/nph-timeline';
import type { NphTimelineItem } from '@iatec/nephos/nph-timeline';
import { computed } from 'vue';
import { formatDateTime } from '../../core/format';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import type { Activity, ActivityKind } from './dashboard.model';

/** The history of what happened, from the most recent event to the oldest. */
const props = defineProps<{ readonly activities: readonly Activity[] }>();

/** How each kind of event looks in the history: the status of its circle and, for a neutral one, the icon. Icons are core names of `nph-icon`. */
const LOOK: Readonly<Record<ActivityKind, Pick<NphTimelineItem, 'status' | 'icon'>>> = {
  'order-created': { status: 'neutral', icon: 'file' },
  'order-paid': { status: 'completed' },
  'order-shipped': { status: 'neutral', icon: 'paper-plane' },
  'order-canceled': { status: 'error' },
  'customer-registered': { status: 'neutral', icon: 'user' },
  'refund-issued': { status: 'warning' },
};

const messages = useMessages();
const labels = messages.dashboard.activity;
const items = computed<NphTimelineItem[]>(() =>
  props.activities.map((activity) => ({
    id: activity.id,
    title: fillMessage(labels.kinds[activity.kind], { reference: activity.reference }),
    who: labels.actors[activity.actor],
    when: formatDateTime(activity.at),
    datetime: activity.at,
    marker: 'circle',
    ...LOOK[activity.kind],
  })),
);
</script>

<template>
  <NphTimeline
    type="history"
    :items="items"
    :label="labels.label"
    :completed-label="labels.completedLabel"
    :current-label="labels.currentLabel"
    :pending-label="labels.pendingLabel"
    :error-label="labels.errorLabel"
    :warning-label="labels.warningLabel"
    :loading-label="labels.loadingLabel"
    :empty-heading="labels.emptyHeading"
    :empty-description="labels.emptyDescription"
  />
</template>
