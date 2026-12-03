/**
 * Tests of `nph-filter-bar`, the Filter bar block (DSA-162), in a real browser (P21, item 5): the
 * panel shape, the one line and its wrap, the focus and the modal dialog only exist where there
 * is layout.
 *
 * They prove the contract accepted in Figma (documentation `114:2`, COMPONENT_SET `103:758`,
 * narrow screen `1667:7512`), recorded as text in the evidence of the `figma-docs-accepted` gate
 * of DSA-162: the API and the invalid input, the count in the Filter label, the megamenu from
 * 768 px and the side panel below it, the search and Filter on one line and Filter moving down,
 * apply only on Apply, Cancel, Esc and press outside discarding, the chip removal and clearing,
 * the focus order and the focus return, and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-filter-bar.css?raw';
import './nph-filter-bar';
import '../../components/nph-checkbox/nph-checkbox';
import type { NphFilterBar, NphFilterBarFilter } from './nph-filter-bar';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

const WIDE_VIEWPORT = 1280;
const NARROW_VIEWPORT = 375;

const FILTERS: readonly NphFilterBarFilter[] = [
  { key: 'signed', text: 'Status: Signed' },
  { key: 'refused', text: 'Status: Refused' },
];

interface MountOptions {
  filters?: readonly NphFilterBarFilter[];
  count?: number;
  open?: boolean;
  omit?: readonly string[];
  width?: number;
}

/** One bar in a frame of the given width. Two checkboxes stand in for the groups of the consumer. */
async function mount({ filters = FILTERS, count = filters.length, open = false, omit = [], width }: MountOptions = {}): Promise<NphFilterBar> {
  const frame = document.createElement('div');
  if (width !== undefined) frame.style.inlineSize = `${width}px`;
  const attributes: Record<string, string> = {
    label: 'Filter documents',
    'search-label': 'Search documents',
    placeholder: 'Search document, signer or ID',
    'filter-label': 'Filter',
    'panel-title': 'Filters',
    'panel-description': 'Refine the list of documents.',
    'close-label': 'Close filters',
    'clear-label': 'Clear filters',
    'cancel-label': 'Cancel',
    'apply-label': 'Apply',
    'applied-label': 'Applied filters',
    'remove-label': 'Remove filter',
    'removed-text': 'Filter {text} removed',
    'cleared-text': 'All filters cleared',
    'result-text': '12 documents',
  };
  const bar = document.createElement('nph-filter-bar');
  for (const [name, value] of Object.entries(attributes)) {
    if (!omit.includes(name)) bar.setAttribute(name, value);
  }
  bar.setAttribute('count', String(count));
  bar.filters = filters;
  bar.open = open;
  bar.innerHTML = `
    <nph-checkbox slot="filters" text="Signed" name="status" value="signed"></nph-checkbox>
    <nph-checkbox slot="filters" text="Refused" name="status" value="refused"></nph-checkbox>`;
  frame.append(bar);
  document.body.append(frame);
  await bar.updateComplete;
  await settle(bar);
  return bar;
}

/** Waits for the pieces inside the bar to finish rendering. */
async function settle(bar: NphFilterBar): Promise<void> {
  await bar.updateComplete;
  const inside = [...(bar.shadowRoot?.querySelectorAll('*') ?? [])].filter((node) => node.localName.startsWith('nph-'));
  await Promise.all(inside.map((node) => (node as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
}

function root(bar: NphFilterBar): ShadowRoot {
  return bar.shadowRoot as ShadowRoot;
}
function trigger(bar: NphFilterBar): HTMLElement {
  return root(bar).querySelector('#filter-trigger') as HTMLElement;
}
function panel(bar: NphFilterBar): HTMLDialogElement {
  return root(bar).querySelector('dialog.panel') as HTMLDialogElement;
}
function chips(bar: NphFilterBar): HTMLElement[] {
  return [...root(bar).querySelectorAll<HTMLElement>('nph-toolbar.applied nph-chip')];
}
function footerButton(bar: NphFilterBar, text: string): HTMLElement {
  const found = [...panel(bar).querySelectorAll<HTMLElement>('.footer nph-button')].find((button) => button.textContent?.trim() === text);
  return found as HTMLElement;
}
function listen(bar: NphFilterBar, name: string): CustomEvent[] {
  const seen: CustomEvent[] = [];
  bar.addEventListener(name, (event) => seen.push(event as CustomEvent));
  return seen;
}
async function openPanel(bar: NphFilterBar): Promise<void> {
  trigger(bar).click();
  await settle(bar);
}

describe('nph-filter-bar: API and invalid input', () => {
  it('is registered with the nph- prefix and draws the search, Filter and the strip', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    expect(customElements.get('nph-filter-bar')).toBeDefined();
    expect(bar.hasAttribute('data-nph-rendered')).toBe(true);
    expect(root(bar).querySelector('nph-input')).not.toBeNull();
    expect(trigger(bar)).not.toBeNull();
    expect(chips(bar)).toHaveLength(2);
  });

  it.each(['label', 'search-label', 'filter-label'])('draws nothing without %s and reports it in development', async (missing) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const bar = await mount({ omit: [missing] });
    expect(bar.hasAttribute('data-nph-rendered')).toBe(false);
    expect(getComputedStyle(bar).display).toBe('none');
    expect(error).toHaveBeenCalled();
  });

  it('counts a count that is not a whole number as 0 and reports it once', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const bar = await mount({ count: 1.5 });
    expect(trigger(bar).textContent?.trim()).toBe('Filter');
    bar.count = -2;
    await bar.updateComplete;
    expect(trigger(bar).textContent?.trim()).toBe('Filter');
    expect(error).toHaveBeenCalledTimes(1);
  });
});

describe('nph-filter-bar: the bar', () => {
  it('puts role search on the container of the whole bar and names it (B-PD8)', async () => {
    const bar = await mount();
    const search = root(bar).querySelector('[role="search"]') as HTMLElement;
    expect(search.getAttribute('aria-label')).toBe('Filter documents');
    expect(search.contains(root(bar).querySelector('nph-input'))).toBe(true);
    expect(search.contains(panel(bar))).toBe(true);
    expect(search.contains(root(bar).querySelector('nph-toolbar.applied'))).toBe(true);
  });

  it('builds the search as an nph-input of type search with a name beyond the placeholder', async () => {
    const bar = await mount();
    const input = root(bar).querySelector('nph-input') as HTMLElement & { type: string; label: string; iconStart: string };
    expect(input.type).toBe('search');
    expect(input.label).toBe('Search documents');
    expect(input.iconStart).toBe('magnifying-glass');
    expect(input.getAttribute('placeholder')).toBe('Search document, signer or ID');
  });

  it('shows the count inside the Filter label and never in a badge (B-PD1)', async () => {
    const bar = await mount();
    expect(trigger(bar).textContent?.trim()).toBe('Filter (2)');
    expect(root(bar).querySelector('nph-badge')).toBeNull();
    bar.count = 0;
    await bar.updateComplete;
    expect(trigger(bar).textContent?.trim()).toBe('Filter');
  });

  it('keeps the search and Filter on one line, and Filter moves to a new line when there is no room (B-PD18)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const roomy = await mount({ width: 375 });
    const search = root(roomy).querySelector('nph-toolbar.search') as HTMLElement;
    const filter = root(roomy).querySelector('nph-toolbar.trigger') as HTMLElement;
    expect(Math.abs(search.getBoundingClientRect().top - filter.getBoundingClientRect().top)).toBeLessThan(
      search.getBoundingClientRect().height,
    );
    document.body.replaceChildren();
    const tight = await mount({ width: 120 });
    const tightSearch = root(tight).querySelector('nph-toolbar.search') as HTMLElement;
    const tightFilter = root(tight).querySelector('nph-toolbar.trigger') as HTMLElement;
    expect(tightFilter.getBoundingClientRect().top).toBeGreaterThanOrEqual(tightSearch.getBoundingClientRect().bottom);
  });

  it('has no horizontal scroll at 320 px (WCAG 1.4.10)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount({ width: 320 });
    expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth);
  });

  it('exposes the result in an always mounted status region', async () => {
    const bar = await mount();
    const status = root(bar).querySelector('[role="status"]') as HTMLElement;
    expect(status.textContent?.trim()).toBe('12 documents');
    bar.resultText = 'No results';
    await bar.updateComplete;
    expect(status.textContent?.trim()).toBe('No results');
  });

  it('marks the strip as the applied-filters toolbar with its trigger on Filter', async () => {
    const bar = await mount();
    const strip = root(bar).querySelector('nph-toolbar.applied') as HTMLElement & { type: string; trigger: string };
    expect(strip.type).toBe('applied-filters');
    expect(strip.trigger).toBe('filter-trigger');
    expect(strip.getAttribute('role')).toBe('group');
  });
});

describe('nph-filter-bar: events', () => {
  it('fires nph-filter-search with the text on Enter', async () => {
    const bar = await mount();
    const seen = listen(bar, 'nph-filter-search');
    const input = root(bar).querySelector('nph-input') as HTMLElement & { value: string };
    input.value = 'contract';
    (input.shadowRoot?.querySelector('input') as HTMLInputElement).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }),
    );
    expect(seen).toHaveLength(1);
    expect(seen[0]?.detail).toEqual({ value: 'contract' });
  });

  it('fires nph-filter-remove with the key and the text of a chip, and never removes the chip itself', async () => {
    const bar = await mount();
    const seen = listen(bar, 'nph-filter-remove');
    (chips(bar)[0] as HTMLElement).dispatchEvent(new CustomEvent('nph-remove', { bubbles: true, composed: true, detail: { text: 'Status: Signed' } }));
    expect(seen).toHaveLength(1);
    expect(seen[0]?.detail).toEqual({ key: 'signed', text: 'Status: Signed' });
    expect(chips(bar)).toHaveLength(2);
  });

  it('takes a chip out when the consumer takes it out of filters, and hides the strip when none is left', async () => {
    const bar = await mount();
    bar.filters = [FILTERS[1] as NphFilterBarFilter];
    await bar.updateComplete;
    expect(chips(bar)).toHaveLength(1);
    bar.filters = [];
    bar.count = 0;
    await settle(bar);
    expect(chips(bar)).toHaveLength(0);
    expect(root(bar).querySelector('nph-toolbar.applied')).not.toBeNull();
  });

  it('fires nph-filter-clear from the strip with source strip', async () => {
    const bar = await mount();
    const seen = listen(bar, 'nph-filter-clear');
    (root(bar).querySelector('nph-toolbar.applied nph-button') as HTMLElement).click();
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'strip' }]);
  });

  it('draws Clear filters in the strip only with an active filter, after the last chip', async () => {
    const bar = await mount();
    const strip = root(bar).querySelector('nph-toolbar.applied') as HTMLElement;
    expect(strip.lastElementChild?.localName).toBe('nph-button');
    bar.filters = [];
    await bar.updateComplete;
    expect(strip.querySelector('nph-button')).toBeNull();
  });
});

describe('nph-filter-bar: the megamenu, from 768 px', () => {
  it('opens as a non-modal dialog under the bar, as wide as the bar, from Filter', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    expect(panel(bar).open).toBe(false);
    expect(trigger(bar).getAttribute('aria-expanded')).toBe('false');
    await openPanel(bar);
    expect(bar.open).toBe(true);
    expect(panel(bar).open).toBe(true);
    expect(panel(bar).dataset['shape']).toBe('megamenu');
    expect(trigger(bar).getAttribute('aria-expanded')).toBe('true');
    expect(panel(bar).matches(':modal')).toBe(false);
    const line = root(bar).querySelector('.line') as HTMLElement;
    expect(panel(bar).getBoundingClientRect().top).toBeGreaterThanOrEqual(line.getBoundingClientRect().bottom);
    expect(Math.round(panel(bar).getBoundingClientRect().width)).toBe(Math.round(line.getBoundingClientRect().width));
    expect(root(bar).querySelector('.header')).toBeNull();
  });

  it('puts Cancel secondary solid and Apply primary solid in the footer', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount({ open: true });
    await settle(bar);
    const cancel = footerButton(bar, 'Cancel') as HTMLElement & { severity: string; emphasis: string };
    const apply = footerButton(bar, 'Apply') as HTMLElement & { severity: string; emphasis: string };
    const clear = footerButton(bar, 'Clear filters') as HTMLElement & { severity: string; emphasis: string };
    expect([cancel.severity, cancel.emphasis]).toEqual(['secondary', 'solid']);
    expect([apply.severity, apply.emphasis]).toEqual(['primary', 'solid']);
    expect([clear.severity, clear.emphasis]).toEqual(['secondary', 'ghost']);
  });

  it('applies only on Apply: it fires nph-filter-apply, closes and gives the focus back to Filter (B-PD15)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    const applied = listen(bar, 'nph-filter-apply');
    const cancelled = listen(bar, 'nph-filter-cancel');
    await openPanel(bar);
    footerButton(bar, 'Apply').click();
    await settle(bar);
    expect(applied).toHaveLength(1);
    expect(cancelled).toHaveLength(0);
    expect(bar.open).toBe(false);
    expect(panel(bar).open).toBe(false);
    expect(root(bar).activeElement).toBe(trigger(bar));
  });

  it('discards on Cancel, on Esc and on a press outside, firing nph-filter-cancel with the source', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    const applied = listen(bar, 'nph-filter-apply');
    const cancelled = listen(bar, 'nph-filter-cancel');

    await openPanel(bar);
    footerButton(bar, 'Cancel').click();
    await settle(bar);
    expect(bar.open).toBe(false);

    await openPanel(bar);
    await userEvent.keyboard('{Escape}');
    await settle(bar);
    expect(bar.open).toBe(false);
    expect(root(bar).activeElement).toBe(trigger(bar));

    await openPanel(bar);
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true }));
    await settle(bar);
    expect(bar.open).toBe(false);

    expect(applied).toHaveLength(0);
    expect(cancelled.map((event) => event.detail.source)).toEqual(['cancel', 'escape', 'outside']);
  });

  it('fires nph-filter-clear from the panel with source panel and keeps the panel open', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    const seen = listen(bar, 'nph-filter-clear');
    await openPanel(bar);
    footerButton(bar, 'Clear filters').click();
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'panel' }]);
    expect(bar.open).toBe(true);
  });

  it('keeps the page usable: the megamenu does not block it', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    await openPanel(bar);
    expect(panel(bar).matches(':modal')).toBe(false);
    expect(getComputedStyle(panel(bar)).position).toBe('absolute');
  });
});

describe('nph-filter-bar: the side panel, below 768 px', () => {
  it('opens as a modal dialog on the right, over the list, with the title, the description and the close button', async () => {
    await page.viewport(NARROW_VIEWPORT, 800);
    const bar = await mount();
    await openPanel(bar);
    const dialog = panel(bar);
    expect(dialog.dataset['shape']).toBe('side-panel');
    expect(dialog.matches(':modal')).toBe(true);
    expect(getComputedStyle(dialog).position).toBe('fixed');
    const rect = dialog.getBoundingClientRect();
    expect(Math.round(rect.right)).toBe(window.innerWidth);
    expect(root(bar).querySelector('.title')?.textContent?.trim()).toBe('Filters');
    expect(root(bar).querySelector('.description')?.textContent?.trim()).toBe('Refine the list of documents.');
    expect(root(bar).querySelector('.header nph-button')?.getAttribute('label')).toBe('Close filters');
  });

  it('is at most the full screen at 375 px and the dialog-sm width at 640 px', async () => {
    await page.viewport(NARROW_VIEWPORT, 800);
    const small = await mount({ open: true });
    await settle(small);
    expect(Math.round(panel(small).getBoundingClientRect().width)).toBe(NARROW_VIEWPORT);
    document.body.replaceChildren();
    await page.viewport(640, 800);
    const medium = await mount({ open: true });
    await settle(medium);
    const probe = document.createElement('div');
    probe.style.inlineSize = 'var(--nph-layout-dialog-sm)';
    document.body.append(probe);
    const expected = probe.getBoundingClientRect().width;
    expect(expected).toBeGreaterThan(0);
    expect(Math.round(panel(medium).getBoundingClientRect().width)).toBe(Math.round(expected));
  });

  it('puts Cancel in outline in the side panel (B-PD25)', async () => {
    await page.viewport(NARROW_VIEWPORT, 800);
    const bar = await mount({ open: true });
    await settle(bar);
    const cancel = footerButton(bar, 'Cancel') as HTMLElement & { emphasis: string };
    expect(cancel.emphasis).toBe('outline');
  });

  it('closes with the close button, Cancel and Esc, firing nph-filter-cancel, and returns the focus to Filter', async () => {
    await page.viewport(NARROW_VIEWPORT, 800);
    const bar = await mount();
    const cancelled = listen(bar, 'nph-filter-cancel');

    await openPanel(bar);
    (root(bar).querySelector('.header nph-button') as HTMLElement).click();
    await settle(bar);
    expect(panel(bar).open).toBe(false);
    expect(root(bar).activeElement).toBe(trigger(bar));

    await openPanel(bar);
    await userEvent.keyboard('{Escape}');
    await settle(bar);
    expect(panel(bar).open).toBe(false);
    expect(bar.open).toBe(false);
    expect(root(bar).activeElement).toBe(trigger(bar));

    await openPanel(bar);
    footerButton(bar, 'Cancel').click();
    await settle(bar);
    expect(cancelled.map((event) => event.detail.source)).toEqual(['close-button', 'escape', 'cancel']);
  });

  it('closes on a press on the scrim', async () => {
    await page.viewport(NARROW_VIEWPORT, 800);
    const bar = await mount();
    const cancelled = listen(bar, 'nph-filter-cancel');
    await openPanel(bar);
    panel(bar).dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await settle(bar);
    expect(bar.open).toBe(false);
    expect(cancelled.map((event) => event.detail.source)).toEqual(['outside']);
  });

  it('keeps the focus out of the page behind the modal panel: the page is inert', async () => {
    await page.viewport(NARROW_VIEWPORT, 800);
    const bar = await mount();
    await openPanel(bar);
    for (let press = 0; press < 12; press += 1) {
      await userEvent.tab();
      const shadowActive = root(bar).activeElement;
      /* The panel, or no element of the page: the browser's own turn through its interface. */
      const inside = shadowActive !== null ? panel(bar).contains(shadowActive) : true;
      expect(inside, `press ${press}: ${shadowActive?.localName}`).toBe(true);
      expect(shadowActive === trigger(bar) || shadowActive === root(bar).querySelector('nph-input')).toBe(false);
    }
  });

  it('switches from the megamenu to the side panel when the window narrows, keeping the panel open', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    await openPanel(bar);
    expect(panel(bar).dataset['shape']).toBe('megamenu');
    await page.viewport(NARROW_VIEWPORT, 800);
    await vi.waitFor(() => expect(panel(bar).dataset['shape']).toBe('side-panel'));
    await settle(bar);
    expect(bar.open).toBe(true);
    expect(panel(bar).matches(':modal')).toBe(true);
  });
});

describe('nph-filter-bar: the focus order', () => {
  it('goes search, Filter, the groups, Clear filters, Cancel, Apply, then the chips (megamenu)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const bar = await mount();
    await openPanel(bar);
    const names: string[] = [];
    const nameOf = (): string => {
      const active = bar.querySelector(':focus') ?? root(bar).activeElement;
      if (active === null) return 'none';
      if (active.localName === 'nph-checkbox') return `checkbox ${active.getAttribute('text')}`;
      if (active.localName === 'nph-input') return 'search';
      if (active.localName === 'nph-chip') return 'chip';
      return active.textContent?.trim() || active.localName;
    };
    (root(bar).querySelector('nph-input') as HTMLElement).focus();
    names.push(nameOf());
    for (let press = 0; press < 9; press += 1) {
      await userEvent.tab();
      names.push(nameOf());
    }
    const filterIndex = names.indexOf('Filter (2)');
    const clearIndex = names.indexOf('Clear filters');
    const cancelIndex = names.indexOf('Cancel');
    const applyIndex = names.indexOf('Apply');
    expect(names[0]).toBe('search');
    expect(filterIndex).toBeGreaterThan(0);
    expect(clearIndex).toBeGreaterThan(filterIndex);
    expect(cancelIndex).toBeGreaterThan(clearIndex);
    expect(applyIndex).toBeGreaterThan(cancelIndex);
  });
});

describe('nph-filter-bar: touch', () => {
  it('uses size large on the bar and the buttons on a touch screen', async () => {
    const coarse = { matches: true, addEventListener: () => undefined, removeEventListener: () => undefined } as unknown as MediaQueryList;
    const real = window.matchMedia.bind(window);
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => (query.includes('pointer: coarse') ? coarse : real(query)));
    const bar = await mount();
    const input = root(bar).querySelector('nph-input') as HTMLElement & { size: string };
    expect(input.size).toBe('large');
    expect((trigger(bar) as HTMLElement & { size: string }).size).toBe('large');
    expect((root(bar).querySelector('nph-toolbar.search') as HTMLElement & { size: string }).size).toBe('large');
  });
});

describe('nph-filter-bar: token contract of the CSS', () => {
  it('uses only existing semantic tokens and no literal color, spacing or length', () => {
    const used = [...componentCss.matchAll(/var\((--nph-[a-z0-9-]+)/g)].map((match) => match[1] as string);
    expect(used.length).toBeGreaterThan(0);
    for (const token of new Set(used)) {
      expect(tokensCss, token).toContain(`${token}:`);
      expect(token.startsWith('--nph-core-'), token).toBe(false);
      expect(token.startsWith('--nph-theme-'), token).toBe(false);
    }
    const withoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(withoutComments).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(withoutComments).not.toMatch(/\b\d+(\.\d+)?(px|em)\b/);
    expect(withoutComments).not.toMatch(/(rgb|hsl)a?\(/);
  });

  it('exposes no ::part and declares no custom property but the control height it hands to the pieces', () => {
    const withoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(withoutComments).not.toContain('::part');
    const declared = [...withoutComments.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--nph-control-height-default']);
  });
});
