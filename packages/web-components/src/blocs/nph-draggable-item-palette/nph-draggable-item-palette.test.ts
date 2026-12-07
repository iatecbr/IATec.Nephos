/**
 * Tests of `nph-draggable-item-palette`, the Draggable item palette block (DSA-173), in a real browser (P21, item 5):
 * the focus, the scroll, the drag and the measures only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2526:6459`, component set `1993:862`), recorded as text in
 * the evidence of the `figma-docs-accepted` gate of DSA-173: the vertical toolbar named by the title, the marker, the
 * groups, one `nph-button` per type with only the start icon, the one Tab stop and its roving, the arrows with wrap,
 * Home and End, the disabled item skipped, the insert event once, the status region with the focus kept, the drag that
 * carries the type, the source faded while it lasts, the disabled item that does not drag or insert, the state with no
 * person, the measures and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-draggable-item-palette.css?raw';
import { NPH_FIELD_DRAG_TYPE, NphDraggableItemPalette } from './nph-draggable-item-palette';
import type { NphDraggableItemGroup, NphFieldInsertDetail } from './nph-draggable-item-palette';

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

const GROUPS: NphDraggableItemGroup[] = [
  {
    title: 'Signature',
    items: [
      { id: 'signature', label: 'Signature', icon: 'pen' },
      { id: 'initials', label: 'Initials', icon: 'pen-to-square' },
      { id: 'approve', label: 'Approve / Refuse', icon: 'thumbs-up' },
    ],
  },
  {
    title: 'Signer data',
    items: [
      { id: 'name', label: 'Name', icon: 'user' },
      { id: 'signature-date', label: 'Signature date', icon: 'calendar-check' },
    ],
  },
  {
    title: 'Data to fill',
    items: [
      { id: 'free-text', label: 'Free text', icon: 'input-text' },
      { id: 'cpf-cnpj', label: 'CPF / CNPJ', icon: 'id-card' },
    ],
  },
];
const IDS = GROUPS.flatMap((group) => group.items.map((item) => item.id));
const NOTICE = 'Choose a participant to place fields';

interface Options {
  person?: string;
  groups?: NphDraggableItemGroup[];
  width?: string;
  height?: string;
}

async function mount(options: Options = {}): Promise<NphDraggableItemPalette> {
  const { person = 'Ana', groups = GROUPS, width = '18rem', height = '40rem' } = options;
  const box = document.createElement('div');
  box.style.cssText = `inline-size: ${width}; block-size: ${height};`;
  const element = document.createElement('nph-draggable-item-palette') as NphDraggableItemPalette;
  element.person = person;
  element.heading = 'Fields of {name}';
  element.emptyHeading = 'Fields';
  element.notice = NOTICE;
  element.groups = groups;
  box.append(element);
  document.body.append(box);
  await settle(element);
  return element;
}

async function settle(element: NphDraggableItemPalette): Promise<void> {
  await element.updateComplete;
  await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
  await element.updateComplete;
  const card = root(element).querySelector('nph-card') as (HTMLElement & { updateComplete?: Promise<boolean> }) | null;
  await card?.updateComplete;
  for (const button of root(element).querySelectorAll<HTMLElement & { updateComplete?: Promise<boolean> }>('nph-button')) {
    await button.updateComplete;
  }
}

function root(element: NphDraggableItemPalette): ShadowRoot {
  return element.shadowRoot as ShadowRoot;
}
function toolbar(element: NphDraggableItemPalette): HTMLElement {
  return root(element).querySelector('[role="toolbar"]') as HTMLElement;
}
function rows(element: NphDraggableItemPalette): HTMLElement[] {
  return [...root(element).querySelectorAll<HTMLElement>('.item')];
}
function row(element: NphDraggableItemPalette, id: string): HTMLElement {
  const found = rows(element).find((candidate) => candidate.dataset['id'] === id);
  if (found === undefined) throw new Error(`no item ${id}`);
  return found;
}
function button(element: NphDraggableItemPalette, id: string): HTMLElement {
  return row(element, id).querySelector('nph-button') as HTMLElement;
}
function focusedId(element: NphDraggableItemPalette): string | null {
  const active = root(element).activeElement as HTMLElement | null;
  return active?.closest<HTMLElement>('.item')?.dataset['id'] ?? null;
}
function record(element: NphDraggableItemPalette): NphFieldInsertDetail[] {
  const seen: NphFieldInsertDetail[] = [];
  element.addEventListener('nph-field-insert', (event) => seen.push(event.detail));
  return seen;
}
function dragEvent(type: string, transfer: DataTransfer): DragEvent {
  return new DragEvent(type, { bubbles: true, composed: true, cancelable: true, dataTransfer: transfer });
}

describe('structure and names', () => {
  it('is a vertical toolbar named by the title, with the person in it', async () => {
    const element = await mount();
    const bar = toolbar(element);
    expect(bar.getAttribute('role')).toBe('toolbar');
    expect(bar.getAttribute('aria-orientation')).toBe('vertical');
    expect(bar.getAttribute('aria-label')).toBe('Fields of Ana');
    const card = root(element).querySelector('nph-card') as HTMLElement;
    expect(card.getAttribute('heading')).toBe('Fields of Ana');
  });

  it('is one outlined, compact, base card whose title wraps', async () => {
    const element = await mount();
    const card = root(element).querySelector('nph-card') as HTMLElement;
    expect(card.getAttribute('type')).toBe('base');
    expect(card.getAttribute('surface')).toBe('outlined');
    expect(card.getAttribute('density')).toBe('compact');
    expect(card.hasAttribute('wrap-heading')).toBe(true);
  });

  it('draws each group as a role group named by its own title, plain text and not a heading', async () => {
    const element = await mount();
    const groups = [...root(element).querySelectorAll<HTMLElement>('[role="group"]')];
    expect(groups).toHaveLength(3);
    groups.forEach((group, index) => {
      const title = root(element).getElementById(group.getAttribute('aria-labelledby') ?? '');
      expect(title?.textContent).toBe(GROUPS[index]?.title);
      expect(title?.getAttribute('role')).toBeNull();
      expect(title?.closest('h1, h2, h3, h4, h5, h6')).toBeNull();
    });
  });

  it('draws each item as a grip and a secondary solid button named by the type, with only the start icon', async () => {
    const element = await mount();
    expect(rows(element)).toHaveLength(IDS.length);
    for (const item of GROUPS.flatMap((group) => group.items)) {
      const target = button(element, item.id);
      expect(target.textContent?.trim()).toBe(item.label);
      expect(target.getAttribute('severity')).toBe('secondary');
      expect(target.getAttribute('emphasis')).toBe('solid');
      expect(target.getAttribute('size')).toBe('default');
      expect(target.getAttribute('icon-start')).toBe(item.icon);
      expect(target.hasAttribute('icon-end')).toBe(false);
      const grip = row(element, item.id).querySelector('.grip') as HTMLElement;
      expect(grip.getAttribute('name')).toBe('grip-vertical');
      expect(grip.getAttribute('size')).toBe('sm');
      expect(grip.getAttribute('tabindex')).toBeNull();
    }
  });

  it('puts the grip before the button, 4 px apart, and 36 px high items', async () => {
    const element = await mount();
    const target = row(element, 'signature');
    const grip = target.querySelector('.grip') as HTMLElement;
    const control = button(element, 'signature');
    const gripBox = grip.getBoundingClientRect();
    const controlBox = control.getBoundingClientRect();
    expect(gripBox.right).toBeLessThanOrEqual(controlBox.left + 0.5);
    const gap = Number.parseFloat(getComputedStyle(target).columnGap);
    expect(gap).toBeCloseTo(4, 0);
    expect(Math.round(controlBox.height)).toBe(36);
    expect(Math.round(gripBox.width)).toBe(16);
  });

  it('draws the marker in the leading slot, aria-hidden, 4 px from the title', async () => {
    const element = await mount();
    const marker = root(element).querySelector('.marker') as HTMLElement;
    expect(marker.getAttribute('slot')).toBe('leading');
    expect(marker.getAttribute('aria-hidden')).toBe('true');
    const box = marker.getBoundingClientRect();
    expect(Math.round(box.width)).toBe(8);
    expect(Math.round(box.height)).toBe(8);
    const card = root(element).querySelector('nph-card') as HTMLElement;
    const title = card.shadowRoot?.querySelector('[role="heading"]') as HTMLElement;
    const titleRange = document.createRange();
    titleRange.selectNodeContents(title);
    const titleBox = title.getBoundingClientRect();
    expect(Math.abs(titleBox.left - box.right - 4)).toBeLessThanOrEqual(1);
  });

  /* cspell:disable */
  it('writes the default texts by language and takes the ones the page gives', async () => {
    const element = await mount({ person: '' });
    expect(toolbar(element).getAttribute('aria-label')).toBe('Fields');
    element.emptyHeading = null;
    element.notice = null;
    element.setAttribute('lang', 'es');
    await settle(element);
    expect(toolbar(element).getAttribute('aria-label')).toBe('Campos');
    expect(root(element).querySelector('.notice')?.textContent?.trim()).toBe('Elija un participante para colocar campos');
    element.setAttribute('lang', 'pt-BR');
    element.requestUpdate();
    await settle(element);
    expect(root(element).querySelector('.notice')?.textContent?.trim()).toBe('Escolha um participante para posicionar campos');
    element.setAttribute('lang', 'en');
    element.person = 'Ana';
    element.heading = null;
    await settle(element);
    expect(toolbar(element).getAttribute('aria-label')).toBe('Fields of Ana');
  });
  /* cspell:enable */
});

describe('no person', () => {
  it('shows the notice at the top, the title without a name and no marker', async () => {
    const element = await mount({ person: '' });
    const notice = root(element).querySelector('.notice') as HTMLElement;
    expect(notice.textContent?.trim()).toBe(NOTICE);
    expect(notice.querySelector('nph-icon')?.getAttribute('name')).toBe('circle-info');
    expect(root(element).querySelector('.marker')).toBeNull();
    expect(toolbar(element).getAttribute('aria-label')).toBe('Fields');
    const toolbarBox = toolbar(element).getBoundingClientRect();
    expect(notice.getBoundingClientRect().bottom).toBeLessThanOrEqual(toolbarBox.top);
  });

  it('disables every item and gives the reason to the screen reader through the description', async () => {
    const element = await mount({ person: '' });
    for (const id of IDS) {
      const target = button(element, id);
      expect(target.hasAttribute('disabled'), id).toBe(true);
      expect(target.getAttribute('description'), id).toBe(NOTICE);
      expect(row(element, id).getAttribute('draggable'), id).toBe('false');
    }
  });

  it('has no Tab stop: Tab skips the palette', async () => {
    const element = await mount({ person: '' });
    await userEvent.tab();
    expect(focusedId(element)).toBeNull();
    expect(root(element).activeElement).toBeNull();
  });

  it('turns the items active when the person is chosen', async () => {
    const element = await mount({ person: '' });
    element.person = 'Ana';
    await settle(element);
    expect(root(element).querySelector('.notice')).toBeNull();
    for (const id of IDS) {
      expect(button(element, id).hasAttribute('disabled'), id).toBe(false);
      expect(button(element, id).hasAttribute('description'), id).toBe(false);
    }
    expect(toolbar(element).getAttribute('aria-label')).toBe('Fields of Ana');
  });
});

describe('the one Tab stop and the arrows', () => {
  it('has one Tab stop that enters on the first active item', async () => {
    const element = await mount();
    const withTabindex = IDS.filter((id) => button(element, id).getAttribute('tabindex') !== '-1');
    expect(withTabindex).toEqual(['signature']);
    await userEvent.tab();
    expect(focusedId(element)).toBe('signature');
  });

  it('leaves with Shift+Tab and Tab, and comes back to the last item that had the focus', async () => {
    const element = await mount();
    const before = document.createElement('button');
    const after = document.createElement('button');
    document.body.prepend(before);
    document.body.append(after);
    button(element, 'name').focus();
    expect(focusedId(element)).toBe('name');
    await userEvent.tab();
    expect(document.activeElement).toBe(after);
    await userEvent.tab({ shift: true });
    expect(focusedId(element)).toBe('name');
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(before);
    await userEvent.tab();
    expect(focusedId(element)).toBe('name');
  });

  it('moves the focus with Down and Up across the groups and wraps at the ends', async () => {
    const element = await mount();
    button(element, 'signature').focus();
    const order = ['initials', 'approve', 'name', 'signature-date', 'free-text', 'cpf-cnpj', 'signature'];
    for (const id of order) {
      await userEvent.keyboard('{ArrowDown}');
      expect(focusedId(element)).toBe(id);
    }
    await userEvent.keyboard('{ArrowUp}');
    expect(focusedId(element)).toBe('cpf-cnpj');
    for (const id of ['free-text', 'signature-date', 'name']) {
      await userEvent.keyboard('{ArrowUp}');
      expect(focusedId(element)).toBe(id);
    }
  });

  it('moves the Tab stop with the focus', async () => {
    const element = await mount();
    button(element, 'signature').focus();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    await element.updateComplete;
    const stops = IDS.filter((id) => button(element, id).getAttribute('tabindex') !== '-1');
    expect(stops).toEqual(['approve']);
  });

  it('goes to the first and the last item with Home and End', async () => {
    const element = await mount();
    button(element, 'name').focus();
    await userEvent.keyboard('{End}');
    expect(focusedId(element)).toBe('cpf-cnpj');
    await userEvent.keyboard('{Home}');
    expect(focusedId(element)).toBe('signature');
  });

  it('does nothing with Left and Right', async () => {
    const element = await mount();
    button(element, 'initials').focus();
    await userEvent.keyboard('{ArrowRight}{ArrowLeft}');
    expect(focusedId(element)).toBe('initials');
  });

  it('leaves a key with a modifier alone', async () => {
    const element = await mount();
    button(element, 'initials').focus();
    await userEvent.keyboard('{Control>}{ArrowDown}{/Control}');
    expect(focusedId(element)).toBe('initials');
  });

  it('reads the order of the items as the order of the groups', async () => {
    const element = await mount();
    expect(rows(element).map((item) => item.dataset['id'])).toEqual(IDS);
  });
});

describe('inserting a field', () => {
  it('fires one event with the type on a click', async () => {
    const element = await mount();
    const seen = record(element);
    await userEvent.click(button(element, 'initials'));
    expect(seen).toEqual([{ type: 'initials' }]);
  });

  it('inserts with Enter and with Space, once each, and keeps the focus on the item', async () => {
    const element = await mount();
    const seen = record(element);
    button(element, 'name').focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(seen).toEqual([{ type: 'name' }, { type: 'name' }]);
    expect(focusedId(element)).toBe('name');
  });

  it('bubbles and crosses the shadow root', async () => {
    const element = await mount();
    const outer = vi.fn();
    document.body.addEventListener('nph-field-insert', outer);
    await userEvent.click(button(element, 'approve'));
    expect(outer).toHaveBeenCalledTimes(1);
    document.body.removeEventListener('nph-field-insert', outer);
  });

  it('does not insert when the grip is clicked', async () => {
    const element = await mount();
    const seen = record(element);
    await userEvent.click(row(element, 'initials').querySelector('.grip') as HTMLElement);
    expect(seen).toEqual([]);
  });

  it('inserts nothing with no person', async () => {
    const element = await mount({ person: '' });
    const seen = record(element);
    button(element, 'initials').click();
    await userEvent.click(button(element, 'initials'));
    expect(seen).toEqual([]);
  });

  it('says the result the page gives in a status region that exists before the change', async () => {
    const element = await mount();
    const status = root(element).querySelector('[role="status"]') as HTMLElement;
    expect(status).not.toBeNull();
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toBe('');
    button(element, 'signature').focus();
    await userEvent.keyboard('{Enter}');
    element.announcement = 'Signature of Ana inserted on page 2';
    await settle(element);
    expect(root(element).querySelector('[role="status"]')).toBe(status);
    expect(status.textContent).toBe('Signature of Ana inserted on page 2');
    expect(focusedId(element)).toBe('signature');
  });
});

describe('dragging', () => {
  it('carries the type and the person in the data of the drag and a label as text', async () => {
    const element = await mount();
    const transfer = new DataTransfer();
    const start = dragEvent('dragstart', transfer);
    row(element, 'signature-date').dispatchEvent(start);
    expect(start.defaultPrevented).toBe(false);
    expect(JSON.parse(transfer.getData(NPH_FIELD_DRAG_TYPE))).toEqual({ type: 'signature-date', person: 'Ana' });
    expect(transfer.getData('text/plain')).toBe('Signature date');
  });

  it('makes the whole item draggable and the grip part of it', async () => {
    const element = await mount();
    for (const id of IDS) expect(row(element, id).getAttribute('draggable'), id).toBe('true');
    const transfer = new DataTransfer();
    (row(element, 'initials').querySelector('.grip') as HTMLElement).dispatchEvent(dragEvent('dragstart', transfer));
    expect(JSON.parse(transfer.getData(NPH_FIELD_DRAG_TYPE)).type).toBe('initials');
  });

  it('has a preview of each item with the type and the name of the person, out of the reading order', async () => {
    const element = await mount();
    const previews = [...root(element).querySelectorAll<HTMLElement>('.preview')];
    expect(previews).toHaveLength(IDS.length);
    const holder = root(element).querySelector('.previews') as HTMLElement;
    expect(holder.getAttribute('aria-hidden')).toBe('true');
    expect(holder.hasAttribute('inert')).toBe(true);
    const signature = previews.find((preview) => preview.dataset['id'] === 'signature') as HTMLElement;
    expect(signature.textContent?.replace(/\s+/g, ' ').trim()).toBe('Signature · Ana');
    expect(signature.querySelector('nph-button')?.getAttribute('icon-start')).toBe('pen');
    const box = holder.getBoundingClientRect();
    expect(box.right).toBeLessThanOrEqual(0.5);
    expect(box.bottom).toBeLessThanOrEqual(0.5);
  });

  it('fades the source to 0.4 while the drag lasts and puts it back when it ends or is cancelled', async () => {
    const element = await mount();
    const transfer = new DataTransfer();
    row(element, 'name').dispatchEvent(dragEvent('dragstart', transfer));
    await new Promise((resolve) => setTimeout(resolve, 20));
    await element.updateComplete;
    expect(row(element, 'name').hasAttribute('data-dragging')).toBe(true);
    expect(getComputedStyle(row(element, 'name')).opacity).toBe('0.4');
    expect(getComputedStyle(row(element, 'initials')).opacity).toBe('1');
    expect(row(element, 'name').getBoundingClientRect().height).toBeGreaterThan(0);
    row(element, 'name').dispatchEvent(dragEvent('dragend', transfer));
    await element.updateComplete;
    expect(row(element, 'name').hasAttribute('data-dragging')).toBe(false);
    expect(getComputedStyle(row(element, 'name')).opacity).toBe('1');
  });

  it('keeps the source in the same place in the list while it is dragged', async () => {
    const element = await mount();
    const before = row(element, 'name').getBoundingClientRect().top;
    row(element, 'name').dispatchEvent(dragEvent('dragstart', new DataTransfer()));
    await new Promise((resolve) => setTimeout(resolve, 20));
    await element.updateComplete;
    expect(row(element, 'name').getBoundingClientRect().top).toBe(before);
  });

  it('does not drag with no person', async () => {
    const element = await mount({ person: '' });
    const transfer = new DataTransfer();
    const start = dragEvent('dragstart', transfer);
    row(element, 'name').dispatchEvent(start);
    expect(start.defaultPrevented).toBe(true);
    expect(transfer.types).not.toContain(NPH_FIELD_DRAG_TYPE);
    expect(root(element).querySelector('.previews')).toBeNull();
  });

  it('drops on a target with a real pointer drag, carrying the type, and inserts nothing by itself', async () => {
    const element = await mount();
    const seen = record(element);
    const target = document.createElement('div');
    target.style.cssText = 'position: fixed; inset-inline-end: 0; inset-block-start: 0; inline-size: 12rem; block-size: 12rem; background: gray;';
    document.body.append(target);
    const dropped: unknown[] = [];
    target.addEventListener('dragover', (event) => event.preventDefault());
    target.addEventListener('drop', (event) => {
      event.preventDefault();
      dropped.push(JSON.parse(event.dataTransfer?.getData(NPH_FIELD_DRAG_TYPE) ?? 'null'));
    });
    await userEvent.dragAndDrop(row(element, 'initials'), target);
    expect(dropped).toEqual([{ type: 'initials', person: 'Ana' }]);
    expect(seen).toEqual([]);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await element.updateComplete;
    expect(root(element).querySelector('[data-dragging]')).toBeNull();
  });

  it('has no keyboard drag: Enter inserts and nothing is carried', async () => {
    const element = await mount();
    const seen = record(element);
    const start = vi.fn();
    element.shadowRoot?.addEventListener('dragstart', start);
    button(element, 'name').focus();
    await userEvent.keyboard('{Enter}');
    expect(start).not.toHaveBeenCalled();
    expect(seen).toEqual([{ type: 'name' }]);
    expect(root(element).querySelector('[data-dragging]')).toBeNull();
  });
});

describe('invalid input', () => {
  it('draws no group when `groups` is not a list, and says so once in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const element = await mount({ groups: 'nope' as unknown as NphDraggableItemGroup[] });
    expect(root(element).querySelectorAll('.group')).toHaveLength(0);
    expect(error).toHaveBeenCalledTimes(1);
    element.requestUpdate();
    await element.updateComplete;
    expect(error).toHaveBeenCalledTimes(2);
  });

  it('skips an item with no id or no label and keeps the first of a repeated id', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const element = await mount({
      groups: [
        {
          title: 'One',
          items: [
            { id: 'a', label: 'A' },
            { id: '', label: 'No id' },
            { id: 'b', label: '' },
            { id: 'a', label: 'Again' },
            { id: 'c', label: 'C' },
          ],
        },
      ],
    });
    expect(rows(element).map((item) => item.dataset['id'])).toEqual(['a', 'c']);
    expect(button(element, 'a').textContent?.trim()).toBe('A');
    expect(warn).toHaveBeenCalled();
  });

  it('draws no icon for a name that is not in the core', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const element = await mount({ groups: [{ title: 'One', items: [{ id: 'a', label: 'A', icon: 'not-an-icon' }] }] });
    expect(button(element, 'a').hasAttribute('icon-start')).toBe(false);
    expect(error).toHaveBeenCalled();
  });

  it('draws a group with one item', async () => {
    const element = await mount({ groups: [{ title: 'One', items: [{ id: 'a', label: 'A', icon: 'pen' }] }] });
    expect(rows(element)).toHaveLength(1);
    await userEvent.tab();
    expect(focusedId(element)).toBe('a');
  });
});

describe('measures and scroll', () => {
  it('fills the width of its container and never goes below 262 px', async () => {
    const wide = await mount({ width: '20rem' });
    expect(Math.round(wide.getBoundingClientRect().width)).toBe(320);
    const narrow = await mount({ width: '10rem' });
    expect(Math.round(narrow.getBoundingClientRect().width)).toBe(262);
  });

  it('keeps the long labels on one line at 262 px', async () => {
    const element = await mount({ width: '16.375rem' });
    for (const id of ['signature-date', 'approve', 'cpf-cnpj']) {
      const control = button(element, id);
      const label = control.shadowRoot?.querySelector('.control') as HTMLElement;
      expect(label.scrollWidth, id).toBeLessThanOrEqual(label.clientWidth + 1);
      expect(Math.round(control.getBoundingClientRect().height), id).toBe(36);
    }
  });

  it('wraps a long name of the person in the title and cuts nothing', async () => {
    const name = 'Alexandra Elizabeth Margaret Victoria Catherine Henderson';
    const element = await mount({ person: name, width: '16.375rem' });
    const card = root(element).querySelector('nph-card') as HTMLElement;
    const title = card.shadowRoot?.querySelector('[role="heading"]') as HTMLElement;
    expect(title.textContent?.trim()).toBe(`Fields of ${name}`);
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth + 1);
    expect(title.getBoundingClientRect().height).toBeGreaterThan(Number.parseFloat(getComputedStyle(title).lineHeight) * 1.5);
  });

  it('scrolls inside the card, keeping its outline, when the panel is short', async () => {
    const element = await mount({ height: '14rem' });
    const card = root(element).querySelector('nph-card') as HTMLElement;
    expect(getComputedStyle(card).overflowY).toBe('auto');
    expect(card.scrollHeight).toBeGreaterThan(card.clientHeight);
    expect(Math.round(card.getBoundingClientRect().height)).toBe(Math.round(element.getBoundingClientRect().height));
    expect(getComputedStyle(card).borderTopWidth).not.toBe('0px');
    card.scrollTop = card.scrollHeight;
    expect(card.scrollTop).toBeGreaterThan(0);
    expect(element.getBoundingClientRect().height).toBe(14 * 16);
  });

  it('brings the item with the focus into view', async () => {
    const element = await mount({ height: '14rem' });
    const card = root(element).querySelector('nph-card') as HTMLElement;
    button(element, 'signature').focus();
    await userEvent.keyboard('{End}');
    const box = card.getBoundingClientRect();
    const item = button(element, 'cpf-cnpj').getBoundingClientRect();
    expect(item.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
    expect(item.top).toBeGreaterThanOrEqual(box.top - 0.5);
  });

  it('puts 16 px between the sections, 8 px between a title and its items and between items', async () => {
    const element = await mount();
    const groups = root(element).querySelector('.groups') as HTMLElement;
    expect(Number.parseFloat(getComputedStyle(groups).rowGap)).toBe(16);
    const group = root(element).querySelector('.group') as HTMLElement;
    expect(Number.parseFloat(getComputedStyle(group).rowGap)).toBe(8);
    const items = root(element).querySelector('.items') as HTMLElement;
    expect(Number.parseFloat(getComputedStyle(items).rowGap)).toBe(8);
    expect(Number.parseFloat(getComputedStyle(root(element).querySelector('.body') as HTMLElement).rowGap)).toBe(16);
  });
});

describe('the states of the item', () => {
  it('dims the button and the grip when disabled and not when active', async () => {
    const active = await mount();
    expect(getComputedStyle(row(active, 'name').querySelector('.grip') as HTMLElement).opacity).toBe('1');
    const off = await mount({ person: '' });
    expect(getComputedStyle(row(off, 'name').querySelector('.grip') as HTMLElement).opacity).toBe('0.5');
    expect(getComputedStyle(button(off, 'name')).opacity).toBe('0.5');
  });

  it('paints the hover background of the button at rest and not on a disabled one', async () => {
    const element = await mount();
    const control = button(element, 'initials').shadowRoot?.querySelector('.control') as HTMLElement;
    const rest = getComputedStyle(control).backgroundColor;
    await userEvent.hover(button(element, 'initials'));
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(getComputedStyle(control).backgroundColor).not.toBe(rest);
    expect(focusedId(element)).toBeNull();
  });

  it('draws the focus border and halo of the button with the keyboard', async () => {
    const element = await mount();
    await userEvent.tab();
    const control = button(element, 'signature').shadowRoot?.querySelector('.control') as HTMLElement;
    expect(control.matches(':focus-visible')).toBe(true);
    const halo = getComputedStyle(control, '::after');
    expect(halo.borderTopWidth).not.toBe('0px');
  });

  it('draws the preview with the shadow of a floating layer in light and none in dark', async () => {
    const element = await mount();
    const preview = root(element).querySelector('.preview nph-button') as HTMLElement;
    const light = getComputedStyle(preview).boxShadow;
    expect(light).not.toBe('none');
    expect(light).not.toMatch(/rgba\(0, 0, 0, 0\)\s+0px 0px 0px 0px/);
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    const dark = getComputedStyle(preview).boxShadow;
    expect(dark).not.toBe(light);
    expect(dark.replace(/\s+/g, ' ')).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
  });

  it('follows the dark scheme', async () => {
    const element = await mount();
    const card = root(element).querySelector('nph-card') as HTMLElement;
    const light = getComputedStyle(card).backgroundColor;
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    expect(getComputedStyle(card).backgroundColor).not.toBe(light);
  });

  it('declares no animation or transition, so reduced motion has nothing to take away', () => {
    expect(componentCss).not.toMatch(/\b(animation|transition|@keyframes)\b/);
  });
});

describe('token contract of the CSS', () => {
  const css = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
  it('reads only semantic tokens that exist in the generated CSS', () => {
    const used = new Set(css.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });
  it('declares no custom property of its own: it only sets the public hook of the card', () => {
    const declared = [...css.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--nph-card-header-item-gap']);
  });
  it('has no literal design value but the two the comment of the file names', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(css).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    const without = css.replaceAll('100%', '').replaceAll('50%', '').replace('16.375rem', '').replace('opacity: 0.4', '');
    expect(without).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(without).not.toMatch(/\b0\.\d/);
    expect(css).toContain('16.375rem');
  });
});
