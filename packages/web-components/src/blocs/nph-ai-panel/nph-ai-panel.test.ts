/**
 * Tests of `nph-ai-panel`, the AI panel block (DSA-171), in a real browser (P21, item 5): the modal
 * dialog, the focus, the width by the window and the scroll only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2267:3833`, annex `2267:3835`,
 * COMPONENT_SET `2255:955`), recorded as text in the evidence of the `figma-docs-accepted` gate of
 * DSA-171, and the decisions AI-PD1 to AI-PD10: the inline card (a section card named by its title, an
 * h3, with no Tab stop of its own), `aria-busy` while generating, the status region that says each
 * change once, the role alert of the error, the wait under one second, the focus when the control
 * that has it leaves, the modal as a dialog named by its title with the description, the close
 * button, the focus kept inside and the page made inert, the initial focus and the focus back to the
 * trigger, Esc closing the tooltip of the close button first, the scrim that closes, the footer
 * stacked below 768 px with `Copiar resumo` on top, the copy only in the result, the detection that
 * has no effect in the modal, motion and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-ai-panel.css?raw';
import './nph-ai-panel';
import { NPH_AI_PANEL_WAIT_DELAY } from './nph-ai-panel';
import type { NphAiPanel, NphAiPanelBlock, NphAiPanelForm, NphAiPanelState } from './nph-ai-panel';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  document.documentElement.style.removeProperty('overflow');
  vi.restoreAllMocks();
});

const WIDE_VIEWPORT = 1280;
const NARROW_VIEWPORT = 375;

const TEXTS: Record<string, string> = {
  heading: 'AI summary',
  'heading-level': '3',
  description: 'Employment contract — John Lima · 4 pages',
  'badge-text': 'AI',
  notice: 'The summary is made from the text of the document and does not replace reading it. Check the document.',
  'detection-text': 'I found 3 places for a signature and 2 dates. I will place the fields on the next screen.',
  'generating-text': 'Generating summary',
  'ready-text': 'Summary ready',
  'error-heading': 'Could not generate the summary',
  'error-text': 'Try again later.',
  'retry-label': 'Try again',
  'regenerate-label': 'Generate again',
  'copy-label': 'Copy summary',
  'close-label': 'Close',
};

const ITEMS = [
  { key: 'Parties', value: 'John Lima and Acme Ltd.' },
  { key: 'Object', value: 'Provision of services' },
  { key: 'Value', value: 'USD 12,000.00' },
  { key: 'Term', value: '12 months' },
];

const BLOCKS: NphAiPanelBlock[] = [
  { heading: 'What it is about', text: 'A contract of provision of services between two parties.' },
  { heading: 'Main points', items: ['Twelve months of term', 'Monthly payment', 'Ninety days notice'] },
  { heading: 'Dates', text: 'Starts on 2027-01-01 and ends on 2027-12-31.' },
  { heading: 'To check', text: 'The clause of termination.' },
];

interface MountOptions {
  form?: NphAiPanelForm;
  state?: NphAiPanelState;
  open?: boolean;
  omit?: readonly string[];
  set?: Record<string, string>;
  blocks?: NphAiPanelBlock[];
  items?: typeof ITEMS;
  /** Milliseconds to wait for the entry; 0 with fake timers. */
  wait?: number;
}

/** One block, with a trigger button before it. */
async function mount({ form = 'inline', state = 'result', open = true, omit = [], set = {}, blocks, items, wait = 400 }: MountOptions = {}): Promise<NphAiPanel> {
  /* Each form gets the data it uses: a property that does not apply to a form warns in development (AI-PD6). */
  const own = form === 'inline' ? ['description'] : ['detection-text'];
  const trigger = document.createElement('button');
  trigger.id = 'trigger';
  trigger.textContent = 'AI summary';
  const panel = document.createElement('nph-ai-panel');
  for (const [name, value] of Object.entries({ ...TEXTS, ...set })) {
    if (!omit.includes(name) && !(own.includes(name) && !(name in set))) panel.setAttribute(name, value);
  }
  panel.setAttribute('form', form);
  panel.setAttribute('state', state);
  panel.items = items ?? (form === 'inline' ? ITEMS : []);
  panel.blocks = blocks ?? (form === 'modal' ? BLOCKS : []);
  document.body.append(trigger, panel);
  trigger.focus();
  await panel.updateComplete;
  if (form === 'modal' && open) {
    panel.open = true;
    await panel.updateComplete;
  }
  await settle(panel, wait);
  return panel;
}

/** Waits for the pieces inside the block to finish rendering and for the entry to end. */
async function settle(panel: NphAiPanel, wait = 400): Promise<void> {
  await panel.updateComplete;
  const inside = [...(panel.shadowRoot?.querySelectorAll('*') ?? [])].filter((node) => node.localName.startsWith('nph-'));
  await Promise.all(inside.map((node) => (node as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
}

function root(panel: NphAiPanel): ShadowRoot {
  return panel.shadowRoot as ShadowRoot;
}
function dialog(panel: NphAiPanel): HTMLDialogElement {
  return root(panel).querySelector('dialog.panel') as HTMLDialogElement;
}
function part<T extends HTMLElement = HTMLElement>(panel: NphAiPanel, selector: string): T {
  return root(panel).querySelector(selector) as T;
}
function card(panel: NphAiPanel): HTMLElement & { items: unknown; type: string; surface: string; headingLevel: number } {
  return part(panel, 'nph-card');
}
function cardPart(panel: NphAiPanel, selector: string): HTMLElement | null {
  return card(panel).shadowRoot?.querySelector(selector) ?? null;
}
function listen(panel: NphAiPanel, name: string): CustomEvent[] {
  const seen: CustomEvent[] = [];
  panel.addEventListener(name, (event) => seen.push(event as CustomEvent));
  return seen;
}
function status(panel: NphAiPanel): string {
  return (part(panel, '.live').textContent ?? '').trim();
}
/** The element that has the focus, inside shadow roots too. */
function deepActive(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}
/** `target` is the element that has the focus, or holds it. */
function focusIsIn(target: Node | null): boolean {
  let node: Node | null = deepActive();
  while (node !== null) {
    if (node === target) return true;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return false;
}
function notification(panel: NphAiPanel): HTMLElement & { severity: string; action: string; hideClose: boolean } {
  return part(panel, 'nph-notification');
}
/** The action button that the error notification draws. */
function retryButton(panel: NphAiPanel): HTMLElement {
  return notification(panel).shadowRoot?.querySelector('nph-button') as HTMLElement;
}
async function change(panel: NphAiPanel, state: NphAiPanelState, wait = 50): Promise<void> {
  panel.state = state;
  await settle(panel, wait);
}

describe('nph-ai-panel: API and invalid input', () => {
  it('draws nothing and reports in development when the heading is missing', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const panel = await mount({ omit: ['heading'] });
    expect(panel.hasAttribute('data-nph-rendered')).toBe(false);
    expect(root(panel).querySelector('nph-card')).toBeNull();
    expect(getComputedStyle(panel).display).toBe('none');
    expect(error).toHaveBeenCalled();
  });

  it('draws nothing for a form, a state or a heading level outside its list', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    for (const set of [{ form: 'side' }, { state: 'empty' }, { 'heading-level': '1' }]) {
      const panel = await mount({ set });
      const attribute = Object.keys(set)[0] as string;
      panel.setAttribute(attribute, set[attribute as keyof typeof set] as string);
      await panel.updateComplete;
      expect(panel.hasAttribute('data-nph-rendered'), attribute).toBe(false);
      document.body.replaceChildren();
    }
  });

  it('draws nothing in the modal when close-label is missing', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const panel = await mount({ form: 'modal', omit: ['close-label'] });
    expect(panel.hasAttribute('data-nph-rendered')).toBe(false);
    expect(root(panel).querySelector('dialog')).toBeNull();
  });

  it('has no empty state: the three states are all there is', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const panel = await mount({ state: 'result' });
    panel.setAttribute('state', 'empty');
    await panel.updateComplete;
    expect(panel.hasAttribute('data-nph-rendered')).toBe(false);
  });

  it('warns once in development that detection and items have no effect in the modal', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const panel = await mount({ form: 'modal', items: ITEMS, set: { 'detection-text': TEXTS['detection-text'] as string } });
    panel.requestUpdate();
    await panel.updateComplete;
    const messages = warn.mock.calls.map((call) => String(call[0]));
    expect(messages.filter((message) => message.includes('detection-text'))).toHaveLength(1);
    expect(messages.filter((message) => message.includes('`items`'))).toHaveLength(1);
    expect(part(panel, '.detection')).toBeNull();
  });
});

describe('nph-ai-panel: the inline card', () => {
  it('is an elevated section card, the title an h3 by default, a region named by the title', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    expect(card(panel).type).toBe('section');
    expect(card(panel).surface).toBe('elevated');
    expect(card(panel).headingLevel).toBe(3);
    const title = cardPart(panel, '[role="heading"]') as HTMLElement;
    expect(title.getAttribute('aria-level')).toBe('3');
    expect(title.textContent?.trim()).toBe('AI summary');
    const surface = cardPart(panel, '[role="region"]') as HTMLElement;
    expect(surface).not.toBeNull();
    expect(`${surface.getAttribute('aria-label') ?? ''}${surface.getAttribute('aria-labelledby') ?? ''}`).not.toBe('');
  });

  it('takes the heading level the page asks for', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ set: { 'heading-level': '2' } });
    expect((cardPart(panel, '[role="heading"]') as HTMLElement).getAttribute('aria-level')).toBe('2');
  });

  it('takes no Tab stop itself: the buttons inside do, and the group is out of the Tab order', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const region = part(panel, '.region');
    expect(region.getAttribute('tabindex')).toBe('-1');
    expect(card(panel).hasAttribute('tabindex')).toBe(false);
    await userEvent.tab();
    expect(focusIsIn(part(panel, '.regenerate'))).toBe(true);
    await userEvent.tab();
    expect(focusIsIn(part(panel, '.copy'))).toBe(true);
    expect(deepActive()).not.toBe(region);
  });

  it('shows the result: the badge in the status slot, the notice, the detection line, the pairs and the two actions', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const badge = part(panel, 'nph-badge') as HTMLElement & { severity: string; emphasis: string; text: string };
    expect([badge.slot, badge.severity, badge.emphasis, badge.text]).toEqual(['status', 'secondary', 'light', 'AI']);
    expect((cardPart(panel, '.description') as HTMLElement).textContent?.trim()).toBe(TEXTS['notice']);
    expect(part(panel, '.detection').textContent?.trim()).toBe(TEXTS['detection-text']);
    expect(card(panel).items).toEqual(ITEMS);
    const rows = card(panel).shadowRoot?.querySelectorAll('.list > *, .row') ?? [];
    expect(rows.length).toBeGreaterThan(0);
    const [regenerate, copy] = ['.regenerate', '.copy'].map((selector) => part<HTMLElement & { severity: string; emphasis: string }>(panel, selector));
    expect([regenerate?.severity, regenerate?.emphasis]).toEqual(['secondary', 'solid']);
    expect([copy?.severity, copy?.emphasis]).toEqual(['primary', 'solid']);
    expect(regenerate?.textContent?.trim()).toBe('Generate again');
    expect(copy?.textContent?.trim()).toBe('Copy summary');
    expect(regenerate!.getBoundingClientRect().right).toBeLessThanOrEqual(copy!.getBoundingClientRect().left + 1);
  });

  it('turns the detection line off by giving no text, and keeps only the pairs', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ omit: ['detection-text'] });
    expect(part(panel, '.detection')).toBeNull();
    expect(card(panel).items).toEqual(ITEMS);
  });

  it('puts the detection line above the pairs', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const line = part(panel, '.detection').getBoundingClientRect();
    const first = card(panel).shadowRoot?.querySelector('.list')?.getBoundingClientRect();
    expect(first).toBeDefined();
    expect(line.bottom).toBeLessThanOrEqual((first?.top ?? 0) + 1);
  });

  it('wraps a long value inside its row, never cut', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const long = 'A'.repeat(180);
    const panel = await mount({ items: [{ key: 'Object', value: long }, ...ITEMS.slice(1)] });
    const list = card(panel).shadowRoot?.querySelector('.list') as HTMLElement;
    expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth + 1);
    expect(card(panel).scrollWidth).toBeLessThanOrEqual(card(panel).clientWidth + 1);
  });

  it('fires one request per action and no other event', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const regenerate = listen(panel, 'nph-regenerate');
    const copy = listen(panel, 'nph-copy');
    const retry = listen(panel, 'nph-retry');
    part(panel, '.regenerate').click();
    part(panel, '.copy').click();
    expect([regenerate.length, copy.length, retry.length]).toEqual([1, 1, 0]);
    expect(regenerate[0]?.bubbles && regenerate[0]?.composed).toBe(true);
  });

  it('leaves out an action whose label is empty', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ omit: ['copy-label'] });
    expect(part(panel, '.copy')).toBeNull();
    expect(part(panel, '.regenerate')).not.toBeNull();
  });

  it('is hidden by the page with `hidden`, and draws nothing then', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    panel.hidden = true;
    await panel.updateComplete;
    expect(getComputedStyle(panel).display).toBe('none');
    panel.hidden = false;
    await panel.updateComplete;
    expect(getComputedStyle(panel).display).toBe('block');
  });

  it('opens the card in the width of its container', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    expect(Math.round(card(panel).getBoundingClientRect().width)).toBe(Math.round(panel.getBoundingClientRect().width));
  });

  it('draws no icon place: the status slot of the card takes one badge (AI-PD5)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    expect(root(panel).querySelector('nph-skeleton')).toBeNull();
  });
});

describe('nph-ai-panel: generating', () => {
  it('is busy at once, and the waiting look appears after one second', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'result', wait: 0 });
    panel.state = 'generating';
    await panel.updateComplete;
    expect(part(panel, '.content').getAttribute('aria-busy')).toBe('true');
    expect(part(panel, '.wait')).toBeNull();
    expect(root(panel).querySelectorAll('nph-skeleton')).toHaveLength(0);
    expect(status(panel)).toBe('');
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY - 1);
    expect(part(panel, '.wait')).toBeNull();
    await vi.advanceTimersByTimeAsync(2);
    await panel.updateComplete;
    expect(part(panel, '.wait').textContent?.trim()).toBe('Generating summary');
    expect(root(panel).querySelectorAll('nph-skeleton[shape="line"]')).toHaveLength(4);
    expect(status(panel)).toBe('Generating summary');
  });

  it('draws only the title, no badge, notice or footer, and the result parts leave', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'result' });
    await change(panel, 'generating');
    for (const selector of ['nph-badge', '.regenerate', '.copy', '.detection', 'nph-notification']) {
      expect(root(panel).querySelector(selector), selector).toBeNull();
    }
    expect(card(panel).items).toEqual([]);
    expect(cardPart(panel, '.description')).toBeNull();
    expect((cardPart(panel, '[role="heading"]') as HTMLElement).textContent?.trim()).toBe('AI summary');
  });

  it('never shows the waiting look when the result comes first, and says the result once', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'result', wait: 0 });
    panel.state = 'generating';
    await panel.updateComplete;
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY / 2);
    panel.state = 'result';
    await panel.updateComplete;
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY * 2);
    await panel.updateComplete;
    expect(part(panel, '.wait')).toBeNull();
    expect(status(panel)).toBe('Summary ready');
    expect(part(panel, '.content').getAttribute('aria-busy')).toBe('false');
  });

  it('says `Generating summary` and then `Summary ready`, each once, in the region that was there before', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'result', wait: 0 });
    const live = part(panel, '.live');
    expect(live.getAttribute('role')).toBe('status');
    expect(status(panel)).toBe('');
    const said: string[] = [];
    new MutationObserver(() => said.push((live.textContent ?? '').trim())).observe(live, { childList: true, characterData: true, subtree: true });
    panel.state = 'generating';
    await panel.updateComplete;
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY + 10);
    await panel.updateComplete;
    panel.state = 'result';
    await panel.updateComplete;
    await Promise.resolve();
    expect(part(panel, '.live')).toBe(live);
    expect(said.filter((text) => text !== '')).toEqual(['Generating summary', 'Summary ready']);
  });

  it('on the first opening stays hidden for the first second, then shows the card, and not again after an outcome', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'generating', wait: 0 });
    expect(panel.hasAttribute('data-nph-quiet')).toBe(true);
    expect(getComputedStyle(panel).display).toBe('none');
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY + 10);
    await panel.updateComplete;
    expect(panel.hasAttribute('data-nph-quiet')).toBe(false);
    expect(getComputedStyle(panel).display).toBe('block');
    panel.state = 'result';
    await panel.updateComplete;
    panel.state = 'generating';
    await panel.updateComplete;
    expect(panel.hasAttribute('data-nph-quiet')).toBe(false);
  });

  it('shows the card at once when the result arrives before the first second ends', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'generating', wait: 0 });
    expect(panel.hasAttribute('data-nph-quiet')).toBe(true);
    panel.state = 'result';
    await panel.updateComplete;
    expect(panel.hasAttribute('data-nph-quiet')).toBe(false);
    expect(getComputedStyle(panel).display).toBe('block');
  });

  it('does not use the loading state of the card', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'generating', wait: 0 });
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY + 10);
    await panel.updateComplete;
    expect(card(panel).hasAttribute('loading')).toBe(false);
    expect(card(panel).hasAttribute('aria-busy')).toBe(false);
    expect((cardPart(panel, '[role="heading"]') as HTMLElement).textContent?.trim()).toBe('AI summary');
  });

  it('has the skeleton lines out of the accessibility tree, so the visible text says the wait', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'generating', wait: 0 });
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY + 10);
    await panel.updateComplete;
    for (const line of root(panel).querySelectorAll('nph-skeleton')) {
      expect(line.getAttribute('aria-hidden')).toBe('true');
    }
  });
});

describe('nph-ai-panel: the error', () => {
  it('is an inline error notification with a title, a text and the action, with no close button', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'error' });
    const note = notification(panel) as unknown as HTMLElement & Record<string, unknown>;
    expect([note['placement'], note['severity'], note['emphasis'], note['layout']]).toEqual(['inline', 'error', 'subtle', 'stacked']);
    expect([note['heading'], note['description'], note['action']]).toEqual(['Could not generate the summary', 'Try again later.', 'Try again']);
    expect(note['hideClose']).toBe(true);
    expect(note.getAttribute('role')).toBe('alert');
    expect(note.shadowRoot?.querySelector('.close')).toBeNull();
  });

  it('draws only the title and the notification: no badge, notice or footer', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'error' });
    for (const selector of ['nph-badge', '.regenerate', '.copy', '.detection']) {
      expect(root(panel).querySelector(selector), selector).toBeNull();
    }
    expect(cardPart(panel, '.description')).toBeNull();
  });

  it('is the only announcement of the failure: the status region says nothing', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const panel = await mount({ state: 'generating', wait: 0 });
    await vi.advanceTimersByTimeAsync(NPH_AI_PANEL_WAIT_DELAY + 10);
    await panel.updateComplete;
    expect(status(panel)).toBe('Generating summary');
    panel.state = 'error';
    await panel.updateComplete;
    expect(status(panel)).toBe('');
    expect(notification(panel).getAttribute('role')).toBe('alert');
  });

  it('fires nph-retry once from the action and keeps the raw nph-action inside', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'error' });
    const retry = listen(panel, 'nph-retry');
    const raw = listen(panel, 'nph-action');
    retryButton(panel).click();
    expect(retry).toHaveLength(1);
    expect(raw).toHaveLength(0);
  });

  it('has no action for a document with no text', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'error', set: { 'retry-label': '', 'error-text': 'This document has no text to summarize.' } });
    expect(notification(panel).action).toBe('');
    expect(notification(panel).shadowRoot?.querySelector('nph-button')).toBeNull();
  });
});

describe('nph-ai-panel: the focus in the inline card (AI-PD8)', () => {
  it('goes to the group the title names when Generate again leaves, with no ring and out of the Tab order', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    part(panel, '.regenerate').focus();
    expect(focusIsIn(part(panel, '.regenerate'))).toBe(true);
    await change(panel, 'generating', 100);
    const region = part(panel, '.region');
    expect(deepActive()).toBe(region);
    expect(region.getAttribute('aria-label')).toBe('AI summary');
    expect(getComputedStyle(region).outlineStyle).toBe('none');
    expect(region.getAttribute('tabindex')).toBe('-1');
  });

  it('goes to the group when Try again leaves', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'error' });
    retryButton(panel).focus();
    expect(focusIsIn(retryButton(panel))).toBe(true);
    await change(panel, 'generating', 100);
    expect(deepActive()).toBe(part(panel, '.region'));
  });

  it('does not move the focus when the result or the error arrives', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'generating' });
    const trigger = document.getElementById('trigger') as HTMLElement;
    trigger.focus();
    await change(panel, 'result', 100);
    expect(document.activeElement).toBe(trigger);
    await change(panel, 'generating', 100);
    await change(panel, 'error', 100);
    expect(document.activeElement).toBe(trigger);
  });

  it('does not take the focus when it was somewhere else', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const trigger = document.getElementById('trigger') as HTMLElement;
    trigger.focus();
    await change(panel, 'generating', 100);
    expect(document.activeElement).toBe(trigger);
  });
});

describe('nph-ai-panel: the modal as a dialog', () => {
  it('is a modal dialog named by its title and described by the line of the document', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const box = dialog(panel);
    expect(box.matches(':modal')).toBe(true);
    expect(box.getAttribute('aria-modal')).toBe('true');
    const name = root(panel).getElementById(box.getAttribute('aria-labelledby') as string);
    expect([name?.localName, name?.textContent?.trim()]).toEqual(['h2', 'AI summary']);
    const description = root(panel).getElementById(box.getAttribute('aria-describedby') as string);
    expect(description?.textContent?.trim()).toBe(TEXTS['description']);
  });

  it('has no description reference when there is no line of the document', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', omit: ['description'] });
    expect(dialog(panel).hasAttribute('aria-describedby')).toBe(false);
  });

  it('draws nothing while closed', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', open: false });
    expect(dialog(panel).open).toBe(false);
    expect(dialog(panel).getBoundingClientRect().width).toBe(0);
    expect(panel.open).toBe(false);
  });

  it('keeps the page behind inert and does not scroll it', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    expect(dialog(panel).matches(':modal')).toBe(true);
    expect(document.documentElement.style.getPropertyValue('overflow')).toBe('hidden');
    const trigger = document.getElementById('trigger') as HTMLElement;
    expect(focusIsIn(dialog(panel))).toBe(true);
    await userEvent.tab({ shift: true });
    expect(focusIsIn(part(panel, '.close'))).toBe(true);
    await userEvent.tab();
    await userEvent.tab();
    expect(focusIsIn(part(panel, '.copy'))).toBe(true);
    expect(document.activeElement).not.toBe(trigger);
  });

  it('has the close button named `Close`, compact, secondary ghost, with the xmark icon', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const close = part<HTMLElement & Record<string, unknown>>(panel, '.close');
    expect([close['label'], close['severity'], close['emphasis'], close['size'], close['iconStart']]).toEqual(['Close', 'secondary', 'ghost', 'compact', 'xmark']);
  });

  it('shows the result: the title with the badge, the four blocks, the notice at the end, `Close` and `Copy summary`', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const badge = part(panel, '.header nph-badge') as HTMLElement & { text: string; severity: string; emphasis: string };
    expect([badge.text, badge.severity, badge.emphasis]).toEqual(['AI', 'secondary', 'light']);
    const titles = [...root(panel).querySelectorAll('.block-title')].map((node) => node.textContent?.trim());
    expect(titles).toEqual(['What it is about', 'Main points', 'Dates', 'To check']);
    expect(root(panel).querySelectorAll('.block-list > li')).toHaveLength(3);
    const notice = part(panel, '.notice');
    expect(notice.textContent?.trim()).toBe(TEXTS['notice']);
    const lastBlock = [...root(panel).querySelectorAll('.block')].at(-1) as HTMLElement;
    expect(notice.getBoundingClientRect().top).toBeGreaterThanOrEqual(lastBlock.getBoundingClientRect().bottom - 1);
    const [close, copy] = ['.close-action', '.copy'].map((selector) => part<HTMLElement & Record<string, unknown>>(panel, selector));
    expect([close?.['severity'], close?.['emphasis'], close?.textContent?.trim()]).toEqual(['secondary', 'solid', 'Close']);
    expect([copy?.['severity'], copy?.['emphasis'], copy?.textContent?.trim()]).toEqual(['primary', 'solid', 'Copy summary']);
    expect(close!.getBoundingClientRect().right).toBeLessThanOrEqual(copy!.getBoundingClientRect().left + 1);
  });

  it('draws the icon place before the badge, a decorative 16 px skeleton of the block shape (AI-PD4)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const place = part(panel, '.icon-place') as HTMLElement & { shape: string };
    expect(place.localName).toBe('nph-skeleton');
    expect(place.shape).toBe('block');
    expect(place.getAttribute('aria-hidden')).toBe('true');
    const badge = part(panel, '.header nph-badge');
    expect(place.getBoundingClientRect().right).toBeLessThanOrEqual(badge.getBoundingClientRect().left);
    expect(Math.round(place.getBoundingClientRect().width)).toBe(16);
  });

  it('shows `Copy summary` only in the result, and no badge in generating or in error', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    for (const state of ['generating', 'error'] as const) {
      await change(panel, state);
      expect(root(panel).querySelector('.copy'), state).toBeNull();
      expect(root(panel).querySelector('.header nph-badge'), state).toBeNull();
      expect(part(panel, '.close-action').textContent?.trim(), state).toBe('Close');
      expect(part(panel, '.title').textContent?.trim(), state).toBe('AI summary');
      expect(part(panel, '.description').textContent?.trim(), state).toBe(TEXTS['description']);
    }
  });

  it('is busy while generating and draws the wait after one second', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    await change(panel, 'generating', 50);
    expect(part(panel, '.modal-content').getAttribute('aria-busy')).toBe('true');
    expect(part(panel, '.wait')).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, NPH_AI_PANEL_WAIT_DELAY + 100));
    await settle(panel, 50);
    expect(part(panel, '.wait').textContent?.trim()).toBe('Generating summary');
    expect(root(panel).querySelectorAll('.modal-content nph-skeleton[shape="line"]')).toHaveLength(4);
  });

  it('keeps the status region inside the dialog, so the inert page does not silence it', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    expect(dialog(panel).contains(part(panel, '.live'))).toBe(true);
  });

  it('opens the modal in the error with the notification and its action in the content', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', state: 'error' });
    expect(notification(panel).severity).toBe('error');
    expect(part(panel, '.modal-content').contains(notification(panel))).toBe(true);
    const retry = listen(panel, 'nph-retry');
    retryButton(panel).click();
    expect(retry).toHaveLength(1);
  });

  it('wraps a long list inside the content, which is the only part that scrolls', async () => {
    await page.viewport(WIDE_VIEWPORT, 600);
    const points = Array.from({ length: 40 }, (_, index) => `Point number ${index + 1} of the summary of the document`);
    const panel = await mount({ form: 'modal', blocks: [{ heading: 'Main points', items: points }, ...BLOCKS.slice(2)] });
    const content = part(panel, '.modal-content');
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
    expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth + 1);
    const header = part(panel, '.header').getBoundingClientRect().top;
    const footer = part(panel, '.footer').getBoundingClientRect().bottom;
    content.scrollTop = content.scrollHeight;
    expect(part(panel, '.header').getBoundingClientRect().top).toBe(header);
    expect(part(panel, '.footer').getBoundingClientRect().bottom).toBe(footer);
  });

  it('makes the scrolling content with nothing focusable a region named by the title, in the Tab order', async () => {
    await page.viewport(WIDE_VIEWPORT, 600);
    const points = Array.from({ length: 40 }, (_, index) => `Point ${index + 1} of the summary of the document`);
    const panel = await mount({ form: 'modal', blocks: [{ heading: 'Main points', items: points }] });
    const content = part(panel, '.modal-content');
    expect(content.getAttribute('tabindex')).toBe('0');
    expect(content.getAttribute('role')).toBe('region');
    expect(content.getAttribute('aria-labelledby')).toBe('title');
    const short = await mount({ form: 'modal', blocks: [BLOCKS[0] as NphAiPanelBlock] });
    expect(part(short, '.modal-content').hasAttribute('tabindex')).toBe(false);
  });

  it('is at most as wide as layout/dialog-md and hugs a short content', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const probe = document.createElement('div');
    probe.style.setProperty('inline-size', 'var(--nph-layout-dialog-md)');
    document.body.append(probe);
    const ceiling = probe.getBoundingClientRect().width;
    probe.remove();
    expect(dialog(panel).getBoundingClientRect().width).toBeLessThanOrEqual(ceiling + 1);
    expect(dialog(panel).getBoundingClientRect().width).toBeGreaterThan(0);
  });

  it('keeps layout/margin-compact from the edge of a narrow window', async () => {
    await page.viewport(NARROW_VIEWPORT, 700);
    const panel = await mount({ form: 'modal' });
    const probe = document.createElement('div');
    probe.style.setProperty('inline-size', 'var(--nph-layout-margin-compact)');
    document.body.append(probe);
    const edge = probe.getBoundingClientRect().width;
    probe.remove();
    const box = dialog(panel).getBoundingClientRect();
    expect(box.left).toBeGreaterThanOrEqual(edge - 1);
    expect(window.innerWidth - box.right).toBeGreaterThanOrEqual(edge - 1);
  });

  it('keeps one control row and scrolls whole in a short window', async () => {
    await page.viewport(NARROW_VIEWPORT, 220);
    const panel = await mount({ form: 'modal' });
    const content = part(panel, '.modal-content');
    const probe = document.createElement('div');
    probe.style.setProperty('block-size', 'var(--nph-control-height-large)');
    document.body.append(probe);
    const row = probe.getBoundingClientRect().height;
    probe.remove();
    expect(content.getBoundingClientRect().height).toBeGreaterThanOrEqual(row - 1);
    expect(dialog(panel).scrollHeight).toBeGreaterThanOrEqual(dialog(panel).clientHeight);
    expect(getComputedStyle(dialog(panel)).overflowY).toBe('auto');
  });
});

describe('nph-ai-panel: the footer by the width of the window (DSA-44 D1)', () => {
  it('keeps the buttons in a row from 768 px', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const [close, copy] = ['.close-action', '.copy'].map((selector) => part(panel, selector).getBoundingClientRect());
    expect(Math.abs((close?.top ?? 0) - (copy?.top ?? 1))).toBeLessThanOrEqual(1);
  });

  it('stacks them below 768 px, `Copy summary` on top, at full width', async () => {
    await page.viewport(NARROW_VIEWPORT, 700);
    const panel = await mount({ form: 'modal' });
    const [close, copy] = ['.close-action', '.copy'].map((selector) => part(panel, selector).getBoundingClientRect());
    expect(copy!.bottom).toBeLessThanOrEqual(close!.top + 1);
    const footer = part(panel, '.footer').getBoundingClientRect();
    expect(Math.round(copy!.width)).toBe(Math.round(footer.width));
    expect(Math.round(close!.width)).toBe(Math.round(footer.width));
  });
});

describe('nph-ai-panel: the focus in the modal (AI-PD8)', () => {
  it('goes to `Close` in the result, the least destructive action, and the content has nothing focusable', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    expect(focusIsIn(part(panel, '.close-action'))).toBe(true);
    expect(focusIsIn(part(panel, '.copy'))).toBe(false);
  });

  it('goes to `Close` while generating', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', state: 'generating' });
    expect(focusIsIn(part(panel, '.close-action'))).toBe(true);
  });

  it('goes to `Try again` in a passing error, the first focusable of the content', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', state: 'error' });
    expect(focusIsIn(retryButton(panel))).toBe(true);
  });

  it('goes to `Close` in the error of a document with no text', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', state: 'error', set: { 'retry-label': '' } });
    expect(focusIsIn(part(panel, '.close-action'))).toBe(true);
  });

  it('reaches `Try again` from `Close` with Shift+Tab, not with Tab', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', state: 'error' });
    part(panel, '.close-action').focus();
    expect(focusIsIn(part(panel, '.close-action'))).toBe(true);
    await userEvent.tab({ shift: true });
    expect(focusIsIn(retryButton(panel))).toBe(true);
    await userEvent.tab();
    expect(focusIsIn(part(panel, '.close-action'))).toBe(true);
  });

  it('goes to `Close` when `Try again` leaves', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', state: 'error' });
    expect(focusIsIn(retryButton(panel))).toBe(true);
    await change(panel, 'generating', 100);
    expect(focusIsIn(part(panel, '.close-action'))).toBe(true);
  });

  it('keeps the focus inside the window: Tab goes from the close button to `Close` and `Copy summary`', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    await userEvent.tab({ shift: true });
    expect(focusIsIn(part(panel, '.close'))).toBe(true);
    await userEvent.tab();
    expect(focusIsIn(part(panel, '.close-action'))).toBe(true);
    await userEvent.tab();
    expect(focusIsIn(part(panel, '.copy'))).toBe(true);
    expect(focusIsIn(dialog(panel))).toBe(true);
  });

  it('gives the focus back to the trigger when it closes', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const trigger = document.getElementById('trigger') as HTMLElement;
    part(panel, '.close-action').click();
    await panel.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(panel.open).toBe(false);
    expect(dialog(panel).open).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(document.documentElement.style.getPropertyValue('overflow')).toBe('');
  });
});

describe('nph-ai-panel: closing the modal', () => {
  it('asks to close with `Close` of the footer, the close button, Esc and the scrim, each with its source', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const sources: string[] = [];
    const reopen = async (panel: NphAiPanel): Promise<void> => {
      panel.open = true;
      await settle(panel);
    };
    const panel = await mount({ form: 'modal' });
    panel.addEventListener('nph-close', (event) => sources.push((event as CustomEvent<{ source: string }>).detail.source));
    part(panel, '.close-action').click();
    await settle(panel);
    expect(panel.open).toBe(false);
    await reopen(panel);
    part(panel, '.close').click();
    await settle(panel);
    await reopen(panel);
    await userEvent.keyboard('{Escape}');
    await settle(panel);
    await reopen(panel);
    const box = dialog(panel).getBoundingClientRect();
    const outside = { clientX: box.left - 10, clientY: box.top - 10 };
    dialog(panel).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, ...outside }));
    dialog(panel).dispatchEvent(new MouseEvent('click', { bubbles: true, ...outside }));
    await settle(panel);
    expect(sources).toEqual(['footer-button', 'close-button', 'escape', 'backdrop']);
    expect(panel.open).toBe(false);
  });

  it('does not close on a click inside the window', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const seen = listen(panel, 'nph-close');
    const box = dialog(panel).getBoundingClientRect();
    const point = { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
    dialog(panel).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, ...point }));
    dialog(panel).dispatchEvent(new MouseEvent('click', { bubbles: true, ...point }));
    part(panel, '.title').click();
    expect(seen).toHaveLength(0);
    expect(panel.open).toBe(true);
  });

  it('does not close when a click starts inside and ends on the scrim', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const seen = listen(panel, 'nph-close');
    const box = dialog(panel).getBoundingClientRect();
    dialog(panel).dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 }),
    );
    dialog(panel).dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: box.left - 10, clientY: box.top - 10 }));
    expect(seen).toHaveLength(0);
  });

  it('stays open when the page cancels nph-close', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    panel.addEventListener('nph-close', (event) => event.preventDefault());
    part(panel, '.close-action').click();
    await settle(panel);
    expect(panel.open).toBe(true);
    expect(dialog(panel).open).toBe(true);
  });

  it('closes the tooltip of the close button on the first Esc and the window on the next', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal', state: 'generating' });
    const close = part(panel, '.close');
    const tooltip = (close.shadowRoot as ShadowRoot).querySelector('nph-tooltip') as HTMLElement;
    const shown = (): boolean => tooltip.shadowRoot?.querySelector('.bubble')?.matches(':popover-open') ?? false;
    (document.getElementById('trigger') as HTMLElement).focus();
    close.focus();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await new Promise((resolve) => setTimeout(resolve, 800));
    expect(shown()).toBe(true);
    const seen = listen(panel, 'nph-close');
    await userEvent.keyboard('{Escape}');
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(shown()).toBe(false);
    expect(seen).toHaveLength(0);
    expect(panel.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'escape' }]);
  });

  it('fires nph-copy from `Copy summary`', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    const copy = listen(panel, 'nph-copy');
    part(panel, '.copy').click();
    expect(copy).toHaveLength(1);
    expect(panel.open).toBe(true);
  });
});

describe('nph-ai-panel: the copy said in the modal (AI-PD11)', () => {
  it('says copied-text in the status region inside the dialog, once per copy', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    expect(status(panel)).toBe('');
    panel.copiedText = 'Summary copied';
    await panel.updateComplete;
    expect(status(panel)).toBe('Summary copied');
    expect(dialog(panel).contains(part(panel, '.live'))).toBe(true);
  });

  it('is ignored in the inline form, where the toast region of the page announces', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    panel.copiedText = 'Summary copied';
    await panel.updateComplete;
    expect(status(panel)).toBe('');
  });
});

describe('nph-ai-panel: motion (AI-PD10)', () => {
  it('changes only the opacity of the window and the scrim, with the enter and exit roles', () => {
    const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).toContain('var(--nph-motion-enter-duration)');
    expect(css).toContain('var(--nph-motion-exit-duration)');
    expect(css).toContain('var(--nph-motion-enter-easing)');
    expect(css).toContain('var(--nph-motion-exit-easing)');
    expect(css).not.toMatch(/\btransform\s*:/);
    expect([...css.matchAll(/transition-property:\s*([^;]+);/g)].map((match) => match[1])).toEqual(['opacity', 'opacity']);
    expect(css).toMatch(/prefers-reduced-motion: reduce[\s\S]*var\(--nph-motion-reduced-duration\)/);
  });

  it('gives the inline card no transition in any mode', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    expect(getComputedStyle(part(panel, '.region')).transitionDuration).toBe('0s');
    expect(getComputedStyle(card(panel)).transitionDuration).toBe('0s');
  });

  it('enters with the window transparent first, then opaque, and leaves again', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ form: 'modal' });
    expect(dialog(panel).hasAttribute('data-open')).toBe(true);
    expect(getComputedStyle(dialog(panel)).opacity).toBe('1');
    panel.open = false;
    await panel.updateComplete;
    expect(dialog(panel).hasAttribute('data-open')).toBe(false);
  });

  it('with reduced motion, the window and the scrim use motion/reduced-duration', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const session = cdp();
    try {
      await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      const panel = await mount({ form: 'modal' });
      const probe = document.createElement('div');
      probe.style.setProperty('transition-duration', 'var(--nph-motion-reduced-duration)');
      document.body.append(probe);
      const reduced = getComputedStyle(probe).transitionDuration;
      probe.remove();
      expect(getComputedStyle(dialog(panel)).transitionDuration).toBe(reduced);
      expect(getComputedStyle(dialog(panel), '::backdrop').transitionDuration).toBe(reduced);
    } finally {
      await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    }
  });
});

describe('nph-ai-panel: the screen works without the block', () => {
  it('leaves the page as it was when the block is not there', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const trigger = document.createElement('button');
    const after = document.createElement('p');
    document.body.append(trigger, after);
    const top = after.getBoundingClientRect().top;
    const panel = document.createElement('nph-ai-panel');
    panel.hidden = true;
    document.body.insertBefore(panel, after);
    await panel.updateComplete;
    expect(after.getBoundingClientRect().top).toBe(top);
  });
});

describe('nph-ai-panel: token contract of the CSS', () => {
  const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('uses only existing semantic tokens and no literal color, spacing or length', () => {
    const used = [...componentCss.matchAll(/var\((--nph-[a-z0-9-]+)/g)].map((match) => match[1] as string);
    expect(used.length).toBeGreaterThan(0);
    for (const token of new Set(used)) {
      expect(tokensCss, token).toContain(`${token}:`);
      expect(token.startsWith('--nph-core-'), token).toBe(false);
      expect(token.startsWith('--nph-theme-'), token).toBe(false);
    }
    const withoutBreakpoint = css.replace('@media (width < 48rem)', '');
    expect(withoutBreakpoint).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(withoutBreakpoint).not.toMatch(/\b\d+(\.\d+)?(px|em|rem|ms|s)\b/);
    expect(withoutBreakpoint).not.toMatch(/(rgb|hsl)a?\(/);
  });

  it('writes the 768 px breakpoint once, as the dialog does, and nothing else in a media query of width', () => {
    expect([...css.matchAll(/@media \(width[^)]*\)/g)].map((match) => match[0])).toEqual(['@media (width < 48rem)']);
  });

  it('exposes no ::part and declares no custom property but its internal `--_*` ones', () => {
    expect(css).not.toContain('::part');
    const declared = [...css.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1] as string);
    expect(declared.length).toBeGreaterThan(0);
    for (const name of declared) expect(name.startsWith('--_'), name).toBe(true);
  });

  it('does not take the dialog separator token, which belongs to nph-dialog', () => {
    expect(css).not.toContain('--nph-color-dialog-separator');
  });
});
