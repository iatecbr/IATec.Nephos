/**
 * Tests of `nph-stack` (contract accepted in Figma, DSA-203), in a real browser (P21, item 5): the gap, the
 * direction and the alignment only exist where there is layout.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-stack.css?raw';
import { NphStack } from './nph-stack';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

/** A 300 px wide container with a stack of three 40 x 20 boxes. */
async function mount(attributes: Record<string, string> = {}, extra = ''): Promise<NphStack> {
  const stack = document.createElement('nph-stack');
  for (const [name, value] of Object.entries(attributes)) stack.setAttribute(name, value);
  stack.innerHTML = ['a', 'b', 'c'].map((id) => `<div id="${id}" style="inline-size: 40px; block-size: 20px;"></div>`).join('') + extra;
  const frame = document.createElement('div');
  frame.style.cssText = 'inline-size: 300px; block-size: 200px; display: block;';
  frame.append(stack);
  document.body.append(frame);
  await stack.updateComplete;
  return stack;
}

const box = (stack: NphStack, id: string): DOMRect => stack.querySelector(`#${id}`)!.getBoundingClientRect();

/** The resolved length of a token, read by the browser. */
function resolved(token: string): number {
  const probe = document.createElement('div');
  probe.style.blockSize = `var(${token})`;
  document.body.append(probe);
  return probe.getBoundingClientRect().height;
}

describe('registration and API', () => {
  it('defines nph-stack exactly once', () => {
    expect(customElements.get('nph-stack')).toBe(NphStack);
  });

  it('the public API is exactly direction, gap, align, justify and wrap', () => {
    const declared = [...(NphStack as unknown as { elementProperties: Map<string, unknown> }).elementProperties.keys()];
    expect(declared).toEqual(['direction', 'gap', 'align', 'justify', 'wrap']);
  });

  it('has the defaults and reflects them', async () => {
    const stack = await mount();
    expect(stack.direction).toBe('vertical');
    expect(stack.getAttribute('gap')).toBe('default');
    expect(stack.getAttribute('align')).toBe('stretch');
    expect(stack.getAttribute('justify')).toBe('start');
    expect(stack.wrap).toBe(false);
  });
});

describe('drawing', () => {
  it('vertical by default: the children stack with the default gap', async () => {
    const stack = await mount();
    const gap = resolved('--nph-stack-gap-default');
    expect(gap).toBe(16);
    expect(box(stack, 'b').top - box(stack, 'a').bottom).toBe(gap);
    expect(stack.getBoundingClientRect().width).toBe(300);
  });

  it('stretch fills the cross axis for a child with no width of its own', async () => {
    const stack = await mount({}, '<div id="d" style="block-size: 20px;"></div>');
    expect(box(stack, 'd').width).toBe(300);
  });

  it('horizontal: the children sit side by side with the same gap scale', async () => {
    const stack = await mount({ direction: 'horizontal' });
    expect(box(stack, 'b').left - box(stack, 'a').right).toBe(resolved('--nph-stack-gap-default'));
    expect(box(stack, 'a').top).toBe(box(stack, 'b').top);
  });

  it.each([
    ['none', 0],
    ['tight', 4],
    ['snug', 8],
    ['default', 16],
    ['section', 32],
  ])('gap %s is %s px', async (gap, px) => {
    const stack = await mount({ gap });
    expect(box(stack, 'b').top - box(stack, 'a').bottom).toBe(px);
  });

  it('align centers on the cross axis', async () => {
    const stack = await mount({ direction: 'horizontal', align: 'center' }, '');
    stack.querySelector<HTMLElement>('#b')!.style.blockSize = '60px';
    expect(box(stack, 'a').top + box(stack, 'a').height / 2).toBeCloseTo(box(stack, 'b').top + box(stack, 'b').height / 2, 0);
  });

  it.each([
    ['between', (s: NphStack) => box(s, 'c').right === s.getBoundingClientRect().right],
    ['end', (s: NphStack) => box(s, 'c').right === s.getBoundingClientRect().right],
    ['center', (s: NphStack) => box(s, 'a').left > s.getBoundingClientRect().left],
    ['around', (s: NphStack) => box(s, 'a').left > s.getBoundingClientRect().left],
    ['evenly', (s: NphStack) => box(s, 'a').left > s.getBoundingClientRect().left],
  ])('justify %s distributes along the main axis', async (justify, holds) => {
    const stack = await mount({ direction: 'horizontal', justify });
    expect(holds(stack)).toBe(true);
  });

  it('wrap breaks a horizontal stack onto a second line', async () => {
    const stack = await mount({ direction: 'horizontal', wrap: '', gap: 'section' });
    for (const id of ['a', 'b', 'c']) stack.querySelector<HTMLElement>(`#${id}`)!.style.inlineSize = '120px';
    expect(box(stack, 'c').top).toBeGreaterThan(box(stack, 'a').top);
  });

  it('without wrap a horizontal stack keeps one line', async () => {
    const stack = await mount({ direction: 'horizontal' });
    for (const id of ['a', 'b', 'c']) stack.querySelector<HTMLElement>(`#${id}`)!.style.inlineSize = '120px';
    expect(box(stack, 'c').top).toBe(box(stack, 'a').top);
  });

  it('an empty stack takes no height and hidden removes it', async () => {
    const stack = document.createElement('nph-stack');
    document.body.append(stack);
    await stack.updateComplete;
    expect(stack.getBoundingClientRect().height).toBe(0);
    stack.hidden = true;
    expect(getComputedStyle(stack).display).toBe('none');
  });

  it('the visual order is the DOM order', async () => {
    const stack = await mount();
    expect(box(stack, 'a').top).toBeLessThan(box(stack, 'b').top);
    expect(box(stack, 'b').top).toBeLessThan(box(stack, 'c').top);
  });
});

describe('semantics', () => {
  it('has no role, no ARIA and no tabindex of its own', async () => {
    const stack = await mount();
    expect(stack.hasAttribute('role')).toBe(false);
    expect([...stack.attributes].some((attribute) => attribute.name.startsWith('aria-'))).toBe(false);
    expect(stack.hasAttribute('tabindex')).toBe(false);
  });
});

describe('invalid input (ST7)', () => {
  it('an unknown value falls back to the default and warns once per property', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const stack = await mount({ gap: 'huge', direction: 'diagonal' });
    expect(box(stack, 'b').top - box(stack, 'a').bottom).toBe(16);
    expect(warn).toHaveBeenCalledTimes(2);
    expect(String(warn.mock.calls[0]?.[0])).toContain('[nph-stack]');
  });

  it('draws the content even with an invalid value', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const stack = await mount({ align: 'nowhere' });
    expect(box(stack, 'a').width).toBeGreaterThan(0);
  });
});

describe('token contract', () => {
  const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('every custom property in the CSS exists in tokens.css', () => {
    const used = [...css.matchAll(/var\((--nph-[a-z0-9-]+)\)/g)].map((match) => match[1]);
    expect(new Set(used)).toEqual(new Set(['--nph-stack-gap-default', '--nph-stack-gap-tight', '--nph-stack-gap-snug', '--nph-stack-gap-section']));
    for (const name of used) expect(tokensCss, name).toContain(`${name}:`);
  });

  it('the CSS has no literal design value', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(css).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
  });
});
