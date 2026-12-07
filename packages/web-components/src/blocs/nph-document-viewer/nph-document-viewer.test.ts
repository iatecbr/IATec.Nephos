/**
 * Tests of `nph-document-viewer`, the Document viewer block (DSA-174), in a real browser (P21, item 5): the focus, the
 * scroll, the zoom and the measures only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2551:3468`, component sets `1935:416`, `1934:116` and
 * `1936:785`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-174: the frame region, the bar as
 * a toolbar with one Tab stop, the arrows with wrap, the focus that never falls to the body at a limit, the bar in reading
 * mode, the sheet area as one Tab stop, each sheet a region, the zoom steps, limits and menu, the announcements, the box
 * that operates as a button, the tag reached by the description, the boxes that take no focus, the grown click area, the
 * 4-4 dash, the five states of the block with their bars, one event per action of the person, the drop of a palette field
 * in percent of the page, and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-document-viewer.css?raw';
import { NphDocumentViewer } from './nph-document-viewer';
import type { NphDocumentViewerField, NphDocumentViewerTexts } from './nph-document-viewer';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  document.documentElement.removeAttribute('dir');
  vi.restoreAllMocks();
});

const TEXTS: Partial<NphDocumentViewerTexts> = {
  region: 'Document: {file}',
  toolbar: 'Document toolbar',
  previous: 'Previous page',
  next: 'Next page',
  zoomOut: 'Zoom out',
  zoomIn: 'Zoom in',
  download: 'Download PDF',
  more: 'More',
  page: 'Page {page} of {total}',
  zoomStatus: 'Zoom {zoom}%',
  required: 'Required',
};

const FIELDS: NphDocumentViewerField[] = [
  { id: 'f-sign', page: 1, x: 10, y: 10, width: 30, height: 8, state: 'to-sign', stateText: 'To sign', name: 'Ellen', label: 'To sign Ellen, Signature' },
  { id: 'f-done', page: 1, x: 10, y: 30, width: 30, height: 8, state: 'signed', stateText: 'Signed', name: 'Ellen' },
  { id: 'f-miss', page: 2, x: 10, y: 10, width: 30, height: 8, state: 'missing', stateText: 'Missing', name: 'Ellen', label: 'Missing Ellen, Initials' },
  { id: 'f-place', page: 2, x: 10, y: 40, width: 30, height: 8, state: 'placed', stateText: 'Placed', name: 'Ana' },
  { id: 'f-select', page: 2, x: 10, y: 60, width: 30, height: 8, state: 'selected', stateText: 'Selected', name: 'Ana' },
  { id: 'f-ro', page: 2, x: 10, y: 80, width: 30, height: 8, state: 'read-only', stateText: 'Read only', name: 'Ana' },
];

interface Options {
  mode?: string;
  navigation?: string;
  state?: string;
  total?: number;
  current?: number;
  zoom?: number;
  fit?: string;
  fields?: NphDocumentViewerField[];
  fileName?: string;
  width?: string;
  height?: string;
  shape?: string;
}

async function mount(options: Options = {}): Promise<NphDocumentViewer> {
  const { mode = 'sign', navigation = 'continuous', state = 'ready', total = 3, current = 1, zoom = 100, fit = '', fields = FIELDS, fileName = 'Contract.pdf', width = '60rem', height = '36rem', shape } = options;
  const box = document.createElement('div');
  box.style.cssText = `inline-size: ${width}; block-size: ${height};`;
  const element = document.createElement('nph-document-viewer') as NphDocumentViewer;
  element.setAttribute('mode', mode);
  element.setAttribute('navigation', navigation);
  element.setAttribute('state', state);
  if (shape !== undefined) element.setAttribute('loading-shape', shape);
  element.setAttribute('file-name', fileName);
  element.total = total;
  element.current = current;
  element.zoom = zoom;
  element.fit = fit as NphDocumentViewer['fit'];
  element.fields = fields;
  element.texts = TEXTS;
  box.append(element);
  document.body.append(box);
  await settle(element);
  return element;
}

async function settle(element: NphDocumentViewer): Promise<void> {
  await element.updateComplete;
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
  await element.updateComplete;
  for (const part of root(element).querySelectorAll<HTMLElement & { updateComplete?: Promise<boolean> }>('nph-button, nph-notification, nph-empty, nph-dropdown-menu')) {
    await part.updateComplete;
  }
}

function root(element: NphDocumentViewer): ShadowRoot {
  return element.shadowRoot as ShadowRoot;
}
function bar(element: NphDocumentViewer): HTMLElement {
  return root(element).querySelector('.bar') as HTMLElement;
}
function area(element: NphDocumentViewer): HTMLElement {
  return root(element).querySelector('.area') as HTMLElement;
}
function key(element: NphDocumentViewer, name: string): HTMLElement {
  const found = root(element).querySelector<HTMLElement>(`.bar [data-key="${name}"]`);
  if (found === null) throw new Error(`no button ${name}`);
  return found;
}
function focusedKey(element: NphDocumentViewer): string | null {
  const active = root(element).activeElement as HTMLElement | null;
  return active?.closest<HTMLElement>('[data-key]')?.dataset['key'] ?? null;
}
function sheets(element: NphDocumentViewer): HTMLElement[] {
  return [...root(element).querySelectorAll<HTMLElement>('.sheet[data-page]')];
}
function box(element: NphDocumentViewer, id: string): HTMLElement {
  const found = root(element).querySelector<HTMLElement>(`.box[data-id="${id}"]`);
  if (found === null) throw new Error(`no box ${id}`);
  return found;
}
function status(element: NphDocumentViewer): string {
  return root(element).querySelector('[role="status"]')?.textContent?.trim() ?? '';
}
function record<T = unknown>(element: NphDocumentViewer, name: string): T[] {
  const seen: T[] = [];
  element.addEventListener(name, (event) => seen.push((event as CustomEvent<T>).detail));
  return seen;
}
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('frame, bar and area', () => {
  it('is a region named by the file, with a toolbar and the sheet area as one Tab stop', async () => {
    const element = await mount();
    const frame = root(element).querySelector('.frame') as HTMLElement;
    expect(frame.getAttribute('role')).toBe('region');
    expect(frame.getAttribute('aria-label')).toBe('Document: Contract.pdf');
    expect(bar(element).getAttribute('role')).toBe('toolbar');
    expect(bar(element).getAttribute('aria-label')).toBe('Document toolbar');
    expect(area(element).getAttribute('tabindex')).toBe('0');
    expect(root(element).querySelector('.file-name')?.textContent).toBe('Contract.pdf');
  });

  it('puts the file name, the pages, the zoom and Download PDF in that order, and the counter as text', async () => {
    const element = await mount({ current: 2 });
    const order = [...bar(element).querySelectorAll<HTMLElement>('.file-name, [data-key]')].map((node) => node.dataset['key'] ?? 'name');
    expect(order).toEqual(['name', 'previous', 'next', 'zoom-out', 'zoom-value', 'zoom-in', 'download', 'more']);
    expect(root(element).querySelector('.counter')?.textContent).toBe('Page 2 of 3');
    expect(key(element, 'zoom-value').textContent?.trim()).toBe('100%');
    expect(key(element, 'download').textContent?.trim()).toBe('Download PDF');
    expect(key(element, 'download').getAttribute('icon-start')).toBe('download');
  });

  it('names the icon-only buttons by their label', async () => {
    const element = await mount();
    expect(key(element, 'previous').getAttribute('label')).toBe('Previous page');
    expect(key(element, 'zoom-in').getAttribute('label')).toBe('Zoom in');
    expect(key(element, 'more').getAttribute('label')).toBe('More');
  });

  it('cuts a long file name with an ellipsis and keeps the buttons in view', async () => {
    const element = await mount({ fileName: 'A very long contract name '.repeat(12) + '.pdf', width: '40rem' });
    const name = root(element).querySelector('.file-name') as HTMLElement;
    expect(getComputedStyle(name).textOverflow).toBe('ellipsis');
    expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    const frameBox = (root(element).querySelector('.frame') as HTMLElement).getBoundingClientRect();
    expect(key(element, 'download').getBoundingClientRect().right).toBeLessThanOrEqual(frameBox.right);
  });

  it('puts the bar at the top, out of the area that scrolls', async () => {
    const element = await mount();
    expect(bar(element).getBoundingClientRect().bottom).toBeLessThanOrEqual(area(element).getBoundingClientRect().top + 0.5);
    expect(getComputedStyle(area(element)).overflowY).toBe('auto');
  });
});

describe('the sheets', () => {
  it('draws one region per page in continuous scroll, each named by its page', async () => {
    const element = await mount();
    const all = sheets(element);
    expect(all).toHaveLength(3);
    all.forEach((sheet, index) => {
      expect(sheet.getAttribute('role')).toBe('region');
      expect(sheet.getAttribute('aria-label')).toBe(`Page ${index + 1} of 3`);
      expect(sheet.querySelector('slot')?.getAttribute('name')).toBe(`page-${index + 1}`);
    });
  });

  it('draws only the current sheet in single page', async () => {
    const element = await mount({ navigation: 'single', current: 2 });
    expect(sheets(element).map((sheet) => sheet.dataset['page'])).toEqual(['2']);
  });

  it('keeps the sheet light in both themes', async () => {
    const element = await mount();
    const sheet = sheets(element)[0] as HTMLElement;
    expect(sheet.getAttribute('data-nph-color-scheme')).toBe('light');
    const light = getComputedStyle(sheet).backgroundColor;
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    expect(getComputedStyle(sheet).backgroundColor).toBe(light);
    expect(getComputedStyle(area(element)).backgroundColor).not.toBe(light);
  });

  it('sizes the sheet by the page size and the zoom', async () => {
    const element = await mount({ zoom: 100 });
    expect(Math.round((sheets(element)[0] as HTMLElement).getBoundingClientRect().width)).toBe(612);
    element.zoom = 50;
    await settle(element);
    expect(Math.round((sheets(element)[0] as HTMLElement).getBoundingClientRect().width)).toBe(306);
  });

  it('fits the width of the area, and the whole page, and shows the percent that comes out', async () => {
    const element = await mount({ fit: 'width', width: '48rem' });
    const inner = area(element);
    const padding = Number.parseFloat(getComputedStyle(inner).paddingInlineStart) * 2;
    const sheet = (sheets(element)[0] as HTMLElement).getBoundingClientRect();
    expect(Math.abs(sheet.width - (inner.clientWidth - padding))).toBeLessThanOrEqual(1);
    expect(key(element, 'zoom-value').textContent?.trim()).toBe(`${Math.round(((inner.clientWidth - padding) / 612) * 100)}%`);
    element.fit = 'page';
    await settle(element);
    const page = (sheets(element)[0] as HTMLElement).getBoundingClientRect();
    expect(page.height).toBeLessThanOrEqual(inner.clientHeight);
  });
});

describe('the bar: one Tab stop, arrows and limits', () => {
  it('enters on the first button the person can reach and moves the stop with the focus', async () => {
    const element = await mount();
    const stops = [...bar(element).querySelectorAll<HTMLElement>('[data-key]')].filter((button) => button.getAttribute('tabindex') !== '-1' && button.checkVisibility());
    expect(stops.map((button) => button.dataset['key'])).toEqual(['next']);
    await userEvent.tab();
    expect(focusedKey(element)).toBe('next');
    await userEvent.keyboard('{ArrowRight}');
    expect(focusedKey(element)).toBe('zoom-out');
    const now = [...bar(element).querySelectorAll<HTMLElement>('[data-key]')].filter((button) => button.getAttribute('tabindex') !== '-1' && button.checkVisibility());
    expect(now.map((button) => button.dataset['key'])).toEqual(['zoom-out']);
  });

  it('goes with Left and Right, wraps at the ends and goes to the ends with Home and End', async () => {
    const element = await mount({ current: 2 });
    key(element, 'previous').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focusedKey(element)).toBe('download');
    await userEvent.keyboard('{ArrowRight}');
    expect(focusedKey(element)).toBe('previous');
    await userEvent.keyboard('{End}');
    expect(focusedKey(element)).toBe('download');
    await userEvent.keyboard('{Home}');
    expect(focusedKey(element)).toBe('previous');
    await userEvent.keyboard('{ArrowDown}');
    expect(focusedKey(element)).toBe('previous');
  });

  it('mirrors Left and Right in right-to-left writing', async () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const element = await mount({ current: 2 });
    key(element, 'previous').focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(focusedKey(element)).toBe('next');
  });

  it('leaves a key with a modifier alone', async () => {
    const element = await mount({ current: 2 });
    key(element, 'previous').focus();
    await userEvent.keyboard('{Control>}{ArrowRight}{/Control}');
    expect(focusedKey(element)).toBe('previous');
  });

  it('skips a button that a limit disables: Previous on the first page, minus at 50%, plus at 400%', async () => {
    const first = await mount({ current: 1 });
    expect(key(first, 'previous').hasAttribute('disabled')).toBe(true);
    const low = await mount({ zoom: 50 });
    expect(key(low, 'zoom-out').hasAttribute('disabled')).toBe(true);
    const high = await mount({ zoom: 400 });
    expect(key(high, 'zoom-in').hasAttribute('disabled')).toBe(true);
    key(high, 'zoom-value').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focusedKey(high)).toBe('download');
  });

  it('moves the focus to the pair when the button that has it becomes disabled', async () => {
    const element = await mount({ current: 2, total: 3 });
    key(element, 'next').focus();
    await userEvent.keyboard('{Enter}');
    await settle(element);
    expect(element.current).toBe(3);
    expect(key(element, 'next').hasAttribute('disabled')).toBe(true);
    expect(focusedKey(element)).toBe('previous');
  });

  it('moves the focus to the next active button when the pair is disabled too', async () => {
    const element = await mount({ current: 1, total: 2 });
    key(element, 'next').focus();
    await userEvent.keyboard('{Enter}');
    await settle(element);
    expect(focusedKey(element)).toBe('previous');
    element.total = 1;
    element.current = 1;
    await settle(element);
    expect(root(element).activeElement).not.toBeNull();
    expect(focusedKey(element)).not.toBeNull();
  });

  it('never leaves the focus on the body when plus reaches 400%', async () => {
    const element = await mount({ zoom: 200 });
    key(element, 'zoom-in').focus();
    await userEvent.keyboard('{Enter}');
    await settle(element);
    expect(element.zoom).toBe(400);
    expect(focusedKey(element)).toBe('zoom-out');
  });

  it('goes after the bar to the sheet area and then to the boxes that operate, top to bottom', async () => {
    const element = await mount();
    key(element, 'download').focus();
    await userEvent.tab();
    expect(root(element).activeElement).toBe(area(element));
    await userEvent.tab();
    expect((root(element).activeElement as HTMLElement).dataset['id']).toBe('f-sign');
  });
});

describe('pages and announcements', () => {
  it('goes to a page with Next and Previous, fires one event each and says the page when it stops changing', async () => {
    const element = await mount({ current: 1 });
    const seen = record(element, 'nph-viewer-page-change');
    await userEvent.click(key(element, 'next'));
    await settle(element);
    expect(element.current).toBe(2);
    expect(seen).toEqual([{ page: 2, source: 'button' }]);
    expect(root(element).querySelector('.counter')?.textContent).toBe('Page 2 of 3');
    expect(status(element)).toBe('Page 2 of 3');
    expect(root(element).querySelector('[role="status"]')?.getAttribute('aria-live')).toBe('polite');
  });

  it('shows the page in single page and fires one event', async () => {
    const element = await mount({ navigation: 'single', current: 1 });
    const seen = record(element, 'nph-viewer-page-change');
    await userEvent.click(key(element, 'next'));
    await settle(element);
    expect(sheets(element).map((sheet) => sheet.dataset['page'])).toEqual(['2']);
    expect(seen).toHaveLength(1);
  });

  it('fires one event after the scroll stops and not while it moves, then follows with the counter', async () => {
    const element = await mount({ total: 4, fields: [] });
    const seen = record(element, 'nph-viewer-page-change');
    const inner = area(element);
    const second = sheets(element)[1] as HTMLElement;
    inner.scrollTop += second.getBoundingClientRect().top - inner.getBoundingClientRect().top;
    inner.dispatchEvent(new Event('scroll'));
    expect(seen).toEqual([]);
    await wait(300);
    await settle(element);
    expect(seen).toEqual([{ page: 2, source: 'scroll' }]);
    expect(element.current).toBe(2);
    expect(status(element)).toBe('Page 2 of 4');
  });

  it('scrolls to a page the product sets and fires no event', async () => {
    const element = await mount({ total: 4, fields: [] });
    const seen = record(element, 'nph-viewer-page-change');
    element.current = 3;
    await settle(element);
    const offset = (sheets(element)[2] as HTMLElement).getBoundingClientRect().top - area(element).getBoundingClientRect().top;
    expect(area(element).scrollTop).toBeGreaterThan(0);
    expect(Math.abs(offset)).toBeLessThanOrEqual(area(element).clientHeight / 2);
    await wait(300);
    expect(seen).toEqual([]);
  });

  it('keeps the focus where it is when the announcement changes', async () => {
    const element = await mount({ current: 1 });
    key(element, 'next').focus();
    await userEvent.keyboard('{Enter}');
    await settle(element);
    expect(focusedKey(element)).toBe('next');
  });
});

describe('zoom', () => {
  it('steps through the values of the menu with plus and minus, fires one event and says the zoom', async () => {
    const element = await mount({ zoom: 100 });
    const seen = record(element, 'nph-viewer-zoom-change');
    await userEvent.click(key(element, 'zoom-in'));
    await settle(element);
    expect(element.zoom).toBe(125);
    expect(key(element, 'zoom-value').textContent?.trim()).toBe('125%');
    expect(status(element)).toBe('Zoom 125%');
    await userEvent.click(key(element, 'zoom-out'));
    await userEvent.click(key(element, 'zoom-out'));
    await settle(element);
    expect(element.zoom).toBe(75);
    expect(seen).toEqual([
      { zoom: 125, fit: '' },
      { zoom: 100, fit: '' },
      { zoom: 75, fit: '' },
    ]);
  });

  it('goes to the next smaller and larger value from a fit that falls between two', async () => {
    const element = await mount({ fit: 'width', width: '52rem' });
    const percent = Number.parseInt(key(element, 'zoom-value').textContent ?? '0', 10);
    const larger = [50, 75, 100, 125, 150, 200, 400].find((value) => value > percent);
    await userEvent.click(key(element, 'zoom-in'));
    await settle(element);
    expect(element.fit).toBe('');
    expect(element.zoom).toBe(larger);
  });

  it('opens the menu from the value, with one radio per value and the current one checked', async () => {
    const element = await mount({ zoom: 150 });
    const menu = root(element).querySelector('nph-dropdown-menu[for="zoom-trigger"]') as HTMLElement & { shadowRoot: ShadowRoot };
    await userEvent.click(key(element, 'zoom-value'));
    await settle(element);
    const items = [...menu.shadowRoot.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    expect(items.map((item) => item.textContent?.replace(/\s+/g, ' ').trim())).toEqual(['50%', '75%', '100%', '125%', '150%', '200%', '400%', 'Fit width', 'Fit page']);
    expect(items.filter((item) => item.getAttribute('aria-checked') === 'true').map((item) => item.textContent?.trim())).toEqual(['150%']);
    expect(key(element, 'zoom-value').getAttribute('aria-haspopup')).toBe('menu');
  });

  it('chooses a value in the menu and fires one event, with no announcement', async () => {
    const element = await mount({ zoom: 100 });
    const seen = record(element, 'nph-viewer-zoom-change');
    const menu = root(element).querySelector('nph-dropdown-menu[for="zoom-trigger"]') as HTMLElement & { shadowRoot: ShadowRoot };
    await userEvent.click(key(element, 'zoom-value'));
    await settle(element);
    const item = [...menu.shadowRoot.querySelectorAll<HTMLElement>('[role="menuitemradio"]')].find((candidate) => candidate.textContent?.trim() === '200%') as HTMLElement;
    await userEvent.click(item);
    await settle(element);
    expect(element.zoom).toBe(200);
    expect(seen).toEqual([{ zoom: 200, fit: '' }]);
    expect(status(element)).toBe('');
  });

  it('chooses Fit width and checks it', async () => {
    const element = await mount({ zoom: 100 });
    const menu = root(element).querySelector('nph-dropdown-menu[for="zoom-trigger"]') as HTMLElement & { shadowRoot: ShadowRoot };
    await userEvent.click(key(element, 'zoom-value'));
    await settle(element);
    const item = [...menu.shadowRoot.querySelectorAll<HTMLElement>('[role="menuitemradio"]')].find((candidate) => candidate.textContent?.trim() === 'Fit width') as HTMLElement;
    await userEvent.click(item);
    await settle(element);
    expect(element.fit).toBe('width');
  });

  it('writes no event when the product sets the zoom', async () => {
    const element = await mount();
    const seen = record(element, 'nph-viewer-zoom-change');
    element.zoom = 200;
    await settle(element);
    expect(seen).toEqual([]);
  });
});

describe('the narrow bar', () => {
  it('drops the counter and moves Download PDF and the zoom to More under 48rem', async () => {
    const element = await mount({ width: '30rem' });
    expect(key(element, 'more').checkVisibility()).toBe(true);
    expect(key(element, 'download').checkVisibility()).toBe(false);
    expect(key(element, 'zoom-in').checkVisibility()).toBe(false);
    expect(root(element).querySelector('.counter')?.checkVisibility()).toBe(false);
    expect(key(element, 'previous').checkVisibility()).toBe(true);
    const menu = root(element).querySelector('nph-dropdown-menu[for="more-trigger"]') as HTMLElement & { shadowRoot: ShadowRoot };
    await userEvent.click(key(element, 'more'));
    await settle(element);
    const items = [...menu.shadowRoot.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemradio"]')];
    expect(items.map((item) => item.textContent?.replace(/\s+/g, ' ').trim()).slice(0, 2)).toEqual(['Download PDF', '50%']);
    expect(items.find((item) => item.getAttribute('aria-checked') === 'true')?.textContent?.trim()).toBe('100%');
  });

  it('fires the download from More', async () => {
    const element = await mount({ width: '30rem' });
    const seen = record(element, 'nph-viewer-download');
    const menu = root(element).querySelector('nph-dropdown-menu[for="more-trigger"]') as HTMLElement & { shadowRoot: ShadowRoot };
    await userEvent.click(key(element, 'more'));
    await settle(element);
    await userEvent.click(menu.shadowRoot.querySelector('[role="menuitem"]') as HTMLElement);
    expect(seen).toHaveLength(1);
  });

  it('keeps the arrows on the buttons that are drawn', async () => {
    const element = await mount({ width: '30rem', current: 2 });
    key(element, 'next').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(focusedKey(element)).toBe('more');
  });

  it('fires one event for Download PDF', async () => {
    const element = await mount();
    const seen = record(element, 'nph-viewer-download');
    await userEvent.click(key(element, 'download'));
    expect(seen).toHaveLength(1);
  });
});

describe('reading mode', () => {
  it('has only the counter and Download PDF, no file name, and the bar is not a toolbar', async () => {
    const element = await mount({ mode: 'reading', fields: FIELDS });
    expect(root(element).querySelector('.file-name')).toBeNull();
    expect(bar(element).hasAttribute('role')).toBe(false);
    expect(bar(element).querySelectorAll('[data-key]')).toHaveLength(1);
    expect(root(element).querySelector('.counter')?.textContent).toBe('Page 1 of 3');
    expect(root(element).querySelector('.box')).toBeNull();
  });
});

describe('the field box', () => {
  it('is a button that joins type, person and state in its name when it operates', async () => {
    const element = await mount();
    const sign = box(element, 'f-sign');
    expect(sign.localName).toBe('button');
    expect(sign.getAttribute('aria-label')).toBe('To sign Ellen, Signature');
    const place = box(element, 'f-place');
    expect(place.getAttribute('aria-label')).toBe('Placed Ana');
    expect(box(element, 'f-select').localName).toBe('button');
  });

  it('says the state and the person in text inside the box', async () => {
    const element = await mount();
    expect(box(element, 'f-sign').querySelector('.box-state')?.textContent).toBe('To sign');
    expect(box(element, 'f-sign').querySelector('.box-name')?.textContent).toBe('Ellen');
    expect(box(element, 'f-done').querySelector('nph-icon')?.getAttribute('name')).toBe('check');
    expect(box(element, 'f-done').querySelector('nph-icon')?.getAttribute('variant')).toBe('solid');
  });

  it('takes no focus and no click when signed or read only', async () => {
    const element = await mount();
    for (const id of ['f-done', 'f-ro']) {
      const target = box(element, id);
      expect(target.localName, id).toBe('div');
      expect(target.hasAttribute('tabindex'), id).toBe(false);
    }
    const seen = record(element, 'nph-viewer-field-activate');
    await userEvent.click(box(element, 'f-done'));
    expect(seen).toEqual([]);
  });

  it('fires one event for a click, Enter or Space on a box that operates', async () => {
    const element = await mount();
    const seen = record(element, 'nph-viewer-field-activate');
    await userEvent.click(box(element, 'f-sign'));
    box(element, 'f-sign').focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(seen).toEqual([{ id: 'f-sign' }, { id: 'f-sign' }, { id: 'f-sign' }]);
  });

  it('shows the Required tag only on the missing box and reaches it through the description', async () => {
    const element = await mount();
    const tags = root(element).querySelectorAll('.required');
    expect(tags).toHaveLength(1);
    expect(tags[0]?.textContent?.trim()).toBe('Required');
    expect(tags[0]?.querySelector('nph-icon')?.getAttribute('name')).toBe('triangle-exclamation');
    const miss = box(element, 'f-miss');
    expect(root(element).getElementById(miss.getAttribute('aria-describedby') ?? '')).toBe(tags[0]);
    expect(box(element, 'f-sign').hasAttribute('aria-describedby')).toBe(false);
  });

  it('draws the dash 4-4 in the SVG of the boxes to sign and missing, and a solid border on the others', async () => {
    const element = await mount();
    for (const id of ['f-sign', 'f-miss']) {
      expect(box(element, id).querySelector('.dash-line')?.getAttribute('stroke-dasharray'), id).toBe('4 4');
    }
    for (const id of ['f-place', 'f-select', 'f-done', 'f-ro']) {
      expect(box(element, id).querySelector('.dash'), id).toBeNull();
      expect(getComputedStyle(box(element, id)).borderTopStyle, id).toBe('solid');
    }
  });

  it('paints each state with its own tokens', async () => {
    const element = await mount();
    const paint = (id: string) => getComputedStyle(box(element, id));
    expect(paint('f-place').backgroundColor).toBe(getComputedStyle(sheets(element)[0] as HTMLElement).backgroundColor);
    expect(paint('f-sign').backgroundColor).not.toBe(paint('f-place').backgroundColor);
    expect(paint('f-select').backgroundColor).toBe(paint('f-sign').backgroundColor);
    expect(paint('f-select').borderTopColor).not.toBe(paint('f-place').borderTopColor);
    expect(paint('f-ro').backgroundColor).not.toBe(paint('f-place').backgroundColor);
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    expect(paint('f-place').backgroundColor).toBe(getComputedStyle(sheets(element)[0] as HTMLElement).backgroundColor);
  });

  it('draws the focus border and halo with the keyboard, and the error halo on the missing box', async () => {
    const element = await mount({ navigation: 'single', current: 2 });
    box(element, 'f-place').focus();
    await userEvent.keyboard('{Shift>}{/Shift}');
    const placed = getComputedStyle(box(element, 'f-place'));
    expect(box(element, 'f-place').matches(':focus-visible')).toBe(true);
    expect(placed.boxShadow).not.toBe('none');
    const placedShadow = placed.boxShadow;
    box(element, 'f-miss').focus();
    await userEvent.keyboard('{Shift>}{/Shift}');
    expect(getComputedStyle(box(element, 'f-miss')).boxShadow).not.toBe('none');
    expect(getComputedStyle(box(element, 'f-miss')).boxShadow).not.toBe(placedShadow);
  });

  it('places the box where the product says, in percent of the page', async () => {
    const element = await mount();
    const sheet = (sheets(element)[0] as HTMLElement).getBoundingClientRect();
    const rect = (box(element, 'f-sign').parentElement as HTMLElement).getBoundingClientRect();
    expect(Math.abs(rect.left - sheet.left - (sheet.width * 10) / 100)).toBeLessThanOrEqual(2);
    expect(Math.abs(rect.top - sheet.top - (sheet.height * 10) / 100)).toBeLessThanOrEqual(2);
    expect(Math.abs(rect.width - (sheet.width * 30) / 100)).toBeLessThanOrEqual(2);
  });

  it('grows the click area outside a box under 24 px, and not a larger one', async () => {
    const small: NphDocumentViewerField = { id: 'tiny', page: 1, x: 60, y: 60, width: 30, height: 1, state: 'placed', stateText: 'Placed', name: 'Ana' };
    const element = await mount({ fields: [small, ...FIELDS] });
    const tiny = box(element, 'tiny');
    const drawn = tiny.getBoundingClientRect();
    expect(drawn.height).toBeLessThan(24);
    const grown = getComputedStyle(tiny, '::before');
    expect(Number.parseFloat(grown.width)).toBeGreaterThanOrEqual(drawn.width - 4);
    expect(Number.parseFloat(grown.height)).toBeGreaterThanOrEqual(24 - 2 * 1 - 0.5);
    const big = getComputedStyle(box(element, 'f-sign'), '::before');
    expect(Number.parseFloat(big.width)).toBeCloseTo(box(element, 'f-sign').getBoundingClientRect().width - 2, 0);
  });

  it('draws an avatar beside the box when the product gives one', async () => {
    const withAvatar: NphDocumentViewerField = { ...(FIELDS[0] as NphDocumentViewerField), id: 'with-avatar', y: 50, avatar: '' };
    const element = await mount({ fields: [withAvatar] });
    const avatar = box(element, 'with-avatar').parentElement?.querySelector('nph-avatar') as HTMLElement;
    expect(avatar.getAttribute('size')).toBe('md');
    expect(avatar.getBoundingClientRect().right).toBeLessThanOrEqual(box(element, 'with-avatar').getBoundingClientRect().left);
  });

  it('scrolls a focused box into view, never under the bar', async () => {
    const element = await mount({ height: '24rem' });
    box(element, 'f-miss').focus();
    await settle(element);
    const frameArea = area(element).getBoundingClientRect();
    const target = box(element, 'f-miss').getBoundingClientRect();
    expect(target.top).toBeGreaterThanOrEqual(frameArea.top - 0.5);
    expect(target.bottom).toBeLessThanOrEqual(frameArea.bottom + 0.5);
  });

  it('skips a field with no id, an unknown state or a page outside the document', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = await mount({
      fields: [
        { ...(FIELDS[0] as NphDocumentViewerField), id: '' },
        { ...(FIELDS[0] as NphDocumentViewerField), id: 'bad-state', state: 'nope' as never },
        { ...(FIELDS[0] as NphDocumentViewerField), id: 'bad-page', page: 9 },
        { ...(FIELDS[0] as NphDocumentViewerField), id: 'ok' },
      ],
    });
    expect([...root(element).querySelectorAll<HTMLElement>('.box')].map((item) => item.dataset['id'])).toEqual(['ok']);
    expect(warn).toHaveBeenCalled();
  });
});

describe('the states of the block', () => {
  it('shows loading with a block skeleton on the sheet, aria-busy and the waiting text in a status region, with only the file name', async () => {
    const element = await mount({ state: 'loading', shape: 'known' });
    expect(area(element).getAttribute('aria-busy')).toBe('true');
    expect(root(element).querySelector('.sheet nph-skeleton')?.getAttribute('shape')).toBe('block');
    expect(status(element)).toBe('Loading the document');
    expect(bar(element).querySelectorAll('[data-key]')).toHaveLength(0);
    expect(root(element).querySelector('.file-name')?.textContent).toBe('Contract.pdf');
    expect(root(element).querySelector('.counter')).toBeNull();
  });

  it('shows loading of unknown shape with a spinner md and the waiting text', async () => {
    const element = await mount({ state: 'loading', shape: 'unknown' });
    expect(root(element).querySelector('nph-spinner')?.getAttribute('size')).toBe('md');
    expect(root(element).querySelector('.waiting-text')?.textContent).toBe('Loading the document');
    expect(root(element).querySelector('nph-skeleton')).toBeNull();
  });

  it('shows the error with Try again and Download PDF, no box, no counter, and a bar with Download PDF and no icon', async () => {
    const element = await mount({ state: 'error' });
    const notification = root(element).querySelector('nph-notification') as HTMLElement;
    expect(notification.getAttribute('severity')).toBe('error');
    expect(notification.getAttribute('action')).not.toBe('');
    expect(notification.getAttribute('secondary-action')).not.toBe('');
    expect(root(element).querySelector('.box')).toBeNull();
    expect(root(element).querySelector('.counter')).toBeNull();
    expect(root(element).querySelector('.file-name')?.textContent).toBe('Contract.pdf');
    expect(key(element, 'download').hasAttribute('icon-start')).toBe(false);
    expect(bar(element).querySelectorAll('[data-key]')).toHaveLength(1);
    expect(area(element).hasAttribute('aria-busy')).toBe(false);
  });

  it('does not move the focus when the error shows', async () => {
    const element = await mount();
    area(element).focus();
    element.state = 'error';
    await settle(element);
    expect(root(element).activeElement).toBe(area(element));
  });

  it('keeps the focus in the block when Try again goes away with the change of state', async () => {
    const element = await mount({ state: 'error' });
    const notification = root(element).querySelector('nph-notification') as HTMLElement & { shadowRoot: ShadowRoot };
    await (notification as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    (notification.shadowRoot.querySelector('nph-button') as HTMLElement).focus();
    expect(root(element).activeElement).toBe(notification);
    element.state = 'loading';
    await settle(element);
    expect(root(element).activeElement).toBe(area(element));
  });

  it('says the error actions come through nph-action, which crosses the block', async () => {
    const element = await mount({ state: 'error' });
    const seen = record(element, 'nph-action');
    root(element).querySelector('nph-notification')?.dispatchEvent(new CustomEvent('nph-action', { detail: { action: 'primary' }, bubbles: true, composed: true }));
    expect(seen).toEqual([{ action: 'primary' }]);
  });

  it('shows empty and no permission with nph-empty, no button and a bar with only the file name', async () => {
    const empty = await mount({ total: 0 });
    expect(root(empty).querySelector('nph-empty')?.getAttribute('heading')).toBe('Document with no pages');
    expect(root(empty).querySelector('nph-button')).toBeNull();
    expect(bar(empty).querySelectorAll('[data-key]')).toHaveLength(0);
    const denied = await mount({ state: 'no-permission' });
    expect(root(denied).querySelector('nph-empty')?.getAttribute('heading')).toBe('No permission to see the document');
    expect(root(denied).querySelector('nph-notification')).toBeNull();
    expect(root(denied).querySelector('.file-name')?.textContent).toBe('Contract.pdf');
  });

  it('has an empty bar that keeps its height in reading mode while it loads, and only Download PDF in the error', async () => {
    const ready = await mount({ mode: 'reading' });
    const readyHeight = bar(ready).getBoundingClientRect().height;
    const loading = await mount({ mode: 'reading', state: 'loading' });
    expect(bar(loading).children).toHaveLength(0);
    expect(Math.abs(bar(loading).getBoundingClientRect().height - readyHeight)).toBeLessThanOrEqual(1);
    const error = await mount({ mode: 'reading', state: 'error' });
    expect(root(error).querySelector('.file-name')).toBeNull();
    expect(bar(error).querySelectorAll('[data-key]')).toHaveLength(1);
  });
});

describe('dropping a field from the palette', () => {
  function transfer(type: string, person: string): DataTransfer {
    const data = new DataTransfer();
    data.setData('application/x-nph-field', JSON.stringify({ type, person }));
    return data;
  }
  function drag(name: string, data: DataTransfer, x: number, y: number): DragEvent {
    return new DragEvent(name, { bubbles: true, composed: true, cancelable: true, dataTransfer: data, clientX: x, clientY: y });
  }

  it('turns a point of the window into the page and the percent of that page', async () => {
    const element = await mount();
    const sheet = (sheets(element)[1] as HTMLElement).getBoundingClientRect();
    const point = element.pointToPage(sheet.left + sheet.width / 4, sheet.top + sheet.height / 2);
    expect(point?.page).toBe(2);
    expect(point?.x).toBeCloseTo(25, 0);
    expect(point?.y).toBeCloseTo(50, 0);
    expect(element.pointToPage(0, 0)).toBeNull();
  });

  it('reports the drop with the type, the person, the page and the position in percent', async () => {
    const element = await mount({ fields: [] });
    const seen = record(element, 'nph-viewer-field-drop');
    const sheet = (sheets(element)[0] as HTMLElement).getBoundingClientRect();
    const event = drag('drop', transfer('signature', 'Ana'), sheet.left + sheet.width * 0.5, sheet.top + sheet.height * 0.25);
    area(element).dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(seen).toHaveLength(1);
    const detail = seen[0] as { type: string; person: string; page: number; x: number; y: number };
    expect(detail.type).toBe('signature');
    expect(detail.person).toBe('Ana');
    expect(detail.page).toBe(1);
    expect(detail.x).toBeCloseTo(50, 0);
    expect(detail.y).toBeCloseTo(25, 0);
  });

  it('draws a dashed box where the field will land while it is dragged over a sheet, and takes it away on leave', async () => {
    const element = await mount({ fields: [] });
    const sheet = (sheets(element)[0] as HTMLElement).getBoundingClientRect();
    const over = drag('dragover', transfer('signature', 'Ana'), sheet.left + 100, sheet.top + 100);
    area(element).dispatchEvent(over);
    await settle(element);
    expect(over.defaultPrevented).toBe(true);
    const preview = root(element).querySelector('.drop-preview') as HTMLElement;
    expect(getComputedStyle(preview).borderTopStyle).toBe('dashed');
    expect(getComputedStyle(preview).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    area(element).dispatchEvent(drag('dragleave', transfer('signature', 'Ana'), 0, 0));
    await settle(element);
    expect(root(element).querySelector('.drop-preview')).toBeNull();
  });

  it('inserts nothing for a drop outside a sheet or with no field in it', async () => {
    const element = await mount({ fields: [] });
    const seen = record(element, 'nph-viewer-field-drop');
    area(element).dispatchEvent(drag('drop', transfer('signature', 'Ana'), 1, 1));
    area(element).dispatchEvent(drag('drop', new DataTransfer(), 300, 200));
    expect(seen).toEqual([]);
  });

  it('accepts no drop in reading mode', async () => {
    const element = await mount({ mode: 'reading' });
    const seen = record(element, 'nph-viewer-field-drop');
    const sheet = (sheets(element)[0] as HTMLElement).getBoundingClientRect();
    area(element).dispatchEvent(drag('drop', transfer('signature', 'Ana'), sheet.left + 50, sheet.top + 50));
    expect(seen).toEqual([]);
  });
});

describe('texts and invalid input', () => {
  /* cspell:disable */
  it('writes the default texts by language', async () => {
    const element = await mount();
    element.texts = null;
    element.setAttribute('lang', 'es');
    element.requestUpdate();
    await settle(element);
    expect(bar(element).getAttribute('aria-label')).toBe('Barra del documento');
    element.setAttribute('lang', 'en');
    element.requestUpdate();
    await settle(element);
    expect(key(element, 'download').textContent?.trim()).toBe('Download PDF');
    element.setAttribute('lang', 'pt-BR');
    element.requestUpdate();
    await settle(element);
    expect(key(element, 'download').textContent?.trim()).toBe('Baixar PDF');
  });

  /* cspell:enable */
  it('draws nothing for an unknown mode, navigation or state, and says so in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const element = await mount({ mode: 'edit' });
    expect(element.hasAttribute('data-nph-rendered')).toBe(false);
    expect(error).toHaveBeenCalled();
    const other = await mount({ state: 'wrong' });
    expect(other.hasAttribute('data-nph-rendered')).toBe(false);
  });

  it('draws no sheet for a total that is not a whole number', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const element = await mount({ total: 2.5 });
    expect(sheets(element)).toHaveLength(0);
  });
});

describe('motion and the token contract of the CSS', () => {
  const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
  it('declares no animation or transition, so reduced motion has nothing to take away', () => {
    expect(componentCss).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });
  it('reads only semantic tokens that exist in the generated CSS', () => {
    const used = new Set(css.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });
  it('declares no public custom property and no token of its own: only private ones', () => {
    const declared = [...css.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1] as string);
    for (const name of declared) expect(name, name).toMatch(/^--_/);
  });
  it('has no literal design value but the 48rem of the container query', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    const without = css.replaceAll('100%', '').replaceAll('50%', '').replace('(width < 48rem)', '');
    expect(without).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(without).not.toMatch(/\b0\.\d/);
  });
});
