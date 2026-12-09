/**
 * Tests of `nph-top-bar`, the Top bar block (DSA-194), in a real browser (P21, item 5): the
 * layout, the order of the parts, the phone screen, the focus order and the focus ring only exist
 * where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2248:15374`, COMPONENT_SET `1046:1449`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-194: the order of the
 * parts on the wide and the medium screens, the free space, the phone screen, the menu button, the
 * Tab order of each screen, the account trigger with its menu, the landmark, the focus ring and the
 * token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-top-bar.css?raw';
import { NPH_TOP_BAR_MENU_EVENT, NphTopBar } from './nph-top-bar';
import '../../components/nph-avatar/nph-avatar';
import '../../components/nph-breadcrumb/nph-breadcrumb';
import '../../components/nph-button/nph-button';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});
const WIDE = 1072;
const MEDIUM = 616;
const PHONE = 343;
interface MountOptions {
  width?: number;
  phone?: boolean;
  menuLabel?: string | null;
  pageTitle?: string;
  menuOpen?: boolean;
}
interface Setup {
  frame: HTMLElement;
  bar: NphTopBar;
}
/** One bar in a frame of the given width, with every part in its slot, in the DOM order of the page. */
async function mount({ width = WIDE, phone = false, menuLabel = 'Open menu', pageTitle = 'Send document', menuOpen = false }: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const bar = document.createElement('nph-top-bar') as NphTopBar;
  if (phone) bar.setAttribute('phone', '');
  if (menuLabel !== null) bar.setAttribute('menu-label', menuLabel);
  bar.setAttribute('page-title', pageTitle);
  if (menuOpen) bar.setAttribute('menu-open', '');
  const breadcrumb = document.createElement('nph-breadcrumb') as HTMLElement & { levels: unknown };
  breadcrumb.slot = 'breadcrumb';
  breadcrumb.setAttribute('label', 'Breadcrumb');
  breadcrumb.levels = [{ label: 'Home', href: '#home' }, { label: 'Signatures', href: '#signatures' }, { label: 'Send document' }];
  const select = document.createElement('nph-select');
  select.slot = 'entity';
  select.setAttribute('label', 'Entity');
  select.setAttribute('start', 'icon');
  select.setAttribute('icon', 'globe');
  select.setAttribute('value', 'first');
  select.innerHTML = '<nph-option value="first">Central Union with a very long name that has to be cut</nph-option><nph-option value="second">Southern Union</nph-option>';
  const iconButton = (slot: string, icon: string, label: string): HTMLElement => {
    const button = document.createElement('nph-button');
    button.slot = slot;
    button.id = slot;
    button.setAttribute('severity', 'secondary');
    button.setAttribute('emphasis', 'ghost');
    button.setAttribute('icon-start', icon);
    button.setAttribute('label', label);
    return button;
  };
  const account = document.createElement('button');
  account.slot = 'account';
  account.id = 'account';
  account.type = 'button';
  account.setAttribute('aria-label', 'Account of Maria');
  account.innerHTML = '<nph-avatar size="md" aria-hidden="true"></nph-avatar>';
  const menu = document.createElement('nph-dropdown-menu');
  menu.slot = 'account';
  menu.setAttribute('for', 'account');
  menu.setAttribute('align', 'end');
  menu.items = [
    { value: 'profile', text: 'My profile' },
    { value: 'sign-out', text: 'Sign out' },
  ];
  bar.append(breadcrumb, select, iconButton('notifications', 'bell', 'Notifications'), iconButton('apps', 'grid-2', 'Apps'), account, menu);
  const before = document.createElement('button');
  before.id = 'before';
  frame.append(bar);
  document.body.append(before, frame);
  await settled(bar);
  return { frame, bar };
}
async function settled(bar: NphTopBar): Promise<void> {
  await bar.updateComplete;
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await Promise.all(
    [...bar.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('*')].map((el) => el.updateComplete),
  );
  await Promise.all(
    [...(bar.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-button') ?? [])].map((el) => el.updateComplete),
  );
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}
function part<T extends Element>(bar: NphTopBar, selector: string): T {
  const element = bar.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the shadow root`);
  return element;
}
const box = (element: Element): DOMRect => element.getBoundingClientRect();
const slotted = (bar: NphTopBar, name: string): HTMLElement => bar.querySelector<HTMLElement>(`[slot='${name}']`) as HTMLElement;
function resolved(property: 'width' | 'color', token: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}
const px = (token: string): number => Number.parseFloat(resolved('width', token));
describe('nph-top-bar', () => {
  it('defaults: not the phone screen, no title, no name, the menu closed; the bar is not a landmark', async () => {
    const bare = document.createElement('nph-top-bar') as NphTopBar;
    document.body.append(bare);
    await bare.updateComplete;
    expect(bare.phone).toBe(false);
    expect(bare.pageTitle).toBe('');
    expect(bare.menuLabel).toBe('');
    expect(bare.menuOpen).toBe(false);
    expect(bare.getAttribute('role')).toBeNull();
    expect(bare.shadowRoot?.querySelector('header, nav, main, [role]')).toBeNull();
  });
  it('wide screen: the parts are in the order breadcrumb, selector, notifications, apps, account, at the start and at the end', async () => {
    const { bar } = await mount();
    const x = (name: string): number => box(slotted(bar, name)).left;
    expect(x('breadcrumb')).toBeLessThan(x('entity'));
    expect(x('entity')).toBeLessThan(x('notifications'));
    expect(x('notifications')).toBeLessThan(x('apps'));
    expect(x('apps')).toBeLessThan(x('account'));
    expect(Math.abs(box(slotted(bar, 'breadcrumb')).left - box(bar).left)).toBeLessThan(1);
    expect(Math.abs(box(slotted(bar, 'account')).right - box(bar).right)).toBeLessThan(1);
  });
  it('wide screen: the selector keeps layout/input-width and only the flexible space absorbs the width', async () => {
    const wide = await mount({ width: WIDE });
    const closed = await mount({ width: 1252 });
    const select = (setup: Setup): number => box(slotted(setup.bar, 'entity')).width;
    expect(select(wide)).toBeCloseTo(px('--nph-layout-input-width'), 0);
    expect(select(closed)).toBeCloseTo(px('--nph-layout-input-width'), 0);
    const gap = (setup: Setup): number => box(slotted(setup.bar, 'entity')).left - box(slotted(setup.bar, 'breadcrumb')).right;
    expect(gap(closed) - gap(wide)).toBeCloseTo(1252 - WIDE, 0);
    const controlsWidth = (setup: Setup): number => box(slotted(setup.bar, 'account')).right - box(slotted(setup.bar, 'notifications')).left;
    expect(controlsWidth(closed)).toBeCloseTo(controlsWidth(wide), 0);
  });
  it('the parts are centered on the cross axis', async () => {
    const { bar } = await mount();
    const centers = ['breadcrumb', 'entity', 'notifications', 'apps', 'account'].map((name) => {
      const rect = box(slotted(bar, name));
      return rect.top + rect.height / 2;
    });
    for (const center of centers) expect(Math.abs(center - centers[0]!)).toBeLessThan(2);
  });
  it('medium screen: the selector takes the space left, the entity name is cut and nothing leaves the strip', async () => {
    const { bar } = await mount({ width: MEDIUM });
    expect(box(slotted(bar, 'entity')).width).toBeLessThan(px('--nph-layout-input-width'));
    expect(box(slotted(bar, 'account')).right).toBeLessThanOrEqual(box(bar).right + 1);
    expect(box(slotted(bar, 'breadcrumb')).left).toBeGreaterThanOrEqual(box(bar).left - 1);
    expect(box(bar).height).toBeGreaterThan(0);
  });
  it('the breadcrumb is a named nav that never wraps', async () => {
    const { bar } = await mount();
    const breadcrumb = slotted(bar, 'breadcrumb');
    const nav = breadcrumb.shadowRoot?.querySelector('nav') as HTMLElement;
    expect(nav.getAttribute('aria-label')).toBe('Breadcrumb');
    expect(box(breadcrumb).height).toBeLessThan(px('--nph-control-height-default') + 8);
  });
  it('phone screen: only the menu button, the title and the account trigger are drawn', async () => {
    const { bar } = await mount({ width: PHONE, phone: true });
    const shown = (name: string): boolean => getComputedStyle(slotted(bar, name)).display !== 'none' && box(slotted(bar, name)).width > 0;
    expect(shown('account')).toBe(true);
    for (const name of ['breadcrumb', 'entity', 'notifications', 'apps']) {
      expect(box(slotted(bar, name)).width, name).toBe(0);
    }
    const menu = part<HTMLElement>(bar, '.menu');
    const title = part<HTMLElement>(bar, '.title');
    expect(box(menu).left).toBeLessThan(box(title).left);
    expect(box(title).right).toBeLessThanOrEqual(box(slotted(bar, 'account')).left + 1);
    expect(title.textContent?.trim()).toBe('Send document');
    expect(getComputedStyle(title).color).toBe(resolved('color', '--nph-color-foreground'));
  });
  it('phone screen: the menu button is large, 44 px, and the account trigger has a 44 px touch area', async () => {
    const { bar } = await mount({ width: PHONE, phone: true });
    const large = px('--nph-control-height-large');
    expect(box(part(bar, '.menu')).height).toBeCloseTo(large, 0);
    expect(box(slotted(bar, 'account')).width).toBeGreaterThanOrEqual(large - 0.5);
    expect(box(slotted(bar, 'account')).height).toBeGreaterThanOrEqual(large - 0.5);
    expect(box(bar).height).toBeCloseTo(large, 0);
  });
  it('phone screen: a long title is cut on one line with an ellipsis', async () => {
    const { bar } = await mount({ width: PHONE, phone: true, pageTitle: 'Quarterly report of the signed documents of every department and every regional office' });
    const title = part<HTMLElement>(bar, '.title');
    const style = getComputedStyle(title);
    expect(style.textOverflow).toBe('ellipsis');
    expect(style.whiteSpace).toBe('nowrap');
    expect(title.scrollWidth).toBeGreaterThan(title.clientWidth);
    expect(Number.parseFloat(style.lineHeight)).toBeCloseTo(box(title).height, 0);
    expect(title.tagName).toBe('SPAN');
  });
  it('the title and the menu button are not drawn on the wide screen', async () => {
    const { bar } = await mount();
    expect(getComputedStyle(part(bar, '.title')).display).toBe('none');
    expect(box(part(bar, '.menu-area')).width).toBe(0);
  });
  it('the menu button has the name, the tooltip text and aria-expanded of the Shell drawer, and fires one event', async () => {
    const { bar } = await mount({ width: PHONE, phone: true });
    const menu = part<HTMLElement>(bar, '.menu');
    expect(menu.getAttribute('label')).toBe('Open menu');
    expect(menu.getAttribute('aria-expanded')).toBe('false');
    bar.menuOpen = true;
    await bar.updateComplete;
    expect(menu.getAttribute('aria-expanded')).toBe('true');
    expect(bar.hasAttribute('menu-open')).toBe(true);
    const events: Event[] = [];
    bar.addEventListener(NPH_TOP_BAR_MENU_EVENT, (event) => events.push(event));
    await userEvent.click(menu);
    expect(events).toHaveLength(1);
    expect(events[0]!.bubbles).toBe(true);
    expect(events[0]!.composed).toBe(true);
  });
  it('Enter and Space on the menu button fire the event; focusMenuButton() moves the focus to it', async () => {
    const { bar } = await mount({ width: PHONE, phone: true });
    const events: Event[] = [];
    bar.addEventListener(NPH_TOP_BAR_MENU_EVENT, (event) => events.push(event));
    bar.focusMenuButton();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(events).toHaveLength(2);
  });
  it('a menu button with no name is not drawn and emits one console.error in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { bar } = await mount({ width: PHONE, phone: true, menuLabel: null });
    expect(bar.shadowRoot?.querySelector('.menu')).toBeNull();
    bar.pageTitle = 'Another title';
    await bar.updateComplete;
    expect(error.mock.calls.filter((call) => String(call[0]).includes('menu-label'))).toHaveLength(1);
  });
  it('an empty page title draws nothing on the phone screen', async () => {
    const { bar } = await mount({ width: PHONE, phone: true, pageTitle: '' });
    expect(part<HTMLElement>(bar, '.title').hidden).toBe(true);
    expect(box(part(bar, '.title')).width).toBe(0);
  });
  it('Tab, wide screen: breadcrumb link, selector, notifications, apps, account; the current page is not a stop', async () => {
    const { bar } = await mount();
    const stops: string[] = [];
    (document.getElementById('before') as HTMLElement).focus();
    await userEvent.tab();
    for (let i = 0; i < 5; i += 1) {
      const active = document.activeElement as HTMLElement;
      stops.push(active.slot || active.tagName.toLowerCase());
      await userEvent.tab();
    }
    expect(stops).toEqual(['breadcrumb', 'breadcrumb', 'entity', 'notifications', 'apps']);
    expect((document.activeElement as HTMLElement).id).toBe('account');
    await userEvent.tab();
    expect(bar.contains(document.activeElement)).toBe(false);
  });
  it('Tab, phone screen: the menu button and the account trigger only', async () => {
    const { bar } = await mount({ width: PHONE, phone: true });
    (document.getElementById('before') as HTMLElement).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(bar);
    expect(bar.shadowRoot?.activeElement?.classList.contains('menu')).toBe(true);
    await userEvent.tab();
    expect((document.activeElement as HTMLElement).id).toBe('account');
    await userEvent.tab();
    expect(bar.contains(document.activeElement)).toBe(false);
  });
  it('the account trigger is a native button with aria-haspopup and aria-expanded, and the avatar is hidden from the screen reader', async () => {
    await mount();
    const account = document.getElementById('account') as HTMLButtonElement;
    expect(account.tagName).toBe('BUTTON');
    expect(account.getAttribute('aria-haspopup')).toBe('menu');
    expect(account.getAttribute('aria-expanded')).toBe('false');
    expect(account.getAttribute('aria-label')).toBe('Account of Maria');
    expect(account.querySelector('nph-avatar')?.getAttribute('aria-hidden')).toBe('true');
  });
  it('each panel is in the same root as its trigger, and the menu opens from the keyboard and Esc returns the focus', async () => {
    const { bar } = await mount();
    const account = document.getElementById('account') as HTMLButtonElement;
    const menu = bar.querySelector('nph-dropdown-menu') as HTMLElement;
    expect(menu.getRootNode()).toBe(account.getRootNode());
    account.focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(account.getAttribute('aria-expanded')).toBe('true'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(account.getAttribute('aria-expanded')).toBe('false'));
    expect(document.activeElement).toBe(account);
  });
  it('the account trigger has no look of its own at rest and draws the ring of nph-button on a box of radius/control in focus', async () => {
    await mount();
    const account = document.getElementById('account') as HTMLButtonElement;
    const rest = getComputedStyle(account);
    expect(rest.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(rest.borderTopWidth).toBe('0px');
    expect(rest.borderTopLeftRadius).toBe(
      (() => {
        const probe = document.createElement('div');
        probe.style.borderRadius = 'var(--nph-radius-control)';
        document.body.append(probe);
        const value = getComputedStyle(probe).borderTopLeftRadius;
        probe.remove();
        return value;
      })(),
    );
    expect(getComputedStyle(account, '::before').content).toBe('none');
    (document.getElementById('before') as HTMLElement).focus();
    await userEvent.tab();
    while (document.activeElement !== account) await userEvent.tab();
    const border = getComputedStyle(account, '::before');
    const halo = getComputedStyle(account, '::after');
    expect(border.borderTopWidth).toBe(resolved('width', '--nph-border-width'));
    expect(border.borderTopColor).toBe(resolved('color', '--nph-focus-border'));
    expect(halo.borderTopWidth).toBe(resolved('width', '--nph-focus-ring-width'));
    expect(halo.borderTopColor).toBe(resolved('color', '--nph-focus-halo'));
    expect(Number.parseFloat(halo.borderTopLeftRadius)).toBeGreaterThan(Number.parseFloat(border.borderTopLeftRadius) - 1);
  });
  it('the bar paints no background and no border of its own', async () => {
    const { bar } = await mount();
    const style = getComputedStyle(bar);
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.borderTopWidth).toBe('0px');
    expect(style.boxShadow).toBe('none');
  });
  it('light and dark: the phone title follows color/foreground in both schemes', async () => {
    const { bar } = await mount({ width: PHONE, phone: true });
    const title = part<HTMLElement>(bar, '.title');
    const light = getComputedStyle(title).color;
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    expect(getComputedStyle(title).color).toBe(resolved('color', '--nph-color-foreground'));
    expect(getComputedStyle(title).color).not.toBe(light);
  });
});
describe('nph-top-bar css', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
  it('reads only tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
    }
  });
  it('never consumes a core or theme token and declares no custom property', () => {
    expect(componentCss).not.toMatch(/--nph-core-|--nph-theme-/);
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
  });
  it('sets only space/inline, control/height-large, text/heading-xs, color/foreground and the focus/* ring of the account trigger', () => {
    const used = [...new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g))].sort();
    expect(used).toEqual(
      [
        '--nph-border-width',
        '--nph-color-foreground',
        '--nph-control-height-large',
        '--nph-focus-border',
        '--nph-focus-border-radius-control',
        '--nph-focus-halo',
        '--nph-focus-radius-control-with-border',
        '--nph-focus-ring-width',
        '--nph-layout-input-width',
        '--nph-radius-control',
        '--nph-space-inline',
        '--nph-text-heading-xs-font-family',
        '--nph-text-heading-xs-font-size',
        '--nph-text-heading-xs-font-weight',
        '--nph-text-heading-xs-letter-spacing',
        '--nph-text-heading-xs-line-height',
      ].sort(),
    );
  });
  it('has no literal color, size, motion or elevation', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('100%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow|@media|@container)\b/);
  });
});
