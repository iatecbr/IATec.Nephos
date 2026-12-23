/**
 * Tests of `nph-grid` and `nph-grid-item` (contract accepted in Figma, DSA-204), in a real browser (P21, item 5).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import gridCss from './nph-grid.css?raw';
import itemCss from '../nph-grid-item/nph-grid-item.css?raw';
import '../nph-grid-item/nph-grid-item';
import { NphGrid } from './nph-grid';
import { NphGridItem } from '../nph-grid-item/nph-grid-item';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** A grid of `count` items in a container of `width` px. */
async function mount(width: number, gridAttributes: Record<string, string>, itemAttributes: Array<Record<string, string>>): Promise<{ grid: NphGrid; items: NphGridItem[] }> {
  const grid = document.createElement('nph-grid');
  for (const [name, value] of Object.entries(gridAttributes)) grid.setAttribute(name, value);
  grid.style.inlineSize = `${width}px`;
  const items = itemAttributes.map((attributes) => {
    const item = document.createElement('nph-grid-item');
    for (const [name, value] of Object.entries(attributes)) item.setAttribute(name, value);
    item.innerHTML = '<div style="block-size: 20px;"></div>';
    return item;
  });
  grid.append(...items);
  document.body.append(grid);
  await Promise.all([grid.updateComplete, ...items.map((item) => item.updateComplete)]);
  return { grid, items };
}

/** The resolved length of a token, read by the browser. */
function resolved(token: string): number {
  const probe = document.createElement('div');
  probe.style.blockSize = `var(${token})`;
  document.body.append(probe);
  return probe.getBoundingClientRect().height;
}

describe('registration and API', () => {
  it('defines both elements exactly once', () => {
    expect(customElements.get('nph-grid')).toBe(NphGrid);
    expect(customElements.get('nph-grid-item')).toBe(NphGridItem);
  });

  it('the public API of the grid is exactly gap and align; of the item, the five spans', () => {
    const grid = [...(NphGrid as unknown as { elementProperties: Map<string, unknown> }).elementProperties.keys()];
    const item = [...(NphGridItem as unknown as { elementProperties: Map<string, unknown> }).elementProperties.keys()];
    expect(grid).toEqual(['gap', 'align']);
    expect(item).toEqual(['span', 'spanMd', 'spanLg', 'spanXl', 'spanXxl']);
  });

  it('the grid has the defaults and reflects them', async () => {
    const { grid } = await mount(600, {}, []);
    expect(grid.getAttribute('gap')).toBe('default');
    expect(grid.getAttribute('align')).toBe('stretch');
  });
});

describe('the 12 columns', () => {
  it('below 768 px each item takes the full width', async () => {
    const { items } = await mount(600, {}, [{ 'span-md': '6' }, { 'span-md': '6' }]);
    expect(items[0]!.getBoundingClientRect().width).toBe(600);
    expect(items[1]!.getBoundingClientRect().top).toBeGreaterThan(items[0]!.getBoundingClientRect().top);
  });

  it('span splits the row by columns', async () => {
    const { items } = await mount(600, {}, [{ span: '4' }, { span: '8' }]);
    const gutter = resolved('--nph-grid-gap-default');
    const column = (600 - 11 * gutter) / 12;
    expect(items[0]!.getBoundingClientRect().width).toBeCloseTo(4 * column + 3 * gutter, 0);
    expect(items[1]!.getBoundingClientRect().width).toBeCloseTo(8 * column + 7 * gutter, 0);
    expect(items[0]!.getBoundingClientRect().top).toBe(items[1]!.getBoundingClientRect().top);
  });

  it('an item larger than the free columns goes to the next row', async () => {
    const { items } = await mount(600, {}, [{ span: '8' }, { span: '6' }]);
    expect(items[1]!.getBoundingClientRect().top).toBeGreaterThan(items[0]!.getBoundingClientRect().top);
  });

  it('the visual order is the DOM order', async () => {
    const { items } = await mount(600, {}, [{ span: '6' }, { span: '6' }]);
    expect(items[0]!.getBoundingClientRect().left).toBeLessThan(items[1]!.getBoundingClientRect().left);
  });
});

describe('gap and align', () => {
  it('the default gap is layout/gutter, for columns and rows', async () => {
    const { items } = await mount(600, {}, [{ span: '6' }, { span: '6' }, { span: '12' }]);
    const gutter = resolved('--nph-grid-gap-default');
    expect(items[1]!.getBoundingClientRect().left - items[0]!.getBoundingClientRect().right).toBeCloseTo(gutter, 0);
    expect(items[2]!.getBoundingClientRect().top - items[0]!.getBoundingClientRect().bottom).toBeCloseTo(gutter, 0);
  });

  it('the panel gap is grid/gap-panel (16)', async () => {
    const { items } = await mount(600, { gap: 'panel' }, [{ span: '6' }, { span: '6' }]);
    expect(items[1]!.getBoundingClientRect().left - items[0]!.getBoundingClientRect().right).toBeCloseTo(resolved('--nph-grid-gap-panel'), 0);
    expect(resolved('--nph-grid-gap-panel')).toBe(16);
  });

  it('align places the items in the row', async () => {
    const { items } = await mount(600, { align: 'end' }, [{ span: '6' }, { span: '6' }]);
    items[0]!.firstElementChild!.setAttribute('style', 'block-size: 60px;');
    expect(items[1]!.getBoundingClientRect().bottom).toBeCloseTo(items[0]!.getBoundingClientRect().bottom, 0);
  });
});

describe('semantics', () => {
  it('neither element has a role, ARIA or tabindex of its own', async () => {
    const { grid, items } = await mount(600, {}, [{}]);
    for (const element of [grid, items[0]!]) {
      expect(element.hasAttribute('role')).toBe(false);
      expect(element.hasAttribute('tabindex')).toBe(false);
      expect([...element.attributes].some((attribute) => attribute.name.startsWith('aria-'))).toBe(false);
    }
  });
});

describe('invalid input (ST7)', () => {
  it('a grid value outside the list falls back to the default and warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { items } = await mount(600, { gap: 'huge' }, [{ span: '6' }, { span: '6' }]);
    expect(items[1]!.getBoundingClientRect().left - items[0]!.getBoundingClientRect().right).toBeCloseTo(resolved('--nph-grid-gap-default'), 0);
    expect(String(warn.mock.calls[0]?.[0])).toContain('[nph-grid]');
  });

  it.each(['0', '13', '2.5', 'abc'])('item span %s is ignored: the item takes the full width, and warns', async (span) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { items } = await mount(600, {}, [{ span }]);
    expect(items[0]!.getBoundingClientRect().width).toBe(600);
    expect(String(warn.mock.calls[0]?.[0])).toContain('[nph-grid-item]');
  });
});

describe('a child that is not an nph-grid-item', () => {
  it('is not placed by the grid and warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { grid } = await mount(600, {}, [{ span: '6' }]);
    const stray = document.createElement('div');
    stray.textContent = 'stray';
    grid.append(stray);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(getComputedStyle(stray).display).toBe('none');
    expect(warn.mock.calls.some((call) => String(call[0]).includes('[nph-grid]'))).toBe(true);
  });
});

describe('token contract', () => {
  const strip = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media \([^)]*\)/g, '@media');

  it('every custom property read exists in tokens.css', () => {
    const used = [...strip(gridCss + itemCss).matchAll(/var\((--nph-[a-z0-9-]+)/g)].map((match) => match[1]);
    expect(new Set(used)).toEqual(new Set(['--nph-layout-columns', '--nph-grid-gap-default', '--nph-grid-gap-panel']));
    for (const name of used) expect(tokensCss, name).toContain(`${name}:`);
  });

  it('the CSS has no literal design value; the only rem are the breakpoints of the media queries', () => {
    const css = strip(gridCss + itemCss);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(css).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect([...itemCss.matchAll(/@media \(width >= (\d+)rem\)/g)].map((match) => Number(match[1]) * 16)).toEqual([768, 1024, 1280, 1600]);
  });
});

describe('breakpoints', () => {
  it('md is 768 px, in rem, as tokens_breakpoint says', () => {
    expect(itemCss).toContain('@media (width >= 48rem)');
  });
});
