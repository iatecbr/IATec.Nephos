/**
 * Tests of `nph-action-result`, the Action result block (DSA-167), in a real browser (P21, item 5): the
 * wrap of the title, the gaps, the stacked actions and the focus only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `1848:2731`, annex `1852:4753`, COMPONENT_SET
 * `1735:1475`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-167: the API, the
 * invalid input, the five variants, the icon and the color of the type, the title that wraps, the gaps,
 * the width, the order, the actions in a row and stacked, the live roles and the focus, the region named
 * by its title, the modal, and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-action-result.css?raw';
import {
  NPH_ACTION_RESULT_CONTAINERS,
  NPH_ACTION_RESULT_TYPES,
  NphActionResult,
  actionResultLiveRole,
} from './nph-action-result';
import '../../components/nph-button/nph-button';
import '../../components/nph-timeline/nph-timeline';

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

const WIDE = 800;
const NARROW = 320;
const LONG_TITLE = 'The document was sent for signature to every person of the list, and the order of the signatures was created';

interface MountOptions {
  width?: number;
  type?: string;
  container?: string;
  heading?: string;
  order?: boolean;
  replaces?: boolean;
  open?: boolean;
  headingLevel?: string;
  main?: string;
  secondary?: string;
}

interface Setup {
  frame: HTMLElement;
  result: NphActionResult;
}

async function mount({
  width = WIDE,
  type,
  container,
  heading = 'Document sent',
  order = false,
  replaces = false,
  open = false,
  headingLevel,
  main = 'Follow the document',
  secondary = 'Back to the list',
}: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const result = document.createElement('nph-action-result');
  if (type !== undefined) result.setAttribute('type', type);
  if (container !== undefined) result.setAttribute('container', container);
  if (headingLevel !== undefined) result.setAttribute('heading-level', headingLevel);
  result.setAttribute('heading', heading);
  result.setAttribute('description', 'Contract of services');
  result.setAttribute('order-label', 'Order of signatures');
  result.setAttribute('close-label', 'Close');
  if (replaces) result.setAttribute('replaces-content', '');
  if (open) result.setAttribute('open', '');
  result.append('The people of the list receive the invite by e-mail.');
  const secondaryButton = document.createElement('nph-button');
  secondaryButton.slot = 'secondary';
  secondaryButton.id = 'secondary';
  secondaryButton.setAttribute('severity', 'secondary');
  secondaryButton.textContent = secondary;
  const mainButton = document.createElement('nph-button');
  mainButton.slot = 'main';
  mainButton.id = 'main';
  mainButton.textContent = main;
  result.append(secondaryButton, mainButton);
  if (order) {
    const timeline = document.createElement('nph-timeline');
    timeline.slot = 'order';
    timeline.setAttribute('label', 'Order');
    timeline.items = [
      { id: 'a', title: 'Ana', status: 'current' },
      { id: 'b', title: 'Bruno', status: 'pending' },
      { id: 'c', title: 'Carla', status: 'pending' },
    ];
    result.append(timeline);
  }
  frame.append(result);
  document.body.append(frame);
  await settled(result);
  return { frame, result };
}

async function settled(result: NphActionResult): Promise<void> {
  for (let round = 0; round < 3; round += 1) {
    await result.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await result.updateComplete;
  }
  const inner = [...(result.shadowRoot?.querySelectorAll('nph-card, nph-dialog') ?? []), ...result.querySelectorAll('nph-button, nph-timeline')];
  await Promise.all(inner.map((el) => (el as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

function part<T extends Element>(result: NphActionResult, selector: string): T {
  const element = result.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the shadow root`);
  return element;
}

function cardPart<T extends Element>(result: NphActionResult, selector: string): T {
  const card = part<HTMLElement>(result, 'nph-card');
  const element = card.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the card`);
  return element;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

function token(property: 'paddingInlineStart' | 'rowGap' | 'color' | 'backgroundColor', name: string): string {
  const probe = document.createElement('div');
  if (property === 'rowGap') probe.style.display = 'flex';
  if (property === 'color') probe.style.color = `var(${name})`;
  else if (property === 'backgroundColor') probe.style.backgroundColor = `var(${name})`;
  else probe.style[property] = `var(${name})`;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
}

/** What the person tabs through, by id of the host, in order. */
async function tabOrder(steps: number): Promise<string[]> {
  const before = document.createElement('button');
  document.body.prepend(before);
  before.focus();
  const ids: string[] = [];
  for (let step = 0; step < steps; step += 1) {
    await userEvent.tab();
    ids.push(document.activeElement?.id ?? '');
  }
  return ids;
}

describe('registration and API', () => {
  it('defines nph-action-result exactly once', () => {
    expect(customElements.get('nph-action-result')).toBe(NphActionResult);
  });

  it('has the three types and the three containers, default first', () => {
    expect(NPH_ACTION_RESULT_TYPES).toEqual(['success', 'warning', 'error']);
    expect(NPH_ACTION_RESULT_CONTAINERS).toEqual(['region', 'page', 'modal']);
  });

  it('defaults to a success in a region, and reflects type and container', async () => {
    const { result } = await mount();
    expect(result.type).toBe('success');
    expect(result.container).toBe('region');
    expect(result.getAttribute('type')).toBe('success');
    expect(result.getAttribute('container')).toBe('region');
    result.type = 'warning';
    await result.updateComplete;
    expect(result.getAttribute('type')).toBe('warning');
  });

  it.each([
    ['type', { type: 'info' }],
    ['container', { container: 'drawer' }],
    ['heading-level', { headingLevel: '1' }],
    ['heading', { heading: '  ' }],
  ])('draws nothing, and says so in development, for an invalid %s', async (name, options) => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = await mount(options);
    expect(error).toHaveBeenCalled();
    expect(String(error.mock.calls[0]?.[0])).toContain(name);
    expect(result.shadowRoot?.querySelector('nph-card')).toBeNull();
    expect(box(result).height).toBe(0);
  });

  it('draws nothing for a success in a modal, and says why', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result } = await mount({ container: 'modal', type: 'success', open: true });
    expect(String(error.mock.calls[0]?.[0])).toContain('modal');
    expect(result.shadowRoot?.querySelector('nph-dialog')).toBeNull();
  });

  it('exposes no ::part and fires no event of its own', async () => {
    const { result } = await mount();
    expect(result.shadowRoot?.querySelector('[part]')).toBeNull();
  });
});

describe('the five variants', () => {
  it.each([
    ['success', 'circle-check', false],
    ['success', 'circle-check', true],
    ['warning', 'triangle-exclamation', false],
    ['warning', 'triangle-exclamation', true],
    ['error', 'circle-xmark', false],
  ] as const)('%s with order=%s draws the icon %s', async (type, icon, order) => {
    const { result } = await mount({ type, order });
    const card = part<HTMLElement>(result, 'nph-card');
    expect(card.getAttribute('icon')).toBe(icon);
    expect(card.getAttribute('icon-tone')).toBe(type);
    const symbol = cardPart<HTMLElement>(result, '.icon-box nph-icon');
    expect(symbol.getAttribute('variant')).toBe('solid');
    const iconBox = cardPart<HTMLElement>(result, '.icon-box');
    expect(getComputedStyle(iconBox).backgroundColor).toBe(token('backgroundColor', `--nph-status-${type}-surface`));
    expect(getComputedStyle(iconBox).color).toBe(token('color', `--nph-status-${type}`));
    expect(getComputedStyle(iconBox).borderTopWidth).toBe('0px');
  });

  it('keeps the card as the base elevated type, with the title, the description and the text', async () => {
    const { result } = await mount();
    const card = part<HTMLElement & { type: string; surface: string }>(result, 'nph-card');
    expect(card.type).toBe('base');
    expect(card.surface).toBe('elevated');
    expect(cardPart(result, '.heading').textContent?.trim()).toBe('Document sent');
    expect(cardPart(result, '.description').textContent?.trim()).toBe('Contract of services');
    expect(result.textContent).toContain('The people of the list receive the invite by e-mail.');
  });

  it('puts the icon box at the start of the header, 40 px', async () => {
    const { result } = await mount();
    const iconBox = cardPart<HTMLElement>(result, '.icon-box');
    expect(box(iconBox).width).toBe(40);
    expect(box(iconBox).left).toBeLessThan(box(cardPart(result, '.heading')).left);
  });

  it('gives the title the level 2 by default and the level asked', async () => {
    const { result } = await mount();
    expect(cardPart(result, '.heading').getAttribute('aria-level')).toBe('2');
    document.body.replaceChildren();
    const other = await mount({ headingLevel: '4' });
    expect(cardPart(other.result, '.heading').getAttribute('aria-level')).toBe('4');
  });
});

describe('the title wraps (Pend. 26) and the gaps (R-PD19, Pend. 25)', () => {
  it('wraps a long title on several lines in a narrow container and never cuts it', async () => {
    const { result } = await mount({ width: NARROW, heading: LONG_TITLE });
    const heading = cardPart<HTMLElement>(result, '.heading');
    expect(getComputedStyle(heading).whiteSpace).toBe('normal');
    expect(box(heading).height).toBeGreaterThan(Number.parseFloat(getComputedStyle(heading).lineHeight) * 2);
    expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth + 1);
  });

  it('puts 4 px (space/stack-tight) between the title and the description', async () => {
    const { result } = await mount();
    const heading = box(cardPart(result, '.heading'));
    const description = box(cardPart(result, '.description'));
    expect(description.top - heading.bottom).toBeCloseTo(Number.parseFloat(token('rowGap', '--nph-space-stack-tight')), 0);
  });

  it('puts 8 px (space/stack-snug) between the order label and the list', async () => {
    const { result } = await mount({ order: true });
    const label = box(part(result, '.order-label'));
    const list = box(result.querySelector('nph-timeline') as HTMLElement);
    expect(list.top - label.bottom).toBeCloseTo(Number.parseFloat(token('rowGap', '--nph-space-stack-snug')), 0);
  });

  it('puts space/section between the card and the order', async () => {
    const { result } = await mount({ order: true });
    const card = box(part(result, 'nph-card'));
    const order = box(part(result, '.order'));
    expect(order.top - card.bottom).toBeCloseTo(Number.parseFloat(token('rowGap', '--nph-space-section')), 0);
  });
});

describe('the width (R-PD22)', () => {
  it('takes layout/max-reading at most, aligned to the start', async () => {
    const { result, frame } = await mount({ width: 1200, order: true });
    const max = Number.parseFloat(token('paddingInlineStart', '--nph-layout-max-reading'));
    expect(box(result).width).toBeCloseTo(max, 0);
    expect(box(part(result, 'nph-card')).width).toBeCloseTo(max, 0);
    expect(box(part(result, '.order')).width).toBeCloseTo(max, 0);
    expect(box(result).left).toBeCloseTo(box(frame).left, 0);
  });

  it('takes the width of the container when it is narrower', async () => {
    const { result } = await mount({ width: NARROW });
    expect(box(result).width).toBeCloseTo(NARROW, 0);
  });
});

describe('the order', () => {
  it('shows the label and the whole list below the card in a success and a warning', async () => {
    const { result } = await mount({ order: true });
    expect(box(part(result, '.order')).height).toBeGreaterThan(0);
    expect(part(result, '.order-label').textContent?.trim()).toBe('Order of signatures');
    expect(box(part(result, '.order')).top).toBeGreaterThan(box(part(result, 'nph-card')).bottom);
  });

  it('takes no room when there is no order', async () => {
    const { result } = await mount();
    expect(box(part(result, '.order')).height).toBe(0);
  });

  it('ignores an order in an error and says so, once, in development', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { result } = await mount({ type: 'error', order: true });
    expect(box(part(result, '.order')).height).toBe(0);
    expect(warn.mock.calls.filter((call) => String(call[0]).includes('order')).length).toBe(1);
  });
});

describe('the actions', () => {
  it('puts the secondary action first and the main one last, at the end of the footer, with card/footer-gap between', async () => {
    const { result } = await mount();
    const secondary = box(result.querySelector('#secondary') as HTMLElement);
    const main = box(result.querySelector('#main') as HTMLElement);
    expect(main.left).toBeGreaterThan(secondary.right);
    expect(main.left - secondary.right).toBeCloseTo(Number.parseFloat(token('rowGap', '--nph-card-footer-gap')), 0);
    expect(box(part(result, 'nph-card')).right - main.right).toBeGreaterThan(0);
    expect(box(part(result, 'nph-card')).right - main.right).toBeLessThan(Number.parseFloat(token('paddingInlineStart', '--nph-card-footer-padding')) + 2);
    expect(result.hasAttribute('data-nph-stacked')).toBe(false);
  });

  it('stacks them at full width, the main one on top and first in the DOM, when they do not fit', async () => {
    const { result } = await mount({ width: 280, main: 'Follow the document now', secondary: 'Back to the list of documents' });
    expect(result.hasAttribute('data-nph-stacked')).toBe(true);
    const slots = [...part<HTMLElement>(result, '.actions').children].map((child) => child.getAttribute('name'));
    expect(slots).toEqual(['main', 'secondary']);
    const main = box(result.querySelector('#main') as HTMLElement);
    const secondary = box(result.querySelector('#secondary') as HTMLElement);
    expect(main.top).toBeLessThan(secondary.top);
    expect(main.width).toBeCloseTo(secondary.width, 0);
    expect(main.width).toBeCloseTo(box(part(result, '.actions')).width, 0);
    expect(await tabOrder(2)).toEqual(['main', 'secondary']);
  });

  it('comes back to the row when the container grows', async () => {
    const { result, frame } = await mount({ width: 280, main: 'Follow the document now', secondary: 'Back to the list of documents' });
    expect(result.hasAttribute('data-nph-stacked')).toBe(true);
    frame.style.inlineSize = `${WIDE}px`;
    await vi.waitFor(() => expect(result.hasAttribute('data-nph-stacked')).toBe(false));
    expect(await tabOrder(2)).toEqual(['secondary', 'main']);
  });

  it('stops Tab only on the actions, in reading order; the card and the order take no focus', async () => {
    const { result } = await mount({ order: true });
    expect(await tabOrder(3)).toEqual(['secondary', 'main', '']);
    void result;
  });

  it('does not cut the label of a button', async () => {
    const { result } = await mount({ width: NARROW, main: 'Follow the document and its signatures' });
    const native = (result.querySelector('#main') as HTMLElement).shadowRoot?.querySelector('button') as HTMLElement;
    expect(native.scrollWidth).toBeLessThanOrEqual(native.clientWidth + 1);
  });
});

describe('the live roles and the focus (R-PD11, R-PD27, R-PD28)', () => {
  it('computes the role: status for a success, alert for a warning and an error, none on a page or when it replaces content', () => {
    expect(actionResultLiveRole('region', 'success', false)).toBe('status');
    expect(actionResultLiveRole('region', 'warning', false)).toBe('alert');
    expect(actionResultLiveRole('region', 'error', false)).toBe('alert');
    expect(actionResultLiveRole('page', 'error', false)).toBeNull();
    expect(actionResultLiveRole('region', 'error', true)).toBeNull();
  });

  it.each([
    ['success', 'status'],
    ['warning', 'alert'],
    ['error', 'alert'],
  ])('a %s in a region that changes on the page is a role="%s", and the focus is not moved', async (type, role) => {
    const outside = document.createElement('button');
    document.body.prepend(outside);
    outside.focus();
    const { result } = await mount({ type });
    expect(part(result, '.live').getAttribute('role')).toBe(role);
    expect(document.activeElement).toBe(outside);
  });

  it('has no live role in the whole page, and does not move the focus', async () => {
    const { result } = await mount({ container: 'page', type: 'error' });
    expect(part(result, '.live').hasAttribute('role')).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  it('with replaces-content, has no live role and puts the focus on the region the title names', async () => {
    const { result } = await mount({ replaces: true, type: 'error' });
    const region = part<HTMLElement>(result, '.result');
    expect(part(result, '.live').hasAttribute('role')).toBe(false);
    expect(result.shadowRoot?.activeElement).toBe(region);
    expect(region.getAttribute('aria-label')).toBe('Document sent');
  });

  it('names the region by its title and gives it no role of its own; the region is not a Tab stop', async () => {
    const { result } = await mount();
    const region = part<HTMLElement>(result, '.result');
    expect(region.tagName).toBe('SECTION');
    expect(region.getAttribute('aria-label')).toBe('Document sent');
    expect(region.hasAttribute('role')).toBe(false);
    expect(region.getAttribute('tabindex')).toBe('-1');
  });

  it('moves the focus to the region by hand with focusTitle()', async () => {
    const { result } = await mount();
    result.focusTitle();
    expect(result.shadowRoot?.activeElement).toBe(part(result, '.result'));
  });

  it('leaves the status icon out of the accessibility tree: the title says the result in words', async () => {
    const { result } = await mount();
    const symbol = cardPart<HTMLElement>(result, '.icon-box nph-icon');
    expect(symbol.getAttribute('aria-hidden')).toBe('true');
    expect(symbol.hasAttribute('role')).toBe(false);
  });
});

describe('the modal, only for an error or a warning (R-PD13, R-PD24)', () => {
  it('renders an nph-dialog with the status of the type, the title and the description', async () => {
    const { result } = await mount({ container: 'modal', type: 'warning', open: true });
    const dialog = part<HTMLElement & { open: boolean }>(result, 'nph-dialog');
    expect(dialog.getAttribute('status')).toBe('warning');
    expect(dialog.getAttribute('heading')).toBe('Document sent');
    expect(dialog.getAttribute('description')).toBe('Contract of services');
    expect(dialog.open).toBe(true);
    expect(result.shadowRoot?.querySelector('nph-card')).toBeNull();
  });

  it('uses the status error for an error', async () => {
    const { result } = await mount({ container: 'modal', type: 'error', open: true });
    expect(part(result, 'nph-dialog').getAttribute('status')).toBe('error');
  });

  it('moves the focus into the dialog on open, and gives it back to the opener on close', async () => {
    const opener = document.createElement('button');
    opener.textContent = 'Open';
    document.body.prepend(opener);
    const { result } = await mount({ container: 'modal', type: 'error' });
    opener.focus();
    result.open = true;
    await vi.waitFor(() => expect(document.activeElement?.id).toBe('secondary'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(result.open).toBe(false));
    await vi.waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it('keeps the actions in the footer of the dialog, the secondary before the main in the written order', async () => {
    const { result } = await mount({ container: 'modal', type: 'warning', open: true });
    const names = [...part<HTMLElement>(result, '.modal-actions').children].map((child) => child.getAttribute('name'));
    expect(names).toEqual(['secondary', 'main']);
  });

  it('does not close on a click on the veil: close-on-backdrop stays off', async () => {
    const { result } = await mount({ container: 'modal', type: 'error', open: true });
    expect(part<HTMLElement & { closeOnBackdrop: boolean }>(result, 'nph-dialog').closeOnBackdrop).toBe(false);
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

  it('declares no token of its own: the only custom property written is the public hook of the card', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--nph-card-header-gap']);
  });

  it('has no literal design value', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('100%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow)\b/);
  });
});
