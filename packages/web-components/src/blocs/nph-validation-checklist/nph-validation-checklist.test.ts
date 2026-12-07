/**
 * Tests of `nph-validation-checklist`, the Validation checklist block (DSA-176), in a real browser (P21, item 5):
 * the rows, the wrap, the width of the container and the Tab order only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2248:12711`, annex `2248:12717`, component sets
 * `715:1140`, `716:1230` and `716:1162`), recorded as text in the evidence of the `figma-docs-accepted` gate of
 * DSA-176: the API and the invalid input; the informative list as a `ul` named by its title and described by its
 * subtitle (DP-VC10), with no focus stop and the icon hidden; the icon and the badge of each state, the badge only
 * in not met and not applicable; the fixed order; the empty list; the attestation through `nph-field` and
 * `nph-checkbox`, with `aria-invalid` on each box and on the group, the error phrase as the description of the
 * group, Tab through the boxes in the visual order with the title out of it, Space toggling and Enter doing
 * nothing; the width of the container (DP-VC4); long texts that wrap; no animation, no event and no control of
 * its own; and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-validation-checklist.css?raw';
import { NPH_VALIDATION_CHECKLIST_KINDS, NPH_VALIDATION_CHECKLIST_STATES, NphValidationChecklist } from './nph-validation-checklist';
import type { NphValidationChecklistItem } from './nph-validation-checklist';
import '../../components/nph-checkbox/nph-checkbox';
import '../../components/nph-field/nph-field';
beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 16px "Noto Sans"');
  await document.fonts.ready;
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});
const WIDE = 660;
const NARROW = 288;
const LONG =
  'This requirement has a long text that wraps to more than one line, so the person can read the whole result and nothing is cut at the edge of the container';
const ALL_STATES: NphValidationChecklistItem[] = [
  { state: 'met', text: 'Everyone signs at or above the minimum' },
  { state: 'not-met', text: 'One signer is below the minimum', badge: 'Not met' },
  { state: 'not-applicable', text: 'Witness signature is not required', badge: 'Not applicable' },
  { state: 'pending', text: 'Certificate check pending' },
];
interface StatusOptions {
  width?: number;
  heading?: string;
  subtitle?: string;
  items?: NphValidationChecklistItem[];
  emptyText?: string;
}
interface Setup {
  frame: HTMLElement;
  block: NphValidationChecklist;
}
async function mountStatus({ width = WIDE, heading = 'Signature level', subtitle = 'Service agreement', items = ALL_STATES, emptyText = 'No items to show.' }: StatusOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const block = document.createElement('nph-validation-checklist');
  block.setAttribute('heading', heading);
  if (subtitle !== '') block.setAttribute('subtitle', subtitle);
  block.setAttribute('empty-text', emptyText);
  block.items = items;
  frame.append(block);
  document.body.append(frame);
  await settled(block);
  return { frame, block };
}
interface AttestationOptions {
  width?: number;
  label?: string;
  required?: boolean;
  help?: string;
  error?: string;
  texts?: string[];
}
async function mountAttestation({
  width = 420,
  label = 'Review checklist',
  required = false,
  help = '',
  error = '',
  texts = ['I read the full text', 'The variables match', 'The clauses were reviewed'],
}: AttestationOptions = {}): Promise<Setup & { field: HTMLElement; boxes: HTMLElement[] }> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const before = document.createElement('button');
  before.id = 'before';
  before.textContent = 'Before';
  const block = document.createElement('nph-validation-checklist');
  block.setAttribute('kind', 'attestation');
  const field = document.createElement('nph-field');
  field.setAttribute('label', label);
  if (required) field.setAttribute('required', '');
  if (help !== '') field.setAttribute('help', help);
  if (error !== '') field.setAttribute('error', error);
  const boxes = texts.map((text, index) => {
    const checkbox = document.createElement('nph-checkbox');
    checkbox.id = `box-${index}`;
    checkbox.setAttribute('text', text);
    if (index < texts.length - 1) checkbox.setAttribute('checked', '');
    field.append(checkbox);
    return checkbox;
  });
  block.append(field);
  const after = document.createElement('button');
  after.id = 'after';
  after.textContent = 'After';
  frame.append(before, block, after);
  document.body.append(frame);
  await settled(block);
  return { frame, block, field, boxes };
}
async function settled(block: NphValidationChecklist): Promise<void> {
  await block.updateComplete;
  await Promise.all(
    [...block.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-field, nph-checkbox')].map((el) => el.updateComplete),
  );
  await Promise.all(
    [...(block.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-icon, nph-badge') ?? [])].map((el) => el.updateComplete),
  );
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}
function root(block: NphValidationChecklist): ShadowRoot {
  if (block.shadowRoot === null) throw new Error('no shadow root');
  return block.shadowRoot;
}
function list(block: NphValidationChecklist): HTMLElement {
  const element = root(block).querySelector<HTMLElement>('ul');
  if (element === null) throw new Error('no list in the shadow root');
  return element;
}
function rows(block: NphValidationChecklist): HTMLElement[] {
  return [...root(block).querySelectorAll<HTMLElement>('li')];
}
function box(element: Element): DOMRect {
  return element.getBoundingClientRect();
}
function nativeInput(checkbox: Element): HTMLInputElement {
  const input = checkbox.shadowRoot?.querySelector<HTMLInputElement>('input');
  if (input === null || input === undefined) throw new Error('no input in the checkbox');
  return input;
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
describe('API and invalid input', () => {
  it('defaults to the informative list and declares both roles and the four states', () => {
    expect(NPH_VALIDATION_CHECKLIST_KINDS).toEqual(['status', 'attestation']);
    expect(NPH_VALIDATION_CHECKLIST_STATES).toEqual(['met', 'not-met', 'not-applicable', 'pending']);
    expect(new NphValidationChecklist().kind).toBe('status');
  });
  it('draws nothing for an unknown kind and reports it once in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const block = document.createElement('nph-validation-checklist');
    block.setAttribute('kind', 'wizard');
    block.setAttribute('heading', 'Title');
    block.items = ALL_STATES;
    document.body.append(block);
    await settled(block);
    expect(root(block).querySelector('ul')).toBeNull();
    expect(root(block).querySelector('.title')).toBeNull();
    expect(error).toHaveBeenCalledTimes(1);
    expect(String(error.mock.calls[0]?.[0])).toContain('[nph-validation-checklist]');
  });
  it('skips an item with an unknown state or no text and reports it once', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { block } = await mountStatus({
      items: [
        { state: 'met', text: 'Valid' },
        { state: 'broken' as never, text: 'Unknown state' },
        { state: 'met', text: '  ' },
        null as never,
      ],
    });
    expect(rows(block).map((row) => row.textContent?.trim())).toEqual(['Valid']);
    expect(error).toHaveBeenCalledTimes(1);
  });
  it('draws no badge for a not-met item with no badge text and warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { block } = await mountStatus({ items: [{ state: 'not-met', text: 'Missing the word' }] });
    expect(root(block).querySelector('nph-badge')).toBeNull();
    expect(rows(block).length).toBe(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it('treats items that are not an array as empty', async () => {
    const { block } = await mountStatus({ items: null as never });
    expect(root(block).querySelector('ul')).toBeNull();
    expect(root(block).querySelector('.empty')?.textContent?.trim()).toBe('No items to show.');
  });
  it('warns once when the attestation has no nph-field', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const block = document.createElement('nph-validation-checklist');
    block.setAttribute('kind', 'attestation');
    const loose = document.createElement('nph-checkbox');
    loose.setAttribute('text', 'Loose box');
    block.append(loose);
    document.body.append(block);
    await settled(block);
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('nph-field');
  });
});
describe('the informative status list', () => {
  it('is a list named by the title and described by the subtitle, with a row for each item', async () => {
    const { block } = await mountStatus();
    const element = list(block);
    expect(element.getAttribute('role')).toBe('list');
    const title = root(block).querySelector<HTMLElement>('.title');
    const subtitle = root(block).querySelector<HTMLElement>('.subtitle');
    expect(title?.id).toBe('title');
    expect(subtitle?.id).toBe('subtitle');
    expect(element.getAttribute('aria-labelledby')).toBe('title');
    expect(element.getAttribute('aria-describedby')).toBe('subtitle');
    expect(title?.textContent?.trim()).toBe('Signature level');
    expect(subtitle?.textContent?.trim()).toBe('Service agreement');
    expect(rows(block).length).toBe(4);
  });
  it('leaves the description out when there is no subtitle', async () => {
    const { block } = await mountStatus({ subtitle: '' });
    expect(root(block).querySelector('.subtitle')).toBeNull();
    expect(list(block).hasAttribute('aria-describedby')).toBe(false);
    expect(list(block).getAttribute('aria-labelledby')).toBe('title');
  });
  it('has no focus stop: nothing inside is focusable and Tab goes past it', async () => {
    const { block } = await mountStatus();
    const focusable = root(block).querySelectorAll('a[href], button, input, select, textarea, [tabindex]');
    expect(focusable.length).toBe(0);
    const before = document.createElement('button');
    const after = document.createElement('button');
    block.before(before);
    block.after(after);
    before.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(after);
  });
  it('hides the icon of each row from assistive technology and lets the text give the result', async () => {
    const { block } = await mountStatus();
    for (const row of rows(block)) {
      const icon = row.querySelector('nph-icon');
      expect(icon?.getAttribute('aria-hidden')).toBe('true');
      expect(row.querySelector('.row__text')?.textContent?.trim()).not.toBe('');
    }
  });
  it('draws the icon of its state: check, xmark, minus and clock, light, size sm', async () => {
    const { block } = await mountStatus();
    const names = rows(block).map((row) => row.querySelector('nph-icon')?.getAttribute('name'));
    expect(names).toEqual(['circle-check', 'circle-xmark', 'minus', 'clock']);
    for (const row of rows(block)) {
      const icon = row.querySelector('nph-icon');
      expect(icon?.getAttribute('size')).toBe('sm');
      expect(icon?.hasAttribute('style')).toBe(false);
    }
  });
  it('draws the badge only in not met (danger, light) and not applicable (secondary, light)', async () => {
    const { block } = await mountStatus();
    const badges = rows(block).map((row) => row.querySelector('nph-badge'));
    expect(badges[0]).toBeNull();
    expect(badges[3]).toBeNull();
    expect(badges[1]?.getAttribute('severity')).toBe('danger');
    expect(badges[1]?.getAttribute('emphasis')).toBe('light');
    expect(badges[1]?.getAttribute('text')).toBe('Not met');
    expect(badges[2]?.getAttribute('severity')).toBe('secondary');
    expect(badges[2]?.getAttribute('emphasis')).toBe('light');
    expect(badges[2]?.getAttribute('text')).toBe('Not applicable');
  });
  it('ignores a badge text given to a met or pending row', async () => {
    const { block } = await mountStatus({
      items: [
        { state: 'met', text: 'Met', badge: 'Never shown' },
        { state: 'pending', text: 'Pending', badge: 'Never shown' },
      ],
    });
    expect(root(block).querySelectorAll('nph-badge').length).toBe(0);
  });
  it('keeps the order given and never reorders by state', async () => {
    const items: NphValidationChecklistItem[] = [
      { state: 'not-met', text: 'First', badge: 'Not met' },
      { state: 'met', text: 'Second' },
      { state: 'not-met', text: 'Third', badge: 'Not met' },
      { state: 'met', text: 'Fourth' },
    ];
    const { block } = await mountStatus({ items });
    expect(rows(block).map((row) => row.querySelector('.row__text')?.textContent?.trim())).toEqual(['First', 'Second', 'Third', 'Fourth']);
    const tops = rows(block).map((row) => box(row).top);
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
    block.items = [...items].reverse();
    await settled(block);
    expect(rows(block).map((row) => row.querySelector('.row__text')?.textContent?.trim())).toEqual(['Fourth', 'Third', 'Second', 'First']);
  });
  it('says there are no items under the title and the subtitle, with no list', async () => {
    const { block } = await mountStatus({ items: [] });
    expect(root(block).querySelector('ul')).toBeNull();
    expect(root(block).querySelector('.title')?.textContent?.trim()).toBe('Signature level');
    expect(root(block).querySelector('.subtitle')?.textContent?.trim()).toBe('Service agreement');
    const empty = root(block).querySelector<HTMLElement>('.empty');
    expect(empty?.textContent?.trim()).toBe('No items to show.');
    expect(box(empty as HTMLElement).top).toBeGreaterThan(box(root(block).querySelector('.subtitle') as HTMLElement).bottom - 1);
  });
  it('draws nothing under the title when the list is empty and has no phrase', async () => {
    const { block } = await mountStatus({ items: [], emptyText: '' });
    expect(root(block).querySelector('.empty')).toBeNull();
    expect(root(block).querySelector('.title')).not.toBeNull();
  });
  it('lays out icon, text and badge in this order, space/inline apart, centered on the first line', async () => {
    const { block } = await mountStatus();
    const row = rows(block)[1] as HTMLElement;
    const icon = box(row.querySelector('.row__icon') as HTMLElement);
    const text = box(row.querySelector('.row__text') as HTMLElement);
    const badge = box(row.querySelector('.row__badge') as HTMLElement);
    expect(icon.right).toBeLessThan(text.left + 1);
    expect(text.right).toBeLessThan(badge.left + 1);
    expect(text.left - icon.right).toBeCloseTo(token('--nph-space-inline'), 0);
    expect(badge.left - text.right).toBeCloseTo(token('--nph-space-inline'), 0);
    const line = token('--nph-text-body-md-line-height');
    expect(icon.height).toBeCloseTo(line, 0);
    expect(badge.height).toBeCloseTo(line, 0);
  });
  it('puts the same gap between rows and between the title group and the list', async () => {
    const { block } = await mountStatus();
    const gap = token('--nph-space-stack');
    const [first, second] = rows(block) as [HTMLElement, HTMLElement];
    expect(box(second).top - box(first).bottom).toBeCloseTo(gap, 0);
    expect(box(list(block)).top - box(root(block).querySelector('.header') as HTMLElement).bottom).toBeCloseTo(gap, 0);
    const title = box(root(block).querySelector('.title') as HTMLElement);
    const subtitle = box(root(block).querySelector('.subtitle') as HTMLElement);
    expect(subtitle.top - title.bottom).toBeCloseTo(token('--nph-space-stack-tight'), 0);
  });
  it('reads the text roles of the title, the subtitle and the rows', async () => {
    const { block } = await mountStatus();
    const title = getComputedStyle(root(block).querySelector('.title') as HTMLElement);
    const subtitle = getComputedStyle(root(block).querySelector('.subtitle') as HTMLElement);
    const text = getComputedStyle(root(block).querySelector('.row__text') as HTMLElement);
    expect(Number.parseFloat(title.fontSize)).toBeCloseTo(token('--nph-text-heading-sm-font-size'), 1);
    expect(title.fontWeight).toBe('600');
    expect(Number.parseFloat(subtitle.fontSize)).toBeCloseTo(token('--nph-text-caption-font-size'), 1);
    expect(Number.parseFloat(text.fontSize)).toBeCloseTo(token('--nph-text-body-md-font-size'), 1);
    expect(text.fontWeight).toBe('400');
    expect(subtitle.color).not.toBe(title.color);
  });
  it('takes the width of its container, with no card and no outline', async () => {
    for (const width of [WIDE, 400, NARROW]) {
      const { block, frame } = await mountStatus({ width });
      expect(box(block).width).toBeCloseTo(width, 0);
      const style = getComputedStyle(block);
      expect(style.borderTopWidth).toBe('0px');
      expect(style.boxShadow).toBe('none');
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      frame.remove();
    }
  });
  it('wraps a long text next to the badge without cutting it, and keeps the badge on one line', async () => {
    const { block } = await mountStatus({ width: NARROW, items: [{ state: 'not-met', text: LONG, badge: 'Not met' }] });
    const row = rows(block)[0] as HTMLElement;
    const text = row.querySelector('.row__text') as HTMLElement;
    const badge = row.querySelector('.row__badge') as HTMLElement;
    const line = token('--nph-text-body-md-line-height');
    expect(box(text).height).toBeGreaterThan(line * 2 - 1);
    expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth + 1);
    expect(getComputedStyle(text).textOverflow).toBe('clip');
    expect(box(badge).height).toBeLessThan(line + 1);
    expect(box(row).right).toBeLessThanOrEqual(box(block).right + 1);
    expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth + 1);
  });
  it('sits the icon at the top of a row whose text wraps', async () => {
    const { block } = await mountStatus({ width: NARROW, items: [{ state: 'met', text: LONG }] });
    const row = rows(block)[0] as HTMLElement;
    const icon = box(row.querySelector('.row__icon') as HTMLElement);
    expect(icon.top).toBeCloseTo(box(row).top, 0);
    expect(icon.height).toBeCloseTo(token('--nph-text-body-md-line-height'), 0);
  });
  it('wraps a long title and a long subtitle at 288 px, nothing cut', async () => {
    const { block } = await mountStatus({ width: NARROW, heading: LONG, subtitle: LONG });
    for (const part of ['.title', '.subtitle'] as const) {
      const element = root(block).querySelector<HTMLElement>(part) as HTMLElement;
      expect(element.scrollWidth).toBeLessThanOrEqual(element.clientWidth + 1);
    }
    expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth + 1);
  });
  it('shows seven items with no counter, no scroll of its own and no control', async () => {
    const items = Array.from({ length: 7 }, (_unused, index): NphValidationChecklistItem => ({ state: 'met', text: `Requirement ${index + 1}` }));
    const { block } = await mountStatus({ items });
    expect(rows(block).length).toBe(7);
    const style = getComputedStyle(list(block));
    expect(style.overflowY).toBe('visible');
    expect(root(block).querySelectorAll('button, input, nph-button, nph-progress').length).toBe(0);
  });
  it('follows the color scheme through the tokens, in light and dark', async () => {
    const { block } = await mountStatus();
    const light = getComputedStyle(root(block).querySelector('.row__text') as HTMLElement).color;
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    await settled(block);
    const dark = getComputedStyle(root(block).querySelector('.row__text') as HTMLElement).color;
    expect(light).not.toBe(dark);
  });
  it('ignores the default slot: a child of a list is not drawn', async () => {
    const { block } = await mountStatus();
    const stray = document.createElement('p');
    stray.textContent = 'Stray';
    block.append(stray);
    await settled(block);
    expect(root(block).querySelector('slot')).toBeNull();
    expect(box(stray).width).toBe(0);
  });
});
describe('the attestation', () => {
  it('keeps the nph-field the page writes and gives it the width of the container', async () => {
    const { block, field } = await mountAttestation({ width: 420 });
    expect(root(block).querySelector('ul')).toBeNull();
    expect(root(block).querySelector('slot')).not.toBeNull();
    expect(box(block).width).toBeCloseTo(420, 0);
    expect(box(field).width).toBeCloseTo(420, 0);
  });
  it('names the group by the label of the field and checks the boxes the page gives', async () => {
    const { field, boxes } = await mountAttestation({ required: true });
    const group = field.shadowRoot?.querySelector<HTMLElement>('[role="group"]');
    expect(group?.getAttribute('aria-label')).toBe('Review checklist');
    expect(boxes.map((checkbox) => nativeInput(checkbox).checked)).toEqual([true, true, false]);
    expect((field.shadowRoot?.querySelector('nph-label') as (HTMLElement & { required: boolean }) | null)?.required).toBe(true);
  });
  it('describes the group by the help text, with no invalid state', async () => {
    const { field, boxes } = await mountAttestation({ help: 'Check each item.' });
    const group = field.shadowRoot?.querySelector<HTMLElement>('[role="group"]') as HTMLElement;
    expect(group.getAttribute('aria-describedby')).toBe('message');
    expect(field.shadowRoot?.querySelector('#message')?.textContent?.trim()).toBe('Check each item.');
    expect(group.hasAttribute('aria-invalid')).toBe(false);
    for (const checkbox of boxes) expect(nativeInput(checkbox).hasAttribute('aria-invalid')).toBe(false);
  });
  it('writes aria-invalid on each box and on the group in error, and the phrase is the description', async () => {
    const { field, boxes } = await mountAttestation({ required: true, error: 'Some items are unchecked.' });
    await Promise.all(boxes.map((checkbox) => (checkbox as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete));
    const group = field.shadowRoot?.querySelector<HTMLElement>('[role="group"]') as HTMLElement;
    expect(group.getAttribute('aria-invalid')).toBe('true');
    expect(group.getAttribute('aria-describedby')).toBe('message');
    expect(field.shadowRoot?.querySelector('#message')?.textContent?.trim()).toBe('Some items are unchecked.');
    for (const checkbox of boxes) expect(nativeInput(checkbox).getAttribute('aria-invalid')).toBe('true');
  });
  it('shows the error phrase in place of the help text, under the boxes', async () => {
    const { field, boxes } = await mountAttestation({ help: 'Check each item.', error: 'Some items are unchecked.' });
    const message = field.shadowRoot?.querySelector('#message') as HTMLElement;
    expect(message.textContent?.trim()).toBe('Some items are unchecked.');
    expect(field.shadowRoot?.textContent).not.toContain('Check each item.');
    expect(box(message).top).toBeGreaterThanOrEqual(box(boxes[boxes.length - 1] as HTMLElement).bottom - 1);
  });
  it('keeps the checked fill and changes only the border in error (DP-VC6)', async () => {
    const plain = await mountAttestation();
    const plainFill = getComputedStyle(plain.boxes[0]?.shadowRoot?.querySelector('.box') as HTMLElement).backgroundColor;
    plain.frame.remove();
    const failing = await mountAttestation({ error: 'Some items are unchecked.' });
    const failingBox = failing.boxes[0]?.shadowRoot?.querySelector('.box') as HTMLElement;
    expect(getComputedStyle(failingBox).backgroundColor).toBe(plainFill);
  });
  it('goes through the boxes with Tab in the visual order, the title out of it, and out of the block', async () => {
    const { frame, boxes } = await mountAttestation({ label: 'Review checklist', required: true });
    (frame.querySelector('#before') as HTMLElement).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(boxes[0]);
    await userEvent.tab();
    expect(document.activeElement).toBe(boxes[1]);
    await userEvent.tab();
    expect(document.activeElement).toBe(boxes[2]);
    await userEvent.tab();
    expect(document.activeElement).toBe(frame.querySelector('#after'));
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(boxes[2]);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(boxes[1]);
    const tops = boxes.map((checkbox) => box(checkbox).top);
    expect([...tops].sort((a, b) => a - b)).toEqual(tops);
  });
  it('toggles the focused box with Space and does nothing with Enter or the arrows', async () => {
    const { frame, boxes } = await mountAttestation();
    (frame.querySelector('#before') as HTMLElement).focus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(document.activeElement).toBe(boxes[2]);
    expect(nativeInput(boxes[2] as HTMLElement).checked).toBe(false);
    await userEvent.keyboard('{Enter}');
    expect(nativeInput(boxes[2] as HTMLElement).checked).toBe(false);
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(boxes[2]);
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(boxes[2]);
    await userEvent.keyboard(' ');
    expect(nativeInput(boxes[2] as HTMLElement).checked).toBe(true);
    await userEvent.keyboard(' ');
    expect(nativeInput(boxes[2] as HTMLElement).checked).toBe(false);
  });
  it('hears the change of each box in the page: the block fires no event of its own', async () => {
    const { block, boxes } = await mountAttestation();
    const own: string[] = [];
    for (const type of ['change', 'input', 'nph-validation-checklist-change']) {
      block.addEventListener(type, (event) => {
        if (event.target === block) own.push(type);
      });
    }
    const heard = vi.fn();
    boxes[2]?.addEventListener('change', heard);
    await userEvent.click(boxes[2] as HTMLElement);
    expect(heard).toHaveBeenCalledTimes(1);
    expect(nativeInput(boxes[2] as HTMLElement).checked).toBe(true);
    expect(own).toEqual([]);
  });
  it('toggles a box from a click on its text', async () => {
    const { boxes } = await mountAttestation();
    const text = boxes[2]?.shadowRoot?.querySelector('.text') as HTMLElement;
    await userEvent.click(text);
    expect(nativeInput(boxes[2] as HTMLElement).checked).toBe(true);
  });
  it('wraps a long box text and sits the box at the top, at 288 px, nothing cut', async () => {
    const { block, boxes } = await mountAttestation({ width: NARROW, label: LONG, required: true, texts: [LONG, LONG] });
    const first = boxes[0] as HTMLElement;
    const text = first.shadowRoot?.querySelector('.text') as HTMLElement;
    const target = first.shadowRoot?.querySelector('.target') as HTMLElement;
    expect(box(text).height).toBeGreaterThan(token('--nph-text-label-md-line-height') * 2 - 1);
    expect(box(target).top).toBeLessThanOrEqual(box(text).top + 1);
    expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth + 1);
    expect(box(first).right).toBeLessThanOrEqual(box(block).right + 1);
  });
});
describe('what the block does not have', () => {
  it('has no animation of its own, in either role', async () => {
    const status = await mountStatus();
    const element = root(status.block).querySelector('.group') as HTMLElement;
    const style = getComputedStyle(element);
    expect(style.transitionDuration.split(',').every((value) => Number.parseFloat(value) === 0)).toBe(true);
    expect(style.animationName).toBe('none');
    for (const row of rows(status.block)) {
      const rowStyle = getComputedStyle(row);
      expect(rowStyle.animationName).toBe('none');
      expect(rowStyle.transitionDuration.split(',').every((value) => Number.parseFloat(value) === 0)).toBe(true);
    }
    status.frame.remove();
    const attest = await mountAttestation();
    expect(getComputedStyle(root(attest.block).querySelector('.group') as HTMLElement).animationName).toBe('none');
  });
  it('sets no outer margin and pushes down what comes after it', async () => {
    const { block, frame } = await mountStatus();
    const after = document.createElement('p');
    after.style.margin = '0';
    frame.append(after);
    expect(box(after).top).toBeCloseTo(box(block).bottom, 0);
    const style = getComputedStyle(block);
    expect(style.marginTop).toBe('0px');
    expect(style.marginBottom).toBe('0px');
  });
  it('takes no focus in the list and exposes no landmark or live region', async () => {
    const { block } = await mountStatus();
    expect(block.tabIndex).toBe(-1);
    expect(root(block).querySelector('[role="status"], [role="alert"], [aria-live], nav, main, section')).toBeNull();
    block.focus();
    expect(document.activeElement).not.toBe(block);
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
  it('reads the tokens of the table of DSA-176', () => {
    for (const name of [
      '--nph-color-foreground',
      '--nph-color-muted-foreground',
      '--nph-space-inline',
      '--nph-space-stack',
      '--nph-space-stack-tight',
      '--nph-text-heading-sm-font-size',
      '--nph-text-body-md-font-size',
      '--nph-text-caption-font-size',
    ]) {
      expect(cssWithoutComments, name).toContain(name);
    }
  });
  it('declares no custom property of its own and never reads color/accent', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
    expect(cssWithoutComments).not.toContain('--nph-color-accent');
  });
  it('has no literal design value; the only quantities are box relations', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('100%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });
});
