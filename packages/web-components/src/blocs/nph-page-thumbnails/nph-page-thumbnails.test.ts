/**
 * Tests of `nph-page-thumbnails`, the Page thumbnails block (DSA-172), in a real browser (P21, item 5): the focus, the
 * scroll, the images near the view and the measures only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2503:880`, component sets `1910:88` and `1910:29`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-172: the group and one native button per
 * page, the current page, the one Tab stop and its roving, the arrows by orientation with wrap, Home and End, the
 * choice by Enter, Space and click with one event, a change from the page with no event, the images only near the
 * view, the disabled strip, the states of the item, the measures of the strip and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-page-thumbnails.css?raw';
import { NPH_PAGE_THUMBNAILS_ORIENTATIONS, NphPageThumbnails } from './nph-page-thumbnails';
import type { NphImage } from '../../components/nph-image/nph-image';

beforeAll(async () => {
  await document.fonts.load('400 12px "Noto Sans"');
  await document.fonts.load('500 12px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  document.documentElement.removeAttribute('dir');
  vi.restoreAllMocks();
});

const HEADING = 'Pages of the contract';
const LABEL = 'Thumbnails of the pages';
const ITEM = 'Page {page} of {total}';
const IMAGE =
  'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="80"><rect width="60" height="80"/></svg>');

interface Options {
  orientation?: string;
  total?: number;
  current?: number;
  disabled?: boolean;
  images?: readonly string[];
  height?: string;
  width?: string;
}

async function mount(options: Options = {}): Promise<NphPageThumbnails> {
  const { orientation = 'vertical', total = 8, current = 1, disabled = false, images, height = '24rem', width = '40rem' } = options;
  const box = document.createElement('div');
  box.style.cssText = `block-size: ${height}; inline-size: ${width};`;
  const element = document.createElement('nph-page-thumbnails') as NphPageThumbnails;
  element.setAttribute('orientation', orientation);
  element.total = total;
  element.current = current;
  element.disabled = disabled;
  element.heading = HEADING;
  element.label = LABEL;
  element.itemLabel = ITEM;
  if (images !== undefined) element.images = images;
  box.append(element);
  document.body.append(box);
  await element.updateComplete;
  return element;
}

function root(element: NphPageThumbnails): ShadowRoot {
  return element.shadowRoot as ShadowRoot;
}
function items(element: NphPageThumbnails): HTMLButtonElement[] {
  return [...root(element).querySelectorAll<HTMLButtonElement>('.item')];
}
function item(element: NphPageThumbnails, page: number): HTMLButtonElement {
  const found = items(element)[page - 1];
  if (found === undefined) throw new Error(`no item for page ${page}`);
  return found;
}
function activePage(element: NphPageThumbnails): number {
  const active = root(element).activeElement;
  return Number((active as HTMLElement | null)?.dataset['page'] ?? 0);
}
async function settle(element: NphPageThumbnails): Promise<void> {
  await element.updateComplete;
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
  await element.updateComplete;
}
function imageOf(element: NphPageThumbnails, page: number): NphImage {
  return item(element, page).querySelector('nph-image') as NphImage;
}

describe('structure and names', () => {
  it('renders a named group, a title and one native button per page with its number', async () => {
    const element = await mount({ total: 5 });
    const group = root(element).querySelector('[role="group"]');
    expect(group?.getAttribute('aria-label')).toBe(LABEL);
    expect(root(element).querySelector('.title')?.textContent).toBe(HEADING);
    const buttons = items(element);
    expect(buttons).toHaveLength(5);
    buttons.forEach((button, index) => {
      expect(button.localName).toBe('button');
      expect(button.type).toBe('button');
      expect(button.getAttribute('aria-label')).toBe(`Page ${index + 1} of 5`);
      expect(button.querySelector('.number')?.textContent).toBe(String(index + 1));
    });
  });

  it('draws the title only in the vertical strip', async () => {
    const element = await mount({ orientation: 'horizontal' });
    expect(root(element).querySelector('.title')).toBeNull();
    expect(root(element).querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(LABEL);
  });

  it('marks only the current page with aria-current="page"', async () => {
    const element = await mount({ current: 3 });
    items(element).forEach((button, index) => {
      expect(button.getAttribute('aria-current')).toBe(index === 2 ? 'page' : null);
    });
  });

  it('hides the photo from the screen reader: no alt, and it is not interactive', async () => {
    const element = await mount({ total: 2 });
    const image = imageOf(element, 1);
    expect(image.size).toBe('lg');
    expect(image.interactive).toBe(false);
    expect(image.getAttribute('aria-hidden')).toBe('true');
  });

  it('uses the default texts of the language nearest to the block', async () => {
    const element = document.createElement('nph-page-thumbnails') as NphPageThumbnails;
    element.total = 3;
    element.current = 2;
    element.setAttribute('lang', 'en');
    document.body.append(element);
    await element.updateComplete;
    expect(root(element).querySelector('.title')?.textContent).toBe('Pages');
    expect(root(element).querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Page thumbnails');
    expect(item(element, 2).getAttribute('aria-label')).toBe('Page 2 of 3');
    element.setAttribute('lang', 'pt-BR');
    element.requestUpdate();
    await element.updateComplete;
    expect(root(element).querySelector('.title')?.textContent).toBe('Páginas');
    expect(item(element, 2).getAttribute('aria-label')).toBe('Página 2 de 3');
  });

  it('draws nothing with no pages', async () => {
    const element = await mount({ total: 0 });
    expect(getComputedStyle(element).display).toBe('none');
    expect(root(element).querySelector('.panel')).toBeNull();
  });

  it('draws nothing and reports once for an orientation outside the two values', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const element = await mount({ orientation: 'diagonal' });
    expect(getComputedStyle(element).display).toBe('none');
    expect(root(element).querySelector('.panel')).toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
    expect(NPH_PAGE_THUMBNAILS_ORIENTATIONS).toEqual(['vertical', 'horizontal']);
  });

  it('draws nothing and reports a total that is not a whole number', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const element = await mount({ total: 2.5 });
    expect(root(element).querySelector('.panel')).toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
  });

  it('warns and marks no page when current is outside the pages', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = await mount({ total: 4, current: 9 });
    expect(items(element).some((button) => button.hasAttribute('aria-current'))).toBe(false);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(item(element, 1).tabIndex).toBe(0);
  });
});

describe('the one Tab stop', () => {
  it('is the current thumbnail while the focus is outside', async () => {
    const element = await mount({ current: 4 });
    expect(items(element).map((button) => button.tabIndex)).toEqual([-1, -1, -1, 0, -1, -1, -1, -1]);
  });

  it('follows the current page when the page changes it', async () => {
    const element = await mount({ current: 2 });
    element.current = 5;
    await element.updateComplete;
    expect(items(element).filter((button) => button.tabIndex === 0)).toEqual([item(element, 5)]);
  });

  it('enters on the current thumbnail with Tab', async () => {
    const element = await mount({ current: 3 });
    const before = document.createElement('button');
    document.body.prepend(before);
    before.focus();
    await userEvent.tab();
    expect(activePage(element)).toBe(3);
  });

  it('moves with the focus while it is inside, and goes back to the current page when it leaves', async () => {
    const element = await mount({ current: 2 });
    item(element, 2).focus();
    await userEvent.keyboard('{ArrowDown}');
    await element.updateComplete;
    expect(activePage(element)).toBe(3);
    expect(items(element).filter((button) => button.tabIndex === 0)).toEqual([item(element, 3)]);
    const after = document.createElement('button');
    document.body.append(after);
    after.focus();
    await element.updateComplete;
    expect(items(element).filter((button) => button.tabIndex === 0)).toEqual([item(element, 2)]);
    expect(element.current).toBe(2);
  });

  it('leaves the strip with Tab in one step', async () => {
    const element = await mount({ current: 2 });
    const after = document.createElement('button');
    document.body.append(after);
    item(element, 2).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(after);
  });
});

describe('arrows, Home and End', () => {
  it('moves with Up and Down in the vertical strip, wraps, and ignores Left and Right', async () => {
    const element = await mount({ total: 4, current: 1 });
    item(element, 1).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowLeft}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowUp}');
    expect(activePage(element)).toBe(4);
    await userEvent.keyboard('{ArrowDown}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowDown}');
    expect(activePage(element)).toBe(2);
  });

  it('moves with Left and Right in the horizontal strip, wraps, and ignores Up and Down', async () => {
    const element = await mount({ orientation: 'horizontal', total: 4, current: 1 });
    item(element, 1).focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowUp}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowLeft}');
    expect(activePage(element)).toBe(4);
    await userEvent.keyboard('{ArrowRight}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowRight}');
    expect(activePage(element)).toBe(2);
  });

  it('mirrors Left and Right in right-to-left writing', async () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const element = await mount({ orientation: 'horizontal', total: 4, current: 2 });
    item(element, 2).focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowLeft}');
    expect(activePage(element)).toBe(2);
  });

  it('goes to the ends with Home and End and never changes the page', async () => {
    const element = await mount({ total: 6, current: 3 });
    const listener = vi.fn();
    element.addEventListener('nph-thumbnail-change', listener);
    item(element, 3).focus();
    await userEvent.keyboard('{End}');
    expect(activePage(element)).toBe(6);
    await userEvent.keyboard('{Home}');
    expect(activePage(element)).toBe(1);
    await userEvent.keyboard('{ArrowDown}');
    expect(listener).not.toHaveBeenCalled();
    expect(element.current).toBe(3);
    expect(item(element, 3).getAttribute('aria-current')).toBe('page');
  });

  it('leaves a key with a modifier alone', async () => {
    const element = await mount({ total: 4, current: 1 });
    item(element, 1).focus();
    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');
    expect(activePage(element)).toBe(1);
  });
});

describe('choosing a page', () => {
  it('marks the page at once and fires one event with the page on a click', async () => {
    const element = await mount({ current: 1 });
    const listener = vi.fn();
    element.addEventListener('nph-thumbnail-change', listener);
    item(element, 4).click();
    await element.updateComplete;
    expect(listener).toHaveBeenCalledTimes(1);
    const event = listener.mock.calls[0]?.[0] as CustomEvent<{ page: number }>;
    expect(event.detail).toEqual({ page: 4 });
    expect(event.bubbles).toBe(true);
    expect(event.composed).toBe(true);
    expect(event.cancelable).toBe(false);
    expect(element.current).toBe(4);
    expect(item(element, 4).getAttribute('aria-current')).toBe('page');
    expect(item(element, 1).hasAttribute('aria-current')).toBe(false);
  });

  it('chooses with Enter and with Space', async () => {
    const element = await mount({ current: 1 });
    const pages: number[] = [];
    element.addEventListener('nph-thumbnail-change', (event) => pages.push((event as CustomEvent<{ page: number }>).detail.page));
    item(element, 1).focus();
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await userEvent.keyboard('{ArrowDown} ');
    expect(pages).toEqual([2, 3]);
    expect(element.current).toBe(3);
  });

  it('fires no event when the page does not change', async () => {
    const element = await mount({ current: 2 });
    const listener = vi.fn();
    element.addEventListener('nph-thumbnail-change', listener);
    item(element, 2).click();
    await element.updateComplete;
    expect(listener).not.toHaveBeenCalled();
  });

  it('fires no event when the page sets the current page', async () => {
    const element = await mount({ current: 1 });
    const listener = vi.fn();
    element.addEventListener('nph-thumbnail-change', listener);
    element.current = 5;
    await settle(element);
    expect(listener).not.toHaveBeenCalled();
    expect(item(element, 5).getAttribute('aria-current')).toBe('page');
  });

  it('takes no click when disabled', async () => {
    const element = await mount({ current: 2, disabled: true });
    const listener = vi.fn();
    element.addEventListener('nph-thumbnail-change', listener);
    expect(items(element).every((button) => button.disabled)).toBe(true);
    item(element, 4).click();
    await element.updateComplete;
    expect(listener).not.toHaveBeenCalled();
    expect(element.current).toBe(2);
    expect(item(element, 2).getAttribute('aria-current')).toBe('page');
  });
});

describe('scroll', () => {
  it('scrolls the list to the current page, not the page, and moves no focus', async () => {
    const element = await mount({ total: 60, current: 1 });
    const list = root(element).querySelector<HTMLElement>('.list') as HTMLElement;
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    const pageScroll = window.scrollY;
    element.current = 50;
    await settle(element);
    const box = list.getBoundingClientRect();
    const rect = item(element, 50).getBoundingClientRect();
    expect(list.scrollTop).toBeGreaterThan(0);
    expect(rect.top).toBeGreaterThanOrEqual(box.top);
    expect(rect.bottom).toBeLessThanOrEqual(box.bottom);
    expect(window.scrollY).toBe(pageScroll);
    expect(document.activeElement).toBe(outside);
  });

  it('opens already scrolled to the current page', async () => {
    const element = await mount({ total: 60, current: 55 });
    await settle(element);
    const list = root(element).querySelector<HTMLElement>('.list') as HTMLElement;
    const box = list.getBoundingClientRect();
    const rect = item(element, 55).getBoundingClientRect();
    expect(rect.top).toBeGreaterThanOrEqual(box.top);
    expect(rect.bottom).toBeLessThanOrEqual(box.bottom);
  });

  it('scrolls the horizontal strip along its own axis', async () => {
    const element = await mount({ orientation: 'horizontal', total: 60, current: 1, width: '24rem', height: 'auto' });
    const list = root(element).querySelector<HTMLElement>('.list') as HTMLElement;
    element.current = 40;
    await settle(element);
    expect(list.scrollLeft).toBeGreaterThan(0);
    expect(list.scrollTop).toBe(0);
    const box = list.getBoundingClientRect();
    const rect = item(element, 40).getBoundingClientRect();
    expect(rect.left).toBeGreaterThanOrEqual(box.left);
    expect(rect.right).toBeLessThanOrEqual(box.right);
  });

  it('keeps the whole focus ring of a thumbnail brought to the edge with the keyboard', async () => {
    const element = await mount({ total: 60, current: 1 });
    const list = root(element).querySelector<HTMLElement>('.list') as HTMLElement;
    item(element, 1).focus();
    await userEvent.keyboard('{End}');
    await settle(element);
    const style = getComputedStyle(item(element, 60), '::after');
    const room = Number.parseFloat(style.insetBlockStart || '0');
    const box = list.getBoundingClientRect();
    const rect = item(element, 60).getBoundingClientRect();
    expect(rect.bottom + Math.abs(room)).toBeLessThanOrEqual(box.bottom + 0.5);
  });
});

describe('images near the view', () => {
  it('gives the address only to the thumbnails near the list', async () => {
    const images = Array.from({ length: 300 }, () => IMAGE);
    const element = await mount({ total: 300, current: 1, images });
    await settle(element);
    await vi.waitFor(() => expect(imageOf(element, 1).src).toBe(IMAGE));
    expect(imageOf(element, 300).src).toBe('');
    expect(imageOf(element, 300).status).toBe('empty');
    const given = items(element).filter((_button, index) => imageOf(element, index + 1).src !== '').length;
    expect(given).toBeGreaterThan(0);
    expect(given).toBeLessThan(300);
  });

  it('gives the address of a thumbnail that comes near when the list scrolls', async () => {
    const images = Array.from({ length: 300 }, () => IMAGE);
    const element = await mount({ total: 300, current: 1, images });
    await settle(element);
    expect(imageOf(element, 250).src).toBe('');
    element.current = 250;
    await settle(element);
    await vi.waitFor(() => expect(imageOf(element, 250).src).toBe(IMAGE));
  });

  it('shows the empty image for a page with no address and keeps its number', async () => {
    const element = await mount({ total: 3, images: [IMAGE] });
    await vi.waitFor(() => expect(imageOf(element, 1).status).toBe('loaded'));
    expect(imageOf(element, 2).status).toBe('empty');
    expect(item(element, 2).querySelector('.number')?.textContent).toBe('2');
  });

  it('shows the error image for a photo that fails and still chooses the page', async () => {
    const element = await mount({ total: 3, images: [IMAGE, 'data:image/png;base64,this-is-not-an-image'] });
    await vi.waitFor(() => expect(imageOf(element, 2).status).toBe('error'));
    const listener = vi.fn();
    element.addEventListener('nph-thumbnail-change', listener);
    item(element, 2).click();
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('measures', () => {
  it('is as wide as an item plus the panel padding in the vertical strip', async () => {
    const element = await mount({ total: 3 });
    const style = getComputedStyle(element);
    const root16 = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(element.getBoundingClientRect().width).toBeCloseTo(7 * root16, 0);
    expect(style.display).toBe('block');
    expect(item(element, 1).getBoundingClientRect().width).toBeCloseTo(5 * root16, 0);
  });

  it('keeps the item the same size in every state', async () => {
    const element = await mount({ total: 3, current: 2 });
    const sizes = items(element).map((button) => [button.offsetWidth, button.offsetHeight]);
    expect(new Set(sizes.map((size) => size.join('x'))).size).toBe(1);
  });

  it('puts the items with no gap between them and shows a four-digit number inside the frame', async () => {
    const element = await mount({ total: 1500, current: 1234, images: [] });
    const first = item(element, 1).getBoundingClientRect();
    const second = item(element, 2).getBoundingClientRect();
    expect(second.top).toBeCloseTo(first.bottom, 0);
    const button = item(element, 1234);
    const number = button.querySelector<HTMLElement>('.number') as HTMLElement;
    expect(number.scrollWidth).toBeLessThanOrEqual(number.clientWidth + 1);
    expect(number.textContent).toBe('1234');
  });

  it('shows the last thumbnail cut at the end of a long strip', async () => {
    const element = await mount({ total: 40, current: 1 });
    const list = root(element).querySelector<HTMLElement>('.list') as HTMLElement;
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
    const box = list.getBoundingClientRect();
    const cut = items(element).find((button) => {
      const rect = button.getBoundingClientRect();
      return rect.top < box.bottom && rect.bottom > box.bottom;
    });
    expect(cut).toBeDefined();
  });

  it('keeps the title in place while the list scrolls', async () => {
    const element = await mount({ total: 40, current: 1 });
    const title = root(element).querySelector<HTMLElement>('.title') as HTMLElement;
    const top = title.getBoundingClientRect().top;
    (root(element).querySelector('.list') as HTMLElement).scrollTop = 400;
    expect(title.getBoundingClientRect().top).toBe(top);
  });

  it('lays the horizontal strip in a row with scroll on the inline axis only', async () => {
    const element = await mount({ orientation: 'horizontal', total: 30, width: '24rem', height: 'auto' });
    const list = root(element).querySelector<HTMLElement>('.list') as HTMLElement;
    expect(getComputedStyle(list).flexDirection).toBe('row');
    expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight);
    expect(item(element, 2).getBoundingClientRect().left).toBeCloseTo(item(element, 1).getBoundingClientRect().right, 0);
  });

  it('leaves the room of the focus ring on the four sides of the list', async () => {
    const element = await mount({ total: 4 });
    const list = root(element).querySelector<HTMLElement>('.list') as HTMLElement;
    const style = getComputedStyle(list);
    const border = Number.parseFloat(getComputedStyle(element).getPropertyValue('--nph-border-width')) || 1;
    for (const side of ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'] as const) {
      expect(Number.parseFloat(style[side])).toBeGreaterThanOrEqual(border);
    }
  });
});

describe('the states of the item', () => {
  function paint(element: NphPageThumbnails, page: number) {
    const style = getComputedStyle(item(element, page));
    return { background: style.backgroundColor, color: style.color, border: style.borderTopColor };
  }

  it('paints the current page with the primary surface, border and text', async () => {
    const element = await mount({ total: 3, current: 2 });
    const rest = paint(element, 1);
    const current = paint(element, 2);
    expect(current.background).not.toBe(rest.background);
    expect(current.border).not.toBe('rgba(0, 0, 0, 0)');
    expect(current.color).not.toBe(rest.color);
    expect(rest.background).toBe('rgba(0, 0, 0, 0)');
  });

  it('paints the hover background on a page at rest, and not on the current one', async () => {
    const element = await mount({ total: 3, current: 2 });
    const rest = paint(element, 1);
    const current = paint(element, 2);
    await userEvent.hover(item(element, 1));
    const hovered = paint(element, 1);
    expect(hovered.background).not.toBe(rest.background);
    await userEvent.hover(item(element, 2));
    expect(paint(element, 2)).toEqual(current);
    expect(paint(element, 1).background).toBe(rest.background);
  });

  it('draws the focus border and halo with the keyboard, and none after a click', async () => {
    const element = await mount({ total: 3, current: 1 });
    item(element, 1).focus();
    await userEvent.keyboard('{ArrowDown}');
    const focused = item(element, 2);
    expect(focused.matches(':focus-visible')).toBe(true);
    expect(getComputedStyle(focused, '::before').borderTopWidth).not.toBe('0px');
    expect(getComputedStyle(focused, '::after').borderTopWidth).not.toBe('0px');
    expect(getComputedStyle(focused).zIndex).toBe('1');
    await userEvent.click(item(element, 3));
    expect(getComputedStyle(item(element, 3), '::before').content).toMatch(/none|normal/);
  });

  it('keeps the mark of the current page together with the focus', async () => {
    const element = await mount({ total: 3, current: 2 });
    item(element, 2).focus();
    await userEvent.keyboard('{Shift>}{/Shift}');
    const current = paint(element, 2);
    await userEvent.keyboard('{ArrowDown}{ArrowUp}');
    expect(item(element, 2).matches(':focus-visible')).toBe(true);
    expect(paint(element, 2).background).toBe(current.background);
    expect(paint(element, 2).border).toBe(current.border);
    expect(getComputedStyle(item(element, 2), '::after').borderTopWidth).not.toBe('0px');
  });

  it('dims the whole strip when disabled and keeps the current mark', async () => {
    const element = await mount({ total: 3, current: 2, disabled: true });
    expect(Number.parseFloat(getComputedStyle(element).opacity)).toBeLessThan(1);
    expect(paint(element, 2).background).not.toBe('rgba(0, 0, 0, 0)');
  });

  it('follows the dark scheme', async () => {
    const element = await mount({ total: 3, current: 2 });
    const light = paint(element, 2);
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    const dark = paint(element, 2);
    expect(dark.background).not.toBe(light.background);
  });

  it('moves nothing with a reduced-motion preference: it declares no animation or transition', () => {
    expect(componentCss).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });
});

describe('token contract of the CSS', () => {
  const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only semantic tokens that exist in the generated CSS', () => {
    const used = new Set(css.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });

  it('declares no public custom property and no token of its own: only two private ones', () => {
    const declared = [...css.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--_ring-room', '--_item-inline-size']);
  });

  it('has no literal design value', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(css.replaceAll('100%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(css).not.toMatch(/\bbox-shadow\b/);
  });
});
