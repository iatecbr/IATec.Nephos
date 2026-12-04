/**
 * Tests of `nph-footer-action-bar`, the Footer action bar block (DSA-165), in a real browser (P21,
 * item 5): the layout, the stacked measure, the sticky bar and the focus order only exist where
 * there is layout.
 *
 * They prove the contract accepted in Figma (documentation `371:3164`, COMPONENT_SET `351:1991`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-165: the API, the
 * invalid input, the DOM and focus order of the row and of the stacked layout, the stacked layout
 * measured on the bar, the one-line label, the loading of the main action, the status region,
 * More actions above three actions, the sticky bar and the focus not hidden by it, the two
 * backgrounds, the page margin at the side, and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-footer-action-bar.css?raw';
import {
  NPH_FOOTER_ACTION_BAR_BACKGROUNDS,
  NPH_FOOTER_ACTION_BAR_BACK_POSITIONS,
  NphFooterActionBar,
  footerActionBarLeaving,
  footerActionBarOrder,
} from './nph-footer-action-bar';
import '../../components/nph-button/nph-button';
import '../../components/nph-split-button/nph-split-button';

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

type ActionName = 'back' | 'draft' | 'cancel' | 'secondary';

interface MountOptions {
  width?: number;
  backPosition?: string;
  background?: string;
  actions?: readonly ActionName[];
  main?: 'button' | 'split' | 'none';
  moreLabel?: string;
  label?: string;
  status?: string;
  mainText?: string;
}

interface Setup {
  frame: HTMLElement;
  bar: NphFooterActionBar;
}

const TEXTS: Record<ActionName, string> = { back: 'Back', draft: 'Save draft', cancel: 'Cancel', secondary: 'View the invite' };

/** One bar in a frame of the given width; the block measures the bar, not the window. */
async function mount({
  width = WIDE,
  backPosition,
  background,
  actions = ['back', 'secondary'],
  main = 'button',
  moreLabel = 'More actions',
  label,
  status,
  mainText = 'Send for signature',
}: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const bar = document.createElement('nph-footer-action-bar');
  if (backPosition !== undefined) bar.setAttribute('back-position', backPosition);
  if (background !== undefined) bar.setAttribute('background', background);
  if (label !== undefined) bar.setAttribute('label', label);
  if (status !== undefined) bar.setAttribute('status', status);
  bar.setAttribute('more-label', moreLabel);
  for (const name of actions) {
    const button = document.createElement('nph-button');
    button.slot = name;
    button.id = name;
    button.setAttribute('severity', 'secondary');
    button.textContent = TEXTS[name];
    bar.append(button);
  }
  if (main === 'button') {
    const button = document.createElement('nph-button');
    button.id = 'main';
    button.textContent = mainText;
    bar.append(button);
  }
  if (main === 'split') {
    const split = document.createElement('nph-split-button');
    split.id = 'main';
    split.setAttribute('text', mainText);
    split.setAttribute('menu-label', 'More options for sending');
    split.setAttribute('severity', 'primary');
    split.items = [{ value: 'later', text: 'Send later' }];
    bar.append(split);
  }
  frame.append(bar);
  document.body.append(frame);
  await settled(bar);
  return { frame, bar };
}

/** The slot assignment runs after the first render, the measure after it, and each can render again. */
async function settled(bar: NphFooterActionBar): Promise<void> {
  for (let round = 0; round < 3; round += 1) {
    await bar.updateComplete;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    await bar.updateComplete;
  }
  await Promise.all(
    [...bar.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-button, nph-split-button')].map((el) => el.updateComplete),
  );
}

function part<T extends Element>(bar: NphFooterActionBar, selector: string): T {
  const element = bar.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the shadow root`);
  return element;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

/** The slot names of the shadow root, in DOM order, with the spacer and the trigger marked. */
function domOrder(bar: NphFooterActionBar): string[] {
  return [...part<HTMLElement>(bar, '.row').children]
    .filter((child) => child.tagName !== 'NPH-DROPDOWN-MENU')
    .map((child) => {
      if (child.classList.contains('spacer')) return 'spacer';
      if (child.classList.contains('more')) return 'more';
      return child.getAttribute('name') ?? 'main';
    });
}

/** What the person tabs through, by id, in order. */
async function tabOrder(bar: NphFooterActionBar, steps: number): Promise<string[]> {
  const ids: string[] = [];
  const first = document.createElement('button');
  first.id = 'before';
  document.body.prepend(first);
  first.focus();
  for (let step = 0; step < steps; step += 1) {
    await userEvent.tab();
    const inside = bar.shadowRoot?.activeElement;
    ids.push(inside?.classList.contains('more') ? 'more' : (document.activeElement?.id ?? ''));
  }
  return ids;
}

function resolvedPadding(token: string): number {
  const probe = document.createElement('div');
  probe.style.paddingInlineStart = `var(${token})`;
  document.body.append(probe);
  const value = Number.parseFloat(getComputedStyle(probe).paddingInlineStart);
  probe.remove();
  return value;
}

describe('registration and API', () => {
  it('defines nph-footer-action-bar exactly once', () => {
    expect(customElements.get('nph-footer-action-bar')).toBe(NphFooterActionBar);
  });

  it('has the positions and the backgrounds of the Figma, default first', () => {
    expect(NPH_FOOTER_ACTION_BAR_BACK_POSITIONS).toEqual(['isolated', 'grouped']);
    expect(NPH_FOOTER_ACTION_BAR_BACKGROUNDS).toEqual(['divider', 'card']);
  });

  it('defaults to isolated on the divider background, and reflects both', async () => {
    const { bar } = await mount();
    expect(bar.backPosition).toBe('isolated');
    expect(bar.background).toBe('divider');
    expect(bar.getAttribute('back-position')).toBe('isolated');
    expect(bar.getAttribute('background')).toBe('divider');
    bar.backPosition = 'grouped';
    bar.background = 'card';
    await bar.updateComplete;
    expect(bar.getAttribute('back-position')).toBe('grouped');
    expect(bar.getAttribute('background')).toBe('card');
  });

  it('draws nothing, and says so in development, for a back position outside the two', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { bar } = await mount({ backPosition: 'middle' });
    expect(error).toHaveBeenCalledOnce();
    expect(String(error.mock.calls[0]?.[0])).toContain('back-position');
    expect(bar.shadowRoot?.querySelector('.row')).toBeNull();
    expect(box(bar).height).toBe(0);
  });

  it('draws nothing, and says so in development, for a background outside the two', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { bar } = await mount({ background: 'glass' });
    expect(error).toHaveBeenCalledOnce();
    expect(String(error.mock.calls[0]?.[0])).toContain('background');
    expect(bar.shadowRoot?.querySelector('.row')).toBeNull();
  });

  it('renders with no main action and warns once, in development', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { bar } = await mount({ main: 'none' });
    expect(bar.shadowRoot?.querySelector('.row')).not.toBeNull();
    expect(warn).toHaveBeenCalledOnce();
    expect(String(warn.mock.calls[0]?.[0])).toContain('main action');
  });

  it('exposes no ::part and creates no toolbar and no footer', async () => {
    const { bar } = await mount();
    expect(bar.shadowRoot?.querySelector('[part]')).toBeNull();
    expect(bar.shadowRoot?.querySelector('[role="toolbar"]')).toBeNull();
    expect(bar.shadowRoot?.querySelector('footer')).toBeNull();
    expect(bar.hasAttribute('role')).toBe(false);
  });

  it('has no role on the bar by default and a named group with `label`', async () => {
    const plain = await mount();
    expect(part(plain.bar, '.bar').hasAttribute('role')).toBe(false);
    const named = await mount({ label: 'Step actions' });
    const group = part(named.bar, '.bar');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('aria-label')).toBe('Step actions');
  });
});

describe('order of the DOM, which is the focus order', () => {
  it('isolated, row: Back, Save draft, the elastic space, Cancel, the secondary action, the main action', () => {
    expect(footerActionBarOrder('isolated', false)).toEqual(['back', 'draft', 'spacer', 'cancel', 'secondary', 'more', 'main']);
  });

  it('grouped, row: the elastic space, Back, Cancel, Save draft, the secondary action, the main action', () => {
    expect(footerActionBarOrder('grouped', false)).toEqual(['spacer', 'back', 'cancel', 'draft', 'secondary', 'more', 'main']);
  });

  it('stacked: the main action first, no elastic space, and the two orders of the drawing', () => {
    expect(footerActionBarOrder('isolated', true)).toEqual(['main', 'back', 'draft', 'cancel', 'secondary', 'more']);
    expect(footerActionBarOrder('grouped', true)).toEqual(['main', 'back', 'cancel', 'draft', 'secondary', 'more']);
  });

  it('renders the isolated row in that order and Tab follows it', async () => {
    const { bar } = await mount({ actions: ['back', 'secondary'] });
    expect(domOrder(bar)).toEqual(['back', 'draft', 'spacer', 'cancel', 'secondary', 'main']);
    expect(await tabOrder(bar, 3)).toEqual(['back', 'secondary', 'main']);
  });

  it('renders the grouped row in that order and Tab follows it', async () => {
    const { bar } = await mount({ backPosition: 'grouped', actions: ['cancel', 'draft'] });
    expect(domOrder(bar)).toEqual(['spacer', 'back', 'cancel', 'draft', 'secondary', 'main']);
    expect(await tabOrder(bar, 3)).toEqual(['cancel', 'draft', 'main']);
  });

  it('puts Back at the start and the rest at the end when isolated, and everything at the end when grouped', async () => {
    const isolated = await mount({ actions: ['back', 'secondary'] });
    const back = box(isolated.bar.querySelector('#back') as HTMLElement);
    const main = box(isolated.bar.querySelector('#main') as HTMLElement);
    const secondary = box(isolated.bar.querySelector('#secondary') as HTMLElement);
    expect(back.left - box(isolated.bar).left).toBeCloseTo(resolvedPadding('--nph-layout-margin-default'), 0);
    expect(box(isolated.bar).right - main.right).toBeCloseTo(resolvedPadding('--nph-layout-margin-default'), 0);
    expect(secondary.left - back.right).toBeGreaterThan(resolvedPadding('--nph-space-section'));
    document.body.replaceChildren();
    const grouped = await mount({ backPosition: 'grouped', actions: ['back', 'secondary'] });
    const groupedBack = box(grouped.bar.querySelector('#back') as HTMLElement);
    const groupedMain = box(grouped.bar.querySelector('#main') as HTMLElement);
    expect(groupedBack.left - box(grouped.bar).left).toBeGreaterThan(resolvedPadding('--nph-space-section'));
    expect(box(grouped.bar).right - groupedMain.right).toBeCloseTo(resolvedPadding('--nph-layout-margin-default'), 0);
  });

  it('keeps the main action last on the right in the row and puts space/inline between the actions', async () => {
    const { bar } = await mount({ backPosition: 'grouped', actions: ['back', 'cancel'] });
    const items = ['back', 'cancel', 'main'].map((id) => box(bar.querySelector(`#${id}`) as HTMLElement));
    const gap = Number.parseFloat(getComputedStyle(part(bar, '.row')).columnGap);
    expect(gap).toBe(resolvedPadding('--nph-space-inline'));
    for (let index = 1; index < items.length; index += 1) {
      expect(items[index]!.left - items[index - 1]!.right).toBeCloseTo(gap, 0);
    }
  });
});

describe('stacked layout, measured on the bar (F-PD5)', () => {
  it('is a row in a wide bar and stacked in a 320 px bar', async () => {
    const wide = await mount();
    expect(wide.bar.hasAttribute('data-nph-stacked')).toBe(false);
    document.body.replaceChildren();
    const narrow = await mount({ width: NARROW });
    expect(narrow.bar.hasAttribute('data-nph-stacked')).toBe(true);
  });

  it('measures the bar and never the window: the same window, two frames, two layouts', async () => {
    const a = await mount({ width: NARROW });
    const b = await mount({ width: WIDE });
    expect(a.bar.hasAttribute('data-nph-stacked')).toBe(true);
    expect(b.bar.hasAttribute('data-nph-stacked')).toBe(false);
  });

  it('puts the main action first in the DOM, with no elastic space, and never reorders with CSS', async () => {
    const { bar } = await mount({ width: NARROW, actions: ['back', 'draft'] });
    expect(domOrder(bar)).toEqual(['main', 'back', 'draft', 'cancel', 'secondary']);
    for (const slot of bar.shadowRoot?.querySelectorAll('slot') ?? []) {
      expect(getComputedStyle(slot).order).toBe('0');
    }
    for (const element of bar.querySelectorAll('nph-button')) {
      expect(getComputedStyle(element).order).toBe('0');
    }
    expect(componentCss).not.toMatch(/\border\s*:/);
  });

  it('stacks the buttons from top to bottom in the order of the focus', async () => {
    const { bar } = await mount({ width: NARROW, actions: ['back', 'secondary'] });
    const tops = ['main', 'back', 'secondary'].map((id) => box(bar.querySelector(`#${id}`) as HTMLElement).top);
    expect(tops[0]).toBeLessThan(tops[1]!);
    expect(tops[1]).toBeLessThan(tops[2]!);
    expect(await tabOrder(bar, 3)).toEqual(['main', 'back', 'secondary']);
  });

  it('gives every button the full width of the bar, with space/inline between them', async () => {
    const { bar } = await mount({ width: NARROW, actions: ['back', 'cancel'] });
    const content = part<HTMLElement>(bar, '.row');
    const rowBox = box(content);
    const buttons = ['main', 'back', 'cancel'].map((id) => box(bar.querySelector(`#${id}`) as HTMLElement));
    for (const button of buttons) {
      expect(button.width).toBeCloseTo(rowBox.width, 0);
    }
    const gap = resolvedPadding('--nph-space-inline');
    for (let index = 1; index < buttons.length; index += 1) {
      expect(buttons[index]!.top - buttons[index - 1]!.bottom).toBeCloseTo(gap, 0);
    }
  });

  it('gives a split main action the full width too', async () => {
    const { bar } = await mount({ width: NARROW, main: 'split' });
    const split = box(bar.querySelector('#main') as HTMLElement);
    expect(split.width).toBeCloseTo(box(part(bar, '.row')).width, 0);
  });

  it('comes back to the row when the bar grows, and goes to the stack when it shrinks', async () => {
    const { bar, frame } = await mount({ width: WIDE });
    expect(bar.hasAttribute('data-nph-stacked')).toBe(false);
    frame.style.inlineSize = `${NARROW}px`;
    await vi.waitFor(() => expect(bar.hasAttribute('data-nph-stacked')).toBe(true));
    expect(domOrder(bar)[0]).toBe('main');
    frame.style.inlineSize = `${WIDE}px`;
    await vi.waitFor(() => expect(bar.hasAttribute('data-nph-stacked')).toBe(false));
    expect(domOrder(bar)).toContain('spacer');
  });

  it('stacks when the row does not fit, and not before: the limit is the width of the content', async () => {
    const { bar, frame } = await mount({ width: WIDE, actions: ['back', 'secondary'] });
    const items = ['back', 'secondary', 'main'].map((id) => box(bar.querySelector(`#${id}`) as HTMLElement).width);
    const content = items.reduce((sum, width) => sum + width, 0) + 2 * resolvedPadding('--nph-space-inline');
    const margin = resolvedPadding('--nph-layout-margin-default');
    frame.style.inlineSize = `${Math.ceil(content + 2 * margin) + 2}px`;
    await vi.waitFor(() => expect(box(bar).width).toBeGreaterThan(0));
    await settled(bar);
    expect(bar.hasAttribute('data-nph-stacked')).toBe(false);
    frame.style.inlineSize = `${Math.floor(content + 2 * resolvedPadding('--nph-layout-margin-compact')) - 4}px`;
    await vi.waitFor(() => expect(bar.hasAttribute('data-nph-stacked')).toBe(true));
  });

  it('keeps the focus on the same button when the layout changes', async () => {
    const { bar, frame } = await mount({ width: WIDE });
    (bar.querySelector('#main') as HTMLElement).focus();
    frame.style.inlineSize = `${NARROW}px`;
    await vi.waitFor(() => expect(bar.hasAttribute('data-nph-stacked')).toBe(true));
    await settled(bar);
    expect(document.activeElement?.id).toBe('main');
  });
});

describe('label of the main action', () => {
  it('stays on one line, however long (the button does not wrap its label)', async () => {
    const short = await mount();
    const shortHeight = box(short.bar.querySelector('#main') as HTMLElement).height;
    document.body.replaceChildren();
    const long = await mount({ width: 1000, mainText: 'Continue to the fields of the second step of the form' });
    expect(box(long.bar.querySelector('#main') as HTMLElement).height).toBe(shortHeight);
  });

  it('stacks instead of cutting the label when the long label does not fit', async () => {
    const { bar } = await mount({ width: 480, actions: ['back', 'secondary'], mainText: 'Continue to the fields of the second step of the form' });
    expect(bar.hasAttribute('data-nph-stacked')).toBe(true);
    const main = bar.querySelector('#main') as HTMLElement;
    const native = main.shadowRoot?.querySelector('button') as HTMLElement;
    expect(native.scrollWidth).toBeLessThanOrEqual(native.clientWidth + 1);
  });
});

describe('the main action', () => {
  it('takes the loading of nph-button: busy, blocked click, focus kept (F-PD8)', async () => {
    const { bar } = await mount();
    const main = bar.querySelector('#main') as HTMLElement & { loading: boolean; updateComplete: Promise<unknown> };
    const onClick = vi.fn();
    bar.addEventListener('click', onClick);
    main.loading = true;
    await main.updateComplete;
    main.focus();
    const native = main.shadowRoot?.querySelector('button') as HTMLButtonElement;
    expect(native.getAttribute('aria-busy')).toBe('true');
    expect(native.getAttribute('aria-disabled')).toBe('true');
    expect(document.activeElement).toBe(main);
    native.click();
    expect(onClick).not.toHaveBeenCalled();
    main.loading = false;
    await main.updateComplete;
    native.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('leaves the other actions as they are while the main action loads', async () => {
    const { bar } = await mount();
    const main = bar.querySelector('#main') as HTMLElement & { loading: boolean; updateComplete: Promise<unknown> };
    main.loading = true;
    await main.updateComplete;
    const back = bar.querySelector('#back') as HTMLElement & { loading: boolean; disabled: boolean };
    expect(back.loading).toBe(false);
    expect(back.disabled).toBe(false);
  });

  it('is enabled at rest: the bar never disables it (validates on click, P15 b)', async () => {
    const { bar } = await mount();
    expect((bar.querySelector('#main') as HTMLElement & { disabled: boolean }).disabled).toBe(false);
  });

  it('takes a split button as the main action, in the same place', async () => {
    const { bar } = await mount({ main: 'split' });
    const split = bar.querySelector('#main') as HTMLElement;
    expect(split.tagName).toBe('NPH-SPLIT-BUTTON');
    const secondary = box(bar.querySelector('#secondary') as HTMLElement);
    expect(box(split).left).toBeGreaterThan(secondary.right);
    expect(box(bar).right - box(split).right).toBeCloseTo(resolvedPadding('--nph-layout-margin-default'), 0);
  });

  it('does not submit on Enter in a field: the bar listens to no key (F-PD10)', async () => {
    const { bar } = await mount();
    const onKey = vi.fn();
    bar.addEventListener('keydown', onKey);
    const field = document.createElement('input');
    document.body.prepend(field);
    field.focus();
    await userEvent.keyboard('{Enter}');
    expect(bar.shadowRoot?.querySelector('form')).toBeNull();
    expect(onKey).not.toHaveBeenCalled();
  });
});

describe('the status announcement (F-PD9)', () => {
  it('has one polite status region, before the buttons in the DOM, empty at rest', async () => {
    const { bar } = await mount();
    const regions = bar.shadowRoot?.querySelectorAll('[role="status"]') ?? [];
    expect(regions.length).toBe(1);
    const region = regions[0] as HTMLElement;
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.textContent?.trim()).toBe('');
    expect(region.compareDocumentPosition(part(bar, '.row')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(region.querySelector('nph-button')).toBeNull();
  });

  it('shows the text the product sends and clears it, with no change in the label of the button', async () => {
    const { bar } = await mount();
    const region = part<HTMLElement>(bar, '[role="status"]');
    const label = (bar.querySelector('#main') as HTMLElement).textContent;
    bar.status = 'Sending';
    await bar.updateComplete;
    expect(region.textContent?.trim()).toBe('Sending');
    expect((bar.querySelector('#main') as HTMLElement).textContent).toBe(label);
    bar.status = '';
    await bar.updateComplete;
    expect(region.textContent?.trim()).toBe('');
  });

  it('is visually hidden and takes no room and no focus', async () => {
    const { bar } = await mount({ status: 'Sending' });
    const region = part<HTMLElement>(bar, '[role="status"]');
    expect(getComputedStyle(region).position).toBe('absolute');
    expect(getComputedStyle(region).clipPath).not.toBe('none');
    expect(region.hasAttribute('tabindex')).toBe(false);
  });
});

describe('More actions, above three actions (F-PD3)', () => {
  it('shows no trigger with three actions or fewer', async () => {
    const { bar } = await mount({ actions: ['back', 'secondary'] });
    expect(bar.shadowRoot?.querySelector('.more')).toBeNull();
    expect(bar.shadowRoot?.querySelector('nph-dropdown-menu')).toBeNull();
  });

  it('computes who leaves: the secondary action, Cancel and Save draft, in that order; never Back or the main action', () => {
    const base = { back: false, draft: false, cancel: false, secondary: false, main: true };
    expect(footerActionBarLeaving({ ...base, back: true, secondary: true })).toEqual([]);
    expect(footerActionBarLeaving({ ...base, back: true, secondary: true, cancel: true })).toEqual(['secondary', 'cancel']);
    expect(footerActionBarLeaving({ ...base, back: true, secondary: true, cancel: true, draft: true })).toEqual(['secondary', 'cancel', 'draft']);
    expect(footerActionBarLeaving({ ...base, secondary: true, cancel: true, draft: true })).toEqual(['secondary', 'cancel']);
    expect(footerActionBarLeaving({ ...base, cancel: true, draft: true, back: true })).toEqual(['cancel', 'draft']);
  });

  it('with four actions shows Back, the trigger and the main action, and lists the rest in the menu in order', async () => {
    const { bar } = await mount({ actions: ['back', 'cancel', 'secondary'] });
    const visible = ['back', 'main'].map((id) => bar.querySelector(`#${id}`) as HTMLElement);
    for (const element of visible) expect(box(element).width).toBeGreaterThan(0);
    for (const id of ['cancel', 'secondary']) expect(box(bar.querySelector(`#${id}`) as HTMLElement).width).toBe(0);
    const more = part<HTMLElement>(bar, '.more');
    expect(box(more).width).toBeGreaterThan(0);
    const menu = part<HTMLElement & { items: { value: string; text: string }[] }>(bar, 'nph-dropdown-menu');
    expect(menu.items.map((item) => item.value)).toEqual(['secondary', 'cancel']);
    expect(menu.items.map((item) => item.text)).toEqual(['View the invite', 'Cancel']);
    expect(menu.getAttribute('align')).toBe('end');
    expect(menu.getAttribute('for')).toBe(more.id);
  });

  it('counts the trigger as one of the three visible positions', async () => {
    const { bar } = await mount({ actions: ['back', 'draft', 'cancel', 'secondary'] });
    const visible = [...bar.querySelectorAll<HTMLElement>('nph-button')].filter((button) => box(button).width > 0);
    expect(visible.map((button) => button.id)).toEqual(expect.arrayContaining(['back', 'main']));
    expect(visible.length + (part(bar, '.more') ? 1 : 0)).toBe(3);
  });

  it('keeps Back and the main action in a bar with no Back, and leaves two: the visible one and the trigger', async () => {
    const { bar } = await mount({ actions: ['draft', 'cancel', 'secondary'] });
    expect(box(bar.querySelector('#main') as HTMLElement).width).toBeGreaterThan(0);
    expect(box(bar.querySelector('#draft') as HTMLElement).width).toBeGreaterThan(0);
    expect(box(bar.querySelector('#cancel') as HTMLElement).width).toBe(0);
    expect(box(bar.querySelector('#secondary') as HTMLElement).width).toBe(0);
  });

  it('names the icon-only trigger with `more-label` and gives it the ellipsis', async () => {
    const { bar } = await mount({ actions: ['back', 'cancel', 'secondary'], moreLabel: 'More actions' });
    const more = part<HTMLElement>(bar, '.more');
    expect(more.getAttribute('label')).toBe('More actions');
    expect(more.getAttribute('icon-start')).toBe('ellipsis');
    expect(more.textContent?.trim()).toBe('');
  });

  it('warns once, in development, when there are more than three actions and no `more-label`', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await mount({ actions: ['back', 'cancel', 'secondary'], moreLabel: '' });
    expect(warn.mock.calls.filter((call) => String(call[0]).includes('more-label')).length).toBe(1);
  });

  it('runs the action of the item the person chooses, by clicking the button that left', async () => {
    const { bar } = await mount({ actions: ['back', 'cancel', 'secondary'] });
    const onCancel = vi.fn();
    const onSecondary = vi.fn();
    bar.querySelector('#cancel')?.addEventListener('click', onCancel);
    bar.querySelector('#secondary')?.addEventListener('click', onSecondary);
    const more = part<HTMLElement>(bar, '.more');
    const trigger = more.shadowRoot?.querySelector('button') as HTMLButtonElement;
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = part<HTMLElement & { open: boolean }>(bar, 'nph-dropdown-menu');
    await vi.waitFor(() => expect(menu.open).toBe(true));
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(onCancel).toHaveBeenCalledOnce());
    expect(onSecondary).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(menu.open).toBe(false));
  });

  it('writes the menu relation on the trigger, and Esc closes it and gives the focus back', async () => {
    const { bar } = await mount({ actions: ['back', 'cancel', 'secondary'] });
    const more = part<HTMLElement>(bar, '.more');
    const trigger = more.shadowRoot?.querySelector('button') as HTMLButtonElement;
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'));
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'));
    expect(more.shadowRoot?.activeElement).toBe(trigger);
  });

  it('stacked, the trigger is a full-width button with the text and the ellipsis', async () => {
    const { bar } = await mount({ width: NARROW, actions: ['back', 'cancel', 'secondary'], mainText: 'Send the document for signature to everyone' });
    expect(bar.hasAttribute('data-nph-stacked')).toBe(true);
    const more = part<HTMLElement>(bar, '.more');
    expect(more.textContent?.trim()).toBe('More actions');
    expect(more.getAttribute('icon-start')).toBe('ellipsis');
    expect(more.hasAttribute('label')).toBe(false);
    expect(box(more).width).toBeCloseTo(box(part(bar, '.row')).width, 0);
    expect(domOrder(bar)).toEqual(['main', 'back', 'draft', 'cancel', 'secondary', 'more']);
  });

  it('does not count or move the hidden buttons in the Tab order', async () => {
    const { bar } = await mount({ actions: ['back', 'cancel', 'secondary'] });
    const order = await tabOrder(bar, 3);
    expect(order[0]).toBe('back');
    expect(order[1]).toBe('more');
    expect(order[2]).toBe('main');
  });
});

describe('the two backgrounds (F-PD1, F-PD7)', () => {
  it('divider: color/background and the horizontal nph-separator on the top edge', async () => {
    const { bar } = await mount();
    const surface = part<HTMLElement>(bar, '.bar');
    const line = part<HTMLElement>(bar, 'nph-separator');
    expect(line.getAttribute('orientation') ?? 'horizontal').toBe('horizontal');
    expect(box(line).top).toBeCloseTo(box(surface).top, 0);
    expect(box(line).width).toBeCloseTo(box(surface).width, 0);
    const probe = document.createElement('div');
    probe.style.background = 'var(--nph-color-background)';
    document.body.append(probe);
    expect(getComputedStyle(surface).backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
    probe.remove();
    expect(getComputedStyle(surface).boxShadow).toBe('none');
    expect(Number.parseFloat(getComputedStyle(surface).borderTopWidth)).toBe(0);
  });

  it('divider: space/stack above and below the row', async () => {
    const { bar } = await mount();
    const surface = part<HTMLElement>(bar, '.bar');
    const row = part<HTMLElement>(bar, '.row');
    const stack = resolvedPadding('--nph-space-stack');
    expect(box(row).top - box(surface).top).toBeCloseTo(stack, 0);
    expect(box(surface).bottom - box(row).bottom).toBeCloseTo(stack, 0);
  });

  it('card: color/card, the soft outline, radius/surface and elevation/raised, with no line', async () => {
    const { bar } = await mount({ background: 'card' });
    const surface = part<HTMLElement>(bar, '.bar');
    expect(bar.shadowRoot?.querySelector('nph-separator')).toBeNull();
    const probe = document.createElement('div');
    probe.style.cssText = 'background: var(--nph-color-card); border: var(--nph-border-width) solid var(--nph-color-border-subtle); border-radius: var(--nph-radius-surface); box-shadow: var(--nph-elevation-raised);';
    document.body.append(probe);
    const expected = getComputedStyle(probe);
    const style = getComputedStyle(surface);
    expect(style.backgroundColor).toBe(expected.backgroundColor);
    expect(style.borderTopColor).toBe(expected.borderTopColor);
    expect(style.borderTopWidth).toBe(expected.borderTopWidth);
    expect(style.borderTopLeftRadius).toBe(expected.borderTopLeftRadius);
    expect(style.boxShadow).toBe(expected.boxShadow);
    probe.remove();
  });

  it('card: space/surface-padding above and below the row', async () => {
    const { bar } = await mount({ background: 'card' });
    const surface = part<HTMLElement>(bar, '.bar');
    const row = part<HTMLElement>(bar, '.row');
    const padding = resolvedPadding('--nph-space-surface-padding');
    const border = Number.parseFloat(getComputedStyle(surface).borderTopWidth);
    expect(box(row).top - box(surface).top).toBeCloseTo(padding + border, 0);
  });

  it('is darker or lighter with the color scheme, with no color of its own', async () => {
    const light = await mount();
    const lightColor = getComputedStyle(part(light.bar, '.bar')).backgroundColor;
    document.body.replaceChildren();
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    const dark = await mount();
    expect(getComputedStyle(part(dark.bar, '.bar')).backgroundColor).not.toBe(lightColor);
  });
});

describe('the page margin at the side (F-PD6)', () => {
  it('follows layout/margin-compact below 768 px, layout/margin-default and layout/margin-wide from 1280 px', async () => {
    const compact = await mount({ width: 600 });
    expect(Number.parseFloat(getComputedStyle(part(compact.bar, '.bar')).paddingInlineStart)).toBe(resolvedPadding('--nph-layout-margin-compact'));
    document.body.replaceChildren();
    const normal = await mount({ width: 1000 });
    expect(Number.parseFloat(getComputedStyle(part(normal.bar, '.bar')).paddingInlineStart)).toBe(resolvedPadding('--nph-layout-margin-default'));
    document.body.replaceChildren();
    const wide = await mount({ width: 1300 });
    expect(Number.parseFloat(getComputedStyle(part(wide.bar, '.bar')).paddingInlineStart)).toBe(resolvedPadding('--nph-layout-margin-wide'));
  });
});

describe('the fixed bar (F-PD4)', () => {
  function scrollBox(bar: NphFooterActionBar): HTMLElement {
    const box = document.createElement('div');
    box.style.cssText = 'block-size: 300px; overflow-y: auto;';
    const content = document.createElement('div');
    content.style.cssText = 'block-size: 900px; padding-block-start: 600px;';
    const field = document.createElement('input');
    field.id = 'field';
    field.setAttribute('aria-label', 'Field');
    content.append(field);
    box.append(content, bar);
    return box;
  }

  it('is sticky at the bottom of its scroll container, not fixed to the window', async () => {
    const { bar } = await mount();
    expect(getComputedStyle(bar).position).toBe('sticky');
    expect(getComputedStyle(bar).insetBlockEnd).toBe('0px');
  });

  it('stays at the bottom edge of the scroll box while the content passes under it', async () => {
    const { frame, bar } = await mount();
    const scroller = scrollBox(bar);
    frame.replaceChildren(scroller);
    await settled(bar);
    expect(box(bar).bottom).toBeCloseTo(box(scroller).bottom, 0);
    scroller.scrollTop = 400;
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(box(bar).bottom).toBeCloseTo(box(scroller).bottom, 0);
  });

  it('never hides a focused field when the container has the scroll padding of the bar height', async () => {
    const { frame, bar } = await mount();
    const scroller = scrollBox(bar);
    frame.replaceChildren(scroller);
    await settled(bar);
    scroller.style.scrollPaddingBlockEnd = `${box(bar).height}px`;
    const field = scroller.querySelector('#field') as HTMLInputElement;
    field.focus();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(box(field).bottom).toBeLessThanOrEqual(box(bar).top + 1);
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

  it('has no literal design value; the only quantities are box relations and the two breakpoints', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('48rem', '').replaceAll('80rem', '').replaceAll('100%', '').replaceAll('50%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });
});
