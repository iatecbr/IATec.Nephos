/**
 * Tests of `nph-form-section`, the Form section block (DSA-175), in a real browser (P21, item 5): the
 * container, the gaps, the width of the column and the Tab order only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2231:1373`, annex `2231:2110`, single COMPONENT
 * `1397:251`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-175: the API and the
 * invalid input; the title as a heading of the block, h2 by default, the level from 2 to 6 and never h1
 * (DP-FS1); no landmark and no role on the section; the Tab order equal to the visual order, with the title
 * and the divider out of it; the container tokens; the two gaps of 24 px (DP-FS2); the width of the column
 * (DP-FS4); the empty slot, many items and 256 px; no animation; and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-form-section.css?raw';
import { NPH_FORM_SECTION_HEADING_LEVELS, NphFormSection } from './nph-form-section';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';
import '../../components/nph-separator/nph-separator';
import '../../components/nph-switch/nph-switch';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 20px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

const WIDE = 960;
const NARROW = 256;
const LONG_HEADING = 'A section title long enough to wrap to a second line and move the fields of the slot down';

interface MountOptions {
  width?: number;
  heading?: string;
  level?: string;
  /** How many fields go in the slot, each an nph-field with an nph-input; 0 leaves the slot empty. */
  fields?: number;
  /** A divider and a switch after the fields. */
  extras?: boolean;
}

interface Setup {
  frame: HTMLElement;
  section: NphFormSection;
}

async function mount({ width = WIDE, heading = 'Personal data', level, fields = 2, extras = false }: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const section = document.createElement('nph-form-section');
  section.setAttribute('heading', heading);
  if (level !== undefined) section.setAttribute('heading-level', level);
  for (let index = 0; index < fields; index += 1) {
    const field = document.createElement('nph-field');
    field.id = `field-${index}`;
    field.setAttribute('label', `Field ${index + 1}`);
    const input = document.createElement('nph-input');
    input.id = `input-${index}`;
    input.setAttribute('type', 'text');
    field.append(input);
    section.append(field);
  }
  if (extras) {
    const separator = document.createElement('nph-separator');
    separator.id = 'divider';
    const toggle = document.createElement('nph-switch');
    toggle.id = 'switch';
    toggle.setAttribute('text', 'Send alerts by e-mail');
    section.append(separator, toggle);
  }
  frame.append(section);
  document.body.append(frame);
  await settled(section);
  return { frame, section };
}

async function settled(section: NphFormSection): Promise<void> {
  await section.updateComplete;
  await Promise.all(
    [...section.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-field, nph-input, nph-separator, nph-switch')].map((el) => el.updateComplete),
  );
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

function container(section: NphFormSection): HTMLElement {
  const element = section.shadowRoot?.querySelector<HTMLElement>('.section');
  if (element === null || element === undefined) throw new Error('no container in the shadow root');
  return element;
}

function heading(section: NphFormSection): HTMLElement {
  const element = section.shadowRoot?.querySelector<HTMLElement>('[role="heading"]');
  if (element === null || element === undefined) throw new Error('no heading in the shadow root');
  return element;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

/** The value of a length token in px, read through a probe. */
function token(name: string): number {
  const probe = document.createElement('div');
  probe.style.paddingInlineStart = `var(${name})`;
  document.body.append(probe);
  const value = Number.parseFloat(getComputedStyle(probe).paddingInlineStart);
  probe.remove();
  return value;
}

/** The computed value of a token for one CSS property, read through a probe in the same scheme. */
function resolved(property: string, value: string, scope: HTMLElement = document.body): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, value);
  scope.append(probe);
  const out = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return out;
}

describe('registration and API', () => {
  it('defines nph-form-section exactly once', () => {
    expect(customElements.get('nph-form-section')).toBe(NphFormSection);
  });

  it('has the heading levels 2 to 6, never 1', () => {
    expect(NPH_FORM_SECTION_HEADING_LEVELS).toEqual([2, 3, 4, 5, 6]);
  });

  it('starts with no title and the heading level 2', () => {
    const section = new NphFormSection();
    expect(section.heading).toBe('');
    expect(section.headingLevel).toBe(2);
  });

  it('draws nothing, and says so in development, without a heading', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { section } = await mount({ heading: ' ' });
    expect(String(error.mock.calls[0]?.[0])).toContain('heading');
    expect(section.shadowRoot?.querySelector('.section')).toBeNull();
    expect(box(section).height).toBe(0);
  });

  it.each(['1', '7', 'two'])('draws nothing, and says so in development, for the heading level %s', async (level) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { section } = await mount({ level });
    expect(error.mock.calls.some((call) => String(call[0]).includes('heading-level'))).toBe(true);
    expect(section.shadowRoot?.querySelector('[role="heading"]')).toBeNull();
    expect(box(section).height).toBe(0);
  });

  it('exposes no ::part', async () => {
    const { section } = await mount();
    expect(section.shadowRoot?.querySelector('[part]')).toBeNull();
  });
});

describe('the title (DP-FS1)', () => {
  it('is a heading of level 2 by default, with the title as its text', async () => {
    const { section } = await mount();
    const title = heading(section);
    expect(title.getAttribute('aria-level')).toBe('2');
    expect(title.textContent?.trim()).toBe('Personal data');
  });

  it.each(['2', '3', '4', '5', '6'])('takes the heading level %s', async (level) => {
    const { section } = await mount({ level });
    expect(heading(section).getAttribute('aria-level')).toBe(level);
  });

  it('is never an h1 and does not use nph-page-header', async () => {
    const { section } = await mount();
    expect(section.shadowRoot?.querySelector('h1, nph-page-header')).toBeNull();
    expect(heading(section).getAttribute('aria-level')).not.toBe('1');
  });

  it('uses text/heading-md in color/foreground', async () => {
    const { section } = await mount();
    const style = getComputedStyle(heading(section));
    expect(style.fontSize).toBe(`${token('--nph-text-heading-md-font-size')}px`);
    expect(style.fontWeight).toBe(resolved('font-weight', 'var(--nph-text-heading-md-font-weight)'));
    expect(style.lineHeight).toBe(resolved('line-height', 'var(--nph-text-heading-md-line-height)'));
    expect(style.color).toBe(resolved('color', 'var(--nph-color-foreground)'));
  });

  it('wraps a long title and moves the slot down, with no cut', async () => {
    const short = await mount();
    const shortTitle = box(heading(short.section)).height;
    const shortField = box(short.section.querySelector('#field-0') as HTMLElement).top - box(short.section).top;
    const long = await mount({ heading: LONG_HEADING, width: 480 });
    const title = heading(long.section);
    expect(box(title).height).toBeGreaterThan(shortTitle * 1.5);
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
    const longField = box(long.section.querySelector('#field-0') as HTMLElement).top - box(long.section).top;
    expect(longField - shortField).toBeCloseTo(box(title).height - shortTitle, 0);
  });
});

describe('role, landmark and keyboard', () => {
  it('creates no landmark and no role on the section', async () => {
    const { section } = await mount();
    expect(section.getAttribute('role')).toBeNull();
    expect(container(section).getAttribute('role')).toBeNull();
    expect(section.shadowRoot?.querySelector('section, [role="region"], [role="group"], fieldset')).toBeNull();
    expect(section.hasAttribute('aria-label') || section.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('has no Tab stop of its own: Tab goes from before the section straight to the first field', async () => {
    const { section } = await mount({ extras: true });
    const before = document.createElement('button');
    before.textContent = 'Before';
    document.body.prepend(before);
    before.focus();
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('input-0');
    expect(section.tabIndex).toBe(-1);
    expect(heading(section).tabIndex).toBe(-1);
  });

  it('follows the order of the slot, skips the divider, and goes back with Shift+Tab', async () => {
    const { section } = await mount({ extras: true });
    (section.querySelector('#input-0') as HTMLElement).focus();
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('input-1');
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('switch');
    await userEvent.tab({ shift: true });
    expect(document.activeElement?.id).toBe('input-1');
  });

  it('intercepts no key: the arrows, Enter and Space reach the pieces of the slot', async () => {
    const { section } = await mount({ extras: true });
    const toggle = section.querySelector('#switch') as HTMLElement & { checked: boolean };
    toggle.focus();
    await userEvent.keyboard(' ');
    await vi.waitFor(() => expect(toggle.checked).toBe(true));
  });
});

describe('the container', () => {
  it.each(['light', 'dark'])('is the card background, the subtle outline, the surface corner and padding, and the raised shadow, in %s mode', async (scheme) => {
    document.documentElement.setAttribute('data-nph-color-scheme', scheme);
    const { section } = await mount();
    const style = getComputedStyle(container(section));
    expect(style.backgroundColor).toBe(resolved('background-color', 'var(--nph-color-card)'));
    expect(style.borderTopColor).toBe(resolved('border-top-color', 'var(--nph-color-border-subtle)'));
    expect(style.borderTopStyle).toBe('solid');
    expect(Number.parseFloat(style.borderTopWidth)).toBe(token('--nph-border-width'));
    expect(style.borderTopLeftRadius).toBe(`${token('--nph-radius-surface')}px`);
    expect(Number.parseFloat(style.paddingTop)).toBe(token('--nph-space-surface-padding'));
    expect(Number.parseFloat(style.paddingInlineStart)).toBe(token('--nph-space-surface-padding'));
    expect(style.boxShadow).toBe(resolved('box-shadow', 'var(--nph-elevation-raised)'));
    expect(style.boxShadow).not.toBe('none');
  });

  it('takes the width of the form column, and each item the width of the slot (DP-FS4)', async () => {
    const { section } = await mount();
    expect(box(section).width).toBeCloseTo(WIDE, 0);
    const padding = token('--nph-space-surface-padding') + token('--nph-border-width');
    const field = box(section.querySelector('#field-0') as HTMLElement);
    expect(field.width).toBeCloseTo(WIDE - 2 * padding, 0);
    expect(field.left - box(section).left).toBeCloseTo(padding, 0);
  });

  it('puts 24 px between the header and the slot and between the items of the slot (DP-FS2)', async () => {
    const { section } = await mount({ fields: 3 });
    const gap = token('--nph-core-space-600');
    expect(gap).toBe(24);
    const title = box(heading(section));
    const fields = [0, 1, 2].map((index) => box(section.querySelector(`#field-${index}`) as HTMLElement));
    expect((fields[0] as DOMRect).top - title.bottom).toBeCloseTo(gap, 0);
    expect((fields[1] as DOMRect).top - (fields[0] as DOMRect).bottom).toBeCloseTo(gap, 0);
    expect((fields[2] as DOMRect).top - (fields[1] as DOMRect).bottom).toBeCloseTo(gap, 0);
  });

  it('with an empty slot is the title alone, with no gap below it', async () => {
    const { section } = await mount({ fields: 0 });
    const padding = token('--nph-space-surface-padding') + token('--nph-border-width');
    expect(box(section).height).toBeCloseTo(box(heading(section)).height + 2 * padding, 0);
  });

  it('grows with many items, with no scroll and no clipping of its own', async () => {
    const { section } = await mount({ fields: 12 });
    const style = getComputedStyle(container(section));
    expect(style.overflow).toBe('visible');
    const last = box(section.querySelector('#field-11') as HTMLElement);
    expect(last.bottom).toBeLessThanOrEqual(box(section).bottom);
    expect(container(section).scrollHeight).toBeLessThanOrEqual(container(section).clientHeight + 1);
  });

  it('at 256 px keeps the section in the column, the title wrapped and the fields at the width of the slot', async () => {
    const { section, frame } = await mount({ width: NARROW, heading: LONG_HEADING, extras: true });
    expect(box(section).width).toBeCloseTo(NARROW, 0);
    expect(section.scrollWidth).toBeLessThanOrEqual(frame.clientWidth + 1);
    const title = heading(section);
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
    expect(box(section.querySelector('#field-0') as HTMLElement).right).toBeLessThanOrEqual(box(section).right + 1);
  });

  it('pushes down what comes after it, covering nothing, and sets no outer margin', async () => {
    const { section, frame } = await mount();
    const after = document.createElement('p');
    after.style.margin = '0';
    after.textContent = 'After';
    frame.append(after);
    expect(box(after).top).toBeCloseTo(box(section).bottom, 0);
    const style = getComputedStyle(section);
    expect(style.marginTop).toBe('0px');
    expect(style.marginBottom).toBe('0px');
  });

  it('does not animate', async () => {
    const { section } = await mount();
    expect(container(section).getAnimations({ subtree: true }).length).toBe(0);
    const style = getComputedStyle(container(section));
    expect(style.transitionDuration.split(',').every((value) => Number.parseFloat(value) === 0)).toBe(true);
    expect(style.animationName).toBe('none');
  });
});

describe('token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only tokens that exist in the generated CSS, semantic ones except the declared gap debt', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      if (name === '--nph-core-space-600') continue;
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });

  it('keeps the core token only for the gap, the debt of DP-FS2 until form-section/gap exists', () => {
    const core = [...cssWithoutComments.matchAll(/^\s*([a-z-]+)\s*:[^;]*--nph-(?:core|theme)-[^;]*;/gm)].map((match) => match[1]);
    expect(core).toEqual(['gap']);
  });

  it('declares no custom property of its own', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
  });

  it('has no literal design value; the only quantities are box relations', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('100%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });
});
