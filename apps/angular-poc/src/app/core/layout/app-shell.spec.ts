/**
 * The frame of the proof application, the block `nph-shell`: it renders the menu, the top bar, the page and the command palette, keeps the
 * menu mode the Shell reports and closes the drawer when a navigation ends, gives the Shell the title of each new page, the current item and
 * the breadcrumb follow the route, the menu and the command navigate through the router with no page reload, and the texts come from the
 * dictionary. A click on a link would navigate the page of the test runner, so a listener on the document records whether the Router took
 * the click (it arrived canceled) and cancels it for good.
 */
import { provideLocationMocks } from '@angular/common/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Router } from '@angular/router';
import type { NphBreadcrumb } from '@iatec/nephos/nph-breadcrumb';
import type { NphCommand } from '@iatec/nephos/nph-command';
import type { NphDropdownMenu } from '@iatec/nephos/nph-dropdown-menu';
import type { NphShell } from '@iatec/nephos/nph-shell';
import type { NphSidebar } from '@iatec/nephos/nph-sidebar';
import type { NphTopBar } from '@iatec/nephos/nph-top-bar';
import { App } from '../../app';
import { appConfig } from '../../app.config';
import { fillMessage } from '../messages/messages';
import { messagesPtBr } from '../messages/messages.pt-BR';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';


async function start(path = '/dashboard'): Promise<ComponentFixture<App>> {
  TestBed.configureTestingModule({ providers: [...appConfig.providers, provideLocationMocks()] });
  const fixture = TestBed.createComponent(App);
  await TestBed.inject(Router).navigateByUrl(path);
  await fixture.whenStable();
  return fixture;
}

const sidebar = (fixture: ComponentFixture<App>): NphSidebar => fixture.nativeElement.querySelector('nph-sidebar') as NphSidebar;

/** The links of the items, drawn in the shadow roots of the sidebar. */
function itemLinks(element: NphSidebar): HTMLAnchorElement[] {
  const items = Array.from(element.shadowRoot?.querySelectorAll('nph-sidebar-item') ?? []);
  return items.map((item) => item.shadowRoot?.querySelector('a.control') as HTMLAnchorElement);
}

/** Clicks and reports whether the click reached the document canceled: the Router took it. */
function click(target: Element): { handled: boolean } {
  let handled = false;
  const last = (event: Event): void => {
    handled = event.defaultPrevented;
    event.preventDefault();
  };
  document.addEventListener('click', last);
  try {
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, cancelable: true, button: 0 }));
  } finally {
    document.removeEventListener('click', last);
  }
  return { handled };
}

async function settle(fixture: ComponentFixture<App>): Promise<void> {
  await fixture.whenStable();
  await sidebar(fixture).updateComplete;
}

const shell = (fixture: ComponentFixture<App>): NphShell => fixture.nativeElement.querySelector('nph-shell') as NphShell;
const topBar = (fixture: ComponentFixture<App>): NphTopBar => fixture.nativeElement.querySelector('nph-top-bar') as NphTopBar;

describe('the shell', () => {
  it('renders the Shell with the menu and the top bar as its slots, the page in it, and the command palette outside it', async () => {
    const fixture = await start();
    const root = fixture.nativeElement as HTMLElement;
    const frame = shell(fixture);
    expect(frame.skipLabel).toBe(messagesPtBr.shell.skip);
    expect(frame.querySelector(':scope > nph-sidebar[slot="menu"]')).not.toBeNull();
    expect(frame.querySelector(':scope > nph-top-bar[slot="top"]')).not.toBeNull();
    expect(frame.querySelector(':scope > router-outlet + app-dashboard nph-page-header')).not.toBeNull();
    expect(root.querySelector('nph-command')?.parentElement).not.toBe(frame);
    expect(root.querySelector('nph-page-header')?.firstChild?.textContent?.trim()).toBe(messagesPtBr.navigation.dashboard);
    expect(sidebar(fixture).items.map((entry) => ('label' in entry ? entry.label : ''))).toEqual(NAVIGATION_ITEMS.map((item) => item.label(messagesPtBr)));
    expect(NAVIGATION_ITEMS.map((item) => item.id)).toEqual(['dashboard', 'orders', 'finance', 'settings']);
  });
  it('draws no menu button of its own: the top bar opens the drawer through the Shell', async () => {
    const fixture = await start();
    expect(fixture.nativeElement.querySelector('#open-menu')).toBeNull();
    expect(topBar(fixture).querySelector('nph-button[icon-start="bars"]')).toBeNull();
  });
  it('writes every text from the dictionary', async () => {
    const fixture = await start();
    const element = sidebar(fixture);
    expect(element.label).toBe(messagesPtBr.navigation.mainMenu);
    expect(element.collapseLabel).toBe(messagesPtBr.navigation.collapse);
    expect(element.closeLabel).toBe(messagesPtBr.navigation.closeMenu);
    const command = fixture.nativeElement.querySelector('nph-command') as NphCommand;
    expect(command.label).toBe(messagesPtBr.command.label);
    expect(command.emptyHeading).toBe(messagesPtBr.command.emptyHeading);
    const trail = fixture.nativeElement.querySelector('nph-breadcrumb') as NphBreadcrumb;
    expect(trail.label).toBe(messagesPtBr.breadcrumb.label);
    expect(topBar(fixture).menuLabel).toBe(messagesPtBr.header.openMenu);
  });
  it('fills the slots of the top bar: the breadcrumb, the organization, the notifications, the apps and the account', async () => {
    const fixture = await start();
    const bar = topBar(fixture);
    expect(bar.pageTitle).toBe(messagesPtBr.navigation.dashboard);
    const slots = Array.from(bar.children).map((child) => child.getAttribute('slot'));
    expect(slots).toEqual(['breadcrumb', 'entity', 'notifications', 'notifications', 'apps', 'apps', 'account', 'account']);
    const entity = bar.querySelector('nph-select') as unknown as { value: string; label: string; icon: string };
    expect([entity.label, entity.icon, entity.value]).toEqual([messagesPtBr.topBar.entityLabel, 'globe', 'brazil']);
    expect(Array.from(bar.querySelectorAll('nph-option')).map((option) => option.textContent?.trim())).toEqual(Object.values(messagesPtBr.topBar.entities));
    expect(bar.querySelector('nph-popover li')?.textContent).toBe(messagesPtBr.topBar.notificationItems[0]);
    expect(bar.querySelector('nph-app-launcher')?.getAttribute('for')).toBe('top-bar-apps');
    expect(bar.querySelector('#top-bar-account')?.getAttribute('aria-label')).toBe(fillMessage(messagesPtBr.topBar.account, { name: messagesPtBr.user.name }));
    const menu = bar.querySelector('nph-dropdown-menu') as NphDropdownMenu;
    expect(menu.items.map((entry) => ('value' in entry ? entry.value : entry.type))).toEqual(['profile', 'command', 'separator', 'sign-out']);
  });
  it('keeps the mode the Shell reports and closes the drawer when a navigation ends', async () => {
    const fixture = await start();
    expect(shell(fixture).menu).toBe('');
    shell(fixture).dispatchEvent(new CustomEvent('nph-menu-change', { detail: { menu: 'collapsed' }, bubbles: true }));
    await settle(fixture);
    expect(shell(fixture).menu).toBe('collapsed');
    await TestBed.inject(Router).navigateByUrl('/orders');
    await settle(fixture);
    expect(shell(fixture).menu).toBe('collapsed');
    shell(fixture).dispatchEvent(new CustomEvent('nph-menu-change', { detail: { menu: 'mobile' }, bubbles: true }));
    await settle(fixture);
    expect(shell(fixture).menu).toBe('mobile');
    await TestBed.inject(Router).navigateByUrl('/settings');
    await settle(fixture);
    expect(shell(fixture).menu).toBe('');
  });
  it('gives the Shell the title of each new page, and not the first one', async () => {
    const fixture = await start();
    const change = vi.spyOn(shell(fixture), 'changeRoute');
    expect(change).not.toHaveBeenCalled();
    await TestBed.inject(Router).navigateByUrl('/finance');
    await settle(fixture);
    await vi.waitFor(() => expect(change).toHaveBeenCalledExactlyOnceWith(messagesPtBr.navigation.finance));
  });
  it('marks the current item from the route, with the native isActive()', async () => {
    const fixture = await start('/orders');
    const active = () => sidebar(fixture).items.filter((entry) => 'active' in entry && entry.active === true).map((entry) => ('label' in entry ? entry.label : ''));
    expect(active()).toEqual([messagesPtBr.navigation.orders]);
    await TestBed.inject(Router).navigateByUrl('/finance');
    await settle(fixture);
    expect(active()).toEqual([messagesPtBr.navigation.finance]);
  });
  it('navigates from the menu through the router, with no page reload', async () => {
    const fixture = await start();
    await sidebar(fixture).updateComplete;
    const links = itemLinks(sidebar(fixture));
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/dashboard', '/orders', '/finance', '/settings']);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    expect(click(links[1] as HTMLAnchorElement).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/orders');
    await settle(fixture);
    expect(TestBed.inject(Router).url).toBe('/orders');
    expect((fixture.nativeElement as HTMLElement).querySelector('nph-page-header')?.firstChild?.textContent?.trim()).toBe(messagesPtBr.navigation.orders);
  });
  it('draws the breadcrumb from the title of the route, the last level being the page', async () => {
    const fixture = await start('/settings');
    const trail = fixture.nativeElement.querySelector('nph-breadcrumb') as NphBreadcrumb;
    expect(trail.levels).toEqual([{ label: messagesPtBr.navigation.home, href: '/' }, { label: messagesPtBr.navigation.settings }]);
    await TestBed.inject(Router).navigateByUrl('/orders');
    await settle(fixture);
    expect(trail.levels.map((level) => level.label)).toEqual([messagesPtBr.navigation.home, messagesPtBr.navigation.orders]);
    expect(topBar(fixture).pageTitle).toBe(messagesPtBr.navigation.orders);
    const home = trail.shadowRoot?.querySelector('a.link') as HTMLAnchorElement;
    await trail.updateComplete;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    expect(click(home).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/');
  });
  it('navigates from the command palette on nph-run', async () => {
    const fixture = await start();
    const command = fixture.nativeElement.querySelector('nph-command') as NphCommand;
    expect(command.items.filter((entry) => entry.type !== 'label').map((entry) => ('value' in entry ? entry.value : ''))).toEqual(['/dashboard', '/orders', '/finance', '/settings']);
    command.dispatchEvent(new CustomEvent('nph-run', { detail: { value: '/settings' }, bubbles: true, composed: true }));
    await settle(fixture);
    expect(TestBed.inject(Router).url).toBe('/settings');
  });
  it('opens the command palette from the account menu', async () => {
    const fixture = await start();
    const command = fixture.nativeElement.querySelector('nph-command') as NphCommand;
    expect(command.open).toBe(false);
    const menu = fixture.nativeElement.querySelector('nph-dropdown-menu') as NphDropdownMenu;
    menu.dispatchEvent(new CustomEvent('nph-item-select', { detail: { value: 'command' }, bubbles: true }));
    expect(command.open).toBe(true);
    command.open = false;
  });
  it('sends an unknown address to the dashboard', async () => {
    const fixture = await start('/nowhere');
    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect((fixture.nativeElement as HTMLElement).querySelector('nph-page-header')?.firstChild?.textContent?.trim()).toBe(messagesPtBr.navigation.dashboard);
  });
  it('draws the action bar of a page as a direct child of the Shell, in its actions slot', async () => {
    const fixture = await start('/settings');
    await vi.waitFor(() => expect(shell(fixture).querySelector(':scope > nph-footer-action-bar[slot="actions"]')).not.toBeNull());
    expect(fixture.nativeElement.querySelectorAll('nph-footer-action-bar').length).toBe(1);
    await TestBed.inject(Router).navigateByUrl('/orders');
    await settle(fixture);
    expect(fixture.nativeElement.querySelector('nph-footer-action-bar')).toBeNull();
  });
});
