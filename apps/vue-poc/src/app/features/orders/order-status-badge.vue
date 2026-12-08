<script setup lang="ts">
import { NphBadge } from '@iatec/nephos-vue/nph-badge';
import { useMessages } from '../../core/messages/use-messages';
import { ORDER_STATUS_SEVERITY } from './order-status';
import type { OrderStatus } from './order.model';

/** The state of an order as a badge, with the word of the dictionary. */
defineProps<{ readonly status: OrderStatus }>();

const messages = useMessages();
</script>

<template>
  <NphBadge emphasis="light" :severity="ORDER_STATUS_SEVERITY[status]" :text="messages.orders.statuses[status]" />
</template>
