/**
 * Tests of `nph-stack-item` (provisional contract of DSA-203, ST8), in a real browser (P21, item 5).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../tokens/generated/tokens.css';
import '../nph-stack/nph-stack';
import componentCss from './nph-stack-item.css?raw';
import { NphStackItem } from './nph-stack-item';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** A 300 px wide horizontal stack with no gap and two items. */
async function mount(first: Record<string, string>, second: Record<string, string> = {}): Promise<[NphStackItem, NphStackItem]> {
  const stack = document.createElement('nph-stack');
  stack.setAttribute('direction', 'horizontal');
  stack.setAttribute('gap', 'none');
  stack.style.inlineSize = '300px';
  const items = [first, second].map((attributes) => {
    const item = document.createElement('nph-stack-item');
    for (const [name, value] of Object.entries(attributes)) item.setAttribute(name, value);
    item.innerHTML = '<div style="inline-size: 20px; block-size: 10px;"></div>';
    return item;
  }) as [NphStackItem, NphStackItem];
  stack.append(...items);
  document.body.append(stack);
  await Promise.all(items.map((item) => item.updateComplete));
  return items;
}

describe('registration and API', () => {
  it('defines nph-stack-item exactly once', () => {
    expect(customElements.get('nph-stack-item')).toBe(NphStackItem);
  });

  it('the public API is exactly weight, 0 by default, and it reflects', async () => {
    const declared = [...(NphStackItem as unknown as { elementProperties: Map<string, unknown> }).elementProperties.keys()];
    expect(declared).toEqual(['weight']);
    const [item] = await mount({});
    expect(item.weight).toBe(0);
    expect(item.getAttribute('weight')).toBe('0');
  });
});

describe('drawing', () => {
  it('weight 0 keeps the natural size', async () => {
    const [item] = await mount({});
    expect(item.getBoundingClientRect().width).toBe(20);
  });

  it('a weight takes the free space', async () => {
    const [item] = await mount({ weight: '1' });
    expect(item.getBoundingClientRect().width).toBe(280);
  });

  it('the free space is shared by the weights', async () => {
    const [a, b] = await mount({ weight: '1' }, { weight: '3' });
    const free = 300 - 40;
    expect(a.getBoundingClientRect().width).toBeCloseTo(20 + free / 4, 0);
    expect(b.getBoundingClientRect().width).toBeCloseTo(20 + (free * 3) / 4, 0);
  });
});

describe('invalid input (ST7)', () => {
  it.each(['13', '-1', '1.5', 'abc'])('weight %s keeps the natural size and warns', async (weight) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const [item] = await mount({ weight });
    expect(item.getBoundingClientRect().width).toBe(20);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('[nph-stack-item]');
  });
});

describe('token contract', () => {
  it('the CSS has no custom property and no literal design value', () => {
    const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(/var\(/);
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
  });
});
