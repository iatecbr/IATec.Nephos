<script setup lang="ts">
import { useNphToast } from '@iatec/nephos-vue';
import { NphAvatar } from '@iatec/nephos-vue/nph-avatar';
import { NphButton } from '@iatec/nephos-vue/nph-button';
import { NphDropdownMenu } from '@iatec/nephos-vue/nph-dropdown-menu';
import type { NphDropdownMenuEntry, NphDropdownMenuHeader } from '@iatec/nephos/nph-dropdown-menu';
import { useMessages } from '../messages/use-messages';

/** The bar above the page: the button of the menu on a compact screen and the user menu. */
defineProps<{ readonly compact: boolean }>();
const emit = defineEmits<{ menuRequested: [] }>();

const messages = useMessages();
const toasts = useNphToast();
const header: NphDropdownMenuHeader = { name: messages.user.name, status: messages.user.status };
const items: readonly NphDropdownMenuEntry[] = [
  { value: 'profile', text: messages.user.profile, icon: 'user' },
  { type: 'separator' },
  { value: 'sign-out', text: messages.user.signOut, icon: 'right-from-bracket' },
];

function onItemSelect(event: CustomEvent<{ readonly value: string }>): void {
  if (event.detail.value !== 'sign-out') return;
  void toasts.create({ description: messages.user.signedOut, severity: 'info' }).then((toast) => toast.present());
}
</script>

<template>
  <div class="bar">
    <NphButton v-if="compact" id="open-menu" severity="secondary" emphasis="ghost" icon-start="bars" :label="messages.header.openMenu" @click="emit('menuRequested')" />
    <div class="spacer" />
    <button id="user-trigger" type="button" class="user" :aria-label="messages.header.userMenu">
      <NphAvatar size="md" :label="messages.user.name" />
    </button>
    <NphDropdownMenu for="user-trigger" align="end" :header="header" :items="items" @nph-item-select="onItemSelect" />
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  gap: var(--nph-space-inline);
  block-size: var(--nph-layout-header-height);
  box-sizing: border-box;
}
.spacer {
  flex: 1 1 auto;
}
.user {
  display: inline-flex;
  padding: 0;
  border: 0;
  background: none;
  border-radius: var(--nph-radius-full);
  cursor: pointer;
}
</style>
