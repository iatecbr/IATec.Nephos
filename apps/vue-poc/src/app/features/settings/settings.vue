<script setup lang="ts">
import { useNphToast } from '@iatec/nephos-vue';
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphCheckbox } from '@iatec/nephos-vue/nph-checkbox';
import { NphEmptyAndLoadingStates } from '@iatec/nephos-vue/nph-empty-and-loading-states';
import { NphField } from '@iatec/nephos-vue/nph-field';
import { NphFooterActionBar } from '@iatec/nephos-vue/nph-footer-action-bar';
import { NphFormSection } from '@iatec/nephos-vue/nph-form-section';
import { NphInput } from '@iatec/nephos-vue/nph-input';
import { NphOption } from '@iatec/nephos-vue/nph-option';
import { NphPageHeader } from '@iatec/nephos-vue/nph-page-header';
import { NphRadio } from '@iatec/nephos-vue/nph-radio';
import { NphSelect } from '@iatec/nephos-vue/nph-select';
import { NphSlider } from '@iatec/nephos-vue/nph-slider';
import { NphSwitch } from '@iatec/nephos-vue/nph-switch';
import { computed, ref, shallowRef, toRaw, watch } from 'vue';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { useAsync } from '../../core/data/use-async';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { useShellElement } from '../../core/layout/shell-element';
import { createInMemorySettings, type SettingsSource } from './settings-data';
import { applyTheme } from './theme';
import { BRANDS, COLOR_SCHEMES, DIGESTS, MAX_DAILY_LIMIT, type UserSettings } from './user-settings.model';

/**
 * The settings, the form of the screen recipes: the page header, one `nph-form-section` per subject and the `nph-footer-action-bar` in the
 * actions slot of the Shell, so Save stays in view while the form scrolls. Three sections in one form, every control bound with `v-model`. An error shows in `nph-field` once the field was touched or a
 * save was tried: that is a choice of this application, not a rule of the library. The brand and the color scheme are written to
 * `data-nph-brand` and `data-nph-color-scheme` as they change, and the saved theme comes back when the changes are discarded.
 */
const props = defineProps<{ readonly source?: SettingsSource }>();

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[\d\s()+-]*$/;
const NON_DIGITS = /\D/g;
const MIN_NAME_LENGTH = 3;

const messages = useMessages();
const toasts = useNphToast();
const source = computed(() => props.source ?? createInMemorySettings(SIMULATED_LATENCY));
const loaded = useAsync(() => source.value.load());
const shell = useShellElement();
/** What was last read or saved: replaced as a whole, never edited, so it stays a plain object. */
const saved = shallowRef<UserSettings>();
/** What the person edits: a copy of the settings read, so a reload that answers again cannot overwrite what is being typed. */
const draft = ref<UserSettings>();
const touched = ref<ReadonlySet<string>>(new Set());
const saving = ref(false);

watch(
  () => loaded.value.value,
  (value) => {
    if (value === undefined || saved.value !== undefined) return;
    saved.value = value;
    draft.value = structuredClone(value);
  },
  { immediate: true },
);

/* The theme is an outside system, the attributes of the document: a watcher is right here, and it follows the two primitives. */
watch(
  () => [draft.value?.appearance.brand, draft.value?.appearance.colorScheme] as const,
  ([brand, colorScheme]) => {
    if (brand !== undefined && colorScheme !== undefined) applyTheme({ brand, colorScheme });
  },
  { immediate: true },
);

const p = messages.settings.profile;
const n = messages.settings.notifications;
const a = messages.settings.appearance;
const errors = computed<Readonly<Record<string, string>>>(() => {
  const value = draft.value;
  if (!value) return {};
  return {
    name: value.profile.name.trim() === '' ? p.nameRequired : value.profile.name.trim().length < MIN_NAME_LENGTH ? p.nameShort : '',
    email: value.profile.email.trim() === '' ? p.emailRequired : EMAIL.test(value.profile.email) ? '' : p.emailInvalid,
    phone: value.profile.phone === '' || (PHONE.test(value.profile.phone) && value.profile.phone.replace(NON_DIGITS, '').length >= 8) ? '' : p.phoneInvalid,
    dailyLimit: value.notifications.dailyLimit < 1 ? n.dailyLimitMin : value.notifications.dailyLimit > MAX_DAILY_LIMIT ? n.dailyLimitMax : '',
    brand: value.appearance.brand === '' ? a.brandRequired : '',
  };
});
const message = (name: string): string => (touched.value.has(name) ? (errors.value[name] ?? '') : '');
const touch = (name: string): void => {
  touched.value = new Set(touched.value).add(name);
};

async function save(): Promise<void> {
  if (saving.value || !draft.value) return;
  touched.value = new Set(Object.keys(errors.value));
  if (Object.values(errors.value).some((error) => error !== '')) return;
  saving.value = true;
  try {
    /* The source clones what it stores, and a reactive proxy cannot be cloned: it gets the plain object under it. */
    const stored = await source.value.save(toRaw(draft.value));
    saved.value = stored;
    draft.value = structuredClone(stored);
    touched.value = new Set();
    void toasts.create({ description: messages.settings.toasts.saved, severity: 'success' }).then((toast) => toast.present());
  } catch {
    void toasts.create({ description: messages.settings.toasts.failed, severity: 'error' }).then((toast) => toast.present());
  } finally {
    saving.value = false;
  }
}

function reset(): void {
  if (saved.value) draft.value = structuredClone(saved.value);
  touched.value = new Set();
}
</script>

<template>
  <NphPageHeader>
    {{ messages.navigation.settings }}
    <span slot="subtitle">{{ messages.pages.settingsDescription }}</span>
  </NphPageHeader>
  <NphEmptyAndLoadingStates
    v-if="loaded.error.value !== undefined"
    state="error"
    :error-text="`${messages.states.errorHeading}. ${messages.states.errorDescription}`"
    :retry-label="messages.states.retry"
    @nph-action="loaded.reload"
  />
  <NphEmptyAndLoadingStates v-else-if="!draft" state="loading" :lines="6" :loading-label="messages.settings.loading" />
  <form v-else class="form" novalidate @submit.prevent="save">
    <NphFormSection :heading="p.heading">
      <p class="description">{{ p.description }}</p>
      <NphField required :label="p.name" :error="message('name')">
        <NphInput v-model="draft.profile.name" autocomplete="name" @focusout="touch('name')" />
      </NphField>
      <NphField required :label="p.email" :error="message('email')">
        <NphInput v-model="draft.profile.email" type="email" autocomplete="email" @focusout="touch('email')" />
      </NphField>
      <NphField :label="p.phone" :help="p.phoneHelp" :error="message('phone')">
        <NphInput v-model="draft.profile.phone" type="tel" autocomplete="tel" @focusout="touch('phone')" />
      </NphField>
    </NphFormSection>
    <NphFormSection :heading="n.heading">
      <p class="description">{{ n.description }}</p>
      <div class="group" role="group" :aria-label="n.switches">
        <NphSwitch v-model="draft.notifications.email" :text="n.email" />
        <NphSwitch v-model="draft.notifications.push" :text="n.push" />
      </div>
      <NphField :label="n.digest" :help="n.digestHelp">
        <div class="group" role="radiogroup" :aria-label="n.digest">
          <NphRadio v-for="digest in DIGESTS" :key="digest" v-model="draft.notifications.digest" name="digest" :value="digest" :text="n.digests[digest]" :disabled="!draft.notifications.email" />
        </div>
      </NphField>
      <NphField :label="n.topics">
        <NphCheckbox v-model="draft.notifications.mentions" :text="n.mentions" />
        <NphCheckbox v-model="draft.notifications.reports" :text="n.reports" />
      </NphField>
      <NphField :label="n.dailyLimit" :help="fillMessage(n.dailyLimitHelp, { count: String(draft.notifications.dailyLimit) })" :error="message('dailyLimit')">
        <NphSlider v-model="draft.notifications.dailyLimit" :step="1" :min="0" :max="MAX_DAILY_LIMIT" @change="touch('dailyLimit')" />
      </NphField>
    </NphFormSection>
    <NphFormSection :heading="a.heading">
      <p class="description">{{ a.description }}</p>
      <NphField required :label="a.brand" :error="message('brand')">
        <NphSelect v-model="draft.appearance.brand" :placeholder="a.brandPlaceholder" @focusout="touch('brand')">
          <NphOption v-for="brand in BRANDS" :key="brand" :value="brand">{{ a.brands[brand] }}</NphOption>
        </NphSelect>
      </NphField>
      <NphField required :label="a.colorScheme">
        <div class="group" role="radiogroup" :aria-label="a.colorScheme">
          <NphRadio v-for="scheme in COLOR_SCHEMES" :key="scheme" v-model="draft.appearance.colorScheme" name="colorScheme" :value="scheme" :text="a.schemes[scheme]" />
        </div>
      </NphField>
    </NphFormSection>
  </form>
  <!-- The bar goes in the actions slot of the Shell; outside the frame, as in a test, it stays at the end of the page. -->
  <Teleport v-if="draft" :to="shell ?? undefined" :disabled="shell === null">
    <NphFooterActionBar slot="actions" :label="messages.settings.actions.label" :status="saving ? messages.settings.actions.saving : ''">
      <NphButton slot="cancel" severity="secondary" :disabled="saving" @click="reset">{{ messages.settings.actions.reset }}</NphButton>
      <NphButton icon-start="check" :loading="saving" @click="save">{{ messages.settings.actions.save }}</NphButton>
    </NphFooterActionBar>
  </Teleport>
</template>

<style scoped>
/* The form recipe: the column stops at layout/max-app and the sections stack space/section apart. */
.form {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-section);
  max-inline-size: var(--nph-layout-max-app);
}
.description {
  margin: 0;
  color: var(--nph-color-muted-foreground);
  font-size: var(--nph-text-body-md-font-size);
  line-height: var(--nph-text-body-md-line-height);
}
.group {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-stack);
}
</style>
