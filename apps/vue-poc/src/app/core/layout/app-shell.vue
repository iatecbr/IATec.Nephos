<script setup lang="ts">
import { useNphCompact } from '@iatec/nephos-vue';
import { NphSidebar } from '@iatec/nephos-vue/nph-sidebar';
import type { NphSidebarEntry, NphSidebarMode } from '@iatec/nephos/nph-sidebar';
import { computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useMessages } from '../messages/use-messages';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';
import AppHeader from './app-header.vue';
import { DEMO_LOGO, DEMO_LOGO_MARK } from './demo-logo';

/**
 * The frame of every page: the sidebar, the header and the router view. On a compact screen the sidebar is the mobile menu, opened by the
 * button of the header and closed when a navigation ends. The current page comes from the router.
 */
const messages = useMessages();
const compact = useNphCompact();
const route = useRoute();
const collapsed = ref(false);
/* The menu that opened on a page is closed on the next one: it is derived from the path, not reset by a watcher. */
const menuOpenOn = ref<string | null>(null);
const menuOpen = computed(() => menuOpenOn.value === route.path);
const mode = computed<NphSidebarMode>(() => (compact.value ? 'mobile' : collapsed.value ? 'collapsed' : 'expanded'));
const items = computed<readonly NphSidebarEntry[]>(() =>
  NAVIGATION_ITEMS.map((item) => ({
    label: item.label(messages),
    icon: item.icon,
    href: item.path,
    active: route.path === item.path || route.path.startsWith(`${item.path}/`),
    value: item.id,
  })),
);
</script>

<template>
  <div class="shell">
    <NphSidebar
      class="sidebar"
      background="brand"
      :logo-src="DEMO_LOGO"
      :logo-mark-src="DEMO_LOGO_MARK"
      :mode="mode"
      :open="menuOpen"
      :items="items"
      :label="messages.navigation.mainMenu"
      :logo-label="messages.app.name"
      :collapse-label="messages.navigation.collapse"
      :expand-label="messages.navigation.expand"
      :close-label="messages.navigation.closeMenu"
      hide-corner-button
      @nph-mode-change="collapsed = $event.detail.mode === 'collapsed'"
      @nph-close="menuOpenOn = null"
    />
    <div class="column">
      <AppHeader :compact="compact" @menu-requested="menuOpenOn = route.path" />
      <main class="page" :class="{ compact }">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  gap: var(--nph-layout-margin-compact);
  box-sizing: border-box;
  block-size: 100dvh;
  padding: var(--nph-layout-margin-compact);
}
.sidebar {
  align-self: stretch;
  block-size: auto;
}
.column {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-inline-size: 0;
}
.page {
  flex: 1 1 auto;
  overflow: auto;
  padding-block: var(--nph-layout-margin-default);
}
.page.compact {
  padding-block: var(--nph-layout-margin-compact);
}
</style>
