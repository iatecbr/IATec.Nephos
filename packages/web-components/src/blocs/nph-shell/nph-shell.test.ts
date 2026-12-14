/**
 * Tests of `nph-shell`, the Shell block (DSA-201), in a real browser (P21, item 5): the layout, the
 * scroll areas, the focus order and the drawer only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2823:14049`, COMPONENT_SET `2819:10121`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-201: the four menu
 * modes, the two states, the three screens, the regions, the skip link (DP-SH8), the content that
 * scrolls on its own with the menu, the top and the action bar in place, the drawer as a modal
 * dialog (focus in, Esc, focus back to the menu button), `aria-busy` while loading, the entity
 * selector over the page background (DP-SH12), the route change (DP-SH10) and the token contract of
 * the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-shell.css?raw';
import { NPH_SHELL_MENU_CHANGE_EVENT, NphShell } from './nph-shell';
import type { NphShellMenu, NphShellScreen } from './nph-shell';
import '../../components/nph-avatar/nph-avatar';
import '../../components/nph-breadcrumb/nph-breadcrumb';
import '../../components/nph-button/nph-button';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../nph-footer-action-bar/nph-footer-action-bar';
import '../nph-page-header/nph-page-header';
import '../nph-top-bar/nph-top-bar';
import type { NphSidebar } from '../../components/nph-sidebar/nph-sidebar';
import type { NphTopBar } from '../nph-top-bar/nph-top-bar';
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
const SIZE: Record<NphShellScreen, { width: number; height: number }> = {
  wide: { width: 1280, height: 800 },
  medium: { width: 768, height: 1024 },
  phone: { width: 375, height: 800 },
};
interface MountOptions {
  screen?: NphShellScreen | '';
  menu?: NphShellMenu | '';
  loading?: boolean;
  actions?: boolean;
  skipLabel?: string | null;
  width?: number;
  height?: number;
  /** Number of paragraphs of the content: many make the content area scroll. */
  paragraphs?: number;
}
interface Setup {
  frame: HTMLElement;
  shell: NphShell;
  sidebar: NphSidebar;
  bar: NphTopBar;
}
/** One Shell in a frame of the size of its screen, with the three pieces in their slots and a content. */
async function mount({
  screen = 'wide',
  menu = '',
  loading = false,
  actions = true,
  skipLabel = 'Skip to content',
  width,
  height,
  paragraphs = 2,
}: MountOptions = {}): Promise<Setup> {
  const size = screen === '' ? SIZE.wide : SIZE[screen];
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width ?? size.width}px`;
  frame.style.blockSize = `${height ?? size.height}px`;
  const shell = document.createElement('nph-shell') as NphShell;
  if (screen !== '') shell.setAttribute('screen', screen);
  if (menu !== '') shell.setAttribute('menu', menu);
  if (loading) shell.setAttribute('loading', '');
  if (skipLabel !== null) shell.setAttribute('skip-label', skipLabel);
  shell.innerHTML = `
    <nph-sidebar slot="menu" label="Main menu" collapse-label="Collapse menu" expand-label="Expand menu" close-label="Close menu"></nph-sidebar>
    <nph-top-bar slot="top" page-title="Send document" menu-label="Open menu">
      <nph-breadcrumb slot="breadcrumb" label="Breadcrumb"></nph-breadcrumb>
      <nph-select slot="entity" label="Entity" value="first"><nph-option value="first">Central Union</nph-option></nph-select>
      <nph-button slot="notifications" severity="secondary" emphasis="ghost" icon-start="bell" label="Notifications"></nph-button>
      <button slot="account" type="button" aria-label="Account of Maria"><nph-avatar size="md" aria-hidden="true"></nph-avatar></button>
    </nph-top-bar>
    <nph-page-header>Send document</nph-page-header>
    <nph-button id="first-field">First field</nph-button>
    ${Array.from({ length: paragraphs }, (_, index) => `<p style="margin: 0; block-size: 240px;">Paragraph ${index}</p>`).join('')}
    ${
      actions
        ? `<nph-footer-action-bar slot="actions" label="Step actions">
             <nph-button slot="back" severity="secondary">Back</nph-button>
             <nph-button>Send for signature</nph-button>
           </nph-footer-action-bar>`
        : ''
    }`;
  const sidebar = shell.querySelector('nph-sidebar') as NphSidebar;
  sidebar.items = [
    { label: 'Home', icon: 'house', href: '#home', active: true },
    { label: 'Inbox', icon: 'inbox', href: '#inbox' },
  ];
  const bar = shell.querySelector('nph-top-bar') as NphTopBar;
  const breadcrumb = shell.querySelector('nph-breadcrumb') as HTMLElement & { levels: unknown };
  breadcrumb.levels = [{ label: 'Home', href: '#home' }, { label: 'Send document' }];
  frame.append(shell);
  const before = document.createElement('button');
  before.id = 'before';
  document.body.append(before, frame);
  await settled(shell);
  return { frame, shell, sidebar, bar };
}
async function settled(shell: NphShell): Promise<void> {
  await shell.updateComplete;
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await Promise.all([...shell.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('*')].map((el) => el.updateComplete));
  await shell.updateComplete;
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}
function part<T extends Element>(shell: NphShell, selector: string): T {
  const element = shell.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the shadow root`);
  return element;
}
const box = (element: Element): DOMRect => element.getBoundingClientRect();
function resolved(property: 'width' | 'color', token: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}
const px = (token: string): number => Number.parseFloat(resolved('width', token));
/** The element that holds the focus, going down through the shadow roots. */
function deepActive(): Element | null {
  let active: Element | null = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}

describe('nph-shell regions', () => {
  it('the top area is the banner, and the content with the action bar is the main region', async () => {
    const { shell } = await mount();
    expect(part(shell, '.top').getAttribute('role')).toBe('banner');
    const main = part<HTMLElement>(shell, 'main');
    expect(main.contains(part(shell, '.content'))).toBe(true);
    expect(main.contains(part(shell, '.actions'))).toBe(true);
    expect(main.contains(part(shell, '.top'))).toBe(false);
  });
  it('the menu is the navigation region, named by the nph-sidebar, outside main and the banner', async () => {
    const { shell, sidebar } = await mount();
    const nav = sidebar.shadowRoot?.querySelector('nav');
    expect(nav?.getAttribute('aria-label')).toBe('Main menu');
    expect(part(shell, 'main').contains(sidebar)).toBe(false);
    expect(part(shell, '.top').contains(sidebar)).toBe(false);
  });
  it('the block draws no landmark of its own besides the banner and the main region', async () => {
    const { shell } = await mount();
    expect(shell.shadowRoot?.querySelectorAll('[role], main, nav, header, footer, aside, section').length).toBe(2);
  });
  it('the slots hold the pieces: menu, top, content and actions', async () => {
    const { shell, sidebar, bar } = await mount();
    const assigned = (name: string | null): Element[] =>
      part<HTMLSlotElement>(shell, name === null ? '.content slot' : `slot[name='${name}']`).assignedElements();
    expect(assigned('menu')).toEqual([sidebar]);
    expect(assigned('top')).toEqual([bar]);
    expect(assigned('actions')[0]?.localName).toBe('nph-footer-action-bar');
    expect(assigned(null).some((element) => element.localName === 'nph-page-header')).toBe(true);
  });
});

describe('nph-shell menu modes', () => {
  it('open on the wide screen: nph-sidebar expanded, beside the column, at layout/sidebar-expanded', async () => {
    const { shell, sidebar } = await mount({ screen: 'wide' });
    expect(sidebar.mode).toBe('expanded');
    expect(sidebar.open).toBe(false);
    expect(box(sidebar).width).toBeCloseTo(px('--nph-layout-sidebar-expanded'), 0);
    expect(box(sidebar).right).toBeLessThanOrEqual(box(part(shell, '.column')).left);
  });
  it('collapsed: nph-sidebar collapsed, at layout/sidebar-collapsed, and the column gains width', async () => {
    const open = await mount({ screen: 'wide', menu: 'open' });
    const openWidth = box(part(open.shell, '.column')).width;
    document.body.replaceChildren();
    const { shell, sidebar } = await mount({ screen: 'wide', menu: 'collapsed' });
    expect(sidebar.mode).toBe('collapsed');
    await new Promise<void>((resolve) => setTimeout(resolve, 400));
    expect(box(sidebar).width).toBeCloseTo(px('--nph-layout-sidebar-collapsed'), 0);
    expect(box(part(shell, '.column')).width).toBeGreaterThan(openWidth);
  });
  it('the default menu follows the screen: open on wide, collapsed on medium, a closed drawer on the phone', async () => {
    const wide = await mount({ screen: 'wide' });
    expect(wide.sidebar.mode).toBe('expanded');
    document.body.replaceChildren();
    const medium = await mount({ screen: 'medium' });
    expect(medium.sidebar.mode).toBe('collapsed');
    document.body.replaceChildren();
    const phone = await mount({ screen: 'phone' });
    expect(phone.sidebar.mode).toBe('mobile');
    expect(phone.sidebar.open).toBe(false);
  });
  it('the medium screen may show the menu open, beside the content', async () => {
    const { shell, sidebar } = await mount({ screen: 'medium', menu: 'open' });
    expect(sidebar.mode).toBe('expanded');
    expect(box(sidebar).right).toBeLessThanOrEqual(box(part(shell, '.column')).left);
  });
  it('top only: no side menu is drawn and the column takes the whole width inside the edges', async () => {
    const { shell, sidebar } = await mount({ screen: 'wide', menu: 'top-only' });
    expect(getComputedStyle(part(shell, '.menu')).display).toBe('none');
    expect(box(sidebar).width).toBe(0);
    const frame = box(part(shell, '.frame'));
    expect(box(part(shell, '.column')).left).toBeCloseTo(frame.left + px('--nph-layout-margin-wide'), 0);
  });
  it('on the phone, collapsed and open are the closed drawer; mobile is the open drawer; the mode is always mobile', async () => {
    for (const menu of ['collapsed', 'open'] as const) {
      const { sidebar } = await mount({ screen: 'phone', menu });
      expect(sidebar.mode).toBe('mobile');
      expect(sidebar.open).toBe(false);
      document.body.replaceChildren();
    }
    const { sidebar } = await mount({ screen: 'phone', menu: 'mobile' });
    expect(sidebar.mode).toBe('mobile');
    expect(sidebar.open).toBe(true);
  });
  it('the Shell owns the sidebar: neutral background, no corner button', async () => {
    const { sidebar } = await mount();
    expect(sidebar.background).toBe('neutral');
    expect(sidebar.hideCornerButton).toBe(true);
  });
  it('the collapse button changes the menu, fires nph-menu-change and keeps the focus on the button', async () => {
    const { shell, sidebar } = await mount({ screen: 'wide', menu: 'open' });
    const events: string[] = [];
    shell.addEventListener(NPH_SHELL_MENU_CHANGE_EVENT, (event) => events.push((event as CustomEvent<{ menu: string }>).detail.menu));
    const toggle = sidebar.shadowRoot?.querySelector<HTMLElement>('.toggle') as HTMLElement;
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    await settled(shell);
    expect(shell.menu).toBe('collapsed');
    expect(sidebar.mode).toBe('collapsed');
    expect(events).toEqual(['collapsed']);
    expect(deepActive()?.classList.contains('toggle') || sidebar.shadowRoot?.activeElement !== null).toBe(true);
    toggle.focus();
    await userEvent.keyboard('{Enter}');
    await settled(shell);
    expect(shell.menu).toBe('open');
    expect(events).toEqual(['collapsed', 'open']);
  });
});

describe('nph-shell screens and edges', () => {
  it('the edges follow the screen: layout/margin-default with a side menu, layout/margin-compact on the phone', async () => {
    const wide = await mount({ screen: 'wide' });
    expect(box(part(wide.shell, '.frame')).top + px('--nph-layout-margin-default')).toBeCloseTo(box(wide.sidebar).top, 0);
    expect(box(wide.sidebar).left - box(part(wide.shell, '.frame')).left).toBeCloseTo(px('--nph-layout-margin-default'), 0);
    document.body.replaceChildren();
    const phone = await mount({ screen: 'phone' });
    expect(box(part(phone.shell, '.column')).left - box(part(phone.shell, '.frame')).left).toBeCloseTo(px('--nph-layout-margin-compact'), 0);
    expect(box(part(phone.shell, '.frame')).right - box(part(phone.shell, '.column')).right).toBeCloseTo(px('--nph-layout-margin-compact'), 0);
  });
  it('the top and bottom edges are shell/content-padding-block, compact on the phone (B1)', async () => {
    const wide = await mount({ screen: 'wide' });
    const frame = getComputedStyle(part(wide.shell, '.frame'));
    expect(Number.parseFloat(frame.paddingTop)).toBeCloseTo(px('--nph-shell-content-padding-block'), 0);
    expect(Number.parseFloat(frame.paddingBottom)).toBeCloseTo(px('--nph-shell-content-padding-block'), 0);
    document.body.replaceChildren();
    const phone = await mount({ screen: 'phone' });
    const narrow = getComputedStyle(part(phone.shell, '.frame'));
    expect(Number.parseFloat(narrow.paddingTop)).toBeCloseTo(px('--nph-shell-content-padding-block-compact'), 0);
    expect(Number.parseFloat(narrow.paddingBottom)).toBeCloseTo(px('--nph-shell-content-padding-block-compact'), 0);
  });
  it('the top, the content and the action bar, and the page header and the card, are apart by shell/region-gap (DP-SH11)', async () => {
    const { shell } = await mount({ screen: 'wide' });
    expect(px('--nph-shell-region-gap')).toBe(24);
    expect(Number.parseFloat(getComputedStyle(part(shell, '.column')).rowGap)).toBeCloseTo(px('--nph-shell-region-gap'), 0);
    expect(Number.parseFloat(getComputedStyle(part(shell, '.main')).rowGap)).toBeCloseTo(px('--nph-shell-region-gap'), 0);
  });
  it('a top-only page has layout/margin-default below 1280 px and layout/margin-wide from 1280 px', async () => {
    const narrow = await mount({ screen: 'medium', menu: 'top-only' });
    expect(box(part(narrow.shell, '.column')).left - box(part(narrow.shell, '.frame')).left).toBeCloseTo(px('--nph-layout-margin-default'), 0);
    document.body.replaceChildren();
    const wide = await mount({ screen: 'wide', menu: 'top-only' });
    expect(box(part(wide.shell, '.column')).left - box(part(wide.shell, '.frame')).left).toBeCloseTo(px('--nph-layout-margin-wide'), 0);
  });
  it('the page background is color/background-sunken, in light and in dark', async () => {
    const { shell } = await mount();
    const frame = part<HTMLElement>(shell, '.frame');
    const light = getComputedStyle(frame).backgroundColor;
    expect(light).toBe(resolved('color', '--nph-color-background-sunken'));
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    expect(getComputedStyle(frame).backgroundColor).toBe(resolved('color', '--nph-color-background-sunken'));
    expect(getComputedStyle(frame).backgroundColor).not.toBe(light);
  });
  it('the top area is layout/header-height high and the Top bar is centered in it', async () => {
    const { shell, bar } = await mount();
    const top = part(shell, '.top');
    expect(box(top).height).toBeCloseTo(px('--nph-layout-header-height'), 0);
    const centerOfBar = box(bar).top + box(bar).height / 2;
    expect(centerOfBar).toBeCloseTo(box(top).top + box(top).height / 2, 0);
  });
  it('the Shell tells the Top bar the phone screen, and only below 768 px', async () => {
    const wide = await mount({ screen: 'wide' });
    expect(wide.bar.phone).toBe(false);
    document.body.replaceChildren();
    const medium = await mount({ screen: 'medium' });
    expect(medium.bar.phone).toBe(false);
    document.body.replaceChildren();
    const phone = await mount({ screen: 'phone' });
    expect(phone.bar.phone).toBe(true);
  });
  it('with no screen set, the screen follows the window', async () => {
    const { shell, bar } = await mount({ screen: '' });
    const medium = matchMedia('(min-width: 48rem)').matches;
    expect(bar.phone).toBe(!medium);
    expect(shell.screen).toBe('');
  });
  it('above layout/max-app the column stops and is centered in the space the menu leaves (DP-SH18)', async () => {
    const { shell, sidebar } = await mount({ screen: 'wide', width: 1920 });
    const column = box(part(shell, '.column'));
    expect(column.width).toBeCloseTo(px('--nph-layout-max-app'), 0);
    const frame = box(part(shell, '.frame'));
    const free = frame.width - 2 * px('--nph-layout-margin-default') - box(sidebar).width - px('--nph-layout-gutter');
    const start = box(sidebar).right + px('--nph-layout-gutter');
    expect(column.left - start).toBeCloseTo((free - column.width) / 2, 0);
    expect(box(sidebar).left - frame.left).toBeCloseTo(px('--nph-layout-margin-default'), 0);
  });
  it('the entity selector shows the page background inside the top area (DP-SH12)', async () => {
    const { shell } = await mount();
    const background = (host: Element): string => {
      const probe = document.createElement('div');
      probe.style.backgroundColor = 'var(--nph-select-background)';
      host.append(probe);
      const value = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return value;
    };
    expect(background(shell.querySelector('nph-select') as HTMLElement)).toBe(resolved('color', '--nph-color-background-sunken'));
    expect(background(document.body)).toBe(resolved('color', '--nph-color-background'));
  });
});

describe('nph-shell scroll areas', () => {
  it('the content scrolls on its own, and the menu, the top and the action bar stay in place', async () => {
    const { shell, sidebar, bar } = await mount({ paragraphs: 8 });
    const content = part<HTMLElement>(shell, '.content');
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
    expect(getComputedStyle(content).overflowY).toBe('auto');
    const actions = shell.querySelector('nph-footer-action-bar') as HTMLElement;
    const before = [box(sidebar).top, box(bar).top, box(actions).top];
    content.scrollTop = 300;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(content.scrollTop).toBeGreaterThan(0);
    expect([box(sidebar).top, box(bar).top, box(actions).top]).toEqual(before);
    expect(document.scrollingElement?.scrollTop ?? 0).toBe(0);
  });
  it('the action bar sits below the content area, at the end of the column, never over a field', async () => {
    const { shell } = await mount({ paragraphs: 8 });
    const content = box(part(shell, '.content'));
    const actions = box(shell.querySelector('nph-footer-action-bar') as HTMLElement);
    expect(actions.top).toBeGreaterThanOrEqual(content.bottom - 1);
    const column = box(part(shell, '.column'));
    expect(actions.bottom).toBeCloseTo(column.bottom, 0);
  });
  it('a short window: the content keeps scrolling inside and the column fits the window', async () => {
    const { shell } = await mount({ height: 560, paragraphs: 4 });
    const frame = box(part(shell, '.frame'));
    const column = box(part(shell, '.column'));
    expect(column.bottom).toBeLessThanOrEqual(frame.bottom);
    const content = part<HTMLElement>(shell, '.content');
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
  });
  it('without an action bar the area takes no room and the content reaches the end of the column', async () => {
    const { shell } = await mount({ actions: false });
    expect(part(shell, '.actions').hasAttribute('hidden')).toBe(true);
    expect(box(part(shell, '.content')).bottom - px('--nph-border-width') - px('--nph-focus-ring-width') - box(part(shell, '.column')).bottom).toBeLessThanOrEqual(1);
  });
  it('the content area takes the room of the focus ring on each edge, so no ring is clipped', async () => {
    const { shell } = await mount();
    const content = part<HTMLElement>(shell, '.content');
    const ring = px('--nph-border-width') + px('--nph-focus-ring-width');
    const style = getComputedStyle(content);
    for (const side of ['Top', 'Right', 'Bottom', 'Left'] as const) {
      expect(Number.parseFloat(style[`padding${side}`])).toBeCloseTo(ring, 1);
      expect(Number.parseFloat(style[`margin${side}`])).toBeCloseTo(-ring, 1);
    }
    const first = box(shell.querySelector('nph-page-header') as HTMLElement);
    expect(first.left).toBeCloseTo(box(part(shell, '.column')).left, 0);
  });
});

describe('nph-shell action bar', () => {
  it('is on when the actions slot holds the Footer action bar, with the card background', async () => {
    const { shell } = await mount();
    const actions = shell.querySelector('nph-footer-action-bar') as HTMLElement & { background: string };
    expect(part(shell, '.actions').hasAttribute('hidden')).toBe(false);
    expect(actions.background).toBe('card');
  });
  it('on the phone the buttons of the bar are large: control/height-large', async () => {
    const { shell } = await mount({ screen: 'phone' });
    const button = shell.querySelector('nph-footer-action-bar nph-button:not([slot])') as HTMLElement;
    expect(box(button).height).toBeCloseTo(px('--nph-control-height-large'), 0);
    document.body.replaceChildren();
    const wide = await mount({ screen: 'wide' });
    const normal = wide.shell.querySelector('nph-footer-action-bar nph-button:not([slot])') as HTMLElement;
    expect(box(normal).height).toBeCloseTo(px('--nph-control-height-default'), 0);
  });
  it('turning the bar off is removing it from the slot: the area closes again', async () => {
    const { shell } = await mount();
    shell.querySelector('nph-footer-action-bar')?.remove();
    await settled(shell);
    expect(part(shell, '.actions').hasAttribute('hidden')).toBe(true);
  });
});

describe('nph-shell loading', () => {
  it('puts the menu and the content in the loading state; the top and the action bar stay the same', async () => {
    const { shell, sidebar, bar } = await mount({ loading: true });
    expect(sidebar.loading).toBe(true);
    expect(part(shell, '.content').getAttribute('aria-busy')).toBe('true');
    expect(part(shell, '.actions').hasAttribute('hidden')).toBe(false);
    expect(bar.getAttribute('aria-busy')).toBeNull();
  });
  it('ready has no aria-busy, and loading is reflected and can end', async () => {
    const { shell, sidebar } = await mount();
    expect(part(shell, '.content').hasAttribute('aria-busy')).toBe(false);
    expect(sidebar.loading).toBe(false);
    shell.loading = true;
    await settled(shell);
    expect(shell.hasAttribute('loading')).toBe(true);
    expect(sidebar.loading).toBe(true);
    shell.loading = false;
    await settled(shell);
    expect(part(shell, '.content').hasAttribute('aria-busy')).toBe(false);
    expect(sidebar.loading).toBe(false);
  });
  it('the content card does not move when the loading ends, with the height of the title reserved (DP-SH9)', async () => {
    const holder = document.createElement('div');
    holder.style.cssText = 'min-block-size: var(--nph-text-heading-lg-line-height); margin-block-end: var(--nph-space-section);';
    document.body.append(holder);
    const reserved = box(holder).height + Number.parseFloat(getComputedStyle(holder).marginBottom);
    holder.remove();
    const ready = document.createElement('nph-page-header');
    ready.textContent = 'Send document';
    const bare = document.createElement('div');
    bare.append(ready);
    document.body.append(bare);
    await (ready as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    const header = box(ready).height + Number.parseFloat(getComputedStyle(ready).marginBottom);
    bare.remove();
    expect(reserved).toBeGreaterThan(0);
    expect(Math.abs(header - reserved)).toBeLessThanOrEqual(px('--nph-space-inline-tight'));
  });
});

describe('nph-shell skip link (DP-SH8)', () => {
  it('is the first focusable item of the page, drawn only on focus', async () => {
    const { shell } = await mount();
    const skip = part<HTMLElement>(shell, '.skip');
    expect(getComputedStyle(skip).clipPath).not.toBe('none');
    (document.getElementById('before') as HTMLElement).focus();
    await userEvent.tab();
    expect(shell.shadowRoot?.activeElement).toBe(skip);
    expect(getComputedStyle(skip).clipPath).toBe('none');
    expect(skip.textContent?.trim()).toBe('Skip to content');
  });
  it('moves the focus to the main region and takes it off the Tab order of the page', async () => {
    const { shell } = await mount();
    (document.getElementById('before') as HTMLElement).focus();
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(shell.shadowRoot?.activeElement).toBe(part(shell, 'main'));
    expect(location.hash).toBe('');
    await userEvent.tab();
    expect(deepActive()?.closest('nph-top-bar')).toBeNull();
    expect(shell.contains(deepActive()) || shell.contains(document.activeElement)).toBe(true);
  });
  it('the Tab order follows the visual order: skip link, menu, top, content, action bar', async () => {
    const { shell, sidebar, bar } = await mount();
    (document.getElementById('before') as HTMLElement).focus();
    const seen: string[] = [];
    for (let step = 0; step < 14; step += 1) {
      await userEvent.tab();
      const host = document.activeElement;
      if (host === shell && shell.shadowRoot?.activeElement?.classList.contains('skip')) seen.push('skip');
      else if (host === sidebar) seen.push('menu');
      else if (host !== null && bar.contains(host)) seen.push('top');
      else if (host !== null && host.id === 'first-field') seen.push('content');
      else if (host?.localName === 'nph-footer-action-bar' || host?.closest('nph-footer-action-bar')) seen.push('actions');
    }
    const first = (name: string): number => seen.indexOf(name);
    expect(first('skip')).toBe(0);
    expect(first('menu')).toBeGreaterThan(first('skip'));
    expect(first('top')).toBeGreaterThan(first('menu'));
    expect(first('content')).toBeGreaterThan(first('top'));
    expect(first('actions')).toBeGreaterThan(first('content'));
  });
  it('is not drawn without skip-label, and says so once in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { shell } = await mount({ skipLabel: null });
    expect(shell.shadowRoot?.querySelector('.skip')).toBeNull();
    expect(error.mock.calls.filter((call) => String(call[0]).includes('skip-label')).length).toBe(1);
  });
});

describe('nph-shell mobile drawer', () => {
  it('the menu button of the narrow top opens the drawer as a modal dialog and the focus goes into it', async () => {
    const { shell, sidebar, bar } = await mount({ screen: 'phone' });
    const events: string[] = [];
    shell.addEventListener(NPH_SHELL_MENU_CHANGE_EVENT, (event) => events.push((event as CustomEvent<{ menu: string }>).detail.menu));
    const button = bar.shadowRoot?.querySelector<HTMLElement>('.menu') as HTMLElement;
    expect(button.getAttribute('aria-expanded')).toBe('false');
    button.click();
    await settled(shell);
    expect(shell.menu).toBe('mobile');
    expect(events).toEqual(['mobile']);
    expect(sidebar.open).toBe(true);
    expect(bar.menuOpen).toBe(true);
    const dialog = sidebar.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.open).toBe(true);
    expect(dialog.matches(':modal')).toBe(true);
    expect(sidebar.shadowRoot?.activeElement ?? null).not.toBeNull();
  });
  it('Tab stays inside the open drawer', async () => {
    const { shell, sidebar } = await mount({ screen: 'phone', menu: 'mobile' });
    const dialog = sidebar.shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.matches(':modal')).toBe(true);
    for (let step = 0; step < 8; step += 1) {
      await userEvent.tab();
      /* Past the last item the focus leaves the page for the browser, never to the page behind. */
      const active = document.activeElement;
      expect(active === sidebar || active === document.body).toBe(true);
      expect(shell.contains(active) && active !== sidebar).toBe(false);
      if (active === sidebar) expect(dialog.contains(sidebar.shadowRoot?.activeElement ?? null)).toBe(true);
    }
  });
  it('Esc closes the drawer, the menu goes back to the closed drawer and the focus returns to the menu button', async () => {
    const { shell, sidebar, bar } = await mount({ screen: 'phone' });
    const events: string[] = [];
    shell.addEventListener(NPH_SHELL_MENU_CHANGE_EVENT, (event) => events.push((event as CustomEvent<{ menu: string }>).detail.menu));
    /* The browser asks the page before an Esc closes a dialog only after a user gesture on the page. */
    await userEvent.click(bar.shadowRoot?.querySelector('.menu') as HTMLElement);
    await settled(shell);
    await userEvent.keyboard('{Escape}');
    await settled(shell);
    await new Promise<void>((resolve) => setTimeout(resolve, 100));
    expect(sidebar.open).toBe(false);
    expect(shell.menu === 'collapsed' || shell.menu === '').toBe(true);
    expect(bar.menuOpen).toBe(false);
    expect(events).toEqual(['mobile', 'collapsed']);
    const button = bar.shadowRoot?.querySelector('.menu') as HTMLElement;
    expect(document.activeElement).toBe(bar);
    expect(bar.shadowRoot?.activeElement?.closest('nph-button') ?? bar.shadowRoot?.activeElement).toBe(button);
  });
  it('the X of the drawer closes it the same way', async () => {
    const { shell, sidebar, bar } = await mount({ screen: 'phone' });
    (bar.shadowRoot?.querySelector('.menu') as HTMLElement).click();
    await settled(shell);
    const close = sidebar.shadowRoot?.querySelector<HTMLElement>('.close, [aria-label="Close menu"]') as HTMLElement | null;
    expect(close).not.toBeNull();
    close?.click();
    await settled(shell);
    expect(sidebar.open).toBe(false);
    expect(shell.menu === 'collapsed' || shell.menu === '').toBe(true);
  });
  it('a page that cancels nph-close keeps the drawer open', async () => {
    const { shell, sidebar } = await mount({ screen: 'phone', menu: 'mobile' });
    sidebar.addEventListener('nph-close', (event) => event.preventDefault());
    await userEvent.keyboard('{Escape}');
    await settled(shell);
    expect(shell.menu).toBe('mobile');
    expect(sidebar.open).toBe(true);
  });
  it('the drawer opened on a wider screen gives back the menu it had', async () => {
    const { shell, sidebar } = await mount({ screen: 'wide', menu: 'collapsed' });
    await userEvent.click(document.body);
    shell.menu = 'mobile';
    await settled(shell);
    expect(sidebar.mode).toBe('mobile');
    expect(sidebar.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await settled(shell);
    expect(shell.menu).toBe('collapsed');
    expect(sidebar.mode).toBe('collapsed');
  });
  it('the closed drawer takes no room beside the content', async () => {
    const { shell } = await mount({ screen: 'phone' });
    expect(box(part(shell, '.column')).width).toBeCloseTo(SIZE.phone.width - 2 * px('--nph-layout-margin-compact'), 0);
  });
});

describe('nph-shell route change (DP-SH10)', () => {
  it('sets document.title and puts the focus on the title of the Page header', async () => {
    const { shell } = await mount();
    const before = document.title;
    await shell.changeRoute('Send document - Signatures');
    expect(document.title).toBe('Send document - Signatures');
    const header = shell.querySelector('nph-page-header') as HTMLElement;
    expect(header.shadowRoot?.activeElement?.tagName).toBe('H1');
    document.title = before;
  });
  it('leaves the title alone when the new one is empty', async () => {
    const { shell } = await mount();
    const before = document.title;
    await shell.changeRoute('   ');
    expect(document.title).toBe(before);
  });
  it('focusMain moves the focus to the main region', async () => {
    const { shell } = await mount();
    shell.focusMain();
    expect(shell.shadowRoot?.activeElement).toBe(part(shell, 'main'));
  });
});

describe('nph-shell input', () => {
  it('an unknown menu or screen draws nothing and says so in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { shell } = await mount({});
    shell.setAttribute('menu', 'sideways');
    await shell.updateComplete;
    expect(shell.hasAttribute('data-nph-rendered')).toBe(false);
    expect(getComputedStyle(shell).display).toBe('none');
    expect(error.mock.calls.some((call) => String(call[0]).includes('"menu"'))).toBe(true);
    shell.setAttribute('menu', 'open');
    shell.setAttribute('screen', 'tablet');
    await shell.updateComplete;
    expect(shell.hasAttribute('data-nph-rendered')).toBe(false);
    expect(error.mock.calls.some((call) => String(call[0]).includes('"screen"'))).toBe(true);
  });
});

describe('nph-shell css', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
  it('reads only tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
    }
  });
  it('never consumes a core or theme token', () => {
    expect(componentCss).not.toMatch(/--nph-core-|--nph-theme-/);
  });
  it('declares only the two redefinitions of tokens it owns and its internal ring', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]).sort();
    expect(declared).toEqual(['--_ring', '--nph-control-height-default', '--nph-select-background'].sort());
  });
  it('sets only the semantic tokens of the frame', () => {
    const used = [...new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g))].sort();
    expect(used).toEqual(
      [
        '--nph-border-width',
        '--nph-color-background-sunken',
        '--nph-color-card',
        '--nph-color-foreground',
        '--nph-control-height-default',
        '--nph-control-height-large',
        '--nph-focus-border',
        '--nph-focus-halo',
        '--nph-focus-ring-width',
        '--nph-layout-gutter',
        '--nph-layout-header-height',
        '--nph-layout-margin-compact',
        '--nph-layout-margin-default',
        '--nph-layout-margin-wide',
        '--nph-layout-max-app',
        '--nph-radius-control',
        '--nph-select-background',
        '--nph-shell-content-padding-block',
        '--nph-shell-content-padding-block-compact',
        '--nph-shell-region-gap',
        '--nph-space-inline',
        '--nph-space-inline-tight',
        '--nph-text-label-md-font-family',
        '--nph-text-label-md-font-size',
        '--nph-text-label-md-font-weight',
        '--nph-text-label-md-letter-spacing',
        '--nph-text-label-md-line-height',
      ].sort(),
    );
  });
  it('has no literal color, size, motion or elevation', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('100%', '').replaceAll('50%', '').replace(/@container \(width >= 80rem\)/, '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|@media)\b/);
  });
});
