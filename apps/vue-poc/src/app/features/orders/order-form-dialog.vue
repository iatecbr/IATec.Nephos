<script lang="ts">
import type { Order, OrderDraft } from './order.model';

/** What the opener gives the dialog: the order to edit, if any, and how to save. */
export interface OrderFormDialogData {
  /** The order being edited; absent when a new one is created. */
  readonly order?: Order;
  /** True while the order is being saved. The opener reads it to keep the dialog open, and the dialog writes it. */
  readonly saving: { current: boolean };
  /** Saves the draft and says whether it worked. The opener tells the person the result; the dialog stays open when it did not. */
  save(draft: OrderDraft): Promise<Order | undefined>;
}
</script>

<script setup lang="ts">
import { NphDialogFooter, useNphDialogOverlay } from '@iatec/nephos-vue';
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphDatePicker } from '@iatec/nephos-vue/nph-date-picker';
import { NphField } from '@iatec/nephos-vue/nph-field';
import { NphInput } from '@iatec/nephos-vue/nph-input';
import { NphOption } from '@iatec/nephos-vue/nph-option';
import { NphSelect } from '@iatec/nephos-vue/nph-select';
import { computed, reactive, ref } from 'vue';
import { useMessages } from '../../core/messages/use-messages';
import OrderStatusBadge from './order-status-badge.vue';
import { ORDER_STATUSES, isOrderStatus } from './order.model';

/**
 * The form of an order, inside the dialog the controller opens. It validates on its own, shows each error in `nph-field` once the field was
 * touched or a save was tried, and keeps the dialog open while it saves. Every control is a `v-model`.
 */
type Field = 'customer' | 'status' | 'total' | 'createdAt';
const ALL_FIELDS: readonly Field[] = ['customer', 'status', 'total', 'createdAt'];
/** The shortest name of a customer. */
const MIN_CUSTOMER_LENGTH = 3;

/** The total as the person typed it: a point or a comma for the cents. Anything that is not a number is `NaN`. */
function readTotal(text: string): number {
  const normalized = text.trim().replace(',', '.');
  return normalized === '' ? Number.NaN : Number(normalized);
}

const messages = useMessages();
const overlay = useNphDialogOverlay<OrderFormDialogData, Order>();
const data = overlay.data as OrderFormDialogData;
const texts = messages.orders.form;
const model = reactive({
  customer: data.order?.customer ?? '',
  status: data.order?.status ?? '',
  total: data.order ? String(data.order.total) : '',
  createdAt: data.order?.createdAt ?? '',
});
const touched = ref<ReadonlySet<Field>>(new Set());
const saving = ref(false);
const errors = computed<Readonly<Record<Field, string>>>(() => ({
  customer: model.customer === '' ? texts.customerRequired : model.customer.trim().length < MIN_CUSTOMER_LENGTH ? texts.customerShort : '',
  status: model.status === '' ? texts.statusRequired : '',
  total: Number.isFinite(readTotal(model.total)) && readTotal(model.total) > 0 ? '' : texts.totalInvalid,
  createdAt: model.createdAt === '' ? texts.createdAtRequired : '',
}));

/** The error of a field, once the person left it or tried to save: before that the form says nothing. */
function message(field: Field): string {
  return touched.value.has(field) ? errors.value[field] : '';
}
function touch(field: Field): void {
  touched.value = new Set(touched.value).add(field);
}

/** Validates, saves, and closes the dialog with the saved order. A failed save keeps it open. */
async function save(): Promise<void> {
  if (saving.value) return;
  touched.value = new Set(ALL_FIELDS);
  if (Object.values(errors.value).some((error) => error !== '') || !isOrderStatus(model.status)) return;
  saving.value = true;
  data.saving.current = true;
  let saved: Order | undefined;
  try {
    saved = await data.save({ customer: model.customer.trim(), status: model.status, total: readTotal(model.total), createdAt: model.createdAt });
  } finally {
    data.saving.current = false;
    saving.value = false;
  }
  if (saved) await overlay.dismiss(saved, 'saved');
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="save">
    <p v-if="data.order" class="state">
      <span>{{ texts.statusLabel }}</span>
      <OrderStatusBadge :status="data.order.status" />
    </p>
    <NphField required :label="texts.customer" :error="message('customer')">
      <NphInput v-model="model.customer" autocomplete="off" @focusout="touch('customer')" />
    </NphField>
    <NphField required :label="texts.status" :error="message('status')">
      <NphSelect v-model="model.status" :placeholder="texts.statusPlaceholder" @focusout="touch('status')">
        <NphOption v-for="status in ORDER_STATUSES" :key="status" :value="status">{{ messages.orders.statuses[status] }}</NphOption>
      </NphSelect>
    </NphField>
    <NphField required :label="texts.total" :error="message('total')">
      <NphInput v-model="model.total" :prefix-text="texts.totalPrefix" @focusout="touch('total')" />
    </NphField>
    <NphDatePicker v-model="model.createdAt" :label="texts.createdAt" :labels="messages.datePicker" :error="message('createdAt')" @change="touch('createdAt')" />
  </form>
  <NphDialogFooter>
    <NphButton severity="secondary" emphasis="outline" :disabled="saving" @click="overlay.dismiss(undefined, 'cancel')">{{ texts.cancel }}</NphButton>
    <NphButton :loading="saving" @click="save">{{ texts.save }}</NphButton>
  </NphDialogFooter>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-stack);
}
.state {
  display: flex;
  align-items: center;
  gap: var(--nph-space-inline);
  margin: 0;
  color: var(--nph-color-muted-foreground);
}
</style>
