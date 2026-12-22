import { NphCommand, type NphCommandElement } from '@iatec/nephos-react/nph-command';
import { NphShell, type NphShellElement } from '@iatec/nephos-react/nph-shell';
import { NphSidebar } from '@iatec/nephos-react/nph-sidebar';
import type { NphCommandEntry } from '@iatec/nephos/nph-command';
import type { NphShellMenu } from '@iatec/nephos/nph-shell';
import type { NphSidebarEntry } from '@iatec/nephos/nph-sidebar';
import { useEffect, useMemo, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import type { Messages } from '../messages/messages';
import { useMessages } from '../messages/use-messages';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';
import { useBreadcrumbs } from '../navigation/use-breadcrumbs';
import { AppTopBar } from './app-top-bar';
import { DEMO_LOGO, DEMO_LOGO_MARK } from './demo-logo';
import { ShellElementContext } from './shell-element';
/** The entries of the side menu and of the command palette, kept by identity because the elements compare their lists that way. */
function useNavigationEntries(messages: Messages, pathname: string) {
  const items = useMemo<readonly NphSidebarEntry[]>(
    () =>
      NAVIGATION_ITEMS.map((item) => ({
        label: item.label(messages),
        icon: item.icon,
        href: item.path,
        active: pathname === item.path || pathname.startsWith(`${item.path}/`),
        value: item.id,
      })),
    [pathname, messages],
  );
  const commands = useMemo<readonly NphCommandEntry[]>(
    () => [
      { type: 'label', text: messages.command.goTo },
      ...NAVIGATION_ITEMS.map((item): NphCommandEntry => ({ value: item.path, text: item.label(messages), icon: item.icon })),
    ],
    [messages],
  );
  return { items, commands };
}
/** The first page has its title already; after a navigation the Shell writes the title and reads the new page header to the screen reader. */
function useRouteAnnouncement(shell: NphShellElement | null, setMenu: Dispatch<SetStateAction<NphShellMenu | ''>>, messages: Messages): void {
  const { pathname } = useLocation();
  const { title } = useBreadcrumbs();
  const previousPath = useRef<string | null>(null);
  useEffect(() => {
    const previous = previousPath.current;
    previousPath.current = pathname;
    if (previous === null) {
      document.title = title || messages.app.name;
      return;
    }
    if (previous === pathname) return;
    setMenu((current) => (current === 'mobile' ? '' : current));
    /* After the paint of the new page, so the header it reads is already there. */
    const frame = requestAnimationFrame(() => void shell?.changeRoute(title || messages.app.name));
    return () => cancelAnimationFrame(frame);
  }, [pathname, title, shell, messages, setMenu]);
}
/** The command palette, opened by its shortcut or from the account menu; choosing an entry navigates to it. */
function AppCommand({ commands, commandRef }: { readonly commands: readonly NphCommandEntry[]; readonly commandRef: RefObject<NphCommandElement | null> }) {
  const messages = useMessages();
  const navigate = useNavigate();
  return (
    <NphCommand
      ref={commandRef}
      globalShortcut
      items={commands}
      label={messages.command.label}
      placeholder={messages.command.placeholder}
      emptyHeading={messages.command.emptyHeading}
      emptyDescription={messages.command.emptyDescription}
      resultsLabel={messages.command.results}
      hintNavigate={messages.command.hintNavigate}
      hintOpen={messages.command.hintOpen}
      hintClose={messages.command.hintClose}
      onNphRun={(event) => void navigate(event.detail.value)}
    />
  );
}
/** The side menu of the Shell, in its menu slot. */
function AppSidebar({ items }: { readonly items: readonly NphSidebarEntry[] }) {
  const messages = useMessages();
  return (
    <NphSidebar
      slot="menu"
      logoSrc={DEMO_LOGO}
      logoMarkSrc={DEMO_LOGO_MARK}
      items={items}
      label={messages.navigation.mainMenu}
      logoLabel={messages.app.name}
      collapseLabel={messages.navigation.collapse}
      expandLabel={messages.navigation.expand}
      closeLabel={messages.navigation.closeMenu}
    />
  );
}
/**
 * The frame of every page, the block `nph-shell`: the side menu, the top bar, the page in the content slot and, when the page has one, its
 * action bar in the actions slot. The Shell owns the mode of the menu, the drawer of the phone and the skip link; the frame keeps the mode it
 * reports, closes the drawer when a navigation ends and gives the Shell the title of each new page.
 */
export function AppShell() {
  const messages = useMessages();
  const { pathname } = useLocation();
  const [shell, setShell] = useState<NphShellElement | null>(null);
  const command = useRef<NphCommandElement>(null);
  const [menu, setMenu] = useState<NphShellMenu | ''>('');
  const { items, commands } = useNavigationEntries(messages, pathname);
  useRouteAnnouncement(shell, setMenu, messages);
  return (
    <ShellElementContext.Provider value={shell}>
      <NphShell ref={setShell} style={{ blockSize: '100dvh' }} menu={menu} skipLabel={messages.shell.skip} onNphMenuChange={(event) => setMenu(event.detail.menu)}>
        <AppSidebar items={items} />
        <AppTopBar onCommandRequested={() => command.current && (command.current.open = true)} />
        <Outlet />
      </NphShell>
      <AppCommand commands={commands} commandRef={command} />
    </ShellElementContext.Provider>
  );
}
