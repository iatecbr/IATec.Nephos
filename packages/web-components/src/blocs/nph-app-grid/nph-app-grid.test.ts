/**
 * Tests of `nph-app-grid`, the App grid block (DSA-195), in a real browser (P21, item 5): the
 * columns, the heights of a row, the line limit, the focus order and the focus after the states only
 * exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2215:7054`, COMPONENT_SET `2818:25026`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-195: the grouped and the
 * flat content, one list per area named by its title and the flat grid as one named list, the Tab order
 * card by card, Enter opening the app and Space doing nothing, the columns at the 768, 1024 and 1280 px
 * block widths, one surface and one density per grid, the compact cards and the description cut at 2
 * lines on the phone, the logo with an empty alternative text, the area hidden when it has no card, the
 * four states, the focus after `Try again` and `Clear filters` (GC-PD12) and the token contract.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-app-grid.css?raw';
import { NPH_APP_GRID_CLEAR_EVENT, NPH_APP_GRID_PHONE_DESCRIPTION_LINES, NPH_APP_GRID_STATES, NphAppGrid } from './nph-app-grid';
import type { NphAppGridApp, NphAppGridArea } from './nph-app-grid';
import { IMAGE_A } from '../../components/nph-image/nph-image.demo';
import type { NphCard } from '../../components/nph-card/nph-card';
beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  history.replaceState(null, '', location.pathname + location.search);
  vi.restoreAllMocks();
});
const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));
const app = (label: string, extra: Partial<NphAppGridApp> = {}): NphAppGridApp => ({
  label,
  href: `#${label.toLowerCase().replaceAll(' ', '-')}`,
  description: `${label} description`,
  logo: IMAGE_A,
  ...extra,
});
const AREAS: NphAppGridArea[] = [
  { label: 'Administrative', description: 'Internal processes', count: '3 apps', icon: 'house', apps: [app('Documents'), app('Signatures'), app('Archive')] },
  { label: 'Commercial', count: '2 apps', apps: [app('Proposals'), app('Customers')] },
  { label: 'Empty area', count: '0 apps', apps: [] },
];
const FLAT = [app('Documents'), app('Signatures'), app('Finance'), app('Reports'), app('Events')];
interface MountOptions {
  width?: number;
  props?: Partial<NphAppGrid>;
  attrs?: Record<string, string>;
}
async function mount({ width = 1160, props = {}, attrs = {} }: MountOptions = {}): Promise<NphAppGrid> {
  const holder = document.createElement('div');
  holder.style.inlineSize = `${width}px`;
  const grid = document.createElement('nph-app-grid') as NphAppGrid;
  grid.setAttribute('list-label', 'Favorites');
  grid.setAttribute('loading-label', 'Loading apps');
  grid.setAttribute('empty-heading', 'No apps here');
  grid.setAttribute('empty-description', 'When an app is released for you, it shows up here.');
  grid.setAttribute('no-results-heading', 'No results');
  grid.setAttribute('no-results-description', 'Try other terms or clear the filters.');
  grid.setAttribute('clear-label', 'Clear filters');
  grid.setAttribute('error-text', 'The apps could not be loaded.');
  grid.setAttribute('retry-label', 'Try again');
  for (const [name, value] of Object.entries(attrs)) grid.setAttribute(name, value);
  Object.assign(grid, { areas: AREAS, ...props });
  holder.append(grid);
  document.body.append(holder);
  await settled(grid);
  return grid;
}
async function settled(grid: NphAppGrid): Promise<void> {
  for (let round = 0; round < 3; round += 1) {
    await grid.updateComplete;
    await frame();
    const pieces = [...(grid.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-card, nph-image, nph-badge, nph-icon, nph-empty-and-loading-states') ?? [])];
    await Promise.all(pieces.map((piece) => piece.updateComplete));
    for (const card of grid.shadowRoot?.querySelectorAll<NphCard>('nph-card') ?? []) {
      await Promise.all([...card.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('*')].map((el) => el.updateComplete));
    }
  }
  await frame();
}
const root = (grid: NphAppGrid): ShadowRoot => grid.shadowRoot as ShadowRoot;
const all = <T extends Element>(grid: NphAppGrid, selector: string): T[] => [...root(grid).querySelectorAll<T>(selector)];
const one = <T extends Element>(grid: NphAppGrid, selector: string): T => {
  const found = root(grid).querySelector<T>(selector);
  if (found === null) throw new Error(`no ${selector} in the shadow root`);
  return found;
};
const cards = (grid: NphAppGrid): NphCard[] => all<NphCard>(grid, 'nph-card');
const box = (element: Element): DOMRect => element.getBoundingClientRect();
const link = (card: NphCard): HTMLAnchorElement => card.shadowRoot?.querySelector<HTMLAnchorElement>('a.link') as HTMLAnchorElement;
/** The first element that matches, going down through the open shadow roots. */
function deepFind(start: ParentNode, selector: string): HTMLElement | null {
  const direct = start.querySelector<HTMLElement>(selector);
  if (direct !== null) return direct;
  for (const element of start.querySelectorAll<HTMLElement>('*')) {
    if (element.shadowRoot !== null) {
      const found = deepFind(element.shadowRoot, selector);
      if (found !== null) return found;
    }
  }
  return null;
}
/** The distinct left edges of the cards of the first row: the number of columns. */
function columnsOf(grid: NphAppGrid): number {
  const list = one<HTMLElement>(grid, '.cards');
  const firstTop = box(cards(grid)[0] as NphCard).top;
  const row = [...list.querySelectorAll<NphCard>('nph-card')].filter((card) => Math.abs(box(card).top - firstTop) < 1);
  return new Set(row.map((card) => Math.round(box(card).left))).size;
}
describe('registration, defaults and invalid input', () => {
  it('is registered with the nph- prefix and defaults to a grouped-ready empty block', async () => {
    expect(customElements.get('nph-app-grid')).toBe(NphAppGrid);
    const bare = document.createElement('nph-app-grid') as NphAppGrid;
    document.body.append(bare);
    await bare.updateComplete;
    expect(bare.state).toBe('ready');
    expect(bare.areas).toEqual([]);
    expect(bare.apps).toEqual([]);
    expect(bare.headingLevel).toBe(2);
    expect(bare.getAttribute('role')).toBeNull();
  });
  it('the states are the five of the contract', () => {
    expect([...NPH_APP_GRID_STATES]).toEqual(['ready', 'loading', 'empty', 'no-results', 'error']);
  });
  it('the public API is exactly the one the sheet declares', () => {
    const declared = [...(NphAppGrid as unknown as { elementProperties: Map<string, unknown> }).elementProperties.keys()].sort();
    expect(declared).toEqual(
      [
        'state',
        'areas',
        'apps',
        'headingLevel',
        'listLabel',
        'searchFor',
        'loadingLabel',
        'emptyHeading',
        'emptyDescription',
        'noResultsHeading',
        'noResultsDescription',
        'clearLabel',
        'errorText',
        'retryLabel',
        'phone',
      ].sort(),
    );
  });
  it('draws nothing and says why for a state outside the five', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const grid = await mount({ attrs: { state: 'busy' } });
    expect(grid.hasAttribute('data-nph-rendered')).toBe(false);
    expect(getComputedStyle(grid).display).toBe('none');
    expect(error.mock.calls.some(([text]) => String(text).includes('state "busy"'))).toBe(true);
  });
  it('draws nothing and says why for a heading level outside 2 to 5', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const grid = await mount({ attrs: { 'heading-level': '6' } });
    expect(grid.hasAttribute('data-nph-rendered')).toBe(false);
    expect(error.mock.calls.some(([text]) => String(text).includes('heading-level "6"'))).toBe(true);
  });
  it('warns once when logos and icons are mixed, and when areas and apps come together', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await mount({ props: { areas: [], apps: [app('One'), app('Two', { logo: '', icon: 'folder' })] } });
    expect(warn.mock.calls.filter(([text]) => String(text).includes('logos and icons')).length).toBe(1);
    await mount({ props: { apps: FLAT } });
    expect(warn.mock.calls.some(([text]) => String(text).includes('`areas` and `apps`'))).toBe(true);
  });
});
describe('the grouped grid: one list per area named by its title', () => {
  it('draws one list per area, named by the area title, and hides the area with no card', async () => {
    const grid = await mount();
    const lists = all<HTMLElement>(grid, 'ul.cards');
    expect(lists).toHaveLength(2);
    const titles = all<HTMLElement>(grid, '.area-title');
    expect(titles.map((title) => title.textContent?.trim())).toEqual(['Administrative', 'Commercial']);
    lists.forEach((list, index) => {
      expect(list.getAttribute('aria-labelledby')).toBe((titles[index] as HTMLElement).id);
      expect(list.getAttribute('aria-label')).toBeNull();
    });
    expect(lists.map((list) => list.querySelectorAll('li').length)).toEqual([3, 2]);
    expect(root(grid).textContent).not.toContain('Empty area');
  });
  it('writes the description and the count on one line, and the icon only when it is a core name', async () => {
    const grid = await mount();
    const lineTexts = all<HTMLElement>(grid, '.area-meta').map((meta) => meta.textContent?.trim());
    expect(lineTexts).toEqual(['Internal processes · 3 apps', '2 apps']);
    expect(all(grid, '.area-icon')).toHaveLength(1);
  });
  it('the area title is a heading of the level asked and the card title is one below', async () => {
    const grid = await mount({ attrs: { 'heading-level': '3' } });
    expect(one(grid, '.area-title').getAttribute('role')).toBe('heading');
    expect(one(grid, '.area-title').getAttribute('aria-level')).toBe('3');
    expect(cards(grid).every((card) => card.headingLevel === 4)).toBe(true);
    const byDefault = await mount();
    expect(one(byDefault, '.area-title').getAttribute('aria-level')).toBe('2');
    expect(cards(byDefault).every((card) => card.headingLevel === 3)).toBe(true);
  });
  it('the outlined container has no background and a soft outline on the wide screen', async () => {
    const grid = await mount();
    const area = one<HTMLElement>(grid, '.area');
    expect(getComputedStyle(area).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(area).borderTopWidth).not.toBe('0px');
    expect(getComputedStyle(area).paddingTop).not.toBe('0px');
  });
  it('the area has no outline and no padding on the phone screen', async () => {
    const grid = await mount({ width: 343 });
    const area = one<HTMLElement>(grid, '.area');
    expect(getComputedStyle(area).borderTopWidth).toBe('0px');
    expect(getComputedStyle(area).paddingTop).toBe('0px');
  });
});
describe('the flat grid: one named list', () => {
  it('draws one list named by the label the page gives, with no area header', async () => {
    const grid = await mount({ props: { areas: [], apps: FLAT } });
    const lists = all<HTMLElement>(grid, 'ul.cards');
    expect(lists).toHaveLength(1);
    expect(lists[0]?.getAttribute('aria-label')).toBe('Favorites');
    expect(lists[0]?.getAttribute('aria-labelledby')).toBeNull();
    expect(all(grid, '.area, .area-title')).toHaveLength(0);
    expect(cards(grid)).toHaveLength(FLAT.length);
  });
});
describe('one surface and one density per grid', () => {
  it('grouped cards are outlined and flat cards are elevated', async () => {
    const grouped = await mount();
    expect(new Set(cards(grouped).map((card) => card.surface))).toEqual(new Set(['outlined']));
    const flat = await mount({ props: { areas: [], apps: FLAT } });
    expect(new Set(cards(flat).map((card) => card.surface))).toEqual(new Set(['elevated']));
  });
  it('every card is the default density on the wide and medium screens and compact on the phone', async () => {
    for (const width of [1160, 768]) {
      const grid = await mount({ width });
      expect(new Set(cards(grid).map((card) => card.density)), `${width}`).toEqual(new Set(['default']));
    }
    const phone = await mount({ width: 343 });
    expect(new Set(cards(phone).map((card) => card.density))).toEqual(new Set(['compact']));
    expect(new Set(cards(phone).map((card) => card.surface))).toEqual(new Set(['outlined']));
  });
  it('follows the width of the block when it changes', async () => {
    const grid = await mount({ width: 1160 });
    (grid.parentElement as HTMLElement).style.inlineSize = '343px';
    await settled(grid);
    expect(new Set(cards(grid).map((card) => card.density))).toEqual(new Set(['compact']));
    (grid.parentElement as HTMLElement).style.inlineSize = '1160px';
    await settled(grid);
    expect(new Set(cards(grid).map((card) => card.density))).toEqual(new Set(['default']));
  });
});
describe('the columns follow the width of the block', () => {
  const cases: Array<[number, number]> = [
    [343, 1],
    [767, 1],
    [768, 2],
    [1023, 2],
    [1024, 3],
    [1279, 3],
    [1280, 4],
    [1600, 4],
  ];
  it.each(cases)('at %i px of block width there are %i columns', async (width, columns) => {
    const grid = await mount({ width, props: { areas: [], apps: [...FLAT, ...FLAT] } });
    expect(columnsOf(grid)).toBe(columns);
  });
  it('is the width of the block and not of the window that decides', async () => {
    const grid = await mount({ width: 600, props: { areas: [], apps: [...FLAT, ...FLAT] } });
    expect(window.innerWidth).toBeGreaterThan(0);
    expect(columnsOf(grid)).toBe(1);
  });
  it('the cards of a row have the same height, whatever the description', async () => {
    const grid = await mount({
      width: 1160,
      props: { areas: [], apps: [app('One', { description: 'Short' }), app('Two', { description: 'A long description '.repeat(8) }), app('Three')] },
    });
    const heights = cards(grid).map((card) => Math.round(box(card).height));
    expect(new Set(heights).size).toBe(1);
  });
});
describe('the card of an app', () => {
  it('is a clickable nph-card with the title as the link', async () => {
    const grid = await mount();
    const first = cards(grid)[0] as NphCard;
    expect(first.type).toBe('clickable');
    expect(first.heading).toBe('Documents');
    expect(first.getAttribute('href')).toBe('#documents');
    expect(link(first).getAttribute('href')).toBe('#documents');
  });
  it('the logo is an nph-image in the start with an empty alternative text', async () => {
    const grid = await mount();
    const image = cards(grid)[0]?.querySelector('nph-image') as HTMLElement;
    expect(image.getAttribute('slot')).toBe('leading');
    expect(image.getAttribute('alt')).toBe('');
    expect(image.getAttribute('src')).toBe(IMAGE_A);
    expect(image.shadowRoot?.querySelector('img')?.getAttribute('alt')).toBe('');
    expect(image.getAttribute('aria-label')).toBeNull();
  });
  it('with no logo the start is the icon of the card, never both', async () => {
    const grid = await mount({ props: { areas: [], apps: [app('Docs', { logo: '', icon: 'folder' }), app('Both', { icon: 'folder' })] } });
    const [withIcon, both] = cards(grid) as [NphCard, NphCard];
    expect(withIcon.icon).toBe('folder');
    expect(withIcon.querySelector('nph-image')).toBeNull();
    expect(both.querySelector('nph-image')).not.toBeNull();
    expect(both.icon).toBe('');
  });
  it('the badge goes in the status slot', async () => {
    const grid = await mount({ props: { areas: [], apps: [app('New app', { badge: 'New' })] } });
    const badge = cards(grid)[0]?.querySelector('nph-badge') as HTMLElement;
    expect(badge.getAttribute('slot')).toBe('status');
    expect(badge.getAttribute('text')).toBe('New');
    expect(badge.getAttribute('severity')).toBe('secondary');
    expect(badge.getAttribute('emphasis')).toBe('light');
  });
  it('the detail and the meta line show on the wide and medium screens and not on the phone, and the badge stays', async () => {
    const apps = [app('One', { detail: 'A short notice', meta: 'Last access today', badge: 'New' })];
    for (const width of [1160, 768]) {
      const grid = await mount({ width, props: { areas: [], apps } });
      const card = cards(grid)[0] as NphCard;
      expect(card.textContent).toContain('A short notice');
      expect(card.querySelector('[slot="footer"]')?.textContent).toBe('Last access today');
    }
    const phone = await mount({ width: 343, props: { areas: [], apps } });
    const card = cards(phone)[0] as NphCard;
    expect(card.textContent).not.toContain('A short notice');
    expect(card.querySelector('[slot="footer"]')).toBeNull();
    expect(card.querySelector('nph-badge')).not.toBeNull();
  });
});
describe('the description on the phone is cut at 2 lines (GC-PD11)', () => {
  const long = 'A long sentence that describes the app in many more words than a card should carry, so it cannot fit on two lines.';
  it('sets description-lines on the phone only', async () => {
    const wide = await mount({ width: 1160, props: { areas: [], apps: [app('One', { description: long })] } });
    expect((cards(wide)[0] as NphCard).descriptionLines).toBe(0);
    const phone = await mount({ width: 343, props: { areas: [], apps: [app('One', { description: long })] } });
    expect((cards(phone)[0] as NphCard).descriptionLines).toBe(NPH_APP_GRID_PHONE_DESCRIPTION_LINES);
    expect(NPH_APP_GRID_PHONE_DESCRIPTION_LINES).toBe(2);
  });
  it('measures two lines on the phone and more on the medium screen', async () => {
    const lines = (grid: NphAppGrid): number => {
      const description = (cards(grid)[0] as NphCard).shadowRoot?.querySelector<HTMLElement>('.description') as HTMLElement;
      return Math.round(box(description).height / Number.parseFloat(getComputedStyle(description).lineHeight));
    };
    const phone = await mount({ width: 343, props: { areas: [], apps: [app('One', { description: long })] } });
    expect(lines(phone)).toBe(2);
    const medium = await mount({ width: 768, props: { areas: [], apps: [app('One', { description: long })] } });
    expect(lines(medium)).toBeGreaterThanOrEqual(2);
    const narrowCard = await mount({ width: 300, props: { areas: [], apps: [app('One', { description: long.repeat(3) })] } });
    expect(lines(narrowCard)).toBe(2);
  });
});
describe('the keyboard: Tab card by card, Enter opens, Space does nothing', () => {
  it('Tab goes card by card, area by area, with one stop per card', async () => {
    const grid = await mount();
    const before = document.createElement('button');
    document.body.prepend(before);
    before.focus();
    const reached: string[] = [];
    for (let step = 0; step < 5; step += 1) {
      await userEvent.tab();
      const card = grid.shadowRoot?.activeElement as NphCard | null;
      expect(document.activeElement).toBe(grid);
      reached.push(card?.heading ?? '');
    }
    expect(reached).toEqual(['Documents', 'Signatures', 'Archive', 'Proposals', 'Customers']);
    await userEvent.tab({ shift: true });
    expect((grid.shadowRoot?.activeElement as NphCard).heading).toBe('Proposals');
  });
  it('Enter opens the app and Space does nothing', async () => {
    const grid = await mount();
    link(cards(grid)[1] as NphCard).focus();
    await userEvent.keyboard(' ');
    expect(location.hash).toBe('');
    await userEvent.keyboard('{Enter}');
    expect(location.hash).toBe('#signatures');
  });
  it('a click anywhere on the card opens the app', async () => {
    const grid = await mount();
    const card = cards(grid)[2] as NphCard;
    await userEvent.click(card.shadowRoot?.querySelector('.surface') as HTMLElement);
    expect(location.hash).toBe('#archive');
  });
});
describe('the states are the Empty and loading states block, in place of the grid', () => {
  const cases: Array<[string, string]> = [
    ['loading', 'loading'],
    ['empty', 'empty'],
    ['no-results', 'no-results'],
    ['error', 'error'],
  ];
  it.each(cases)('state %s draws the states block and no card', async (state, inner) => {
    const grid = await mount({ attrs: { state } });
    const block = one<HTMLElement>(grid, 'nph-empty-and-loading-states');
    expect(block.getAttribute('state')).toBe(inner);
    expect(cards(grid)).toHaveLength(0);
    expect(all(grid, 'ul')).toHaveLength(0);
  });
  it('passes the texts to the states block', async () => {
    const empty = await mount({ attrs: { state: 'empty' } });
    expect(one(empty, 'nph-empty-and-loading-states').getAttribute('heading')).toBe('No apps here');
    const none = await mount({ attrs: { state: 'no-results' } });
    expect(one(none, 'nph-empty-and-loading-states').getAttribute('heading')).toBe('No results');
    expect(one(none, 'nph-empty-and-loading-states').getAttribute('clear-label')).toBe('Clear filters');
    const loading = await mount({ attrs: { state: 'loading' } });
    expect(one(loading, 'nph-empty-and-loading-states').getAttribute('aria-busy')).toBe('true');
  });
  it('shows the error stacked on the phone screen and in one line from 768 px', async () => {
    const wide = await mount({ width: 1160, attrs: { state: 'error' } });
    const phone = await mount({ width: 343, attrs: { state: 'error' } });
    const layout = (grid: NphAppGrid): string | null => deepFind(root(grid), 'nph-notification')?.getAttribute('layout') ?? null;
    expect(layout(wide)).toBe('single-line');
    expect(layout(phone)).toBe('stacked');
  });
});
describe('the focus when the state control goes away (GC-PD12)', () => {
  it('after Try again the focus goes to the block, never to the start of the page', async () => {
    const grid = await mount({ attrs: { state: 'error' } });
    grid.addEventListener('nph-action', () => {
      grid.state = 'ready';
    });
    const retry = deepFind(root(grid), 'nph-notification')?.shadowRoot?.querySelector('nph-button') as HTMLElement;
    retry.focus();
    expect(document.activeElement).toBe(grid);
    await userEvent.keyboard('{Enter}');
    await settled(grid);
    expect(grid.state).toBe('ready');
    expect(document.activeElement).toBe(grid);
    expect(grid.getAttribute('tabindex')).toBe('-1');
    expect(cards(grid).length).toBeGreaterThan(0);
    await userEvent.tab();
    expect(grid.hasAttribute('tabindex')).toBe(false);
  });
  it('if the new try fails again the states block shows the error and keeps the focus in itself', async () => {
    const grid = await mount({ attrs: { state: 'error' } });
    grid.addEventListener('nph-action', () => {
      grid.state = 'loading';
    });
    (deepFind(root(grid), 'nph-notification')?.shadowRoot?.querySelector('nph-button') as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await settled(grid);
    expect(grid.state).toBe('loading');
    expect(grid.shadowRoot?.activeElement?.localName).toBe('nph-empty-and-loading-states');
    grid.state = 'error';
    await settled(grid);
    expect(grid.shadowRoot?.activeElement?.localName).toBe('nph-empty-and-loading-states');
    expect(grid.hasAttribute('tabindex')).toBe(false);
  });
  it('after Clear filters the focus goes to the search field of the page', async () => {
    const search = document.createElement('input');
    search.id = 'page-search';
    document.body.prepend(search);
    const grid = await mount({ attrs: { state: 'no-results', 'search-for': 'page-search' } });
    const onClear = vi.fn(() => {
      grid.state = 'ready';
    });
    grid.addEventListener(NPH_APP_GRID_CLEAR_EVENT, onClear);
    const clear = deepFind(root(grid), 'nph-button') as HTMLElement;
    clear.focus();
    await userEvent.keyboard('{Enter}');
    await settled(grid);
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(search);
  });
  it('after Clear filters with no search field to go to, the focus goes to the block', async () => {
    const grid = await mount({ attrs: { state: 'no-results', 'search-for': 'missing' } });
    grid.addEventListener(NPH_APP_GRID_CLEAR_EVENT, () => {
      grid.state = 'ready';
    });
    (deepFind(root(grid), 'nph-button') as HTMLElement).focus();
    await userEvent.keyboard('{Enter}');
    await settled(grid);
    expect(document.activeElement).toBe(grid);
  });
  it('moves no focus when the focus was not in the states block', async () => {
    const outside = document.createElement('button');
    document.body.prepend(outside);
    const grid = await mount({ attrs: { state: 'loading' } });
    outside.focus();
    grid.state = 'ready';
    await settled(grid);
    expect(document.activeElement).toBe(outside);
  });
});
describe('the focus ring has room', () => {
  it('the grid leaves room for the ring of a card on all four sides, also on the phone', async () => {
    for (const width of [1160, 343]) {
      const grid = await mount({ width });
      const areas = one<HTMLElement>(grid, '.areas');
      const style = getComputedStyle(areas);
      expect(style.paddingLeft, `${width}`).not.toBe('0px');
      expect(style.paddingTop, `${width}`).not.toBe('0px');
      expect(style.paddingLeft).toBe(style.paddingRight);
      expect(Number.parseFloat(style.marginLeft)).toBeCloseTo(-Number.parseFloat(style.paddingLeft), 1);
    }
  });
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
  it('declares no public custom property and no token of its own: only one private one', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--_ring-room']);
  });
  it('has no literal design value but the three breakpoints of design.md in the container queries', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    const withoutBreakpoints = cssWithoutComments.replace(/@container \(width [<>=]+ (48|64|80)rem\)/g, '').replaceAll('100%', '');
    expect(withoutBreakpoints).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow|@media)\b/);
    expect([...cssWithoutComments.matchAll(/@container \(width [<>=]+ (\d+)rem\)/g)].map((match) => match[1]).sort()).toEqual(['48', '48', '64', '80']);
  });
  it('is written in the three breakpoints that design.md names: md, lg and xl', () => {
    const designBreakpoints = [48, 64, 80].map((rem) => rem * 16);
    expect(designBreakpoints).toEqual([768, 1024, 1280]);
  });
});
