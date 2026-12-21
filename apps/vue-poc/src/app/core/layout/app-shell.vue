<script setup lang="ts">
import { NphCommand } from '@iatec/nephos-vue/nph-command';
import { NphShell } from '@iatec/nephos-vue/nph-shell';
import { NphSidebar } from '@iatec/nephos-vue/nph-sidebar';
import type { NphCommandEntry } from '@iatec/nephos/nph-command';
import type { NphShellMenu, NphShellMenuChangeDetail } from '@iatec/nephos/nph-shell';
import type { NphSidebarEntry } from '@iatec/nephos/nph-sidebar';
import { computed, nextTick, onBeforeUnmount, provide, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessages } from '../messages/use-messages';
import { useBreadcrumbs } from '../navigation/use-breadcrumbs';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';
import AppTopBar from './app-top-bar.vue';
import { DEMO_LOGO, DEMO_LOGO_MARK } from './demo-logo';
import { SHELL_ELEMENT } from './shell-element';

/**
 * The frame of every page, the block `nph-shell`: the side menu, the top bar, the page in the content slot and, when the page has one, its
 * action bar in the actions slot. The Shell owns the mode of the menu, the drawer of the phone and the skip link; the frame keeps the mode it
 * reports, closes the drawer when a navigation ends and gives the Shell the title of each new page.
 */
const messages = useMessages();
const route = useRoute();
const router = useRouter();
const { title } = useBreadcrumbs();
const shell = ref<InstanceType<typeof NphShell> | null>(null);
const command = ref<InstanceType<typeof NphCommand> | null>(null);
const menu = ref<NphShellMenu | ''>('');

provide(
  SHELL_ELEMENT,
  computed(() => (shell.value?.$el as HTMLElement | undefined) ?? null),
);

const items = computed<readonly NphSidebarEntry[]>(() =>
  NAVIGATION_ITEMS.map((item) => ({
    label: item.label(messages),
    icon: item.icon,
    href: item.path,
    active: route.path === item.path || route.path.startsWith(`${item.path}/`),
    value: item.id,
  })),
);

const commands: readonly NphCommandEntry[] = [
  { type: 'label', text: messages.command.goTo },
  ...NAVIGATION_ITEMS.map((item): NphCommandEntry => ({ value: item.path, text: item.label(messages), icon: item.icon })),
];

document.title = title.value || messages.app.name;

/* The first page has its title already; after a navigation the Shell writes the title and reads the new page header to the screen reader. */
const stop = router.afterEach((to, from) => {
  if (menu.value === 'mobile') menu.value = '';
  if (to.path === from.path) return;
  void nextTick(() => {
    const element = shell.value?.$el as (HTMLElement & { changeRoute(title: string): void }) | undefined;
    element?.changeRoute(title.value || messages.app.name);
  });
});
onBeforeUnmount(stop);

function onMenuChange(event: CustomEvent<NphShellMenuChangeDetail>): void {
  menu.value = event.detail.menu;
}

function openCommand(): void {
  if (command.value) command.value.$el.open = true;
}
</script>

<template>
  <NphShell ref="shell" class="shell" :menu="menu" :skip-label="messages.shell.skip" @nph-menu-change="onMenuChange">
    <NphSidebar
      slot="menu"
      :logo-src="DEMO_LOGO"
      :logo-mark-src="DEMO_LOGO_MARK"
      :items="items"
      :label="messages.navigation.mainMenu"
      :logo-label="messages.app.name"
      :collapse-label="messages.navigation.collapse"
      :expand-label="messages.navigation.expand"
      :close-label="messages.navigation.closeMenu"
    />
    <AppTopBar slot="top" @command-requested="openCommand" />
    <RouterView />
  </NphShell>
  <NphCommand
    ref="command"
    global-shortcut
    :items="commands"
    :label="messages.command.label"
    :placeholder="messages.command.placeholder"
    :empty-heading="messages.command.emptyHeading"
    :empty-description="messages.command.emptyDescription"
    :results-label="messages.command.results"
    :hint-navigate="messages.command.hintNavigate"
    :hint-open="messages.command.hintOpen"
    :hint-close="messages.command.hintClose"
    @nph-run="router.push($event.detail.value)"
  />
</template>

<style scoped>
/* The Shell fills the height it gets (the sheet, Hints for an agent). */
.shell {
  block-size: 100dvh;
}
</style>
