/**
 * Tests of `nph-collapsible-option-group`, the Collapsible option group block (DSA-169), in a real browser
 * (P21, item 5): the trigger, the content, the focus and the narrow width only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2355:5929`, annex `2355:5931`, COMPONENT_SET
 * `2346:3069`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-169: the API, the
 * invalid input, the anatomy (the line trigger, the badge, the description, the content and its spaces), the
 * disclosure behavior and the event, several rows open together, a row opened by the page, disabled, the large
 * trigger, loading, long texts, and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-collapsible-option-group.css?raw';
import {
  NPH_COLLAPSIBLE_OPTION_GROUP_LOADING_ROWS,
  NPH_COLLAPSIBLE_OPTION_GROUP_SIZES,
  NphCollapsibleOptionGroup,
} from './nph-collapsible-option-group';
import '../../components/nph-button/nph-button';
import '../../components/nph-card/nph-card';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';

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

const WIDE = 960;
const NARROW = 320;
const LONG_LABEL = 'More options for the sending of the document, the deadline and the reminders of every person on the list';
const LONG_DESCRIPTION = 'Schedule the sending · Deadline and reminders · When everyone signs: what is kept and who receives a copy';

interface MountOptions {
  width?: number;
  label?: string;
  description?: string;
  optional?: string;
  open?: boolean;
  disabled?: boolean;
  loading?: boolean;
  size?: string;
  rows?: number;
}

interface Setup {
  frame: HTMLElement;
  group: NphCollapsibleOptionGroup;
}

async function mount({
  width = WIDE,
  label = 'More options',
  description = 'Schedule the sending · Deadline and reminders',
  optional = 'Optional',
  open = false,
  disabled = false,
  loading = false,
  size,
  rows = 3,
}: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const group = document.createElement('nph-collapsible-option-group');
  group.setAttribute('label', label);
  group.setAttribute('description', description);
  group.setAttribute('optional-label', optional);
  if (size !== undefined) group.setAttribute('size', size);
  if (open) group.setAttribute('open', '');
  if (disabled) group.setAttribute('disabled', '');
  if (loading) group.setAttribute('loading', '');
  for (let index = 0; index < rows; index += 1) {
    const card = document.createElement('nph-card');
    card.id = `row-${index}`;
    card.setAttribute('surface', 'outlined');
    card.setAttribute('heading', `Row ${index + 1}`);
    card.setAttribute('description', 'The second line of the row');
    const action = document.createElement('nph-button');
    action.slot = 'action';
    action.id = `action-${index}`;
    action.setAttribute('severity', 'secondary');
    action.setAttribute('emphasis', 'ghost');
    action.textContent = 'Change';
    card.append(action);
    group.append(card);
  }
  frame.append(group);
  document.body.append(frame);
  await settled(group);
  return { frame, group };
}

async function settled(group: NphCollapsibleOptionGroup): Promise<void> {
  for (let round = 0; round < 3; round += 1) {
    await group.updateComplete;
    await group.shadowRoot?.querySelector<Collapsible>('nph-collapsible')?.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  }
  await Promise.all([...group.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-card, nph-button')].map((el) => el.updateComplete));
  await new Promise<void>((resolve) => setTimeout(resolve, 350));
}

type Collapsible = HTMLElement & { open: boolean; updateComplete: Promise<unknown> };

function collapsible(group: NphCollapsibleOptionGroup): Collapsible {
  const element = group.shadowRoot?.querySelector<Collapsible>('nph-collapsible');
  if (element === null || element === undefined) throw new Error('no nph-collapsible in the shadow root');
  return element;
}

function trigger(group: NphCollapsibleOptionGroup): HTMLButtonElement {
  const button = collapsible(group).shadowRoot?.querySelector<HTMLButtonElement>('button.trigger');
  if (button === null || button === undefined) throw new Error('no trigger');
  return button;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function token(name: string): number {
  const probe = document.createElement('div');
  probe.style.paddingInlineStart = `var(${name})`;
  document.body.append(probe);
  const value = Number.parseFloat(getComputedStyle(probe).paddingInlineStart);
  probe.remove();
  return value;
}

describe('registration and API', () => {
  it('defines nph-collapsible-option-group exactly once', () => {
    expect(customElements.get('nph-collapsible-option-group')).toBe(NphCollapsibleOptionGroup);
  });

  it('has the two sizes of the set, default first', () => {
    expect(NPH_COLLAPSIBLE_OPTION_GROUP_SIZES).toEqual(['default', 'large']);
  });

  it('starts closed with the default size, enabled and not loading, and reflects open', async () => {
    const { group } = await mount();
    expect(group.open).toBe(false);
    expect(group.size).toBe('default');
    expect(group.disabled).toBe(false);
    expect(group.loading).toBe(false);
    group.open = true;
    await group.updateComplete;
    expect(group.hasAttribute('open')).toBe(true);
  });

  it('draws nothing, and says so in development, for a size outside the two', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { group } = await mount({ size: 'compact' });
    expect(error).toHaveBeenCalled();
    expect(String(error.mock.calls[0]?.[0])).toContain('size');
    expect(group.shadowRoot?.querySelector('nph-collapsible')).toBeNull();
    expect(box(group).height).toBe(0);
  });

  it('draws nothing, and says so in development, without a label', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { group } = await mount({ label: ' ' });
    expect(String(error.mock.calls[0]?.[0])).toContain('label');
    expect(group.shadowRoot?.querySelector('nph-collapsible')).toBeNull();
  });

  it('renders without the badge and warns once, in development, when optional-label is empty', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { group } = await mount({ optional: '' });
    expect(group.shadowRoot?.querySelector('nph-badge')).toBeNull();
    expect(warn.mock.calls.filter((call) => String(call[0]).includes('optional-label')).length).toBe(1);
  });

  it('exposes no ::part', async () => {
    const { group } = await mount();
    expect(group.shadowRoot?.querySelector('[part]')).toBeNull();
  });
});

describe('anatomy', () => {
  it('is one nph-collapsible of the line type, flush, with the indicator at the end and no card around it', async () => {
    const { group } = await mount();
    const inner = collapsible(group);
    expect(inner.getAttribute('type')).toBe('line');
    expect(inner.getAttribute('appearance')).toBe('flush');
    expect(inner.getAttribute('indicator')).toBe('end');
    expect(group.shadowRoot?.querySelector('nph-card')).toBeNull();
    expect(getComputedStyle(group).boxShadow).toBe('none');
    expect(getComputedStyle(group).borderTopWidth).toBe('0px');
  });

  it('gives the title and the description to the trigger', async () => {
    const { group } = await mount();
    const inner = collapsible(group);
    expect(inner.getAttribute('label')).toBe('More options');
    expect(inner.getAttribute('description')).toBe('Schedule the sending · Deadline and reminders');
    expect(trigger(group).textContent).toContain('More options');
  });

  it('puts the badge in the tag slot, secondary light, next to the title', async () => {
    const { group } = await mount();
    const badge = group.shadowRoot?.querySelector('nph-badge') as HTMLElement;
    expect(badge.getAttribute('slot')).toBe('tag');
    expect(badge.getAttribute('severity')).toBe('secondary');
    expect(badge.getAttribute('emphasis')).toBe('light');
    expect(badge.getAttribute('text')).toBe('Optional');
    const title = trigger(group).querySelector('.title') ?? collapsible(group).shadowRoot?.querySelector('.title');
    expect(box(badge).left).toBeGreaterThan(box(title as Element).left);
  });

  it('reads the title and then the badge in the name of the trigger', async () => {
    const { group } = await mount();
    const button = trigger(group);
    const ids = (button.getAttribute('aria-labelledby') ?? '').split(' ').filter((id) => id !== '');
    expect(ids.length).toBeGreaterThanOrEqual(2);
    const texts = ids.map((id) => (collapsible(group).shadowRoot?.getElementById(id)?.textContent ?? '').trim());
    expect(texts[0]).toContain('More options');
  });

  it('is the width of its container', async () => {
    const { group } = await mount();
    expect(box(group).width).toBeCloseTo(WIDE, 0);
    expect(box(trigger(group)).width).toBeCloseTo(WIDE, 0);
  });
});

describe('closed and open', () => {
  it('closed, keeps the rows out of view and out of the Tab order, the content hidden until found', async () => {
    const { group } = await mount();
    const content = collapsible(group).shadowRoot?.querySelector('.clip') as HTMLElement;
    expect(content.getAttribute('hidden')).toBe('until-found');
    expect(trigger(group).getAttribute('aria-expanded')).toBe('false');
    expect(box(content).height).toBe(0);
  });

  it('opens by the trigger with a click, Enter and Space, and the focus stays on the trigger', async () => {
    const { group } = await mount();
    trigger(group).focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(group.open).toBe(true));
    expect(collapsible(group).shadowRoot?.activeElement).toBe(trigger(group));
    await userEvent.keyboard(' ');
    await vi.waitFor(() => expect(group.open).toBe(false));
    await userEvent.click(trigger(group));
    await vi.waitFor(() => expect(group.open).toBe(true));
    expect(trigger(group).getAttribute('aria-expanded')).toBe('true');
  });

  it('lets nph-toggle through unchanged, only when the person acts', async () => {
    const { group } = await mount();
    const seen: boolean[] = [];
    group.addEventListener('nph-toggle', (event) => seen.push((event as unknown as CustomEvent<{ open: boolean }>).detail.open));
    group.open = true;
    await settled(group);
    expect(seen).toEqual([]);
    await userEvent.click(trigger(group));
    await vi.waitFor(() => expect(seen).toEqual([false]));
    expect(group.open).toBe(false);
  });

  it('opened by the page (a row with an error) shows the rows and fires no event', async () => {
    const { group } = await mount();
    const onToggle = vi.fn();
    group.addEventListener('nph-toggle', onToggle);
    group.open = true;
    await settled(group);
    expect(onToggle).not.toHaveBeenCalled();
    expect(box(group.querySelector('#row-0') as HTMLElement).height).toBeGreaterThan(0);
    expect(trigger(group).getAttribute('aria-expanded')).toBe('true');
  });

  it('open, puts the content collapsible/content-padding-top below the trigger and content-gap between the rows', async () => {
    const { group } = await mount({ open: true });
    const first = box(group.querySelector('#row-0') as HTMLElement);
    const second = box(group.querySelector('#row-1') as HTMLElement);
    const third = box(group.querySelector('#row-2') as HTMLElement);
    const gap = token('--nph-collapsible-content-gap');
    expect(second.top - first.bottom).toBeCloseTo(gap, 0);
    expect(third.top - second.bottom).toBeCloseTo(gap, 0);
    expect(first.top - box(trigger(group)).bottom).toBeGreaterThanOrEqual(token('--nph-collapsible-content-padding-top') - 1);
    expect(first.left - box(group).left).toBeCloseTo(token('--nph-collapsible-content-padding-x'), 0);
  });

  it('open, makes the rows reachable by Tab after the trigger, in order', async () => {
    const { group } = await mount({ open: true });
    trigger(group).focus();
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('action-0');
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('action-1');
  });

  it('pushes down what comes after it, covering nothing', async () => {
    const { group, frame } = await mount();
    const after = document.createElement('p');
    after.textContent = 'After';
    frame.append(after);
    const before = box(after).top;
    group.open = true;
    await settled(group);
    expect(box(after).top).toBeGreaterThan(before);
    expect(box(after).top).toBeGreaterThanOrEqual(box(group).bottom - 1);
  });

  it('does not close on a click outside', async () => {
    const { group } = await mount({ open: true });
    await userEvent.click(document.body);
    expect(group.open).toBe(true);
  });
});

describe('disabled, size and long text', () => {
  it('disabled leaves the Tab order and does not open or close', async () => {
    const { group } = await mount({ disabled: true });
    const before = document.createElement('button');
    document.body.prepend(before);
    before.focus();
    await userEvent.tab();
    expect(document.activeElement).not.toBe(group);
    await userEvent.click(trigger(group), { force: true }).catch(() => {});
    expect(group.open).toBe(false);
    const probe = document.createElement('div');
    probe.style.opacity = 'var(--nph-collapsible-disabled-opacity)';
    document.body.append(probe);
    const expected = getComputedStyle(probe).opacity;
    probe.remove();
    expect(expected).not.toBe('1');
    expect(getComputedStyle(collapsible(group)).opacity).toBe(expected);
  });

  it('disabled and open keeps the content in view', async () => {
    const { group } = await mount({ disabled: true, open: true });
    expect(box(group.querySelector('#row-0') as HTMLElement).height).toBeGreaterThan(0);
  });

  it('the large size makes the trigger at least 44 px high', async () => {
    const { group } = await mount({ size: 'large' });
    expect(box(trigger(group)).height).toBeGreaterThanOrEqual(token('--nph-control-height-large') - 1);
    const small = await mount({});
    expect(box(trigger(small.group)).height).toBeLessThan(box(trigger(group)).height + 1);
  });

  it('wraps a long title and a long description with no cut', async () => {
    const { group } = await mount({ label: LONG_LABEL, description: LONG_DESCRIPTION, width: NARROW, size: 'large' });
    const sheet = collapsible(group).shadowRoot as ShadowRoot;
    const title = sheet.querySelector('.title') as HTMLElement;
    const description = sheet.querySelector('.description') as HTMLElement;
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
    expect(description.scrollWidth).toBeLessThanOrEqual(description.clientWidth + 1);
    expect(box(title).height).toBeGreaterThan(Number.parseFloat(getComputedStyle(title).lineHeight) * 1.5);
  });

  it('at 320 px with the large trigger nothing leaves the frame and the rows take the full width', async () => {
    const { group, frame } = await mount({ width: NARROW, size: 'large', open: true });
    expect(box(group).width).toBeCloseTo(NARROW, 0);
    expect(group.scrollWidth).toBeLessThanOrEqual(frame.clientWidth + 1);
    const row = box(group.querySelector('#row-0') as HTMLElement);
    expect(row.right).toBeLessThanOrEqual(box(group).right + 1);
  });
});

describe('loading (G-PD8)', () => {
  it('marks the content busy and draws three loading rows with two skeleton lines each, in place of the rows', async () => {
    const { group } = await mount({ open: true, loading: true });
    const rows = group.shadowRoot?.querySelector('.rows') as HTMLElement;
    expect(rows.getAttribute('aria-busy')).toBe('true');
    const loading = [...(group.shadowRoot?.querySelectorAll('.loading-row') ?? [])];
    expect(loading.length).toBe(NPH_COLLAPSIBLE_OPTION_GROUP_LOADING_ROWS);
    for (const row of loading) expect(row.querySelectorAll('nph-skeleton').length).toBe(2);
    expect(group.shadowRoot?.querySelector('.loading-rows')?.getAttribute('aria-hidden')).toBe('true');
    expect(group.shadowRoot?.querySelector('slot')).toBeNull();
  });

  it('draws the loading rows as the outlined surface of the card, with no icon and no action', async () => {
    const { group } = await mount({ open: true, loading: true });
    const row = group.shadowRoot?.querySelector('.loading-row') as HTMLElement;
    const style = getComputedStyle(row);
    expect(Number.parseFloat(style.borderTopWidth)).toBe(token('--nph-card-border-width'));
    expect(style.borderTopLeftRadius).toBe(`${token('--nph-card-radius')}px`);
    expect(row.querySelector('nph-icon, nph-button')).toBeNull();
  });

  it('is not busy, and shows the slotted rows, when it is not loading', async () => {
    const { group } = await mount({ open: true });
    expect((group.shadowRoot?.querySelector('.rows') as HTMLElement).hasAttribute('aria-busy')).toBe(false);
    expect(group.shadowRoot?.querySelector('.loading-row')).toBeNull();
  });

  it('closed and loading, looks as at rest: the trigger and no rows in view', async () => {
    const { group } = await mount({ loading: true });
    const rest = await mount({});
    expect(box(trigger(group)).height).toBe(box(trigger(rest.group)).height);
    const clip = collapsible(group).shadowRoot?.querySelector('.clip') as HTMLElement;
    expect(clip.getAttribute('hidden')).toBe('until-found');
    expect(box(clip).height).toBe(0);
  });
});

describe('token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only semantic and component tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });

  it('declares no custom property of its own', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
  });

  it('has no literal design value; the only quantities are box relations', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('100%', '').replaceAll('40%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow)\b/);
  });
});
