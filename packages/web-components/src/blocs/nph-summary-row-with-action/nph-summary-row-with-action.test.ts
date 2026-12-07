/**
 * Tests of `nph-summary-row-with-action`, the Summary row with action block (DSA-177), in a real browser
 * (P21, item 5): the container, the width rule, the wrap, the focus and the Tab order only exist where there is
 * layout.
 *
 * They prove the contract accepted in Figma (documentation `2065:12846`, annex `2065:12609`, COMPONENT_SET
 * `663:4669`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-177: the API and the
 * invalid input; the label, the value and the optional icon; the action as the trigger of a disclosure
 * (aria-expanded, controls, the row label as its description, the text in the default slot) and the row without
 * action; Enter and Space, Esc and a click outside; the focus on open, on collapse, on `Cancel` and after a save;
 * the loading of the action, on save and of the value; the width rule of 600 px (DP-SR3) and the side by side
 * layout; the wrap of a long label, value and word; the container tokens; the open area and its gaps; the contrast
 * of the text and of the focus of the save action in every brand and mode (DP-SR14); no animation; and the token
 * contract of the CSS.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import { BRANDS, SCHEMES } from '../../shared/docs/brands';
import componentCss from './nph-summary-row-with-action.css?raw';
import { NPH_SUMMARY_ROW_LAYOUTS, NPH_SUMMARY_ROW_SIZES, NphSummaryRowWithAction } from './nph-summary-row-with-action';
import type { NphSummaryRowToggleDetail } from './nph-summary-row-with-action';
import type { NphButton } from '../../components/nph-button/nph-button';
import '../../components/nph-button/nph-button';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';

let errors: MockInstance<typeof console.error>;
let warnings: MockInstance<typeof console.warn>;

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});

beforeEach(() => {
  errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  warnings = vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

const WIDE = 960;
const LABEL = 'Invitation message';
const VALUE = 'Default message, sent on behalf of the Central Brazilian Union';
const LONG_LABEL = 'Message that goes out with the invitation to every person who signs the document and needs a long name';
const LONG_VALUE =
  'Default message, sent on behalf of the Central Brazilian Union to every person who signs the document, with the deadline, the reminders and the contact of the person who sent it';
const LONG_WORD = 'ana.lima.with.a.very.long.address@a-very-long-domain-name-for-the-example.example.com';

interface MountOptions {
  width?: number;
  label?: string;
  value?: string;
  icon?: string;
  /** The text of the action; empty makes the row one the person cannot change. */
  action?: string;
  collapse?: string;
  open?: boolean;
  layout?: string;
  size?: string;
  actionLoading?: boolean;
  valueLoading?: boolean;
  valueError?: boolean;
  /** The editor, `Cancel` and the save action go in the slots. */
  editor?: boolean;
  /** The page closes the row on `Cancel` and on a successful save. */
  closeOnSave?: boolean;
}

interface Setup {
  frame: HTMLElement;
  row: NphSummaryRowWithAction;
}

async function mount({
  width = WIDE,
  label = LABEL,
  value = VALUE,
  icon = 'envelope',
  action = 'Change',
  collapse = 'Collapse',
  open = false,
  layout,
  size,
  actionLoading = false,
  valueLoading = false,
  valueError = false,
  editor = true,
  closeOnSave = true,
}: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const row = document.createElement('nph-summary-row-with-action');
  row.setAttribute('label', label);
  row.setAttribute('value', value);
  if (icon !== '') row.setAttribute('icon', icon);
  if (action !== '') row.setAttribute('action-text', action);
  row.setAttribute('collapse-text', collapse);
  if (layout !== undefined) row.setAttribute('layout', layout);
  if (size !== undefined) row.setAttribute('size', size);
  row.toggleAttribute('open', open);
  row.toggleAttribute('action-loading', actionLoading);
  row.toggleAttribute('value-loading', valueLoading);
  row.toggleAttribute('value-error', valueError);
  if (editor) {
    const field = document.createElement('nph-field');
    field.id = 'field';
    field.setAttribute('label', 'Message');
    const input = document.createElement('nph-input');
    input.id = 'input';
    input.setAttribute('type', 'text');
    field.append(input);
    const cancel = document.createElement('nph-button');
    cancel.id = 'cancel';
    cancel.slot = 'cancel';
    cancel.setAttribute('severity', 'secondary');
    cancel.textContent = 'Cancel';
    const save = document.createElement('nph-button');
    save.id = 'save';
    save.slot = 'save';
    save.textContent = 'Save message';
    if (closeOnSave) {
      cancel.addEventListener('click', () => (row.open = false));
      save.addEventListener('click', () => (row.open = false));
    }
    row.append(field, cancel, save);
  }
  frame.append(row);
  document.body.append(frame);
  await settled(row);
  return { frame, row };
}

async function settled(row: NphSummaryRowWithAction): Promise<void> {
  await row.updateComplete;
  await Promise.all(
    [
      ...(row.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-button, nph-icon, nph-separator, nph-skeleton') ?? []),
      ...row.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-button, nph-field, nph-input'),
    ].map((element) => element.updateComplete),
  );
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await row.updateComplete;
}

function part<T extends HTMLElement = HTMLElement>(row: NphSummaryRowWithAction, selector: string): T {
  const element = row.shadowRoot?.querySelector<T>(selector);
  if (element === null || element === undefined) throw new Error(`no ${selector} in the shadow root`);
  return element;
}

const action = (row: NphSummaryRowWithAction): NphButton => part<NphButton>(row, 'nph-button.action');
const nativeAction = (row: NphSummaryRowWithAction): HTMLButtonElement => {
  const native = action(row).shadowRoot?.querySelector('button');
  if (native === null || native === undefined) throw new Error('no native button in the action');
  return native;
};
const box = (element: Element): DOMRect => element.getBoundingClientRect();

/** The value of a length token in px, read through a probe. */
function token(name: string): number {
  const probe = document.createElement('div');
  probe.style.paddingInlineStart = `var(${name})`;
  document.body.append(probe);
  const value = Number.parseFloat(getComputedStyle(probe).paddingInlineStart);
  probe.remove();
  return value;
}

/** The computed value of a token for one CSS property, read through a probe in the same scope. */
function resolved(property: string, value: string, scope: HTMLElement = document.body): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, value);
  scope.append(probe);
  const out = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return out;
}

/** The sRGB channels of any CSS color, read through a canvas. */
function channels(css: string): [number, number, number] {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r as number, g as number, b as number];
}

function luminance([r, g, b]: [number, number, number]): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

function contrast(foreground: string, background: string): number {
  const [a, b] = [luminance(channels(foreground)), luminance(channels(background))];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}


describe('registration and API', () => {
  it('defines nph-summary-row-with-action exactly once', () => {
    expect(customElements.get('nph-summary-row-with-action')).toBe(NphSummaryRowWithAction);
  });

  it('has the two layouts and the three sizes, never compact', () => {
    expect(NPH_SUMMARY_ROW_LAYOUTS).toEqual(['stacked', 'side-by-side']);
    expect(NPH_SUMMARY_ROW_SIZES).toEqual(['auto', 'default', 'large']);
  });

  it('starts closed, stacked, with the automatic size and no action', () => {
    const row = new NphSummaryRowWithAction();
    expect(row.label).toBe('');
    expect(row.value).toBe('');
    expect(row.icon).toBe('');
    expect(row.actionText).toBe('');
    expect(row.open).toBe(false);
    expect(row.layout).toBe('stacked');
    expect(row.size).toBe('auto');
    expect(row.actionLoading).toBe(false);
    expect(row.valueLoading).toBe(false);
    expect(row.valueError).toBe(false);
  });

  it('draws nothing, and says so in development, without a label', async () => {
    const { row } = await mount({ label: ' ', editor: false });
    expect(errors.mock.calls.some((call) => String(call[0]).includes('"label" is required'))).toBe(true);
    expect(row.shadowRoot?.querySelector('.row')).toBeNull();
    expect(box(row).height).toBe(0);
  });

  it.each(['diagonal', ''])('draws nothing, and says so in development, for the layout "%s"', async (layout) => {
    const { row } = await mount({ layout, editor: false });
    expect(errors.mock.calls.some((call) => String(call[0]).includes('"layout"'))).toBe(true);
    expect(row.shadowRoot?.querySelector('.row')).toBeNull();
  });

  it.each(['compact', 'huge'])('draws nothing, and says so in development, for the size "%s"', async (size) => {
    const { row } = await mount({ size, editor: false });
    expect(errors.mock.calls.some((call) => String(call[0]).includes('"size"'))).toBe(true);
    expect(row.shadowRoot?.querySelector('.row')).toBeNull();
  });

  it('draws no icon, and says so in development, for a name outside the core', async () => {
    const { row } = await mount({ icon: 'not-an-icon', editor: false });
    expect(errors.mock.calls.some((call) => String(call[0]).includes('"icon"'))).toBe(true);
    expect(row.shadowRoot?.querySelector('nph-icon.icon')).toBeNull();
    expect(row.shadowRoot?.querySelector('.row')).not.toBeNull();
  });

  it('warns once in development about an empty value, and draws the row anyway', async () => {
    const { row } = await mount({ value: '', editor: false });
    expect(warnings.mock.calls.filter((call) => String(call[0]).includes('"value" is empty')).length).toBe(1);
    expect(row.shadowRoot?.querySelector('.row')).not.toBeNull();
  });

  it('exposes no ::part and declares no role of its own', async () => {
    const { row } = await mount();
    expect(row.shadowRoot?.querySelector('[part]')).toBeNull();
    expect(row.getAttribute('role')).toBeNull();
    expect(row.shadowRoot?.querySelector('dl, dt, dd, [role], nph-label')).toBeNull();
  });
});

describe('the label, the value and the icon', () => {
  it('shows the label and the value as plain text, the label first', async () => {
    const { row } = await mount();
    expect(part(row, '.label').textContent?.trim()).toBe(LABEL);
    expect(part(row, '.value').textContent?.trim()).toBe(VALUE);
    expect(box(part(row, '.value')).top).toBeGreaterThanOrEqual(box(part(row, '.label')).bottom - 1);
  });

  it('takes the label as text/heading-xs and the value as text/body-md, both in color/foreground (DP-SR2)', async () => {
    const { row } = await mount();
    const label = getComputedStyle(part(row, '.label'));
    expect(label.fontSize).toBe(`${token('--nph-text-heading-xs-font-size')}px`);
    expect(label.fontWeight).toBe(resolved('font-weight', 'var(--nph-text-heading-xs-font-weight)'));
    expect(label.lineHeight).toBe(resolved('line-height', 'var(--nph-text-heading-xs-line-height)'));
    expect(label.color).toBe(resolved('color', 'var(--nph-color-foreground)'));
    const value = getComputedStyle(part(row, '.value'));
    expect(value.fontSize).toBe(`${token('--nph-text-body-md-font-size')}px`);
    expect(value.fontWeight).toBe(resolved('font-weight', 'var(--nph-text-body-md-font-weight)'));
    expect(value.lineHeight).toBe(resolved('line-height', 'var(--nph-text-body-md-line-height)'));
    expect(value.color).toBe(resolved('color', 'var(--nph-color-foreground)'));
  });

  it('writes a pending item or an error in the value in status/error-text, in text', async () => {
    const { row } = await mount({ value: 'Pending: tell the sender.', valueError: true });
    expect(getComputedStyle(part(row, '.value')).color).toBe(resolved('color', 'var(--nph-status-error-text)'));
    expect(part(row, '.value').textContent?.trim()).toBe('Pending: tell the sender.');
    expect(action(row)).toBeTruthy();
  });

  it('shows a decorative start icon, light, size sm, in the label color', async () => {
    const { row } = await mount();
    const icon = part(row, 'nph-icon.icon');
    expect(icon.getAttribute('name')).toBe('envelope');
    expect(icon.getAttribute('size')).toBe('sm');
    expect(icon.getAttribute('aria-hidden')).toBe('true');
    expect(icon.getAttribute('label')).toBeNull();
    expect(icon.getAttribute('variant')).toBeNull();
    expect(box(icon).left).toBeLessThan(box(part(row, '.label')).left);
  });

  it('draws no icon and gives the room to the text when there is none', async () => {
    const withIcon = await mount();
    const without = await mount({ icon: '' });
    expect(without.row.shadowRoot?.querySelector('nph-icon.icon')).toBeNull();
    expect(box(part(without.row, '.label')).left).toBeLessThan(box(part(withIcon.row, '.label')).left);
  });

  it('wraps a long label and a long value, never cuts them, and the row grows', async () => {
    const short = await mount({ width: 480 });
    const long = await mount({ width: 480, label: LONG_LABEL, value: LONG_VALUE });
    for (const element of [part(long.row, '.label'), part(long.row, '.value')]) {
      expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth + 1);
      expect(getComputedStyle(element).textOverflow).not.toBe('ellipsis');
      expect(box(element).height).toBeGreaterThan(token('--nph-text-body-md-line-height'));
    }
    expect(box(long.row).height).toBeGreaterThan(box(short.row).height);
  });

  it.each([960, 320])('breaks a long word with no space inside the card at %s px (DP-SR1)', async (width) => {
    const { row } = await mount({ width, value: LONG_WORD });
    const card = box(part(row, '.row'));
    const value = part(row, '.value');
    expect(value.scrollWidth).toBeLessThanOrEqual(value.clientWidth + 1);
    expect(box(value).right).toBeLessThanOrEqual(card.right + 1);
    expect(box(action(row)).right).toBeLessThanOrEqual(card.right + 1);
    expect(part(row, '.row').scrollWidth).toBeLessThanOrEqual(part(row, '.row').clientWidth + 1);
  });
});

describe('the action as the trigger of a disclosure', () => {
  it('is a secondary ghost nph-button with the text in its default slot and an end chevron pointing right', async () => {
    const { row } = await mount();
    const button = action(row);
    expect(button.getAttribute('severity')).toBe('secondary');
    expect(button.getAttribute('emphasis')).toBe('ghost');
    expect(button.textContent?.trim()).toBe('Change');
    expect(button.text ?? '').toBe('');
    expect(button.iconEnd).toBe('chevron-right');
    expect(button.iconStart ?? '').toBe('');
  });

  it('carries aria-expanded false when closed, with no aria-haspopup', async () => {
    const { row } = await mount();
    expect(action(row).getAttribute('aria-expanded')).toBe('false');
    expect(action(row).hasAttribute('aria-haspopup')).toBe(false);
    expect(nativeAction(row).getAttribute('aria-expanded')).toBe('false');
  });

  it('reads Collapse with the chevron up and aria-expanded true when open', async () => {
    const { row } = await mount({ open: true });
    expect(action(row).textContent?.trim()).toBe('Collapse');
    expect(action(row).iconEnd).toBe('chevron-up');
    expect(nativeAction(row).getAttribute('aria-expanded')).toBe('true');
  });

  it('controls the open area, given as an element to the native button', async () => {
    const { row } = await mount();
    const area = part(row, '.open-area');
    expect(action(row).controls).toBe(area);
    const native = nativeAction(row) as HTMLButtonElement & { ariaControlsElements: readonly Element[] | null };
    expect(native.ariaControlsElements).toEqual([area]);
  });

  it('gives the row label as the description of the action, and keeps the visible text as its name', async () => {
    const { row } = await mount();
    expect(action(row).description).toBe(LABEL);
    const native = nativeAction(row);
    const describedBy = native.getAttribute('aria-describedby');
    expect(describedBy).toBeTruthy();
    expect(action(row).shadowRoot?.getElementById(describedBy as string)?.textContent?.trim()).toBe(LABEL);
    expect(native.getAttribute('aria-label')).toBeNull();
    expect(native.textContent?.includes('Change') || action(row).textContent?.includes('Change')).toBe(true);
  });

  it('is 36 px high by default and 44 px high in the large size, never compact (DP-SR5)', async () => {
    const normal = await mount();
    expect(box(action(normal.row)).height).toBeCloseTo(token('--nph-control-height-default'), 0);
    expect(action(normal.row).getAttribute('size')).toBe('default');
    const large = await mount({ size: 'large' });
    expect(box(action(large.row)).height).toBeCloseTo(token('--nph-control-height-large'), 0);
    expect(action(large.row).getAttribute('size')).toBe('large');
  });

  it('has no action, and never a disabled button, when the person cannot change the value', async () => {
    const { row } = await mount({ action: '', open: true });
    expect(row.shadowRoot?.querySelector('nph-button, button')).toBeNull();
    expect(row.shadowRoot?.querySelector('.open-area')).toBeNull();
    expect(row.shadowRoot?.querySelector('[disabled], [aria-disabled]')).toBeNull();
    expect(box(row.querySelector('#field') as HTMLElement).height).toBe(0);
    expect(part(row, '.label').textContent?.trim()).toBe(LABEL);
  });

  it('takes the Tab stop once per row: the label and the value take no focus', async () => {
    const { row } = await mount({ editor: false });
    const before = document.createElement('button');
    before.textContent = 'Before';
    document.body.prepend(before);
    before.focus();
    await userEvent.tab();
    expect(row.shadowRoot?.activeElement).toBe(action(row));
    await userEvent.tab();
    expect(document.activeElement).not.toBe(row);
  });
});

describe('opening, collapsing and the focus', () => {
  function listen(row: NphSummaryRowWithAction): NphSummaryRowToggleDetail[] {
    const seen: NphSummaryRowToggleDetail[] = [];
    row.addEventListener('nph-summary-row-toggle', (event) => seen.push((event as CustomEvent<NphSummaryRowToggleDetail>).detail));
    return seen;
  }

  it('opens and collapses with a click, and the event says so, bubbling out of the shadow root', async () => {
    const { row, frame } = await mount();
    const seen: NphSummaryRowToggleDetail[] = [];
    frame.addEventListener('nph-summary-row-toggle', (event) => seen.push((event as CustomEvent<NphSummaryRowToggleDetail>).detail));
    await userEvent.click(action(row));
    await settled(row);
    expect(row.open).toBe(true);
    expect(row.hasAttribute('open')).toBe(true);
    await userEvent.click(action(row));
    await settled(row);
    expect(row.open).toBe(false);
    expect(seen).toEqual([{ open: true }, { open: false }]);
  });

  it('opens and collapses with Enter and with Space, as the APG disclosure pattern asks', async () => {
    const { row } = await mount();
    row.focusAction();
    await userEvent.keyboard('{Enter}');
    await settled(row);
    expect(row.open).toBe(true);
    await userEvent.keyboard(' ');
    await settled(row);
    expect(row.open).toBe(false);
  });

  it('fires no event when the page sets open from code', async () => {
    const { row } = await mount();
    const seen = listen(row);
    row.open = true;
    await settled(row);
    row.open = false;
    await settled(row);
    expect(seen).toEqual([]);
  });

  it('keeps the focus on the action when it opens and when it collapses', async () => {
    const { row } = await mount();
    await userEvent.click(action(row));
    await settled(row);
    expect(row.shadowRoot?.activeElement).toBe(action(row));
    await userEvent.click(action(row));
    await settled(row);
    expect(row.shadowRoot?.activeElement).toBe(action(row));
  });

  it('does not collapse with Esc, with a click outside or with a click on the card', async () => {
    const { row } = await mount({ open: true });
    const seen = listen(row);
    row.focusAction();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(document.body);
    await userEvent.click(part(row, '.row'));
    await settled(row);
    expect(row.open).toBe(true);
    expect(seen).toEqual([]);
  });

  it('shows the editor only while open, below the divider, and hides it from the Tab order and the layout when closed', async () => {
    const { row } = await mount();
    const area = part(row, '.open-area');
    expect(area.hidden).toBe(true);
    expect(box(area).height).toBe(0);
    expect(box(row.querySelector('#input') as HTMLElement).height).toBe(0);
    row.open = true;
    await settled(row);
    expect(area.hidden).toBe(false);
    expect(box(row.querySelector('#input') as HTMLElement).height).toBeGreaterThan(0);
    expect(box(part(row, 'nph-separator')).height).toBeCloseTo(token('--nph-border-width'), 0);
  });

  it('pushes down what comes after it and covers nothing', async () => {
    const { row, frame } = await mount();
    const after = document.createElement('p');
    after.style.margin = '0';
    after.textContent = 'After';
    frame.append(after);
    const closed = box(after).top;
    expect(closed).toBeCloseTo(box(row).bottom, 0);
    row.open = true;
    await settled(row);
    expect(box(after).top).toBeGreaterThan(closed + 50);
    expect(box(after).top).toBeCloseTo(box(row).bottom, 0);
    const style = getComputedStyle(row);
    expect(style.marginTop).toBe('0px');
    expect(style.marginBottom).toBe('0px');
  });

  it('goes through the action, the field, Cancel and the save action in Tab, and back with Shift+Tab', async () => {
    const { row } = await mount({ open: true });
    row.focusAction();
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('input');
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('cancel');
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('save');
    await userEvent.tab({ shift: true });
    expect(document.activeElement?.id).toBe('cancel');
    expect(row.shadowRoot?.activeElement ?? null).toBeNull();
  });

  it('does not trap the focus: Tab leaves the row after the save action', async () => {
    const { row } = await mount({ open: true });
    const after = document.createElement('button');
    after.id = 'after';
    document.body.append(after);
    (row.querySelector('#save') as HTMLElement).focus();
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('after');
  });

  it('puts the focus back on the action after Cancel', async () => {
    const { row } = await mount({ open: true });
    await userEvent.click(row.querySelector('#cancel') as HTMLElement);
    await settled(row);
    expect(row.open).toBe(false);
    expect(row.shadowRoot?.activeElement).toBe(action(row));
  });

  it('puts the focus back on the action after a successful save', async () => {
    const { row } = await mount({ open: true });
    (row.querySelector('#input') as HTMLElement).focus();
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement?.id).toBe('save');
    await userEvent.keyboard('{Enter}');
    await settled(row);
    expect(row.open).toBe(false);
    expect(row.shadowRoot?.activeElement).toBe(action(row));
  });

  it('puts the focus back on the action when the focus was in the editor and the page closes the row', async () => {
    const { row } = await mount({ open: true });
    (row.querySelector('#input') as HTMLElement).focus();
    row.open = false;
    await settled(row);
    expect(row.shadowRoot?.activeElement).toBe(action(row));
  });

  it('stays open, and keeps the focus where it was, when the save fails and the page does not close the row', async () => {
    const { row } = await mount({ open: true, closeOnSave: false });
    await userEvent.click(row.querySelector('#save') as HTMLElement);
    await settled(row);
    expect(row.open).toBe(true);
    expect(box(row.querySelector('#input') as HTMLElement).height).toBeGreaterThan(0);
    expect(document.activeElement?.id).toBe('save');
  });

  it('does not take the focus when the row closes with the focus elsewhere', async () => {
    const { row } = await mount({ open: true });
    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    elsewhere.focus();
    row.open = false;
    await settled(row);
    expect(document.activeElement).toBe(elsewhere);
  });

  it('keeps more than one row open at the same time, each by itself', async () => {
    const first = await mount();
    const second = await mount();
    await userEvent.click(action(first.row));
    await userEvent.click(action(second.row));
    await settled(first.row);
    expect(first.row.open).toBe(true);
    expect(second.row.open).toBe(true);
  });
});

describe('the open area', () => {
  it('puts card/padding between the line, the divider, the editor and the actions', async () => {
    const { row } = await mount({ open: true });
    const gap = token('--nph-card-padding');
    const line = box(part(row, '.line'));
    const divider = box(part(row, 'nph-separator'));
    const editor = box(part(row, '.editor'));
    const actions = box(part(row, '.actions'));
    expect(divider.top - line.bottom).toBeCloseTo(gap, 0);
    expect(editor.top - divider.bottom).toBeCloseTo(gap, 0);
    expect(actions.top - editor.bottom).toBeCloseTo(gap, 0);
  });

  it('puts Cancel before the save action, at the end, with space/inline between them', async () => {
    const { row } = await mount({ open: true });
    const cancel = box(row.querySelector('#cancel') as HTMLElement);
    const save = box(row.querySelector('#save') as HTMLElement);
    const area = box(part(row, '.open-area'));
    expect(cancel.right).toBeLessThan(save.left);
    expect(save.left - cancel.right).toBeCloseTo(token('--nph-space-inline'), 0);
    expect(save.right).toBeCloseTo(area.right, 0);
  });

  it('wraps the editor and the actions inside the card at 320 px, with the large buttons', async () => {
    const { row } = await mount({ width: 320, open: true, size: 'large', label: LONG_LABEL, value: LONG_VALUE });
    const card = box(part(row, '.row'));
    for (const id of ['cancel', 'save', 'input']) {
      const rect = box(row.querySelector(`#${id}`) as HTMLElement);
      expect(rect.right, id).toBeLessThanOrEqual(card.right + 1);
      expect(rect.left, id).toBeGreaterThanOrEqual(card.left - 1);
    }
    expect(part(row, '.row').scrollWidth).toBeLessThanOrEqual(part(row, '.row').clientWidth + 1);
  });

  it('draws no space for a part with nothing in its slot', async () => {
    const { row } = await mount({ open: true, editor: false });
    expect(box(part(row, '.editor')).height).toBe(0);
    expect(box(part(row, '.actions')).height).toBe(0);
    expect(box(part(row, '.open-area')).height).toBeCloseTo(box(part(row, 'nph-separator')).height, 0);
  });

  it('lets the editor take the width of the open area', async () => {
    const { row } = await mount({ open: true });
    expect(box(row.querySelector('#field') as HTMLElement).width).toBeCloseTo(box(part(row, '.editor')).width, 0);
  });
});

describe('loading', () => {
  it('puts the action in loading: aria-busy and aria-disabled, still focusable, and a click changes nothing', async () => {
    const { row } = await mount({ actionLoading: true });
    expect(action(row).hasAttribute('loading')).toBe(true);
    const native = nativeAction(row);
    expect(native.getAttribute('aria-busy')).toBe('true');
    expect(native.getAttribute('aria-disabled')).toBe('true');
    expect(native.disabled).toBe(false);
    row.focusAction();
    expect(row.shadowRoot?.activeElement).toBe(action(row));
    await userEvent.click(action(row));
    await settled(row);
    expect(row.open).toBe(false);
  });

  it('shows no chevron while the action loads', async () => {
    const { row } = await mount({ actionLoading: true });
    expect(action(row).shadowRoot?.querySelectorAll('nph-icon').length).toBe(0);
    expect(action(row).shadowRoot?.querySelector('nph-spinner')).not.toBeNull();
  });

  it('shows a skeleton in place of the value, keeps the label real, and marks the container busy', async () => {
    const { row } = await mount({ valueLoading: true });
    const skeleton = part(row, '.value nph-skeleton');
    expect(skeleton.getAttribute('shape')).toBe('line');
    expect(part(row, '.row').getAttribute('aria-busy')).toBe('true');
    expect(part(row, '.label').textContent?.trim()).toBe(LABEL);
    expect(part(row, '.value').textContent?.trim()).toBe('');
    expect(box(action(row)).height).toBeGreaterThan(0);
  });

  it('does not move the row when the value arrives: the skeleton box takes the line of text/body-md', async () => {
    const { row } = await mount({ valueLoading: true });
    const loading = box(part(row, '.row')).height;
    row.valueLoading = false;
    await settled(row);
    expect(box(part(row, '.row')).height).toBeCloseTo(loading, 0);
    expect(part(row, '.row').hasAttribute('aria-busy')).toBe(false);
  });

  it('puts the save action in loading by the page: the block adds nothing to it', async () => {
    const { row } = await mount({ open: true });
    const save = row.querySelector('#save') as NphButton;
    save.loading = true;
    await settled(row);
    const native = save.shadowRoot?.querySelector('button') as HTMLButtonElement;
    expect(native.getAttribute('aria-busy')).toBe('true');
    expect(native.disabled).toBe(false);
    expect(warnings.mock.calls.length).toBe(0);
  });
});

describe('the width rule (DP-SR3)', () => {
  it('puts the action below the value under 600 px of the row and beside it from 600 px', async () => {
    const narrow = await mount({ width: 599 });
    const narrowAction = box(action(narrow.row));
    expect(narrowAction.top).toBeGreaterThanOrEqual(box(part(narrow.row, '.value')).bottom - 1);
    expect(narrowAction.left).toBeLessThan(box(part(narrow.row, '.value')).right);

    const wide = await mount({ width: 600 });
    const wideAction = box(action(wide.row));
    expect(wideAction.top).toBeLessThan(box(part(wide.row, '.value')).bottom);
    expect(wideAction.left).toBeGreaterThanOrEqual(box(part(wide.row, '.text')).right - 1);
    const card = box(part(wide.row, '.row'));
    expect(wideAction.right).toBeCloseTo(card.right - token('--nph-card-padding') - token('--nph-border-width'), 0);
  });

  it('centers the action on the height of the row beside the text', async () => {
    const { row } = await mount();
    const line = box(part(row, '.line'));
    const button = box(action(row));
    expect(button.top + button.height / 2).toBeCloseTo(line.top + line.height / 2, 0);
  });

  it('under 600 px starts the action where the text starts, below the value, with the icon before them', async () => {
    const { row } = await mount({ width: 480 });
    expect(box(action(row)).left).toBeCloseTo(box(part(row, '.text')).left, 0);
    expect(box(part(row, 'nph-icon.icon')).right).toBeLessThanOrEqual(box(part(row, '.text')).left);
  });

  it('reads the width of the row and not of the window: a 600 px row in a narrow column breaks, a wide one does not', async () => {
    const a = await mount({ width: 520 });
    const b = await mount({ width: 720 });
    expect(box(action(a.row)).top).toBeGreaterThanOrEqual(box(part(a.row, '.value')).bottom - 1);
    expect(box(action(b.row)).top).toBeLessThan(box(part(b.row, '.value')).bottom);
  });

  it('creates no breakpoint of the window: the only written width is the container query of 600 px', () => {
    const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(/@media/);
    expect([...css.matchAll(/@container\s*\(([^)]*)\)/g)].map((match) => match[1])).toEqual(['min-width: 37.5rem']);
  });
});

describe('the side by side layout', () => {
  it('puts the label, the value and the action in columns from 600 px', async () => {
    const { row } = await mount({ layout: 'side-by-side', width: WIDE });
    const label = box(part(row, '.label'));
    const value = box(part(row, '.value'));
    const button = box(action(row));
    expect(label.right).toBeLessThanOrEqual(value.left + 1);
    expect(value.right).toBeLessThanOrEqual(button.left + 1);
    expect(label.top).toBeCloseTo(value.top, 0);
  });

  it('is shorter than the stacked row, with the label and the value on one line', async () => {
    const stacked = await mount();
    const side = await mount({ layout: 'side-by-side' });
    expect(box(side.row).height).toBeLessThanOrEqual(box(stacked.row).height);
  });

  it('falls back to the stacked layout under 600 px', async () => {
    const side = await mount({ layout: 'side-by-side', width: 480 });
    const stacked = await mount({ width: 480 });
    expect(box(part(side.row, '.value')).top).toBeGreaterThanOrEqual(box(part(side.row, '.label')).bottom - 1);
    expect(box(side.row).height).toBeCloseTo(box(stacked.row).height, 0);
  });

  it('opens below the row, with the same area as the stacked layout', async () => {
    const { row } = await mount({ layout: 'side-by-side', open: true });
    expect(box(part(row, 'nph-separator')).top).toBeGreaterThanOrEqual(box(part(row, '.line')).bottom);
    expect(action(row).textContent?.trim()).toBe('Collapse');
  });
});

describe('the container', () => {
  it.each(SCHEMES)('is the card background, the card outline, the card padding and the inset corner, in %s mode', async (scheme) => {
    document.documentElement.setAttribute('data-nph-color-scheme', scheme);
    const { row } = await mount();
    const style = getComputedStyle(part(row, '.row'));
    expect(style.backgroundColor).toBe(resolved('background-color', 'var(--nph-card-background)'));
    expect(style.borderTopColor).toBe(resolved('border-top-color', 'var(--nph-card-border)'));
    expect(style.borderTopStyle).toBe('solid');
    expect(Number.parseFloat(style.borderTopWidth)).toBe(token('--nph-border-width'));
    expect(Number.parseFloat(style.paddingTop)).toBe(token('--nph-card-padding'));
    expect(Number.parseFloat(style.paddingInlineStart)).toBe(token('--nph-card-padding'));
    expect(style.borderTopLeftRadius).toBe(`${token('--nph-radius-inset')}px`);
    expect(style.boxShadow).toBe('none');
  });

  it('takes the width of its column and the height of its content, with no outer margin', async () => {
    const { row } = await mount();
    expect(box(row).width).toBeCloseTo(WIDE, 0);
    expect(getComputedStyle(row).marginTop).toBe('0px');
    expect(getComputedStyle(row).marginInlineStart).toBe('0px');
  });

  it('puts space/inline-loose between the icon, the text and the action, and space/stack-tight between the label and the value', async () => {
    const { row } = await mount();
    expect(box(part(row, '.text')).left - box(part(row, 'nph-icon.icon')).right).toBeCloseTo(token('--nph-space-inline-loose'), 0);
    expect(box(part(row, '.value')).top - box(part(row, '.label')).bottom).toBeCloseTo(token('--nph-space-stack-tight'), 0);
  });

  it('stacks several rows in a column with the space the parent gives and no divider between them', async () => {
    const frame = document.createElement('div');
    frame.style.cssText = `display: flex; flex-direction: column; gap: var(--nph-space-stack-snug); inline-size: ${WIDE}px;`;
    const rows = [0, 1, 2].map((index) => {
      const element = document.createElement('nph-summary-row-with-action');
      element.setAttribute('label', `Setting ${index + 1}`);
      element.setAttribute('value', 'Value');
      element.setAttribute('action-text', 'Change');
      frame.append(element);
      return element;
    });
    document.body.append(frame);
    await Promise.all(rows.map((element) => settled(element)));
    expect(box(rows[1] as Element).top - box(rows[0] as Element).bottom).toBeCloseTo(token('--nph-space-stack-snug'), 0);
    expect(frame.querySelector('nph-separator')).toBeNull();
  });

  it('does not animate', async () => {
    const { row } = await mount({ open: true });
    expect(part(row, '.row').getAnimations({ subtree: true }).length).toBe(0);
    const style = getComputedStyle(part(row, '.row'));
    expect(style.transitionDuration.split(',').every((value) => Number.parseFloat(value) === 0)).toBe(true);
    expect(style.animationName).toBe('none');
  });
});

describe('contrast in every brand and mode', () => {
  const pairs = BRANDS.flatMap((brand) => SCHEMES.map((scheme) => [brand, scheme] as [string, string]));

  function scope(brand: string, scheme: string): HTMLElement {
    const element = document.createElement('div');
    element.setAttribute('data-nph-brand', brand);
    element.setAttribute('data-nph-color-scheme', scheme);
    document.body.append(element);
    return element;
  }

  it.each(pairs)('keeps 4.5:1 for the label, the value, the action and the error text on the card in %s, %s', (brand, scheme) => {
    const element = scope(brand, scheme);
    const card = resolved('color', 'var(--nph-card-background)', element);
    for (const name of ['--nph-color-foreground', '--nph-button-secondary-foreground', '--nph-status-error-text']) {
      expect(contrast(resolved('color', `var(${name})`, element), card), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(pairs)('keeps 3:1 for the focus border of the save action and of the action on the card in %s, %s (DP-SR14)', (brand, scheme) => {
    const element = scope(brand, scheme);
    const card = resolved('color', 'var(--nph-card-background)', element);
    expect(resolved('color', 'var(--nph-button-primary-focus-border)', element)).toBe(resolved('color', 'var(--nph-focus-border)', element));
    for (const name of ['--nph-button-primary-focus-border', '--nph-focus-border']) {
      expect(contrast(resolved('color', `var(${name})`, element), card), name).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only tokens that exist in the generated CSS, with no core and no theme token', () => {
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

  it('has no literal design value; the only quantities are box relations and the width of the container rule', () => {
    const withoutRule = cssWithoutComments.replace(/@container\s*\(min-width:\s*37\.5rem\)/, '').replaceAll('100%', '');
    expect(withoutRule).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(withoutRule).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(withoutRule).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(withoutRule).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });

  it('never binds color/accent: the hover of the action belongs to nph-button', () => {
    expect(cssWithoutComments).not.toContain('--nph-color-accent');
  });
});
