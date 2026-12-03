/**
 * Tests of `nph-page-header`, the Page header block (DSA-133), in a real browser (P21, item 5):
 * the layout, the wrap of the title, the container width and the focus order only exist where
 * there is layout.
 *
 * They prove the contract accepted in Figma (documentation `350:5015`, COMPONENT_SET
 * `285:1333`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-133:
 * the API, the invalid input, the one `h1`, the two sizes of the title, the side by side and
 * the stacked layout measured on the container, the item header (subtitle and status), the DOM
 * order, the Tab order and the More actions keyboard, a long title that wraps, and the token
 * contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-page-header.css?raw';
import { NPH_PAGE_HEADER_SIZES, NphPageHeader } from './nph-page-header';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-button/nph-button';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 24px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

const TITLE = 'Page title';
const LONG_TITLE =
  'Quarterly report of the signed documents of every department and every regional office, with the pending signatures';
const WIDE = 1000;
const NARROW = 320;

interface MountOptions {
  width?: number;
  size?: string;
  title?: string;
  subtitle?: boolean;
  status?: boolean;
  actions?: 'none' | 'two' | 'menu';
}

interface Setup {
  frame: HTMLElement;
  header: NphPageHeader;
}

/** One header in a frame of the given width; the block measures the frame, not the window. */
async function mount({ width = WIDE, size, title = TITLE, subtitle = false, status = false, actions = 'none' }: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const header = document.createElement('nph-page-header');
  if (size !== undefined) header.setAttribute('size', size);
  header.append(title);
  if (subtitle) {
    const span = document.createElement('span');
    span.slot = 'subtitle';
    span.textContent = 'Supporting text';
    header.append(span);
  }
  if (status) {
    const badge = document.createElement('nph-badge');
    badge.slot = 'status';
    badge.setAttribute('text', 'Draft');
    header.append(badge);
  }
  const button = (id: string, text: string, severity: string, emphasis: string): HTMLElement => {
    const element = document.createElement('nph-button');
    element.id = id;
    element.slot = 'actions';
    element.setAttribute('severity', severity);
    element.setAttribute('emphasis', emphasis);
    element.textContent = text;
    return element;
  };
  if (actions === 'two') {
    header.append(button('cancel', 'Cancel', 'secondary', 'ghost'), button('save', 'Save draft', 'primary', 'solid'));
  }
  if (actions === 'menu') {
    const menu = document.createElement('nph-dropdown-menu');
    menu.slot = 'actions';
    menu.setAttribute('for', 'more');
    menu.setAttribute('align', 'end');
    menu.items = [
      { value: 'duplicate', text: 'Duplicate' },
      { value: 'export', text: 'Export' },
    ];
    header.append(button('more', 'More actions', 'secondary', 'ghost'), menu, button('save', 'Save draft', 'primary', 'solid'));
  }
  frame.append(header);
  document.body.append(frame);
  await settled(header);
  return { frame, header };
}

/** The slot assignment runs after the first render, and the flags re-render once more. */
async function settled(header: NphPageHeader): Promise<void> {
  await header.updateComplete;
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await header.updateComplete;
  await Promise.all(
    [...header.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-button, nph-badge')].map((el) => el.updateComplete),
  );
}

function part<T extends Element>(header: NphPageHeader, selector: string): T {
  const element = header.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the shadow root`);
  return element;
}

function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}

/** Resolves a token to what the browser computes, through a probe element. */
function resolved(property: 'fontSize' | 'lineHeight' | 'rowGap' | 'columnGap' | 'color' | 'marginBottom', token: string): string {
  const probe = document.createElement('div');
  if (property === 'rowGap' || property === 'columnGap') probe.style.display = 'flex';
  probe.style[property] = `var(${token})`;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];
  probe.remove();
  return value;
}

function focusedId(): string {
  return (document.activeElement as HTMLElement | null)?.id ?? '';
}

describe('registration and API', () => {
  it('defines nph-page-header exactly once', () => {
    expect(customElements.get('nph-page-header')).toBe(NphPageHeader);
  });

  it('has the two sizes of the Figma, default first', () => {
    expect(NPH_PAGE_HEADER_SIZES).toEqual(['default', 'compact']);
  });

  it('size defaults to "default" and reflects, so the internal CSS can select the title by it', async () => {
    const { header } = await mount();
    expect(header.size).toBe('default');
    expect(header.getAttribute('size')).toBe('default');
    header.size = 'compact';
    await header.updateComplete;
    expect(header.getAttribute('size')).toBe('compact');
  });

  it('draws nothing, and says so in development, for a size outside the two', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { header } = await mount({ size: 'large' });
    expect(error).toHaveBeenCalledOnce();
    expect(String(error.mock.calls[0]?.[0])).toContain('size');
    expect(header.shadowRoot?.querySelector('h1')).toBeNull();
    expect(box(header).height).toBe(0);
  });

  it('exposes no ::part and creates no landmark or role of its own', async () => {
    const { header } = await mount({ actions: 'two' });
    expect(header.shadowRoot?.querySelector('[part]')).toBeNull();
    expect(header.shadowRoot?.querySelector('[role]')).toBeNull();
    expect(header.hasAttribute('role')).toBe(false);
  });
});

describe('the title', () => {
  it('is one h1 with the slotted text, the only heading of the block', async () => {
    const { header } = await mount({ subtitle: true, status: true, actions: 'two' });
    const headings = header.shadowRoot?.querySelectorAll('h1,h2,h3,h4,h5,h6');
    expect(headings).toHaveLength(1);
    const h1 = part<HTMLHeadingElement>(header, 'h1');
    expect(h1.querySelector('slot:not([name])')).not.toBeNull();
    expect(header.textContent).toContain(TITLE);
  });

  it('is not in the Tab order, and takes the focus only from code (C-PD1)', async () => {
    const { header } = await mount({ actions: 'two' });
    const h1 = part<HTMLHeadingElement>(header, 'h1');
    expect(h1.tabIndex).toBe(-1);
    header.focusTitle();
    expect(header.shadowRoot?.activeElement).toBe(h1);
  });

  it('does not move the focus by itself when it renders or changes', async () => {
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    const { header } = await mount({ actions: 'two' });
    header.size = 'compact';
    await settled(header);
    expect(document.activeElement).toBe(outside);
  });

  it('uses text/heading-lg in the default size and text/heading-md in the compact one', async () => {
    const { header } = await mount();
    const h1 = part<HTMLHeadingElement>(header, 'h1');
    expect(getComputedStyle(h1).fontSize).toBe(resolved('fontSize', '--nph-text-heading-lg-font-size'));
    expect(getComputedStyle(h1).lineHeight).toBe(resolved('lineHeight', '--nph-text-heading-lg-line-height'));
    header.size = 'compact';
    await header.updateComplete;
    expect(getComputedStyle(h1).fontSize).toBe(resolved('fontSize', '--nph-text-heading-md-font-size'));
    expect(getComputedStyle(h1).lineHeight).toBe(resolved('lineHeight', '--nph-text-heading-md-line-height'));
  });

  it('keeps the compact size to the title: the actions and the gaps do not change', async () => {
    const a = await mount({ size: 'default', actions: 'two', subtitle: true });
    const b = await mount({ size: 'compact', actions: 'two', subtitle: true });
    const buttonsA = [...a.header.querySelectorAll('nph-button')].map((el) => box(el).height);
    const buttonsB = [...b.header.querySelectorAll('nph-button')].map((el) => box(el).height);
    expect(buttonsB).toEqual(buttonsA);
    const subtitleA = part<HTMLElement>(a.header, '.subtitle');
    const subtitleB = part<HTMLElement>(b.header, '.subtitle');
    expect(getComputedStyle(subtitleB).fontSize).toBe(getComputedStyle(subtitleA).fontSize);
  });

  it('wraps a long title and never truncates it (C-PD2)', async () => {
    const { header } = await mount({ width: NARROW, title: LONG_TITLE });
    const h1 = part<HTMLHeadingElement>(header, 'h1');
    const style = getComputedStyle(h1);
    const line = Number.parseFloat(style.lineHeight);
    expect(box(h1).height).toBeGreaterThan(line * 1.5);
    expect(style.textOverflow).toBe('clip');
    expect(style.webkitLineClamp === 'none' || style.webkitLineClamp === undefined).toBe(true);
    expect(h1.scrollHeight).toBeLessThanOrEqual(Math.ceil(box(h1).height));
  });

  it('warns once in development when the title is empty, and renders anyway', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { header } = await mount({ title: '' });
    expect(warn).toHaveBeenCalledOnce();
    expect(header.shadowRoot?.querySelector('h1')).not.toBeNull();
  });
});

describe('the layout, measured on the container (C-PD9)', () => {
  it('is side by side from 768 px: the actions sit at the end of the line, centered on the title', async () => {
    const { frame, header } = await mount({ width: WIDE, actions: 'two' });
    const h1 = part<HTMLElement>(header, 'h1');
    const actions = part<HTMLElement>(header, '.actions');
    const save = header.querySelector('#save') as HTMLElement;
    expect(box(actions).left).toBeGreaterThan(box(h1).right - 1);
    expect(Math.abs(box(save).right - box(frame).right)).toBeLessThan(1.5);
    const titleCenter = box(h1).top + box(h1).height / 2;
    const actionCenter = box(actions).top + box(actions).height / 2;
    expect(Math.abs(titleCenter - actionCenter)).toBeLessThan(1.5);
  });

  it('is exactly as tall as a default button when there are actions, and as the title when there are none', async () => {
    const withActions = await mount({ actions: 'two' });
    expect(box(withActions.header.querySelector('#save') as HTMLElement).height).toBe(Number.parseFloat(resolved('lineHeight', '--nph-control-height-default')));
    const bare = await mount();
    expect(box(part(bare.header, '.header')).height).toBe(Number.parseFloat(resolved('lineHeight', '--nph-text-heading-lg-line-height')));
  });

  it('stacks below 768 px of container, even when the window is wider: the actions go under the title, at the start', async () => {
    expect(window.innerWidth).toBeGreaterThan(NARROW);
    const { frame, header } = await mount({ width: 767, actions: 'two' });
    const h1 = part<HTMLElement>(header, 'h1');
    const actions = part<HTMLElement>(header, '.actions');
    expect(box(actions).top).toBeGreaterThanOrEqual(box(h1).bottom - 1);
    expect(Math.abs(box(actions).left - box(frame).left)).toBeLessThan(1.5);
    const gap = box(actions).top - box(h1).bottom;
    expect(gap).toBeCloseTo(Number.parseFloat(resolved('rowGap', '--nph-space-stack')), 0);
  });

  it('switches at 768 px: 768 is still side by side', async () => {
    const { header } = await mount({ width: 768, actions: 'two' });
    expect(box(part(header, '.actions')).top).toBeLessThan(box(part(header, 'h1')).bottom);
  });

  it('leaves nothing outside a 320 px container and has no horizontal scroll, with every part on', async () => {
    const { frame, header } = await mount({ width: NARROW, title: LONG_TITLE, subtitle: true, status: true, actions: 'menu' });
    const limit = box(frame).right + 0.5;
    for (const element of [part<HTMLElement>(header, 'h1'), part<HTMLElement>(header, '.status'), part<HTMLElement>(header, '.actions'), ...header.querySelectorAll('nph-button')]) {
      expect(box(element).right, element.tagName).toBeLessThanOrEqual(limit);
    }
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);
    expect(header.scrollWidth).toBeLessThanOrEqual(Math.ceil(box(header).width));
  });

  it('keeps both actions visible and on one line at 320 px with two actions', async () => {
    const { header } = await mount({ width: NARROW, actions: 'two' });
    const [cancel, save] = [header.querySelector('#cancel') as HTMLElement, header.querySelector('#save') as HTMLElement];
    expect(Math.abs(box(cancel).top - box(save).top)).toBeLessThan(1.5);
  });

  it('keeps the space/section margin below the header, for the page content (C-PD8)', async () => {
    const { header } = await mount();
    expect(getComputedStyle(header).marginBottom).toBe(resolved('marginBottom', '--nph-space-section'));
  });
});

describe('the item header: subtitle and status', () => {
  it('shows the subtitle under the title, space/stack-snug away, in text/body-md and color/muted-foreground', async () => {
    const { header } = await mount({ subtitle: true });
    const h1 = part<HTMLElement>(header, 'h1');
    const subtitle = part<HTMLElement>(header, '.subtitle');
    expect(box(subtitle).top - box(h1).bottom).toBeCloseTo(Number.parseFloat(resolved('rowGap', '--nph-space-stack-snug')), 0);
    expect(getComputedStyle(subtitle).fontSize).toBe(resolved('fontSize', '--nph-text-body-md-font-size'));
    expect(getComputedStyle(subtitle).color).toBe(resolved('color', '--nph-color-muted-foreground'));
  });

  it('takes no room for a region that is empty', async () => {
    const { header } = await mount();
    for (const selector of ['.subtitle', '.status', '.actions']) {
      expect(getComputedStyle(part(header, selector)).display, selector).toBe('none');
    }
  });

  it('puts the status at the end of the title column, on the first line of the title, space/inline from it', async () => {
    const { header } = await mount({ width: NARROW, title: LONG_TITLE, status: true });
    const h1 = part<HTMLElement>(header, 'h1');
    const status = part<HTMLElement>(header, '.status');
    const badge = header.querySelector('nph-badge') as HTMLElement;
    expect(box(status).left - box(h1).right).toBeCloseTo(Number.parseFloat(resolved('columnGap', '--nph-space-inline')), 0);
    const firstLine = Number.parseFloat(getComputedStyle(h1).lineHeight);
    expect(Math.abs(box(badge).top + box(badge).height / 2 - (box(h1).top + firstLine / 2))).toBeLessThan(1.5);
  });

  it('keeps the title, the subtitle, then the status in the DOM, and the actions last (C-PD13)', async () => {
    const { header } = await mount({ subtitle: true, status: true, actions: 'two' });
    const order = [...(header.shadowRoot?.querySelectorAll('h1, .subtitle, .status, .actions') ?? [])].map((el) => el.tagName === 'H1' ? 'title' : el.className);
    expect(order).toEqual(['title', 'subtitle', 'status', 'actions']);
  });
});

describe('the actions', () => {
  it('goes through the actions in the visual order with Tab, and the title is not a stop', async () => {
    const { header } = await mount({ subtitle: true, status: true, actions: 'two' });
    const before = document.createElement('button');
    before.id = 'before';
    document.body.prepend(before);
    before.focus();
    await userEvent.tab();
    expect(focusedId()).toBe('cancel');
    await userEvent.tab();
    expect(focusedId()).toBe('save');
    expect(header.shadowRoot?.activeElement).toBeNull();
  });

  it('opens More actions from the keyboard: aria-expanded on the trigger, the focus on the first item, Esc returns it', async () => {
    await mount({ actions: 'menu' });
    const more = document.getElementById('more') as HTMLElement;
    const nativeButton = more.shadowRoot?.querySelector('button') as HTMLButtonElement;
    nativeButton.focus();
    expect(nativeButton.getAttribute('aria-haspopup')).toBe('menu');
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(nativeButton.getAttribute('aria-expanded')).toBe('true'));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(nativeButton.getAttribute('aria-expanded')).toBe('false'));
    expect(more.shadowRoot?.activeElement).toBe(nativeButton);
  });

  it('puts the primary last on the right and More actions before it, with space/inline between them', async () => {
    const { header } = await mount({ actions: 'menu' });
    const more = box(header.querySelector('#more') as HTMLElement);
    const save = box(header.querySelector('#save') as HTMLElement);
    expect(save.left).toBeGreaterThan(more.right - 1);
    expect(save.left - more.right).toBeCloseTo(Number.parseFloat(resolved('columnGap', '--nph-space-inline')), 0);
  });

  it('adds no gap for the menu element, which is out of the flow', async () => {
    const { header } = await mount({ actions: 'menu' });
    const actions = part<HTMLElement>(header, '.actions');
    const expected = box(header.querySelector('#more') as HTMLElement).width + box(header.querySelector('#save') as HTMLElement).width + Number.parseFloat(resolved('columnGap', '--nph-space-inline'));
    expect(box(actions).width).toBeCloseTo(expected, 0);
  });
});

describe('token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only semantic tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
    }
    for (const name of used) {
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });

  it('declares no token and no custom property of its own beyond the two private ones', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(new Set(declared)).toEqual(new Set(['--_title-line-height', '--nph-control-height-default']));
  });

  it('has no literal design value; the only quantities are box relations and the 768 px breakpoint', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('48rem', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow)\b/);
  });

  it('makes the buttons of the actions large on a touch screen, by the value the button reads', () => {
    expect(cssWithoutComments).toMatch(/@media \(pointer: coarse\)\s*\{\s*::slotted\(nph-button\)\s*\{\s*--nph-control-height-default: var\(--nph-control-height-large\);/);
  });

  it('measures the container and not the window for the layout', () => {
    expect(cssWithoutComments).toMatch(/container-type: inline-size;/);
    expect(cssWithoutComments).toMatch(/@container \(width < 48rem\)/);
    expect(cssWithoutComments).not.toMatch(/@media \(width/);
  });
});
