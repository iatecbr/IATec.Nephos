/**
 * Tests of `nph-empty-and-loading-states`, the Empty and loading states block (DSA-161), in a real
 * browser (P21, item 5): the layout, the container width, the status region and the focus order
 * only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `1592:856`, COMPONENT_SET `226:43388`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-161: the API, the
 * invalid input, the five states and what each one is built from, the error on one line and
 * stacked, measured on the container, the one status region and `aria-busy`, the alert of the
 * error not repeated, the events and the focus order, and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-empty-and-loading-states.css?raw';
import {
  NPH_EMPTY_AND_LOADING_DEFAULT_LINES,
  NPH_EMPTY_AND_LOADING_STATE_NAMES,
  NPH_FILTER_CLEAR_EVENT,
  NphEmptyAndLoadingStates,
} from './nph-empty-and-loading-states';
import type { NphEmptyAndLoadingState } from './nph-empty-and-loading-states';
import type { NphNotification } from '../../components/nph-notification/nph-notification';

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

const WIDE = 1000;
const NARROW = 320;
const LABEL = 'Loading the list';
const HEADING = 'No documents here';
const DESCRIPTION = 'When you send one, it appears in this list.';
const COUNT = '0 results';
const CLEAR = 'Clear filters';
const ERROR_TEXT = 'The list could not be loaded. Try again in a moment.';
const RETRY = 'Try again';

interface MountOptions {
  state?: string;
  width?: number;
  lines?: string;
  label?: string | null;
  clear?: string | null;
  count?: string | null;
}

interface Setup {
  frame: HTMLElement;
  block: NphEmptyAndLoadingStates;
}

/** One block in a frame of the given width; the block measures the frame, not the window. */
async function mount({ state, width = WIDE, lines, label = LABEL, clear = CLEAR, count = COUNT }: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const block = document.createElement('nph-empty-and-loading-states');
  if (state !== undefined) block.setAttribute('state', state);
  if (lines !== undefined) block.setAttribute('lines', lines);
  if (label !== null) block.setAttribute('loading-label', label);
  block.setAttribute('heading', HEADING);
  block.setAttribute('description', DESCRIPTION);
  if (count !== null) block.setAttribute('count-text', count);
  if (clear !== null) block.setAttribute('clear-label', clear);
  block.setAttribute('error-text', ERROR_TEXT);
  block.setAttribute('retry-label', RETRY);
  frame.append(block);
  document.body.append(frame);
  await settled(block);
  return { frame, block };
}

/** The status text arrives one frame after the first render, and the width is measured after layout. */
async function settled(block: NphEmptyAndLoadingStates): Promise<void> {
  await block.updateComplete;
  await frames(2);
  await block.updateComplete;
  const inner = [...(block.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-notification, nph-empty, nph-button, nph-spinner, nph-skeleton') ?? [])];
  await Promise.all(inner.map((element) => element.updateComplete));
  await frames(1);
}

function frames(count: number): Promise<void> {
  return new Promise<void>((resolve) => {
    const step = (left: number): void => {
      if (left === 0) resolve();
      else requestAnimationFrame(() => step(left - 1));
    };
    step(count);
  });
}

function part<T extends Element>(block: NphEmptyAndLoadingStates, selector: string): T {
  const element = block.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the shadow root`);
  return element;
}

function has(block: NphEmptyAndLoadingStates, selector: string): boolean {
  return block.shadowRoot?.querySelector(selector) !== null;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

/** Resolves a token to what the browser computes, through a probe element. */
function resolved(property: 'rowGap' | 'paddingTop' | 'paddingBottom' | 'fontSize' | 'lineHeight' | 'color' | 'columnGap', token: string): string {
  const probe = document.createElement('div');
  if (property === 'rowGap' || property === 'columnGap') probe.style.display = 'flex';
  probe.style[property] = `var(${token})`;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
}

function notification(block: NphEmptyAndLoadingStates): NphNotification {
  return part<NphNotification>(block, 'nph-notification');
}

function statusText(block: NphEmptyAndLoadingStates): string {
  return (part<HTMLElement>(block, '[role="status"]').textContent ?? '').trim();
}

describe('registration and API', () => {
  it('defines nph-empty-and-loading-states exactly once', () => {
    expect(customElements.get('nph-empty-and-loading-states')).toBe(NphEmptyAndLoadingStates);
  });

  it('has the five states of the block: the sixth value of the Figma set is the error below 768 px', () => {
    expect(NPH_EMPTY_AND_LOADING_STATE_NAMES).toEqual(['loading', 'loading-unknown', 'empty', 'no-results', 'error']);
  });

  it('state defaults to "loading", reflects, and lines defaults to three', async () => {
    const { block } = await mount();
    expect(block.state).toBe('loading');
    expect(block.getAttribute('state')).toBe('loading');
    expect(block.lines).toBe(NPH_EMPTY_AND_LOADING_DEFAULT_LINES);
    expect(NPH_EMPTY_AND_LOADING_DEFAULT_LINES).toBe(3);
    block.state = 'empty';
    await block.updateComplete;
    expect(block.getAttribute('state')).toBe('empty');
  });

  it('draws nothing, and says so in development, for a state outside the five', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { block } = await mount({ state: 'success' });
    expect(error).toHaveBeenCalledOnce();
    expect(String(error.mock.calls[0]?.[0])).toContain('state');
    expect(has(block, '[role="status"]')).toBe(false);
    expect(box(block).height).toBe(0);
    expect(block.hasAttribute('aria-busy')).toBe(false);
  });

  it('draws nothing, and says so in development, for lines that is not a positive integer', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const lines of ['0', '-2', '2.5']) {
      const { block } = await mount({ state: 'loading', lines });
      expect(has(block, 'nph-skeleton'), lines).toBe(false);
      expect(box(block).height, lines).toBe(0);
    }
    expect(error).toHaveBeenCalledTimes(3);
    expect(String(error.mock.calls[0]?.[0])).toContain('lines');
  });

  it('exposes no ::part and adds no landmark or heading of its own', async () => {
    for (const state of NPH_EMPTY_AND_LOADING_STATE_NAMES) {
      const { block } = await mount({ state });
      expect(block.shadowRoot?.querySelector('[part]'), state).toBeNull();
      expect(block.shadowRoot?.querySelector('main,nav,aside,section,header,footer,h1,h2,h3,h4,h5,h6,[role="region"]'), state).toBeNull();
      expect(block.hasAttribute('role'), state).toBe(false);
      document.body.replaceChildren();
    }
  });

  it('shows one state at a time, in the same area', async () => {
    const { block } = await mount({ state: 'loading' });
    expect(block.shadowRoot?.querySelectorAll('.state')).toHaveLength(1);
    block.state = 'error';
    await settled(block);
    expect(block.shadowRoot?.querySelectorAll('.state')).toHaveLength(1);
    expect(has(block, 'nph-skeleton')).toBe(false);
    expect(has(block, 'nph-notification')).toBe(true);
  });
});

describe('loading, known shape', () => {
  it('draws three static nph-skeleton lines that fill the width, space/stack apart', async () => {
    const { block } = await mount({ state: 'loading' });
    const lines = [...block.shadowRoot!.querySelectorAll('nph-skeleton')];
    expect(lines).toHaveLength(3);
    for (const line of lines) expect(line.getAttribute('shape')).toBe('line');
    expect(has(block, 'nph-spinner')).toBe(false);
    const container = box(part(block, '.lines'));
    for (const line of lines) expect(Math.round(box(line).width)).toBe(Math.round(container.width));
    const gap = box(lines[1]!).top - box(lines[0]!).bottom;
    expect(`${gap}px`).toBe(resolved('rowGap', '--nph-space-stack'));
  });

  it('draws the number of lines the consumer asks for', async () => {
    const { block } = await mount({ state: 'loading', lines: '5' });
    expect(block.shadowRoot?.querySelectorAll('nph-skeleton')).toHaveLength(5);
    block.lines = 2;
    await settled(block);
    expect(block.shadowRoot?.querySelectorAll('nph-skeleton')).toHaveLength(2);
  });

  it('puts aria-busy on the host, not on each piece, and the skeleton stays out of the accessibility tree', async () => {
    const { block } = await mount({ state: 'loading' });
    expect(block.getAttribute('aria-busy')).toBe('true');
    expect(block.shadowRoot?.querySelector('[aria-busy]')).toBeNull();
    for (const line of block.shadowRoot!.querySelectorAll('nph-skeleton')) expect(line.getAttribute('aria-hidden')).toBe('true');
  });

  it('announces the waiting text once, in the status region', async () => {
    const { block } = await mount({ state: 'loading' });
    expect(statusText(block)).toBe(LABEL);
    expect(block.shadowRoot?.querySelectorAll('[role="status"]')).toHaveLength(1);
  });
});

describe('loading, unknown shape', () => {
  it('draws an nph-spinner md with the waiting text next to it, on one line', async () => {
    const { block } = await mount({ state: 'loading-unknown' });
    const spinner = part<HTMLElement>(block, 'nph-spinner');
    const text = part<HTMLElement>(block, '.waiting-text');
    expect(spinner.getAttribute('size')).toBe('md');
    expect(text.textContent?.trim()).toBe(LABEL);
    expect(has(block, 'nph-skeleton')).toBe(false);
    const a = box(spinner);
    const b = box(text);
    expect(b.left).toBeGreaterThanOrEqual(a.right);
    expect(b.top).toBeLessThan(a.bottom);
    expect(b.bottom).toBeGreaterThan(a.top);
    expect(`${b.left - a.right}px`).toBe(resolved('columnGap', '--nph-space-inline'));
  });

  it('writes the waiting text in text/body-md and color/foreground', async () => {
    const { block } = await mount({ state: 'loading-unknown' });
    const style = getComputedStyle(part(block, '.waiting-text'));
    expect(style.fontSize).toBe(resolved('fontSize', '--nph-text-body-md-font-size'));
    expect(style.lineHeight).toBe(resolved('lineHeight', '--nph-text-body-md-line-height'));
    expect(style.color).toBe(resolved('color', '--nph-color-foreground'));
  });

  it('hides the spinner and its text from assistive technology: the status region gives the notice once', async () => {
    const { block } = await mount({ state: 'loading-unknown' });
    expect(part(block, '.waiting').getAttribute('aria-hidden')).toBe('true');
    expect(statusText(block)).toBe(LABEL);
    expect(block.getAttribute('aria-busy')).toBe('true');
  });

  it('warns once in development when there is no waiting text, and renders anyway', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { block } = await mount({ state: 'loading-unknown', label: null });
    expect(warn).toHaveBeenCalledOnce();
    expect(has(block, 'nph-spinner')).toBe(true);
    block.lines = 4;
    await settled(block);
    expect(warn).toHaveBeenCalledOnce();
  });
});

describe('fully empty', () => {
  it('draws the nph-empty with its heading and description, and nothing else', async () => {
    const { block } = await mount({ state: 'empty' });
    const empty = part<HTMLElement & { heading: string; description: string }>(block, 'nph-empty');
    expect(empty.heading).toBe(HEADING);
    expect(empty.description).toBe(DESCRIPTION);
    expect(has(block, 'nph-button')).toBe(false);
    expect(has(block, 'nph-notification')).toBe(false);
    expect(has(block, 'nph-skeleton')).toBe(false);
    expect(has(block, 'nph-spinner')).toBe(false);
  });

  it('has no aria-busy, and announces the heading once', async () => {
    const { block } = await mount({ state: 'empty' });
    expect(block.hasAttribute('aria-busy')).toBe(false);
    expect(statusText(block)).toBe(HEADING);
  });
});

describe('no results', () => {
  it('puts Clear filters next to the nph-empty as a sibling, secondary outline, never inside it', async () => {
    const { block } = await mount({ state: 'no-results' });
    const empty = part<HTMLElement>(block, 'nph-empty');
    const button = part<HTMLElement>(block, 'nph-button');
    expect(button.getAttribute('severity')).toBe('secondary');
    expect(button.getAttribute('emphasis')).toBe('outline');
    expect(button.textContent?.trim()).toBe(CLEAR);
    expect(empty.contains(button)).toBe(false);
    expect(button.parentElement).toBe(empty.parentElement);
    expect(box(button).top).toBeGreaterThanOrEqual(box(empty).bottom);
    expect(`${box(button).top - box(empty).bottom}px`).toBe(resolved('rowGap', '--nph-space-stack'));
  });

  it('draws no button when the consumer gives no text for it', async () => {
    const { block } = await mount({ state: 'no-results', clear: null });
    expect(has(block, 'nph-button')).toBe(false);
    expect(has(block, 'nph-empty')).toBe(true);
  });

  it('announces the heading and the result count, once', async () => {
    const { block } = await mount({ state: 'no-results' });
    expect(statusText(block)).toBe(`${HEADING}. ${COUNT}`);
    const bare = await mount({ state: 'no-results', count: null });
    expect(statusText(bare.block)).toBe(HEADING);
  });

  it('fires nph-filter-clear on the host, bubbling, and not nph-action', async () => {
    const { frame, block } = await mount({ state: 'no-results' });
    const seen: string[] = [];
    frame.addEventListener(NPH_FILTER_CLEAR_EVENT, (event) => seen.push(event.type));
    frame.addEventListener('nph-action', (event) => seen.push(event.type));
    part<HTMLElement>(block, 'nph-button').click();
    expect(seen).toEqual(['nph-filter-clear']);
  });
});

describe('error', () => {
  it('is an inline nph-notification, severity error, subtle, with Try again and no close button', async () => {
    const { block } = await mount({ state: 'error' });
    const note = notification(block);
    expect(note.getAttribute('placement')).toBe('inline');
    expect(note.getAttribute('severity')).toBe('error');
    expect(note.getAttribute('emphasis')).toBe('subtle');
    expect(note.hasAttribute('hide-close')).toBe(true);
    expect(note.getAttribute('description')).toBe(ERROR_TEXT);
    expect(note.getAttribute('action')).toBe(RETRY);
    expect(note.getAttribute('role')).toBe('alert');
    expect(note.shadowRoot?.querySelector('nph-button.action')?.textContent?.trim()).toBe(RETRY);
  });

  it('has no illustration, no nph-empty and no aria-busy', async () => {
    const { block } = await mount({ state: 'error' });
    expect(has(block, 'nph-empty')).toBe(false);
    expect(has(block, 'img')).toBe(false);
    expect(block.hasAttribute('aria-busy')).toBe(false);
  });

  it('does not repeat the alert: the status region stays empty', async () => {
    const { block } = await mount({ state: 'error' });
    expect(statusText(block)).toBe('');
    /* The only alert is the notification itself: the region adds none. */
    expect(block.shadowRoot?.querySelectorAll('[role="alert"]')).toHaveLength(1);
    expect(part(block, '[role="alert"]')).toBe(notification(block));
  });

  it('lets the nph-action of Try again reach the host, apart from the clear filters event (E-PD8)', async () => {
    const { frame, block } = await mount({ state: 'error' });
    const seen: string[] = [];
    frame.addEventListener('nph-action', (event) => seen.push(`${event.type}:${(event as CustomEvent<{ action: string }>).detail.action}`));
    frame.addEventListener(NPH_FILTER_CLEAR_EVENT, (event) => seen.push(event.type));
    notification(block).shadowRoot?.querySelector<HTMLElement>('nph-button.action')?.click();
    expect(seen).toEqual(['nph-action:primary']);
  });
});

describe('the error layout, measured on the container', () => {
  it('is one line from 768 px of container', async () => {
    const { block } = await mount({ state: 'error', width: WIDE });
    expect(notification(block).getAttribute('layout')).toBe('single-line');
    expect(notification(block).hasAttribute('data-nph-reflowed')).toBe(false);
  });

  it('is stacked below 768 px of container, even when the window is wider', async () => {
    expect(window.innerWidth).toBeGreaterThan(NARROW);
    const { block } = await mount({ state: 'error', width: NARROW });
    expect(notification(block).getAttribute('layout')).toBe('stacked');
  });

  it('switches at 768: 768 is still one line, 767 is stacked', async () => {
    const at768 = await mount({ state: 'error', width: 768 });
    expect(notification(at768.block).getAttribute('layout')).toBe('single-line');
    const at767 = await mount({ state: 'error', width: 767 });
    expect(notification(at767.block).getAttribute('layout')).toBe('stacked');
  });

  it('follows the container when it is resized', async () => {
    const { frame, block } = await mount({ state: 'error', width: WIDE });
    frame.style.inlineSize = `${NARROW}px`;
    await settled(block);
    expect(notification(block).getAttribute('layout')).toBe('stacked');
    frame.style.inlineSize = `${WIDE}px`;
    await settled(block);
    expect(notification(block).getAttribute('layout')).toBe('single-line');
  });

  it('leaves nothing outside a 320 px container', async () => {
    for (const state of NPH_EMPTY_AND_LOADING_STATE_NAMES) {
      const { frame, block } = await mount({ state, width: NARROW });
      expect(document.documentElement.scrollWidth, state).toBeLessThanOrEqual(window.innerWidth);
      const limit = box(frame).right;
      for (const element of block.shadowRoot!.querySelectorAll('.state *')) {
        expect(Math.round(box(element).right), `${state} ${element.tagName.toLowerCase()}`).toBeLessThanOrEqual(Math.ceil(limit));
      }
      document.body.replaceChildren();
    }
  });
});

describe('the status region', () => {
  it('is one role=status region, mounted before the state, visually hidden but not display none', async () => {
    const { block } = await mount({ state: 'loading' });
    const region = part<HTMLElement>(block, '[role="status"]');
    expect(block.shadowRoot?.querySelector('.status')).toBe(region);
    expect(region.nextElementSibling?.classList.contains('state')).toBe(true);
    const style = getComputedStyle(region);
    expect(style.display).not.toBe('none');
    expect(style.visibility).not.toBe('hidden');
    expect(style.clipPath).toContain('inset');
  });

  it('is empty on the first render and filled one frame later, as a change of a mounted region', async () => {
    const frame = document.createElement('div');
    const block = document.createElement('nph-empty-and-loading-states');
    block.setAttribute('state', 'empty');
    block.setAttribute('heading', HEADING);
    frame.append(block);
    document.body.append(frame);
    await block.updateComplete;
    expect(statusText(block)).toBe('');
    await settled(block);
    expect(statusText(block)).toBe(HEADING);
  });

  it('stays the same element while the state changes, and says each notice once', async () => {
    const { block } = await mount({ state: 'loading' });
    const region = part<HTMLElement>(block, '[role="status"]');
    const said: string[] = [statusText(block)];
    for (const state of ['empty', 'no-results', 'error'] as NphEmptyAndLoadingState[]) {
      block.state = state;
      await settled(block);
      expect(part(block, '[role="status"]')).toBe(region);
      said.push(statusText(block));
    }
    expect(said).toEqual([LABEL, HEADING, `${HEADING}. ${COUNT}`, '']);
  });

  it('takes aria-busy off when the loading ends', async () => {
    const { block } = await mount({ state: 'loading-unknown' });
    expect(block.getAttribute('aria-busy')).toBe('true');
    block.state = 'empty';
    await settled(block);
    expect(block.hasAttribute('aria-busy')).toBe(false);
  });
});

describe('focus and keyboard', () => {
  it('has no focusable control in loading or fully empty', async () => {
    for (const state of ['loading', 'loading-unknown', 'empty'] as NphEmptyAndLoadingState[]) {
      const outside = document.createElement('button');
      document.body.append(outside);
      const { block } = await mount({ state });
      outside.focus();
      await userEvent.tab();
      expect(document.activeElement, state).not.toBe(block);
      expect(document.activeElement, state).toBe(document.body);
      document.body.replaceChildren();
    }
  });

  it('puts Clear filters first in the Tab order of no results', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    const { block } = await mount({ state: 'no-results' });
    outside.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(block);
    expect(block.shadowRoot?.activeElement).toBe(part(block, 'nph-button'));
  });

  it('puts Try again first in the Tab order of the error', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    const { block } = await mount({ state: 'error' });
    outside.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(block);
    const focused = block.shadowRoot?.activeElement;
    expect(focused).toBe(notification(block));
    expect(notification(block).shadowRoot?.activeElement?.textContent?.trim()).toBe(RETRY);
  });

  it('does not move the focus when the error appears or when a state changes (E-PD10)', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    const { block } = await mount({ state: 'loading' });
    outside.focus();
    for (const state of ['error', 'no-results', 'empty'] as NphEmptyAndLoadingState[]) {
      block.state = state;
      await settled(block);
      expect(document.activeElement, state).toBe(outside);
    }
  });
  it('keeps the focus in the block when Try again goes away with the state change (E-PD10)', async () => {
    const { block } = await mount({ state: 'error' });
    const retry = notification(block).shadowRoot?.querySelector('nph-button') as HTMLElement;
    retry.focus();
    expect(block.matches(':focus-within')).toBe(true);
    block.state = 'loading';
    await settled(block);
    expect(document.activeElement).toBe(block);
    expect(block.shadowRoot?.activeElement ?? null).toBeNull();
    block.blur();
    expect(block.hasAttribute('tabindex')).toBe(false);
  });
  it('does not take the focus when it was elsewhere on the page (E-PD10)', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    const { block } = await mount({ state: 'error' });
    outside.focus();
    block.state = 'loading';
    await settled(block);
    expect(document.activeElement).toBe(outside);
    expect(block.hasAttribute('tabindex')).toBe(false);
  });
});

describe('space', () => {
  it('keeps space/section above and below the state, with no minimum height (E-PD11)', async () => {
    const { block } = await mount({ state: 'empty' });
    const state = part<HTMLElement>(block, '.state');
    const style = getComputedStyle(state);
    expect(style.paddingTop).toBe(resolved('paddingTop', '--nph-space-section'));
    expect(style.paddingBottom).toBe(resolved('paddingBottom', '--nph-space-section'));
    expect(getComputedStyle(block).minHeight).toBe('0px');
    expect(Math.round(box(block).height)).toBe(Math.round(box(state).height));
  });

  it('has no background, border or shadow of its own', async () => {
    const { block } = await mount({ state: 'empty' });
    const style = getComputedStyle(block);
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.borderTopWidth).toBe('0px');
    expect(style.boxShadow).toBe('none');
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

  it('declares no token and no custom property of its own', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
  });

  it('has no literal design value; the only quantity is the clip of the notice', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('inset(50%)', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow)\b/);
  });
});
