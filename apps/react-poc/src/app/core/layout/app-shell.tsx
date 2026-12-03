import { useNphCompact } from '@iatec/nephos-react';
import { NphSidebar } from '@iatec/nephos-react/nph-sidebar';
import type { NphSidebarEntry, NphSidebarMode } from '@iatec/nephos/nph-sidebar';
import { useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import { useMessages } from '../messages/use-messages';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';
import { AppHeader } from './app-header';
import { DEMO_LOGO, DEMO_LOGO_MARK } from './demo-logo';

/**
 * The frame of every page: the sidebar, the header and the outlet. On a compact screen the sidebar is the mobile menu, opened by the button
 * of the header and closed when a navigation ends. The current page comes from the router.
 */
export function AppShell() {
  const messages = useMessages();
  const compact = useNphCompact();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  /* The menu that opened on a page is closed on the next one: it is derived from the path, not reset by an effect (rerender-derived-state-no-effect). */
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const menuOpen = menuOpenOn === location.pathname;
  const mode: NphSidebarMode = compact ? 'mobile' : collapsed ? 'collapsed' : 'expanded';
  const items = useMemo<readonly NphSidebarEntry[]>(
    () =>
      NAVIGATION_ITEMS.map((item) => ({
        label: item.label(messages),
        icon: item.icon,
        href: item.path,
        active: location.pathname === item.path || location.pathname.startsWith(`${item.path}/`),
        value: item.id,
      })),
    [location.pathname, messages],
  );
  return (
    <div style={{ display: 'flex', gap: 'var(--nph-layout-margin-compact)', boxSizing: 'border-box', blockSize: '100dvh', padding: 'var(--nph-layout-margin-compact)' }}>
      <NphSidebar
        style={{ alignSelf: 'stretch', blockSize: 'auto' }}
        background="brand"
        logoSrc={DEMO_LOGO}
        logoMarkSrc={DEMO_LOGO_MARK}
        mode={mode}
        open={menuOpen}
        items={items}
        label={messages.navigation.mainMenu}
        logoLabel={messages.app.name}
        collapseLabel={messages.navigation.collapse}
        expandLabel={messages.navigation.expand}
        closeLabel={messages.navigation.closeMenu}
        hideCornerButton
        onNphModeChange={(event) => setCollapsed(event.detail.mode === 'collapsed')}
        onNphClose={() => setMenuOpenOn(null)}
      />
      <div style={{ display: 'flex', flex: '1 1 auto', flexDirection: 'column', minInlineSize: 0 }}>
        <AppHeader compact={compact} onMenuRequested={() => setMenuOpenOn(location.pathname)} />
        <main style={{ flex: '1 1 auto', overflow: 'auto', paddingBlock: compact ? 'var(--nph-layout-margin-compact)' : 'var(--nph-layout-margin-default)' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
