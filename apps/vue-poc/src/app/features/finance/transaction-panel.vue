<script setup lang="ts">
import { NphDatePicker } from '@iatec/nephos-vue/nph-date-picker';
import { NphEditPanel } from '@iatec/nephos-vue/nph-edit-panel';
import { NphEmptyAndLoadingStates } from '@iatec/nephos-vue/nph-empty-and-loading-states';
import { NphField } from '@iatec/nephos-vue/nph-field';
import { NphInput } from '@iatec/nephos-vue/nph-input';
import { NphOption } from '@iatec/nephos-vue/nph-option';
import { NphSelect } from '@iatec/nephos-vue/nph-select';
import { NphSwitch } from '@iatec/nephos-vue/nph-switch';
import { NphTextarea } from '@iatec/nephos-vue/nph-textarea';
import { NphToggleGroup } from '@iatec/nephos-vue/nph-toggle-group';
import { NphTogglebutton } from '@iatec/nephos-vue/nph-togglebutton';
import type { NphEditPanelCloseDetail, NphEditPanelState } from '@iatec/nephos/nph-edit-panel';
import { computed, nextTick, ref, watch } from 'vue';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { NOTES_MAX, errorsOf, firstInvalid, sameForm, withKind, type TransactionForm, type TransactionFormField } from './finance-form';
import { CATEGORIES_OF, TRANSACTION_ACCOUNTS, TRANSACTION_KINDS, isTransactionAccount, isTransactionCategory, isTransactionKind } from './finance.model';

/**
 * One entry in the block `nph-edit-panel`, over the table that stays in view. The page opens it, reads the entry, saves and sets the state;
 * this component holds the fields, tells the panel when they changed and shows each error after a save was tried. The page gives the form it
 * read as `initial`; while it is `undefined` the panel loads.
 */
const props = defineProps<{
  readonly open: boolean;
  readonly editing: boolean;
  readonly initial: TransactionForm | undefined;
  readonly state: NphEditPanelState;
  /** The entry could not be read: the body shows the error with Try again. */
  readonly loadFailed: boolean;
  /** The entry is overdue: the panel shows it beside the title. */
  readonly overdue: boolean;
}>();
const emit = defineEmits<{
  save: [form: TransactionForm];
  close: [];
  remove: [];
  retry: [];
}>();
const messages = useMessages();
const texts = messages.finance;
const t = texts.panel;

const form = ref<TransactionForm | undefined>(props.initial);
const tried = ref(false);
const body = ref<HTMLElement | null>(null);

/* A new entry read by the page replaces the fields: the panel opened on another entry, or the read answered. */
watch(
  () => props.initial,
  (initial) => {
    form.value = initial;
    tried.value = false;
  },
);

const errors = computed(() => (form.value ? errorsOf(form.value, texts) : undefined));
const message = (field: TransactionFormField): string => (tried.value && errors.value ? errors.value[field] : '');
/* A new entry is always something to save, so Save validates it; an entry read again is dirty only when a field changed, and Save without
 * changes closes the panel, as the block does. */
const dirty = computed(() => form.value !== undefined && props.initial !== undefined && (!props.editing || !sameForm(form.value, props.initial)));
/* The panel waits while the entry is read; a failed read is the error block in the body, with the panel at rest. */
const panelState = computed<NphEditPanelState>(() => {
  if (props.loadFailed) return 'rest';
  return form.value === undefined ? 'loading' : props.state;
});

function update(patch: Partial<TransactionForm>): void {
  if (form.value) form.value = { ...form.value, ...patch };
}

function setKind(value: readonly string[] | undefined): void {
  const kind = value?.[0];
  /* A single group lets the person press the checked button again; the kind stays, and the group shows it again. */
  if (form.value) form.value = kind !== undefined && isTransactionKind(kind) ? withKind(form.value, kind) : { ...form.value };
}

/** Save validates on click and is never disabled: with an error the focus goes to the first field in error. */
async function onSave(): Promise<void> {
  if (!form.value || !errors.value) return;
  tried.value = true;
  const invalid = firstInvalid(errors.value);
  if (invalid === undefined) {
    emit('save', form.value);
    return;
  }
  await nextTick();
  body.value?.querySelector<HTMLElement>(`[data-field="${invalid}"]`)?.focus();
}

function onClose(event: CustomEvent<NphEditPanelCloseDetail>): void {
  /* The panel closes itself; the page only learns it, so the next open starts clean. */
  if (!event.defaultPrevented) emit('close');
}
</script>

<template>
  <NphEditPanel
    :open="open"
    :state="panelState"
    :heading="editing ? t.editHeading : t.createHeading"
    :description="t.description"
    :dirty="dirty"
    :badge-text="overdue ? texts.statuses.overdue : ''"
    :close-label="t.close"
    :cancel-label="t.cancel"
    :save-label="editing ? t.saveEdit : t.saveCreate"
    :tertiary-label="editing ? t.remove : ''"
    tertiary-danger
    :loading-label="t.loading"
    :error-text="t.saveError"
    @nph-save="onSave"
    @nph-close="onClose"
    @nph-tertiary="emit('remove')"
  >
    <NphEmptyAndLoadingStates v-if="loadFailed" state="error" :error-text="t.loadError" :retry-label="texts.retry" @nph-action="emit('retry')" />
    <div v-else-if="form" ref="body" class="body">
      <NphField :label="t.fields.kind">
        <NphToggleGroup selection="single" :label="t.fields.kind" :model-value="[form.kind]" @update:model-value="setKind">
          <NphTogglebutton v-for="kind in TRANSACTION_KINDS" :key="kind" :value="kind" :text="texts.kinds[kind]" icon-start="none" />
        </NphToggleGroup>
      </NphField>
      <NphField required :label="t.fields.description" :error="message('description')">
        <NphInput
          data-field="description"
          autofocus
          :placeholder="t.fields.descriptionPlaceholder"
          :model-value="form.description"
          @update:model-value="update({ description: $event ?? '' })"
        />
      </NphField>
      <div class="row">
        <NphField required :label="t.fields.amount" :help="t.fields.amountHelp" :error="message('amount')">
          <NphInput data-field="amount" prefix-text="R$" :model-value="form.amount" @update:model-value="update({ amount: $event ?? '' })" />
        </NphField>
        <NphField required :label="t.fields.date" :error="message('date')">
          <NphDatePicker data-field="date" :labels="messages.datePicker" :model-value="form.date" @update:model-value="update({ date: $event ?? '' })" />
        </NphField>
      </div>
      <div class="row">
        <NphField :label="t.fields.category">
          <NphSelect :model-value="form.category" @update:model-value="$event !== undefined && isTransactionCategory($event) && update({ category: $event })">
            <NphOption v-for="category in CATEGORIES_OF[form.kind]" :key="category" :value="category">{{ texts.categories[category] }}</NphOption>
          </NphSelect>
        </NphField>
        <NphField :label="t.fields.account">
          <NphSelect :model-value="form.account" @update:model-value="$event !== undefined && isTransactionAccount($event) && update({ account: $event })">
            <NphOption v-for="account in TRANSACTION_ACCOUNTS" :key="account" :value="account">{{ texts.accounts[account] }}</NphOption>
          </NphSelect>
        </NphField>
      </div>
      <NphField :label="t.fields.payment" :help="t.fields.paidHelp">
        <NphSwitch :text="t.fields.paid" :model-value="form.paid" @update:model-value="update({ paid: $event === true })" />
      </NphField>
      <NphField :label="t.fields.recurrence" :help="t.fields.recurringHelp">
        <NphSwitch :text="t.fields.recurring" :model-value="form.recurring" @update:model-value="update({ recurring: $event === true })" />
      </NphField>
      <NphField
        :label="t.fields.notes"
        :error="message('notes')"
        :counter="fillMessage(t.fields.notesCounter, { count: String(form.notes.length), max: String(NOTES_MAX) })"
      >
        <NphTextarea data-field="notes" :model-value="form.notes" @update:model-value="update({ notes: $event ?? '' })" />
      </NphField>
    </div>
  </NphEditPanel>
</template>

<style scoped>
.body {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-stack);
}
/* Two short fields side by side while they fit, one below the other on a narrow panel. */
.row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  gap: var(--nph-space-stack);
}
</style>
