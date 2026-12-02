/**
 * The shell of the proof application (DSA-155): it renders, the sidebar follows `NphPlatform.compact()`, the current item and the
 * breadcrumb follow the route, the menu and the command navigate through the router with no page reload, and the texts come from the
 * dictionary. A click on a link would navigate the page of the test runner, so a listener on the document records whether the Router took
 * the click (it arrived canceled) and cancels it for good.
 */
import { provideLocationMocks } from '@angular/common/testing';
import { signal, type WritableSignal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NphPlatform } from '@iatec/nephos-angular';
import type { NphBreadcrumb } from '@iatec/nephos/nph-breadcrumb';
import type { NphCommand } from '@iatec/nephos/nph-command';
import type { NphSidebar } from '@iatec/nephos/nph-sidebar';
import { App } from '../../app';
import { appConfig } from '../../app.config';
import { messagesPtBr } from '../messages/messages.pt-BR';
import { NAVIGATION_ITEMS } from '../navigation/navigation-items';

let compact: WritableSignal<boolean>;

async function start(path = '/dashboard'): Promise<ComponentFixture<App>> {
  compact = signal(false);
  TestBed.configureTestingModule({
    providers: [...appConfig.providers, provideLocationMocks(), { provide: NphPlatform, useValue: { compact } }],
  });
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

describe('the shell', () => {
  it('renders the sidebar, the header, the page and the command palette', async () => {
    const fixture = await start();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('nph-sidebar')).not.toBeNull();
    expect(root.querySelector('app-header nph-breadcrumb')).not.toBeNull();
    expect(root.querySelector('app-header nph-dropdown-menu')).not.toBeNull();
    expect(root.querySelector('nph-command')).not.toBeNull();
    expect(root.querySelector('main app-dashboard h1')?.textContent).toBe(messagesPtBr.navigation.dashboard);
    expect(sidebar(fixture).items.map((entry) => ('label' in entry ? entry.label : ''))).toEqual(
      NAVIGATION_ITEMS.map((item) => item.label(messagesPtBr)),
    );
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
    const empty = fixture.nativeElement.querySelector('nph-empty') as { heading: string; description: string };
    expect(empty.heading).toBe(messagesPtBr.states.comingSoonHeading);
    expect(empty.description).toBe(messagesPtBr.states.comingSoonDescription);
  });

  it('switches the mode of the sidebar with NphPlatform.compact()', async () => {
    const fixture = await start();
    expect(sidebar(fixture).mode).toBe('expanded');
    expect(fixture.nativeElement.querySelector('#open-menu')).toBeNull();
    compact.set(true);
    await settle(fixture);
    expect(sidebar(fixture).mode).toBe('mobile');
    expect(fixture.nativeElement.querySelector('#open-menu')).not.toBeNull();
    compact.set(false);
    await settle(fixture);
    expect(sidebar(fixture).mode).toBe('expanded');
  });

  it('opens the mobile menu with the button of the header and closes it when a navigation ends', async () => {
    const fixture = await start();
    compact.set(true);
    await settle(fixture);
    ((fixture.nativeElement as HTMLElement).querySelector('#open-menu') as HTMLElement).click();
    await settle(fixture);
    expect(sidebar(fixture).open).toBe(true);
    await TestBed.inject(Router).navigateByUrl('/orders');
    await settle(fixture);
    expect(sidebar(fixture).open).toBe(false);
  });

  it('marks the current item from the route, with the native isActive()', async () => {
    const fixture = await start('/orders');
    const active = () => sidebar(fixture).items.filter((entry) => 'active' in entry && entry.active === true).map((entry) => ('label' in entry ? entry.label : ''));
    expect(active()).toEqual([messagesPtBr.navigation.orders]);
    await TestBed.inject(Router).navigateByUrl('/settings');
    await settle(fixture);
    expect(active()).toEqual([messagesPtBr.navigation.settings]);
  });

  it('navigates from the menu through the router, with no page reload', async () => {
    const fixture = await start();
    await sidebar(fixture).updateComplete;
    const links = itemLinks(sidebar(fixture));
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/dashboard', '/orders', '/settings']);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    expect(click(links[1] as HTMLAnchorElement).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/orders');
    await settle(fixture);
    expect(TestBed.inject(Router).url).toBe('/orders');
    expect((fixture.nativeElement as HTMLElement).querySelector('main h1')?.textContent).toBe(messagesPtBr.navigation.orders);
  });

  it('draws the breadcrumb from the title of the route, the last level being the page', async () => {
    const fixture = await start('/settings');
    const trail = fixture.nativeElement.querySelector('nph-breadcrumb') as NphBreadcrumb;
    expect(trail.levels).toEqual([{ label: messagesPtBr.navigation.home, href: '/' }, { label: messagesPtBr.navigation.settings }]);
    await TestBed.inject(Router).navigateByUrl('/orders');
    await settle(fixture);
    expect(trail.levels.map((level) => level.label)).toEqual([messagesPtBr.navigation.home, messagesPtBr.navigation.orders]);
    const home = trail.shadowRoot?.querySelector('a.link') as HTMLAnchorElement;
    await trail.updateComplete;
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl');
    expect(click(home).handled).toBe(true);
    expect(navigate).toHaveBeenCalledExactlyOnceWith('/');
  });

  it('navigates from the command palette on nph-run', async () => {
    const fixture = await start();
    const command = fixture.nativeElement.querySelector('nph-command') as NphCommand;
    expect(command.items.filter((entry) => entry.type !== 'label').map((entry) => ('value' in entry ? entry.value : ''))).toEqual(['/dashboard', '/orders', '/settings']);
    command.dispatchEvent(new CustomEvent('nph-run', { detail: { value: '/settings' }, bubbles: true, composed: true }));
    await settle(fixture);
    expect(TestBed.inject(Router).url).toBe('/settings');
  });

  it('opens the command palette with the button of the header', async () => {
    const fixture = await start();
    const command = fixture.nativeElement.querySelector('nph-command') as NphCommand;
    expect(command.open).toBe(false);
    ((fixture.nativeElement as HTMLElement).querySelector('#open-command') as HTMLElement).click();
    expect(command.open).toBe(true);
    command.open = false;
  });

  it('sends an unknown address to the dashboard', async () => {
    const fixture = await start('/nowhere');
    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect((fixture.nativeElement as HTMLElement).querySelector('main h1')?.textContent).toBe(messagesPtBr.navigation.dashboard);
  });
});
