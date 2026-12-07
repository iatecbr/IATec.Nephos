/**
 * Tests of `nph-document-upload`, the Document upload block (DSA-178), in a real browser (P21, item 5): the grid,
 * the container rule of 668 px, the Tab order and the focus after a change only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2249:19556`, annex `2249:19584`, COMPONENT_SET
 * `2060:614`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-178: the three slots in
 * their order, whatever the order the author wrote them in; `Name` and `Type` stacked and side by side by the width of
 * the block (DP-DU2) and the zone in the compact format or the default one by the same width; the tab order (the zone
 * button, each item, `Name`, `Type`) with the zone taking no focus; the focus after a removal and after Try again; the
 * reason of the zone shown once, with no error line of `nph-field` under it; the one live region of the zone, with no
 * announcement per percent; the size of the buttons, default or large and never compact; the composition inside the Form
 * section (DP-DU8); the contrast of the text and of the focus in every brand and mode; no animation; and the token
 * contract of the CSS, with `space/stack` and `space/inline` the only tokens the block sets.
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
import componentCss from './nph-document-upload.css?raw';
import { NphDocumentUpload } from './nph-document-upload';
import type { NphFileUpload, NphFileUploadEntry } from '../../components/nph-file-upload/nph-file-upload';
import type { NphFileUploadItem } from '../../components/nph-file-upload-item/nph-file-upload-item';
import '../../components/nph-field/nph-field';
import '../../components/nph-file-upload/nph-file-upload';
import '../../components/nph-input/nph-input';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../nph-form-section/nph-form-section';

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
const THRESHOLD = 668;

const TEXTS = {
  prompt: 'Drag and drop more files here',
  'button-text': 'Choose more files',
  'dragging-text': 'Drop to add the files',
  rule: 'PDF or Word, up to 25 MB. Word becomes PDF on upload.',
  'limit-text': 'Limit of 5 files reached',
  'limit-rule': 'Remove a file to send another.',
  'uploading-text': 'Uploading · {progress}%',
  'sent-text': 'Sent',
  'done-text': 'Upload complete, click to open',
  'retry-text': 'Try again',
  'remove-label': 'Remove {name}',
  'cancel-label': 'Cancel upload of {name}',
  'added-text': '{count} files added',
  'sent-announcement': '{name} sent',
  'error-announcement': 'Error: {name} not sent. {reason}',
  'removed-announcement': '{name} removed',
};

const FILES: NphFileUploadEntry[] = [
  { id: 'e', name: 'amendment.pdf', size: 800_000, status: 'error', reason: 'Network failure while uploading.' },
  { id: 'd', name: 'contract.pdf', size: 1_200_000, status: 'done', href: '/files/contract.pdf' },
];

interface MountOptions {
  width?: number;
  files?: NphFileUploadEntry[];
  size?: string;
  /** Write the children in the reverse order: the block keeps its own. */
  reversed?: boolean;
  /** Leave the file field out. */
  noFile?: boolean;
  fieldError?: string;
  disabled?: boolean;
  /** The block inside the Form section, whose width is the section width. */
  inSection?: boolean;
}

interface Setup {
  frame: HTMLElement;
  block: NphDocumentUpload;
  zone: NphFileUpload | null;
}

function fileField(files: NphFileUploadEntry[], size: string, fieldError: string, disabled: boolean): HTMLElement {
  const field = document.createElement('nph-field');
  field.id = 'file-field';
  field.slot = 'file';
  field.setAttribute('label', 'File');
  if (fieldError !== '') field.setAttribute('error', fieldError);
  field.toggleAttribute('disabled', disabled);
  const zone = document.createElement('nph-file-upload') as NphFileUpload;
  zone.id = 'zone';
  zone.setAttribute('format', 'compact');
  zone.setAttribute('size', size);
  for (const [name, value] of Object.entries(TEXTS)) zone.setAttribute(name, value);
  zone.files = files;
  zone.maxFiles = 5;
  field.append(zone);
  return field;
}

function nameField(): HTMLElement {
  const field = document.createElement('nph-field');
  field.id = 'name-field';
  field.slot = 'name';
  field.setAttribute('label', 'Document name');
  const input = document.createElement('nph-input');
  input.id = 'name';
  input.setAttribute('type', 'text');
  input.setAttribute('placeholder', 'Comes from the file name');
  field.append(input);
  return field;
}

function typeField(): HTMLElement {
  const field = document.createElement('nph-field');
  field.id = 'type-field';
  field.slot = 'type';
  field.setAttribute('label', 'Document type');
  const select = document.createElement('nph-select');
  select.id = 'type';
  select.setAttribute('placeholder', 'Select the type');
  for (const [value, label] of [
    ['contract', 'Contract'],
    ['amendment', 'Amendment'],
  ] as const) {
    const option = document.createElement('nph-option');
    option.setAttribute('value', value);
    option.textContent = label;
    select.append(option);
  }
  field.append(select);
  return field;
}

async function mount({
  width = WIDE,
  files = [],
  size = 'default',
  reversed = false,
  noFile = false,
  fieldError = '',
  disabled = false,
  inSection = false,
}: MountOptions = {}): Promise<Setup> {
  const frame = document.createElement('div');
  frame.style.inlineSize = `${width}px`;
  const block = document.createElement('nph-document-upload');
  const children = [...(noFile ? [] : [fileField(files, size, fieldError, disabled)]), nameField(), typeField()];
  block.append(...(reversed ? children.reverse() : children));
  if (inSection) {
    const section = document.createElement('nph-form-section');
    section.setAttribute('heading', 'Document');
    section.append(block);
    frame.append(section);
  } else {
    frame.append(block);
  }
  document.body.append(frame);
  await settled(block);
  return { frame, block, zone: block.querySelector<NphFileUpload>('#zone') };
}

async function settled(block: NphDocumentUpload): Promise<void> {
  await block.updateComplete;
  const pieces = [...block.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-field, nph-file-upload, nph-input, nph-select')];
  await Promise.all(pieces.map((element) => element.updateComplete));
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  for (const zone of block.querySelectorAll<NphFileUpload>('nph-file-upload')) {
    for (const inner of zone.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-icon, nph-button, nph-file-upload-item') ?? []) {
      await inner.updateComplete;
    }
  }
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

const box = (element: Element): DOMRect => element.getBoundingClientRect();
const byId = (block: NphDocumentUpload, id: string): HTMLElement => block.querySelector<HTMLElement>(`#${id}`) as HTMLElement;
const root = (zone: NphFileUpload): ShadowRoot => zone.shadowRoot as ShadowRoot;
const items = (zone: NphFileUpload): NphFileUploadItem[] => [...root(zone).querySelectorAll<NphFileUploadItem>('nph-file-upload-item')];
const choose = (zone: NphFileUpload): HTMLElement => root(zone).querySelector<HTMLElement>('.choose') as HTMLElement;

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
  it('defines nph-document-upload exactly once', () => {
    expect(customElements.get('nph-document-upload')).toBe(NphDocumentUpload);
  });

  it('has no property, no event and no ::part of its own, and writes nothing on the pieces', async () => {
    const { block, zone } = await mount({ files: FILES });
    expect(block.shadowRoot?.querySelector('[part]')).toBeNull();
    expect(block.getAttributeNames()).toEqual([]);
    expect(zone?.getAttribute('format')).toBe('compact');
    expect(byId(block, 'name').getAttribute('aria-label')).toBeNull();
  });

  it('declares three slots, in the order of the block: file, name and type', async () => {
    const { block } = await mount();
    const slots = [...(block.shadowRoot?.querySelectorAll('slot') ?? [])].map((slot) => slot.name);
    expect(slots).toEqual(['file', 'name', 'type']);
    expect(block.shadowRoot?.querySelector('slot:not([name])')).toBeNull();
  });

  it('warns once in development when the file field is missing, and renders anyway', async () => {
    const { block } = await mount({ noFile: true });
    expect(warnings.mock.calls.filter((call) => String(call[0]).includes('"file" slot is empty')).length).toBe(1);
    expect(box(byId(block, 'name-field')).height).toBeGreaterThan(0);
    expect(errors.mock.calls.length).toBe(0);
  });

  it('says nothing when the three fields are there', async () => {
    await mount({ files: FILES });
    expect(warnings.mock.calls.length).toBe(0);
    expect(errors.mock.calls.length).toBe(0);
  });

  it('draws no card, no title and no outline of its own: the Form section gives them (DP-DU8)', async () => {
    const { block } = await mount();
    const style = getComputedStyle(block);
    expect(style.display).toBe('block');
    expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(style.boxShadow).toBe('none');
    expect(style.borderTopWidth).toBe('0px');
    expect(style.paddingTop).toBe('0px');
    expect(style.marginTop).toBe('0px');
    expect(block.shadowRoot?.querySelector('[role="heading"], h1, h2, h3, nph-card')).toBeNull();
  });
});

describe('the order, whatever the order the author wrote', () => {
  it('stacks the file field, Name and Type in that order when narrow', async () => {
    const { block } = await mount({ width: 480 });
    const [file, name, type] = ['file-field', 'name-field', 'type-field'].map((id) => box(byId(block, id)));
    expect((file as DOMRect).bottom).toBeLessThanOrEqual((name as DOMRect).top);
    expect((name as DOMRect).bottom).toBeLessThanOrEqual((type as DOMRect).top);
  });

  it('keeps the same visual order when the children are written in reverse', async () => {
    const { block } = await mount({ width: 480, reversed: true });
    const [file, name, type] = ['file-field', 'name-field', 'type-field'].map((id) => box(byId(block, id)));
    expect((file as DOMRect).bottom).toBeLessThanOrEqual((name as DOMRect).top);
    expect((name as DOMRect).bottom).toBeLessThanOrEqual((type as DOMRect).top);
  });

  it('keeps the Tab order equal to the visual order when the children are written in reverse', async () => {
    const { block, zone } = await mount({ width: 480, reversed: true });
    const before = document.createElement('button');
    document.body.prepend(before);
    before.focus();
    await userEvent.tab();
    expect(root(zone as NphFileUpload).activeElement).toBe(choose(zone as NphFileUpload));
    await userEvent.tab();
    expect(document.activeElement).toBe(byId(block, 'name'));
    await userEvent.tab();
    expect(document.activeElement).toBe(byId(block, 'type'));
  });

  it('draws nothing for a child with no slot', async () => {
    const { block } = await mount();
    const stray = document.createElement('p');
    stray.textContent = 'Stray';
    block.append(stray);
    await settled(block);
    expect(box(stray).height).toBe(0);
  });
});

describe('Name and Type by the width of the block (DP-DU2)', () => {
  it.each([THRESHOLD, THRESHOLD + 1, WIDE])('puts Name and Type side by side, the same width and space/inline apart, at %s px', async (width) => {
    const { block } = await mount({ width });
    const name = box(byId(block, 'name-field'));
    const type = box(byId(block, 'type-field'));
    expect(type.left).toBeGreaterThan(name.right);
    expect(type.left - name.right).toBeCloseTo(token('--nph-space-inline'), 0);
    expect(name.top).toBeCloseTo(type.top, 0);
    expect(name.width).toBeCloseTo(type.width, 0);
    expect(name.width * 2 + token('--nph-space-inline')).toBeCloseTo(width, 0);
  });

  it.each([THRESHOLD - 1, 480, 320])('stacks Name and Type, each at the width of the block, at %s px', async (width) => {
    const { block } = await mount({ width });
    const name = box(byId(block, 'name-field'));
    const type = box(byId(block, 'type-field'));
    expect(type.top).toBeGreaterThanOrEqual(name.bottom);
    expect(name.width).toBeCloseTo(width, 0);
    expect(type.width).toBeCloseTo(width, 0);
    expect(type.left).toBeCloseTo(name.left, 0);
  });

  it('puts space/stack between the file field, Name and Type when stacked, and between the file field and the pair when side by side', async () => {
    const stacked = await mount({ width: 480, files: FILES });
    const gap = token('--nph-space-stack');
    expect(box(byId(stacked.block, 'name-field')).top - box(byId(stacked.block, 'file-field')).bottom).toBeCloseTo(gap, 0);
    expect(box(byId(stacked.block, 'type-field')).top - box(byId(stacked.block, 'name-field')).bottom).toBeCloseTo(gap, 0);
    const side = await mount({ width: WIDE, files: FILES });
    expect(box(byId(side.block, 'name-field')).top - box(byId(side.block, 'file-field')).bottom).toBeCloseTo(gap, 0);
  });

  it('keeps the file field on the whole row, also side by side', async () => {
    const { block } = await mount({ width: WIDE });
    expect(box(byId(block, 'file-field')).width).toBeCloseTo(WIDE, 0);
  });

  it('reads the width of the block and not of the window: a narrow block in a wide window stacks', async () => {
    const narrow = await mount({ width: 600 });
    const wide = await mount({ width: 700 });
    expect(box(byId(narrow.block, 'type-field')).top).toBeGreaterThanOrEqual(box(byId(narrow.block, 'name-field')).bottom);
    expect(box(byId(wide.block, 'type-field')).top).toBeCloseTo(box(byId(wide.block, 'name-field')).top, 0);
  });

  it('takes the width of its column and the height of its content, and pushes down what comes after it', async () => {
    const { block, frame } = await mount({ files: FILES });
    const after = document.createElement('p');
    after.style.margin = '0';
    after.textContent = 'After';
    frame.append(after);
    expect(box(block).width).toBeCloseTo(WIDE, 0);
    expect(box(after).top).toBeCloseTo(box(block).bottom, 0);
  });

  it('creates no breakpoint of the window: the only written width is the container query of 668 px', () => {
    const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(css).not.toMatch(/@media/);
    expect([...css.matchAll(/@container\s*\(([^)]*)\)/g)].map((match) => match[1])).toEqual(['min-width: 41.75rem']);
    expect(41.75 * 16).toBe(THRESHOLD);
  });
});

describe('the zone in the compact or the default format, by the same width', () => {
  it('puts the icon, the phrase and the button on one row from 668 px, and stacks them below it', async () => {
    const wide = await mount({ width: THRESHOLD });
    const wideZone = wide.zone as NphFileUpload;
    const icon = box(root(wideZone).querySelector('.zone-icon') as HTMLElement);
    expect(box(choose(wideZone)).left).toBeGreaterThan(icon.right);
    expect(box(choose(wideZone)).top).toBeLessThan(icon.bottom);

    const narrow = await mount({ width: THRESHOLD - 1 });
    const narrowZone = narrow.zone as NphFileUpload;
    const narrowIcon = box(root(narrowZone).querySelector('.zone-icon') as HTMLElement);
    expect(box(choose(narrowZone)).top).toBeGreaterThanOrEqual(narrowIcon.bottom);
  });

  it('lists the files right below the zone, drawn by the zone itself, one item per entry', async () => {
    const { zone } = await mount({ files: FILES });
    const list = items(zone as NphFileUpload);
    expect(list.length).toBe(2);
    const gap = box(list[0] as Element).top - box(root(zone as NphFileUpload).querySelector('.zone') as HTMLElement).bottom;
    expect(gap).toBeCloseTo(token('--nph-file-upload-list-gap'), 0);
  });

  it('puts the field label above the zone, and the zone inside the field', async () => {
    const { block, zone } = await mount();
    expect(box(byId(block, 'file-field')).top).toBeLessThan(box(zone as Element).top);
    expect(zone?.parentElement?.id).toBe('file-field');
  });
});

describe('the keyboard', () => {
  /** Where the focus is, named by the piece and, inside the zone, by the part. */
  function where(block: NphDocumentUpload, zone: NphFileUpload): string {
    const active = document.activeElement;
    if (active === byId(block, 'name')) return 'name';
    if (active === byId(block, 'type')) return 'type';
    if (active === zone) {
      const inner = root(zone).activeElement;
      if (inner === choose(zone)) return 'choose';
      if (inner instanceof HTMLElement && inner.tagName === 'NPH-FILE-UPLOAD-ITEM') {
        const item = inner as NphFileUploadItem;
        return `${item.fileId ?? ''}:${item.shadowRoot?.activeElement?.classList[0] ?? ''}`;
      }
    }
    return 'other';
  }

  it('goes through the zone button, each item, Name and Type, and the zone takes no focus', async () => {
    const { block, zone } = await mount({ files: FILES, width: 480 });
    const before = document.createElement('button');
    document.body.prepend(before);
    before.focus();
    const order: string[] = [];
    for (let step = 0; step < 7; step += 1) {
      await userEvent.tab();
      order.push(where(block, zone as NphFileUpload));
    }
    expect(order).toEqual(['choose', 'e:retry', 'e:remove', 'd:name', 'd:remove', 'name', 'type']);
    expect(root(zone as NphFileUpload).querySelector('.zone')?.getAttribute('tabindex')).toBeNull();
  });

  it('goes back in the same order with Shift+Tab, and does not trap the focus', async () => {
    const { block, zone } = await mount({ files: FILES });
    const after = document.createElement('button');
    document.body.append(after);
    byId(block, 'type').focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(after);
    byId(block, 'type').focus();
    await userEvent.tab({ shift: true });
    expect(where(block, zone as NphFileUpload)).toBe('name');
    await userEvent.tab({ shift: true });
    expect(where(block, zone as NphFileUpload)).toBe('d:remove');
  });

  it('takes no Tab stop and no key of its own: the keys belong to the pieces', async () => {
    const { block, zone } = await mount();
    const buttonKeys: string[] = [];
    block.addEventListener('keydown', (event) => buttonKeys.push(event.key));
    choose(zone as NphFileUpload).focus();
    expect(root(zone as NphFileUpload).activeElement).toBe(choose(zone as NphFileUpload));
    await userEvent.keyboard('{Tab}');
    expect(buttonKeys).toContain('Tab');
    expect(block.hasAttribute('tabindex')).toBe(false);
  });

  /** The person clicks the × of an item; the page then sets the list without it, as the zone asks. */
  async function remove(zone: NphFileUpload, id: string, next: NphFileUploadEntry[]): Promise<void> {
    const item = items(zone).find((candidate) => candidate.fileId === id) as NphFileUploadItem;
    item.focusRemove();
    (item.shadowRoot?.querySelector('.remove') as HTMLElement).click();
    zone.files = next;
    await zone.updateComplete;
    await new Promise<void>((resolve) => setTimeout(resolve, 60));
  }

  it('goes to the remove button of the next item after a removal, inside the block', async () => {
    const sent = (...ids: string[]): NphFileUploadEntry[] => ids.map((id) => ({ id, name: `${id}.pdf`, status: 'sent' as const }));
    const { zone } = await mount({ files: sent('a', 'b', 'c') });
    await remove(zone as NphFileUpload, 'b', sent('a', 'c'));
    const active = root(zone as NphFileUpload).activeElement as NphFileUploadItem;
    expect(active.fileId).toBe('c');
    expect(active.shadowRoot?.activeElement).toBe(active.shadowRoot?.querySelector('.remove'));
  });

  it('goes to the zone button after the last file is removed', async () => {
    const { zone } = await mount({ files: [{ id: 'a', name: 'a.pdf', status: 'sent' }] });
    await remove(zone as NphFileUpload, 'a', []);
    expect(root(zone as NphFileUpload).activeElement).toBe(choose(zone as NphFileUpload));
  });

  it('goes to the remove button of the same item after Try again', async () => {
    const { zone } = await mount({ files: [{ id: 'e', name: 'e.pdf', status: 'error', reason: 'No.' }] });
    const item = items(zone as NphFileUpload)[0] as NphFileUploadItem;
    expect(item.focusRetry()).toBe(true);
    (item.shadowRoot?.querySelector('.retry') as HTMLElement).click();
    (zone as NphFileUpload).files = [{ id: 'e', name: 'e.pdf', status: 'uploading', progress: 0 }];
    await (zone as NphFileUpload).updateComplete;
    await new Promise<void>((resolve) => setTimeout(resolve, 60));
    const active = root(zone as NphFileUpload).activeElement as NphFileUploadItem;
    expect(active.fileId).toBe('e');
    expect(active.shadowRoot?.activeElement).toBe(active.shadowRoot?.querySelector('.remove'));
  });
});

describe('the reason of the zone shows once, and the live region is the one of the zone', () => {
  it('shows the reason in the zone, in place of the rule, and the field draws no error line under it', async () => {
    const reason = 'File not accepted: send a PDF or Word file up to 25 MB.';
    const { block, zone } = await mount({ fieldError: reason });
    const field = byId(block, 'file-field');
    await settled(block);
    const zoneText = root(zone as NphFileUpload).textContent ?? '';
    expect(zoneText.split(reason).length - 1).toBe(1);
    expect(zoneText).not.toContain(TEXTS.rule);
    expect(field.shadowRoot?.textContent ?? '').not.toContain(reason);
    expect(field.shadowRoot?.querySelector('.message__text--error')).toBeNull();
  });

  it('adds no live region, no role and no ARIA of its own: the zone has the one polite region', async () => {
    const { block, zone } = await mount({ files: FILES });
    expect(block.shadowRoot?.querySelector('[aria-live], [role], [aria-label], [aria-describedby]')).toBeNull();
    expect(root(zone as NphFileUpload).querySelectorAll('[aria-live]').length).toBe(1);
    expect(root(zone as NphFileUpload).querySelector('[aria-live]')?.getAttribute('aria-live')).toBe('polite');
  });

  it('does not announce each percent of an upload', async () => {
    const { zone } = await mount({ files: [{ id: 'u', name: 'u.pdf', status: 'uploading', progress: 10 }] });
    const live = root(zone as NphFileUpload).querySelector('.live') as HTMLElement;
    for (const progress of [20, 40, 80]) {
      (zone as NphFileUpload).files = [{ id: 'u', name: 'u.pdf', status: 'uploading', progress }];
      await (zone as NphFileUpload).updateComplete;
    }
    expect(live.textContent?.trim()).toBe('');
    const bar = items(zone as NphFileUpload)[0]?.shadowRoot?.querySelector('[role="progressbar"]');
    expect(bar).not.toBeNull();
    expect(bar?.getAttribute('aria-label') ?? bar?.getAttribute('aria-labelledby')).toBeTruthy();
  });

  it('names Name and Type by their visible labels', async () => {
    const { block } = await mount();
    expect((byId(block, 'name-field') as HTMLElement & { label: string }).label).toBe('Document name');
    expect(byId(block, 'name').shadowRoot?.querySelector('input')?.getAttribute('aria-label')).toBe('Document name');
  });
});

describe('the size of the buttons: default or large, never compact', () => {
  it('draws the zone button at 36 px by default and at 44 px in the large size', async () => {
    const normal = await mount();
    expect(box(choose(normal.zone as NphFileUpload)).height).toBeCloseTo(token('--nph-control-height-default'), 0);
    const large = await mount({ size: 'large' });
    expect(box(choose(large.zone as NphFileUpload)).height).toBeCloseTo(token('--nph-control-height-large'), 0);
  });

  it('draws the remove button and Try again at the size of the form', async () => {
    const { zone } = await mount({ files: FILES, size: 'large' });
    const item = items(zone as NphFileUpload)[0] as NphFileUploadItem;
    const retry = item.shadowRoot?.querySelector('.retry') as HTMLElement;
    const removeButton = item.shadowRoot?.querySelector('.remove') as HTMLElement;
    expect(box(retry).height).toBeCloseTo(token('--nph-control-height-large'), 0);
    expect(box(removeButton).height).toBeCloseTo(token('--nph-control-height-large'), 0);
  });

  it('leaves a compact size to the zone, which refuses it and says so in development', async () => {
    const { zone } = await mount({ size: 'compact' });
    expect(errors.mock.calls.some((call) => String(call[0]).includes('size'))).toBe(true);
    expect(root(zone as NphFileUpload).querySelector('.zone')).toBeNull();
  });
});

describe('the long name, the many items and the narrow width', () => {
  it('cuts a long file name on one line and keeps the whole name in the accessible name of the remove button', async () => {
    const long = `${'Service agreement between the Central Brazilian Union and Supplier X '.repeat(3)}.pdf`;
    const { zone } = await mount({ width: 480, files: [{ id: 'l', name: long, size: 1_000_000, status: 'sent' }] });
    const item = items(zone as NphFileUpload)[0] as NphFileUploadItem;
    const name = item.shadowRoot?.querySelector('.name') as HTMLElement;
    expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    expect(box(name).height).toBeLessThan(token('--nph-text-label-md-line-height') * 1.5);
    expect(item.shadowRoot?.querySelector('.remove')?.getAttribute('label')).toContain(long);
  });

  it('grows downward with many items, with no scroll of its own', async () => {
    const files = Array.from({ length: 5 }, (_unused, index) => ({ id: `m${index}`, name: `file-${index}.pdf`, status: 'sent' as const }));
    const few = await mount({ files: files.slice(0, 1) });
    const many = await mount({ files });
    expect(box(many.block).height).toBeGreaterThan(box(few.block).height);
    expect(getComputedStyle(many.block).overflow).toBe('visible');
    expect(many.block.scrollHeight).toBeLessThanOrEqual(many.block.clientHeight + 1);
  });

  it('keeps every field inside the block down to 320 px, with the zone in its default format', async () => {
    const { block, zone, frame } = await mount({ width: 320, files: FILES, size: 'large' });
    expect(block.scrollWidth).toBeLessThanOrEqual(frame.clientWidth + 1);
    for (const id of ['file-field', 'name-field', 'type-field']) {
      const rect = box(byId(block, id));
      expect(rect.left, id).toBeGreaterThanOrEqual(box(block).left - 1);
      expect(rect.right, id).toBeLessThanOrEqual(box(block).right + 1);
    }
    const icon = box(root(zone as NphFileUpload).querySelector('.zone-icon') as HTMLElement);
    expect(box(choose(zone as NphFileUpload)).top).toBeGreaterThanOrEqual(icon.bottom);
  });

  it('dims the zone and the items and takes their buttons out of the Tab order when the fields are disabled', async () => {
    const { zone } = await mount({ files: FILES, disabled: true });
    expect(zone?.hasAttribute('disabled')).toBe(true);
    const native = choose(zone as NphFileUpload).shadowRoot?.querySelector('button') as HTMLButtonElement;
    expect(native.disabled).toBe(true);
    for (const item of items(zone as NphFileUpload)) {
      expect((item.shadowRoot?.querySelector('.remove') as HTMLElement).hasAttribute('disabled')).toBe(true);
    }
  });
});

describe('inside the Form section (DP-DU8)', () => {
  it('takes the width of the slot of the section and puts Name and Type side by side from 668 px of block', async () => {
    const padding = token('--nph-space-surface-padding') + token('--nph-border-width');
    const { block, frame } = await mount({ width: THRESHOLD + 2 * padding, inSection: true });
    expect(box(block).width).toBeCloseTo(THRESHOLD, 0);
    expect(box(frame).width).toBeCloseTo(THRESHOLD + 2 * padding, 0);
    expect(box(byId(block, 'type-field')).left).toBeGreaterThan(box(byId(block, 'name-field')).right);
  });

  it('stacks Name and Type one pixel below, and the section gives the 24 px under the title', async () => {
    const padding = token('--nph-space-surface-padding') + token('--nph-border-width');
    const { block } = await mount({ width: THRESHOLD - 1 + 2 * padding, inSection: true });
    expect(box(byId(block, 'type-field')).top).toBeGreaterThanOrEqual(box(byId(block, 'name-field')).bottom);
    const section = block.closest('nph-form-section') as HTMLElement;
    const title = section.shadowRoot?.querySelector('[role="heading"]') as HTMLElement;
    expect(box(block).top - box(title).bottom).toBeCloseTo(token('--nph-core-space-600'), 0);
  });

  it('is one item of the slot, so the block draws no second card inside the section', async () => {
    const { block } = await mount({ inSection: true });
    const section = block.closest('nph-form-section') as HTMLElement;
    expect(section.querySelectorAll('nph-card').length).toBe(0);
    expect(getComputedStyle(block).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(box(block).width).toBeCloseTo(box(section).width - 2 * (token('--nph-space-surface-padding') + token('--nph-border-width')), 0);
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

  it.each(pairs)('keeps 4.5:1 for the text of the zone and of the item on the card in %s, %s', (brand, scheme) => {
    const element = scope(brand, scheme);
    const card = resolved('color', 'var(--nph-color-card)', element);
    for (const name of [
      '--nph-file-upload-foreground',
      '--nph-file-upload-muted-foreground',
      '--nph-file-upload-item-foreground',
      '--nph-file-upload-item-muted-foreground',
      '--nph-label-foreground',
    ]) {
      expect(contrast(resolved('color', `var(${name})`, element), card), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(pairs)('keeps 3:1 for the focus border of the buttons and of the done item on the card in %s, %s', (brand, scheme) => {
    const element = scope(brand, scheme);
    const card = resolved('color', 'var(--nph-color-card)', element);
    for (const name of ['--nph-focus-border', '--nph-file-upload-item-focus-border']) {
      expect(contrast(resolved('color', `var(${name})`, element), card), name).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('motion and token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('does not animate', async () => {
    const { block } = await mount({ files: FILES });
    const grid = block.shadowRoot?.querySelector('.document') as HTMLElement;
    expect(grid.getAnimations({ subtree: false }).length).toBe(0);
    const style = getComputedStyle(grid);
    expect(style.transitionDuration.split(',').every((value) => Number.parseFloat(value) === 0)).toBe(true);
    expect(style.animationName).toBe('none');
  });

  it('reads only space/stack and space/inline, both semantic tokens that exist', () => {
    const used = [...new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g))].sort();
    expect(used).toEqual(['--nph-space-inline', '--nph-space-stack']);
    for (const name of used) expect(tokensCss, name).toContain(`${name}:`);
  });

  it('declares no custom property of its own', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
  });

  it('has no literal design value; the only quantities are box relations and the width of the container rule', () => {
    const withoutRule = cssWithoutComments.replace(/@container\s*\(min-width:\s*41\.75rem\)/, '').replaceAll('100%', '');
    expect(withoutRule).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(withoutRule).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(withoutRule).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(withoutRule).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });

  it('adds no token to the pieces: no color, border, shadow or radius of its own', () => {
    for (const property of ['color', 'background', 'border', 'box-shadow', 'border-radius', 'padding', 'margin', 'font']) {
      expect(cssWithoutComments, property).not.toMatch(new RegExp(`(^|[\\s;{])${property}\\s*:`));
    }
  });
});
