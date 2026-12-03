/**
 * Tests of `nph-app-launcher`, the App launcher block (DSA-163), in a real browser (P21, item 5):
 * the layout, the scroll, the focus ring and the contrast only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `903:5712`, COMPONENT_SET `887:20058`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-163: the shell, the nav
 * with one named list per area and one native link per app, the current app, the states loading,
 * empty and error, the footer outside the scroll, the focus order and the return of focus to the
 * trigger, the full focus ring of the cells at the edges while scrolled (M-PD17), `aria-busy`,
 * the contrast of the label (M-PD12) and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-app-launcher.css?raw';
import { NPH_APP_LAUNCHER_DEFAULT_ICON, NPH_APP_LAUNCHER_STATES, NphAppLauncher } from './nph-app-launcher';
import type { NphAppLauncherArea } from './nph-app-launcher';
import type { NphPopover } from '../../components/nph-popover/nph-popover';

const originalMatchMedia = window.matchMedia;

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
  window.matchMedia = originalMatchMedia;
});

const HEADING = 'Apps by area';
const FOOTER = 'See all apps';
const FOOTER_HREF = '/apps';
const EMPTY = 'No apps yet';
const ERROR_TEXT = 'The apps could not be loaded.';
const RETRY = 'Try again';
const LOADING = 'Loading the apps';

const AREAS: readonly NphAppLauncherArea[] = [
  {
    label: 'Documents',
    apps: [
      { label: 'Signature', href: '/signature', icon: 'file-lines' },
      { label: 'Contracts', href: '/contracts', icon: 'folder', current: true },
      { label: 'Archive', href: '/archive' },
    ],
  },
  {
    label: 'People',
    apps: [
      { label: 'Directory', href: '/directory', icon: 'user' },
      { label: 'Time off', href: '/time-off', icon: 'calendar' },
    ],
  },
];

/** Many areas, so the body overflows and scrolls. */
function manyAreas(): NphAppLauncherArea[] {
  return Array.from({ length: 8 }, (_, area) => ({
    label: `Area ${area + 1}`,
    apps: Array.from({ length: 6 }, (_, app) => ({ label: `App ${area + 1}.${app + 1}`, href: `/a/${area}/${app}` })),
  }));
}

interface MountOptions {
  areas?: readonly NphAppLauncherArea[];
  state?: string;
  footer?: boolean;
  open?: boolean;
}

interface Setup {
  block: NphAppLauncher;
  trigger: HTMLButtonElement;
  popover: NphPopover;
}

/** The trigger sits in the same root as the block, as in the top bar; the block draws the panel. */
async function mount({ areas = AREAS, state, footer = true, open = false }: MountOptions = {}): Promise<Setup> {
  const trigger = document.createElement('button');
  trigger.id = 'apps-trigger';
  trigger.textContent = 'Apps';
  const block = document.createElement('nph-app-launcher');
  block.setAttribute('for', 'apps-trigger');
  block.setAttribute('heading', HEADING);
  if (footer) {
    block.setAttribute('footer-label', FOOTER);
    block.setAttribute('footer-href', FOOTER_HREF);
  }
  block.setAttribute('empty-heading', EMPTY);
  block.setAttribute('error-text', ERROR_TEXT);
  block.setAttribute('retry-label', RETRY);
  block.setAttribute('loading-label', LOADING);
  if (state !== undefined) block.setAttribute('state', state);
  if (open) block.setAttribute('open', '');
  block.areas = areas;
  document.body.append(trigger, block);
  await block.updateComplete;
  const popover = block.querySelector('nph-popover') as NphPopover;
  await popover?.updateComplete;
  await frames(2);
  return { block, trigger, popover };
}

async function frames(count: number): Promise<void> {
  for (let i = 0; i < count; i += 1) await new Promise((resolve) => requestAnimationFrame(resolve));
}

async function openPanel({ trigger, popover }: Setup): Promise<void> {
  trigger.click();
  await popover.updateComplete;
  await frames(3);
}

const body = (block: NphAppLauncher): HTMLElement => block.querySelector('.body') as HTMLElement;
const links = (block: NphAppLauncher): HTMLAnchorElement[] => [...block.querySelectorAll<HTMLAnchorElement>('a.app')];
const footerLink = (block: NphAppLauncher): HTMLAnchorElement | null => block.querySelector('a.footer-link');
const px = (value: string): number => Number.parseFloat(value);

/** WCAG relative luminance and contrast ratio, from computed `rgb()` colors. */
function luminance(color: string): number {
  const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((channel) => {
    const value = Number(channel) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

describe('registration and API', () => {
  it('defines nph-app-launcher only once', () => {
    expect(customElements.get('nph-app-launcher')).toBe(NphAppLauncher);
  });

  it('has the documented defaults', () => {
    const block = new NphAppLauncher();
    expect(block.state).toBe('ready');
    expect(block.open).toBe(false);
    expect(block.areas).toEqual([]);
    expect(block.for).toBe('');
    expect(NPH_APP_LAUNCHER_STATES).toEqual(['ready', 'loading', 'error']);
  });

  it('draws into its own light DOM, so the popover shares a root with the trigger', async () => {
    const { block, trigger, popover } = await mount();
    expect(block.shadowRoot).toBeNull();
    expect(popover.parentElement).toBe(block);
    expect(popover.getRootNode()).toBe(trigger.getRootNode());
    expect(popover.getAttribute('for')).toBe('apps-trigger');
    expect(popover.getAttribute('heading')).toBe(HEADING);
  });

  it('adopts its stylesheet once in the root, whatever the number of blocks', async () => {
    await mount();
    const second = document.createElement('nph-app-launcher');
    document.body.append(second);
    await second.updateComplete;
    const adopted = document.adoptedStyleSheets.filter((sheet) =>
      [...sheet.cssRules].some((rule) => rule.cssText.includes('nph-app-launcher')),
    );
    expect(adopted).toHaveLength(1);
  });

  it('draws nothing for a state outside the three, with the error only in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { block, popover } = await mount({ state: 'ghost' });
    expect(popover).toBeNull();
    expect(block.querySelector('nph-popover')).toBeNull();
    expect(block.hasAttribute('data-nph-rendered')).toBe(false);
    expect(getComputedStyle(block).display).toBe('none');
    expect(error).toHaveBeenCalled();
  });

  it('takes the md width below 768 px of the window, and lg from there', async () => {
    const { popover } = await mount();
    expect(popover.getAttribute('size')).toBe(window.innerWidth < 768 ? 'md' : 'lg');
    document.body.replaceChildren();
    const listeners: Array<(event: { matches: boolean }) => void> = [];
    window.matchMedia = (() => ({
      matches: true,
      addEventListener: (_: string, listener: (event: { matches: boolean }) => void) => listeners.push(listener),
      removeEventListener: () => undefined,
    })) as unknown as typeof window.matchMedia;
    const narrow = await mount();
    expect(narrow.popover.getAttribute('size')).toBe('md');
    listeners.forEach((listener) => listener({ matches: false }));
    await narrow.block.updateComplete;
    expect(narrow.popover.getAttribute('size')).toBe('lg');
  });

  it('follows the popover: open set by the trigger shows on the block, and the other way', async () => {
    const setup = await mount();
    expect(setup.block.open).toBe(false);
    await openPanel(setup);
    expect(setup.popover.open).toBe(true);
    await vi.waitFor(() => expect(setup.block.open).toBe(true));
    expect(setup.block.hasAttribute('open')).toBe(true);
    setup.block.open = false;
    await setup.block.updateComplete;
    await vi.waitFor(() => expect(setup.popover.open).toBe(false));
  });
});

describe('the nav, the lists and the links', () => {
  it('is one nav named by the title, with one list per area named by its title', async () => {
    const { block } = await mount();
    const landmarks = block.querySelectorAll('nav');
    expect(landmarks).toHaveLength(1);
    expect(landmarks[0]?.getAttribute('aria-label')).toBe(HEADING);
    const lists = [...block.querySelectorAll('ul.grid')];
    expect(lists).toHaveLength(2);
    for (const [index, list] of lists.entries()) {
      const titleId = list.getAttribute('aria-labelledby') ?? '';
      const title = block.querySelector(`#${titleId}`);
      expect(title?.textContent?.trim()).toBe(AREAS[index]?.label);
      expect(title?.tagName).toBe('H3');
      expect(list.getAttribute('role')).toBe('list');
    }
  });

  it('puts a divider between the areas, and none before the first', async () => {
    const { block } = await mount();
    const nav = block.querySelector('nav') as HTMLElement;
    const children = [...nav.children].map((child) => child.tagName.toLowerCase());
    expect(children).toEqual(['section', 'nph-separator', 'section']);
  });

  it('draws one native link per app, the whole cell, with the name below the symbol', async () => {
    const setup = await mount();
    await openPanel(setup);
    const { block } = setup;
    const cells = links(block);
    expect(cells).toHaveLength(5);
    expect(cells.map((cell) => cell.getAttribute('href'))).toEqual([
      '/signature',
      '/contracts',
      '/archive',
      '/directory',
      '/time-off',
    ]);
    for (const cell of cells) {
      expect(cell.getAttribute('role')).toBeNull();
      expect(cell.querySelector('.label')?.textContent?.trim()).not.toBe('');
      const box = cell.getBoundingClientRect();
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
      const symbol = (cell.querySelector('.symbol') as HTMLElement).getBoundingClientRect();
      const label = (cell.querySelector('.label') as HTMLElement).getBoundingClientRect();
      expect(symbol.bottom).toBeLessThanOrEqual(label.top);
    }
    expect(block.querySelector('[role="menu"], [role="menuitem"], nph-button')).toBeNull();
  });

  it('draws a decorative symbol: the icon asked for, or the default, and a logo with empty alternative text', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { block } = await mount({
      areas: [
        {
          label: 'A',
          apps: [
            { label: 'One', href: '/1', icon: 'user' },
            { label: 'Two', href: '/2' },
            { label: 'Three', href: '/3', icon: 'not-an-icon' },
            { label: 'Four', href: '/4', logo: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' },
          ],
        },
      ],
    });
    const names = links(block).map((cell) => cell.querySelector('.symbol nph-icon')?.getAttribute('name') ?? null);
    expect(names).toEqual(['user', NPH_APP_LAUNCHER_DEFAULT_ICON, NPH_APP_LAUNCHER_DEFAULT_ICON, null]);
    const icon = block.querySelector('.symbol nph-icon') as HTMLElement;
    expect(icon.getAttribute('label')).toBeNull();
    const logo = block.querySelector('.symbol img') as HTMLImageElement;
    expect(logo.getAttribute('alt')).toBe('');
    expect(error).toHaveBeenCalled();
  });

  it('skips an area with no app', async () => {
    const { block } = await mount({ areas: [{ label: 'Empty', apps: [] }, ...AREAS] });
    expect(block.querySelectorAll('section.area')).toHaveLength(2);
    expect(block.textContent).not.toContain('Empty');
  });

  it('draws the symbol square in color/muted with the color/border-subtle outline, in every state of the cell', async () => {
    const { block } = await mount();
    const [rest, current] = [links(block)[0] as HTMLElement, links(block)[1] as HTMLElement];
    for (const cell of [rest, current]) {
      const symbol = getComputedStyle(cell.querySelector('.symbol') as HTMLElement);
      const probe = document.createElement('div');
      probe.style.backgroundColor = 'var(--nph-color-muted)';
      probe.style.borderColor = 'var(--nph-color-border-subtle)';
      document.body.append(probe);
      expect(symbol.backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
      expect(symbol.borderTopColor).toBe(getComputedStyle(probe).borderTopColor);
      expect(px(symbol.borderTopWidth)).toBeGreaterThan(0);
      probe.remove();
    }
  });
});

describe('the current app', () => {
  it('is marked by surface, check and aria-current, and only that one', async () => {
    const { block } = await mount();
    const cells = links(block);
    const marked = cells.filter((cell) => cell.getAttribute('aria-current') === 'page');
    expect(marked).toHaveLength(1);
    expect(marked[0]?.getAttribute('href')).toBe('/contracts');
    expect(marked[0]?.querySelector('nph-icon.check')?.getAttribute('name')).toBe('check');
    expect(block.querySelectorAll('nph-icon.check')).toHaveLength(1);
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--nph-color-primary-surface)';
    document.body.append(probe);
    expect(getComputedStyle(marked[0] as HTMLElement).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
    probe.remove();
    const rest = cells.find((cell) => cell !== marked[0]) as HTMLElement;
    expect(getComputedStyle(rest).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(rest.hasAttribute('aria-current')).toBe(false);
  });

  it('draws no mark when no app is current: the Figma default', async () => {
    const { block } = await mount({ areas: [{ label: 'A', apps: [{ label: 'One', href: '/1' }] }] });
    expect(block.querySelector('[aria-current]')).toBeNull();
    expect(block.querySelector('nph-icon.check')).toBeNull();
  });

  it('puts the cell in color/accent on hover', async () => {
    const setup = await mount();
    await openPanel(setup);
    const cell = links(setup.block)[0] as HTMLElement;
    await userEvent.hover(cell);
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'var(--nph-color-accent)';
    document.body.append(probe);
    await vi.waitFor(() => expect(getComputedStyle(cell).backgroundColor).toBe(getComputedStyle(probe).backgroundColor));
    probe.remove();
  });
});

describe('the states', () => {
  it('loading: skeleton in place of the squares and labels, aria-busy on the body, a waiting notice, no link', async () => {
    const { block } = await mount({ state: 'loading' });
    expect(body(block).getAttribute('aria-busy')).toBe('true');
    expect(block.querySelectorAll('nph-skeleton').length).toBeGreaterThan(0);
    expect(block.querySelector('a.app')).toBeNull();
    expect(block.querySelector('nav')).toBeNull();
    expect(block.querySelector('[role="status"]')?.textContent?.trim()).toBe(LOADING);
    expect(block.querySelector('.areas')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('loading: has the shape of the grid, so the layout does not move', async () => {
    const loaded = await mount();
    const loadedCell = loaded.block.querySelector('li > a.app')?.getBoundingClientRect();
    document.body.replaceChildren();
    const loading = await mount({ state: 'loading' });
    const cell = loading.block.querySelector('li.skeleton-cell') as HTMLElement;
    const symbol = loading.block.querySelector('.skeleton-symbol') as HTMLElement;
    const loadedSymbol = (await mount()).block.querySelector('.symbol') as HTMLElement;
    expect(symbol.getBoundingClientRect().width).toBe(loadedSymbol.getBoundingClientRect().width);
    expect(symbol.getBoundingClientRect().height).toBe(loadedSymbol.getBoundingClientRect().height);
    expect(cell.getBoundingClientRect().width).toBeCloseTo(loadedCell?.width ?? 0, 0);
  });

  it('not loading: aria-busy is false', async () => {
    const { block } = await mount();
    expect(body(block).getAttribute('aria-busy')).toBe('false');
  });

  it('empty: ready with no app draws nph-empty with no button or link, and the footer stays', async () => {
    const { block } = await mount({ areas: [] });
    const empty = block.querySelector('nph-empty');
    expect(empty?.getAttribute('heading')).toBe(EMPTY);
    expect(block.querySelector('nav')).toBeNull();
    expect(block.querySelector('nph-button, button, a.app')).toBeNull();
    expect(footerLink(block)?.textContent).toContain(FOOTER);
  });

  it('error: an inline error notification with Try again, and the footer stays', async () => {
    const { block } = await mount({ state: 'error' });
    const notification = block.querySelector('nph-notification');
    expect(notification?.getAttribute('placement')).toBe('inline');
    expect(notification?.getAttribute('severity')).toBe('error');
    expect(notification?.getAttribute('description')).toBe(ERROR_TEXT);
    expect(notification?.getAttribute('action')).toBe(RETRY);
    expect(block.querySelector('a.app')).toBeNull();
    expect(footerLink(block)?.textContent).toContain(FOOTER);
  });

  it('error: the Try again action of the notification reaches the block', async () => {
    const { block } = await mount({ state: 'error' });
    const seen = vi.fn();
    block.addEventListener('nph-action', seen);
    block.querySelector('nph-notification')?.dispatchEvent(new CustomEvent('nph-action', { bubbles: true, composed: true }));
    expect(seen).toHaveBeenCalledOnce();
  });
});

describe('the footer link', () => {
  it('is a native link in the footer slot of the popover, with the text and an arrow', async () => {
    const setup = await mount();
    await openPanel(setup);
    const { block, popover } = setup;
    const link = footerLink(block) as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe(FOOTER_HREF);
    expect(link.getAttribute('slot')).toBe('footer');
    expect(link.parentElement).toBe(popover);
    expect(link.querySelector('nph-icon')?.getAttribute('name')).toBe('arrow-right');
    expect(link.querySelector('nph-icon')?.getAttribute('label')).toBeNull();
    const box = link.getBoundingClientRect();
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
  });

  it('is drawn only with a text and a destination', async () => {
    const { block } = await mount({ footer: false });
    expect(footerLink(block)).toBeNull();
    block.setAttribute('footer-label', FOOTER);
    await block.updateComplete;
    expect(footerLink(block)).toBeNull();
    block.setAttribute('footer-href', FOOTER_HREF);
    await block.updateComplete;
    expect(footerLink(block)).not.toBeNull();
  });

  it('is in color/link, with no box, and underlined on hover', async () => {
    const setup = await mount();
    await openPanel(setup);
    const link = footerLink(setup.block) as HTMLElement;
    const probe = document.createElement('div');
    probe.style.color = 'var(--nph-color-link)';
    document.body.append(probe);
    expect(getComputedStyle(link).color).toBe(getComputedStyle(probe).color);
    probe.remove();
    expect(getComputedStyle(link).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(link).textDecorationLine).toBe('none');
    await userEvent.hover(link);
    await vi.waitFor(() => expect(getComputedStyle(link).textDecorationLine).toBe('underline'));
  });
});

describe('the scroll', () => {
  it('scrolls the body in its own container, and the footer stays outside it, fixed', async () => {
    const setup = await mount({ areas: manyAreas() });
    await openPanel(setup);
    const area = body(setup.block);
    expect(getComputedStyle(area).overflowY).toBe('auto');
    expect(area.scrollHeight).toBeGreaterThan(area.clientHeight);
    expect(area.clientHeight).toBeLessThanOrEqual(window.innerHeight / 2 + 1);
    expect(area.contains(footerLink(setup.block))).toBe(false);
    const before = (footerLink(setup.block) as HTMLElement).getBoundingClientRect().top;
    area.scrollTop = area.scrollHeight;
    await frames(2);
    expect(area.scrollTop).toBeGreaterThan(0);
    expect((footerLink(setup.block) as HTMLElement).getBoundingClientRect().top).toBeCloseTo(before, 0);
  });

  it('colors the native scrollbar with the scrollbar tokens', async () => {
    const { block } = await mount({ areas: manyAreas() });
    expect(componentCss).toContain('scrollbar-color: var(--nph-scrollbar-thumb) var(--nph-scrollbar-track)');
    expect(getComputedStyle(body(block)).scrollbarColor).not.toBe('auto');
  });

  it('keeps the whole focus ring of the first and third column, and of the first and last row, while scrolled (M-PD17)', async () => {
    const setup = await mount({ areas: manyAreas() });
    await openPanel(setup);
    const area = body(setup.block);
    const root = document.createElement('div');
    root.style.cssText = 'border-width: var(--nph-border-width); border-style: solid; padding: var(--nph-focus-ring-width)';
    document.body.append(root);
    const room = px(getComputedStyle(root).borderTopWidth) + px(getComputedStyle(root).paddingTop);
    root.remove();
    expect(room).toBeGreaterThan(0);
    const inside = (cell: HTMLElement): void => {
      const [box, scroller] = [cell.getBoundingClientRect(), area.getBoundingClientRect()];
      expect(box.left - room, 'left').toBeGreaterThanOrEqual(scroller.left - 0.5);
      expect(box.right + room, 'right').toBeLessThanOrEqual(scroller.right + 0.5);
    };
    const cells = links(setup.block);
    inside(cells[0] as HTMLElement);
    inside(cells[2] as HTMLElement);
    /* The first row, at the top. */
    area.scrollTop = 0;
    await frames(2);
    expect((cells[0] as HTMLElement).getBoundingClientRect().top - room).toBeGreaterThanOrEqual(area.getBoundingClientRect().top - 0.5);
    /* The last row, scrolled to the end. */
    area.scrollTop = area.scrollHeight;
    await frames(2);
    const last = cells[cells.length - 1] as HTMLElement;
    expect(last.getBoundingClientRect().bottom + room).toBeLessThanOrEqual(area.getBoundingClientRect().bottom + 0.5);
    inside(cells[cells.length - 3] as HTMLElement);
    inside(last);
  });

  it('takes the padding of the scroll container back with a negative margin, so the grid keeps its place', async () => {
    const { block } = await mount();
    const style = getComputedStyle(body(block));
    expect(px(style.paddingTop)).toBeGreaterThan(0);
    expect(px(style.marginTop)).toBeCloseTo(-px(style.paddingTop), 3);
  });
});

describe('keyboard and focus', () => {
  it('opens from the trigger, puts the focus on the first link, and goes through the links in visual order, then the footer link', async () => {
    const setup = await mount();
    setup.trigger.focus();
    await userEvent.keyboard('{Enter}');
    await setup.popover.updateComplete;
    await frames(3);
    expect(setup.popover.open).toBe(true);
    const cells = links(setup.block);
    await vi.waitFor(() => expect(document.activeElement).toBe(cells[0]));
    for (const cell of cells.slice(1)) {
      await userEvent.tab();
      expect(document.activeElement).toBe(cell);
    }
    await userEvent.tab();
    expect(document.activeElement).toBe(footerLink(setup.block));
  });

  it('closes on Esc and gives the focus back to the trigger', async () => {
    const setup = await mount();
    setup.trigger.focus();
    await userEvent.keyboard('{Enter}');
    await setup.popover.updateComplete;
    await frames(3);
    await vi.waitFor(() => expect(document.activeElement).toBe(links(setup.block)[0]));
    await userEvent.keyboard('{Escape}');
    await setup.popover.updateComplete;
    await frames(2);
    expect(setup.popover.open).toBe(false);
    expect(document.activeElement).toBe(setup.trigger);
  });

  it('writes aria-haspopup dialog, aria-expanded and aria-controls on the trigger, as nph-popover does', async () => {
    const setup = await mount();
    expect(setup.trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(setup.trigger.getAttribute('aria-expanded')).toBe('false');
    await openPanel(setup);
    expect(setup.trigger.getAttribute('aria-expanded')).toBe('true');
    expect(setup.trigger.getAttribute('aria-controls')).toBe(setup.popover.id);
  });

  it('shows a visible focus ring around the whole cell, and around the footer link', async () => {
    const setup = await mount();
    await openPanel(setup);
    await vi.waitFor(() => expect(document.activeElement).toBe(links(setup.block)[0]));
    const cell = links(setup.block)[0] as HTMLElement;
    const before = getComputedStyle(cell, '::before');
    const after = getComputedStyle(cell, '::after');
    expect(px(before.borderTopWidth)).toBeGreaterThan(0);
    expect(px(after.borderTopWidth)).toBeGreaterThan(0);
    expect(before.borderTopColor).not.toBe(after.borderTopColor);
    const link = footerLink(setup.block) as HTMLElement;
    link.focus({ focusVisible: true } as FocusOptions);
    await frames(2);
    expect(px(getComputedStyle(link, '::before').borderTopWidth)).toBeGreaterThan(0);
    expect(px(getComputedStyle(link, '::after').borderTopWidth)).toBeGreaterThan(0);
  });
});

describe('contrast, measured (M-PD12)', () => {
  const brands = [...new Set([...tokensCss.matchAll(/\[data-nph-brand="([\w-]+)"\]/g)].map((match) => match[1] ?? ''))];

  for (const scheme of ['light', 'dark'] as const) {
    it(`${scheme}: the app label is at least 4.5:1 on the panel, on color/accent and on color/primary-surface, in every brand`, async () => {
      expect(brands.length).toBeGreaterThan(0);
      for (const brand of brands) {
        document.body.replaceChildren();
        const part = document.createElement('div');
        part.setAttribute('data-nph-brand', brand);
        part.setAttribute('data-nph-color-scheme', scheme);
        document.body.append(part);
        const probe = (property: string, token: string): string => {
          const element = document.createElement('div');
          element.style.setProperty(property, `var(${token})`);
          part.append(element);
          const value = getComputedStyle(element).getPropertyValue(property);
          element.remove();
          return value;
        };
        const label = probe('color', '--nph-color-foreground');
        for (const surface of ['--nph-color-popover', '--nph-color-accent', '--nph-color-primary-surface']) {
          const background = probe('background-color', surface);
          expect(contrast(label, background), `${scheme} ${brand} ${surface}`).toBeGreaterThanOrEqual(4.5);
        }
        expect(contrast(probe('color', '--nph-color-primary-on-surface'), probe('background-color', '--nph-color-primary-surface')), `${scheme} ${brand} check`).toBeGreaterThanOrEqual(4.5);
        expect(contrast(probe('color', '--nph-color-link'), probe('background-color', '--nph-color-popover')), `${scheme} ${brand} link`).toBeGreaterThanOrEqual(4.5);
      }
    });
  }
});

describe('token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only semantic tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });

  it('declares no public custom property and no token of its own: only two private ones', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--_symbol-size', '--_ring-room']);
  });

  it('has no literal design value, but the 42 px of the symbol square (M-PD15) and the ratio of the window', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    const withoutAllowed = cssWithoutComments
      .replace('--_symbol-size: 42px', '')
      .replace('calc(100dvh / 2)', '')
      .replaceAll('inset(50%)', '')
      .replaceAll('100%', '');
    expect(withoutAllowed).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow)\b/);
  });

  it('starts every rule with the tag: a stylesheet of the light DOM must not reach other elements', () => {
    const selectors = [...cssWithoutComments.matchAll(/(^|\})\s*([^{}@\s][^{}]*)\{/g)].flatMap((match) =>
      (match[2] ?? '').split(',').map((selector) => selector.trim()),
    );
    expect(selectors.length).toBeGreaterThan(0);
    for (const selector of selectors) expect(selector, selector).toMatch(/^nph-app-launcher\b/);
  });
});
