<script setup lang="ts">
import { useNphToast } from '@iatec/nephos-vue';
import { NphAppLauncher } from '@iatec/nephos-vue/nph-app-launcher';
import { NphAvatar } from '@iatec/nephos-vue/nph-avatar';
import { NphBreadcrumb } from '@iatec/nephos-vue/nph-breadcrumb';
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphDropdownMenu } from '@iatec/nephos-vue/nph-dropdown-menu';
import { NphOption } from '@iatec/nephos-vue/nph-option';
import { NphPopover } from '@iatec/nephos-vue/nph-popover';
import { NphSelect } from '@iatec/nephos-vue/nph-select';
import { NphTopBar } from '@iatec/nephos-vue/nph-top-bar';
import type { NphAppLauncherArea } from '@iatec/nephos/nph-app-launcher';
import type { NphDropdownMenuEntry, NphDropdownMenuHeader } from '@iatec/nephos/nph-dropdown-menu';
import { ref } from 'vue';
import { fillMessage } from '../messages/messages';
import { useMessages } from '../messages/use-messages';
import { useBreadcrumbs } from '../navigation/use-breadcrumbs';

/**
 * The top of the frame, the block `nph-top-bar`: the breadcrumb, the organization, the notifications, the apps and the account. The Shell
 * tells it when the screen is a phone and opens its drawer from the menu button; this component only fills the slots.
 */
const emit = defineEmits<{ commandRequested: [] }>();
const messages = useMessages();
const toasts = useNphToast();
const { levels, title } = useBreadcrumbs();
const t = messages.topBar;
const ENTITIES = ['brazil', 'argentina', 'chile'] as const;
const entity = ref<string>('brazil');
const areas: readonly NphAppLauncherArea[] = [
  {
    label: messages.appLauncher.areas.management,
    apps: [
      { label: messages.appLauncher.apps.nephos, href: '/', icon: 'grid-2', current: true },
      { label: messages.appLauncher.apps.accounting, href: '#accounting', icon: 'file-lines' },
      { label: messages.appLauncher.apps.purchasing, href: '#purchasing', icon: 'tag' },
    ],
  },
  {
    label: messages.appLauncher.areas.people,
    apps: [
      { label: messages.appLauncher.apps.people, href: '#people', icon: 'id-card' },
      { label: messages.appLauncher.apps.learning, href: '#learning', icon: 'trophy' },
    ],
  },
];
const accountHeader: NphDropdownMenuHeader = { name: messages.user.name, status: messages.user.status };
const accountItems: readonly NphDropdownMenuEntry[] = [
  { value: 'profile', text: messages.user.profile, icon: 'user' },
  { value: 'command', text: messages.header.openCommand, icon: 'magnifying-glass', shortcut: 'Ctrl K' },
  { type: 'separator' },
  { value: 'sign-out', text: messages.user.signOut, icon: 'right-from-bracket' },
];

async function onAccountSelect(event: CustomEvent<{ readonly value: string }>): Promise<void> {
  if (event.detail.value === 'command') emit('commandRequested');
  if (event.detail.value !== 'sign-out') return;
  const toast = await toasts.create({ description: messages.user.signedOut, severity: 'info' });
  await toast.present();
}
</script>

<template>
  <NphTopBar :page-title="title" :menu-label="messages.header.openMenu">
    <NphBreadcrumb v-if="levels.length >= 2" slot="breadcrumb" :levels="levels" :label="messages.breadcrumb.label" :ellipsis-label="messages.breadcrumb.ellipsis" />
    <NphSelect slot="entity" v-model="entity" start="icon" icon="globe" :label="t.entityLabel">
      <NphOption v-for="key in ENTITIES" :key="key" :value="key">{{ t.entities[key] }}</NphOption>
    </NphSelect>
    <NphButton id="top-bar-notifications" slot="notifications" severity="secondary" emphasis="ghost" icon-start="bell" :label="t.notifications" />
    <NphPopover
      slot="notifications"
      for="top-bar-notifications"
      align="end"
      closable
      :heading="t.notificationsHeading"
      :description="t.notificationsDescription"
      :close-label="messages.labels.close"
    >
      <ul class="notifications">
        <li v-for="item in t.notificationItems" :key="item">{{ item }}</li>
      </ul>
    </NphPopover>
    <NphButton id="top-bar-apps" slot="apps" severity="secondary" emphasis="ghost" icon-start="grid-2" :label="t.apps" />
    <NphAppLauncher
      slot="apps"
      for="top-bar-apps"
      :heading="messages.appLauncher.heading"
      :areas="areas"
      :empty-heading="messages.appLauncher.emptyHeading"
      :empty-description="messages.appLauncher.emptyDescription"
    />
    <button id="top-bar-account" slot="account" type="button" :aria-label="fillMessage(t.account, { name: messages.user.name })">
      <NphAvatar size="md" aria-hidden="true" />
    </button>
    <NphDropdownMenu slot="account" for="top-bar-account" align="end" :header="accountHeader" :items="accountItems" @nph-item-select="onAccountSelect" />
  </NphTopBar>
</template>

<style scoped>
.notifications {
  display: flex;
  flex-direction: column;
  gap: var(--nph-space-stack-snug);
  margin: 0;
  padding-inline-start: var(--nph-space-inline);
  font-size: var(--nph-text-body-sm-font-size);
  line-height: var(--nph-text-body-sm-line-height);
}
</style>
