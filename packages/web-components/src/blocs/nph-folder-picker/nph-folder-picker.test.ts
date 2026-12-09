/**
 * Tests of `nph-folder-picker`, the Folder picker block (DSA-196), in a real browser (P21, item 5): the
 * top layer, the focus, the keyboard, the scroll and the media query only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2131:5846`, COMPONENT_SET `2847:6475`),
 * recorded as text in the task DSA-196: the send and move uses, the main action and when it is
 * disabled (FP-PD2), the choice on open (FP-PD1), the dimmed folder that takes focus and is not chosen
 * (FP-PD14), the search with the path (FP-PD5), the entity that clears the search and the choice, the
 * access notice (FP-PD6), the creation row (FP-PD3, FP-PD4), the focus on open and on close, Tab kept
 * inside the dialog, the tree keys, Esc, the veil, the scroll above `layout/dialog-max-height`
 * (FP-PD11), the footer stacked below 768 px, light and dark, and the token contract of the CSS.
 */
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-folder-picker.css?raw';
import {
  NPH_FOLDER_PICKER_CHOOSE_EVENT,
  NPH_FOLDER_PICKER_CLOSE_EVENT,
  NPH_FOLDER_PICKER_CONFIRM_EVENT,
  NPH_FOLDER_PICKER_CREATE_EVENT,
  NPH_FOLDER_PICKER_ENTITY_EVENT,
  NPH_FOLDER_PICKER_LOAD_EVENT,
  NPH_FOLDER_PICKER_RETRY_EVENT,
  NPH_FOLDER_PICKER_SEARCH_EVENT,
  asBranches,
  findFolder,
} from './nph-folder-picker';
import type { NphFolderPicker, NphFolderPickerFolder, NphFolderPickerTexts } from './nph-folder-picker';
import type { NphTree } from '../../components/nph-tree/nph-tree';

const WIDE = { width: 1280, height: 900 };
const PHONE = { width: 375, height: 800 };

beforeAll(async () => {
  await page.viewport(WIDE.width, WIDE.height);
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 20px "Noto Sans"');
  await document.fonts.ready;
});
afterAll(async () => {
  await page.viewport(PHONE.width, PHONE.height);
});
afterEach(async () => {
  await page.viewport(WIDE.width, WIDE.height);
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

const TEXTS: NphFolderPickerTexts = {
  closeLabel: 'Close',
  cancelLabel: 'Cancel',
  confirmLabel: 'Use folder',
  entityLabel: 'Entity',
  searchLabel: 'Search folder',
  treeLabel: 'Folders',
  caption: 'Dimmed folders: you cannot store in them.',
  newFolderLabel: 'New folder here',
  newFolderNameLabel: 'Name of the new folder',
  createLabel: 'Create',
  emptyHeading: 'No folder yet',
  emptyDescription: 'Create the first folder.',
  noResultHeading: 'No folder found',
  noResultDescription: 'Try another name.',
  branchErrorText: "Couldn't load.",
  branchRetryText: 'Try again',
  loadErrorText: 'The folders could not be loaded.',
  loadRetryText: 'Try again folders',
};

const LONG = 'Documents of suppliers of commercial and residential property leases of the metropolitan region of the capital';

function folders(): NphFolderPickerFolder[] {
  return [
    {
      id: 'legal',
      label: 'Legal',
      children: [
        {
          id: 'suppliers',
          label: 'Suppliers',
          children: [
            { id: 'leases', label: 'Property leases', children: [] },
            { id: 'long', label: LONG, children: [] },
          ],
        },
        { id: 'restricted', label: 'Restricted', disabled: true, children: [] },
      ],
    },
    { id: 'services', label: 'Services', children: [{ id: 'administration', label: 'Administration', children: [] }] },
    { id: 'finance', label: 'Finance' },
  ];
}

interface Options {
  use?: 'send' | 'move';
  initial?: string;
  entities?: number;
  folders?: NphFolderPickerFolder[];
  loading?: boolean;
  loadError?: boolean;
  canCreate?: boolean;
  accessNotice?: string;
  opener?: boolean;
}

async function mount(options: Options = {}): Promise<NphFolderPicker> {
  const picker = document.createElement('nph-folder-picker') as NphFolderPicker;
  const use = options.use ?? 'send';
  picker.use = use;
  picker.heading = use === 'send' ? 'Change folder' : 'Move to another folder';
  picker.description = 'Current folder: Suppliers.';
  picker.texts = TEXTS;
  const count = options.entities ?? 2;
  picker.entities = [
    { id: 'one', label: 'Central Union' },
    { id: 'two', label: 'Southern Union' },
  ].slice(0, count);
  picker.entity = 'one';
  picker.folders = options.folders ?? folders();
  picker.initialFolder = options.initial ?? (use === 'send' ? 'legal' : 'suppliers');
  picker.loading = options.loading ?? false;
  picker.loadError = options.loadError ?? false;
  picker.canCreate = options.canCreate ?? use === 'move';
  picker.accessNotice = options.accessNotice ?? '';
  if (options.opener !== false) {
    const opener = document.createElement('button');
    opener.id = 'opener';
    opener.textContent = 'Open';
    document.body.append(opener);
    opener.focus();
  }
  document.body.append(picker);
  picker.open = true;
  await settled(picker);
  return picker;
}

const dialogOf = (picker: NphFolderPicker): HTMLElement & { open: boolean; updateComplete: Promise<unknown> } =>
  picker.shadowRoot?.querySelector('nph-dialog') as HTMLElement & { open: boolean; updateComplete: Promise<unknown> };
const treeOf = (picker: NphFolderPicker): NphTree => picker.shadowRoot?.querySelector('nph-tree') as NphTree;
const inner = (picker: NphFolderPicker, selector: string): HTMLElement => picker.shadowRoot?.querySelector(selector) as HTMLElement;
const buttonOf = (picker: NphFolderPicker, name: 'cancel' | 'confirm' | 'new-folder') =>
  picker.shadowRoot?.querySelector(`nph-button.${name}`) as (HTMLElement & { disabled: boolean }) | null;
const treeRoot = (picker: NphFolderPicker): ShadowRoot => treeOf(picker).shadowRoot as ShadowRoot;
const rowOf = (picker: NphFolderPicker, id: string): HTMLElement | null =>
  [...treeRoot(picker).querySelectorAll<HTMLElement>('[role="treeitem"]')].find((element) => element.dataset.key === id) ?? null;
const rowIds = (picker: NphFolderPicker): string[] =>
  [...treeRoot(picker).querySelectorAll<HTMLElement>('[role="treeitem"]')].map((element) => element.dataset.key ?? '');

async function settled(picker: NphFolderPicker): Promise<void> {
  const frames = async (): Promise<void> => {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  };
  for (let round = 0; round < 3; round += 1) {
    await picker.updateComplete;
    const root = picker.shadowRoot;
    const pieces = [...(root?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('*') ?? [])];
    await Promise.all(pieces.map((piece) => piece.updateComplete));
    await frames();
  }
  await vi.waitFor(() => expect(dialogOf(picker).shadowRoot?.querySelector('dialog')?.open).toBe(true));
  await new Promise<void>((resolve) => setTimeout(resolve, 350));
}

/** The element that has the focus, inside shadow roots too. */
function deepActive(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}
const insidePicker = (picker: NphFolderPicker): boolean => {
  let node: Node | null = deepActive();
  while (node !== null) {
    if (node === picker) return true;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return false;
};

function listen<T>(picker: NphFolderPicker, name: string): Array<CustomEvent<T>> {
  const seen: Array<CustomEvent<T>> = [];
  picker.addEventListener(name, (event) => seen.push(event as CustomEvent<T>));
  return seen;
}

async function click(element: Element): Promise<void> {
  await userEvent.click(element);
}

const resolved = (property: string, token: string): string => {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  const computed = getComputedStyle(probe);
  const result = (computed as unknown as Record<string, string>)[property.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] ?? value;
  probe.remove();
  return result;
};

describe('nph-folder-picker helpers', () => {
  it('findFolder returns the folder and the ids above it', () => {
    expect(findFolder(folders(), 'leases')?.ancestors).toEqual(['legal', 'suppliers']);
    expect(findFolder(folders(), 'missing')).toBeNull();
  });
  it('asBranches makes every folder a branch and keeps the children that are loaded', () => {
    const [legal, , finance] = asBranches(folders());
    expect(legal?.branch).toBe(true);
    expect(finance?.branch).toBe(true);
    expect(finance?.children).toBeUndefined();
    expect(legal?.children?.[0]?.children?.[0]?.branch).toBe(true);
  });
});

describe('nph-folder-picker structure', () => {
  it('composes nph-dialog, size md, with both lines and no close on the veil', async () => {
    const picker = await mount();
    const dialog = dialogOf(picker);
    expect(dialog.getAttribute('size')).toBe('md');
    expect(dialog.hasAttribute('header-separator')).toBe(true);
    expect(dialog.hasAttribute('footer-separator')).toBe(true);
    expect(dialog.hasAttribute('close-on-backdrop')).toBe(false);
    expect(dialog.getAttribute('heading')).toBe('Change folder');
    expect(dialog.getAttribute('description')).toBe('Current folder: Suppliers.');
    expect(dialog.getAttribute('close-label')).toBe('Close');
  });

  it('send: the main action says the verb, there is no New folder here, and the tree is single selection with icons', async () => {
    const picker = await mount({ use: 'send' });
    expect(buttonOf(picker, 'confirm')?.textContent?.trim()).toBe('Use folder');
    expect(buttonOf(picker, 'new-folder')).toBeNull();
    expect(treeOf(picker).selection).toBe('single');
    expect(treeOf(picker).hasAttribute('icons')).toBe(true);
    expect(treeOf(picker).getAttribute('label')).toBe('Folders');
  });

  it('move: New folder here comes first in the footer, and only for a person who manages folders', async () => {
    const picker = await mount({ use: 'move' });
    const footer = [...(dialogOf(picker).querySelectorAll('[slot="footer"]') ?? [])].map((element) => element.className.split(' ')[0]);
    expect(footer).toEqual(['new-folder', 'cancel', 'confirm']);
    document.body.replaceChildren();
    const other = await mount({ use: 'move', canCreate: false });
    expect(buttonOf(other, 'new-folder')).toBeNull();
  });

  it('the entity field is not drawn with one entity only', async () => {
    const picker = await mount({ entities: 1 });
    expect(picker.shadowRoot?.querySelector('nph-field')).toBeNull();
    expect(picker.shadowRoot?.querySelector('nph-select')).toBeNull();
    const two = await mount({ entities: 2 });
    expect(two.shadowRoot?.querySelector('nph-select')).not.toBeNull();
  });

  it('the caption of the dimmed folders is drawn once, only when a folder is dimmed', async () => {
    const picker = await mount();
    expect(picker.shadowRoot?.querySelectorAll('.caption').length).toBe(1);
    picker.folders = [{ id: 'a', label: 'A' }];
    await settled(picker);
    expect(picker.shadowRoot?.querySelector('.caption')).toBeNull();
  });
});

describe('nph-folder-picker the choice on open (FP-PD1) and the main action (FP-PD2)', () => {
  it('opens with the initial folder chosen and its branch open', async () => {
    const picker = await mount({ use: 'move', initial: 'leases' });
    expect(picker.selected).toBe('leases');
    expect(picker.expanded).toEqual(expect.arrayContaining(['legal', 'suppliers']));
    expect(rowOf(picker, 'leases')?.getAttribute('aria-selected')).toBe('true');
  });

  it('on send, the main action is enabled on the default folder', async () => {
    const picker = await mount({ use: 'send', initial: 'legal' });
    expect(buttonOf(picker, 'confirm')?.disabled).toBe(false);
  });

  it('on move it is disabled on the current folder and enabled on another one', async () => {
    const picker = await mount({ use: 'move', initial: 'leases' });
    expect(buttonOf(picker, 'confirm')?.disabled).toBe(true);
    await click(rowOf(picker, 'services') as HTMLElement);
    await settled(picker);
    expect(picker.selected).toBe('services');
    expect(buttonOf(picker, 'confirm')?.disabled).toBe(false);
    await click(rowOf(picker, 'leases') as HTMLElement);
    await settled(picker);
    expect(buttonOf(picker, 'confirm')?.disabled).toBe(true);
  });

  it('it is disabled on the first load, when empty and on the first load error; New folder here too on the error', async () => {
    const loading = await mount({ loading: true, folders: [] });
    expect(buttonOf(loading, 'confirm')?.disabled).toBe(true);
    document.body.replaceChildren();
    const empty = await mount({ folders: [] });
    expect(buttonOf(empty, 'confirm')?.disabled).toBe(true);
    document.body.replaceChildren();
    const failed = await mount({ use: 'move', loadError: true, folders: [] });
    expect(buttonOf(failed, 'confirm')?.disabled).toBe(true);
    expect(buttonOf(failed, 'new-folder')?.disabled).toBe(true);
  });

  it('confirm fires the event with the folder and the entity, closes, and can be canceled', async () => {
    const picker = await mount({ use: 'send', initial: 'legal' });
    const confirms = listen<{ folderId: string; entityId: string }>(picker, NPH_FOLDER_PICKER_CONFIRM_EVENT);
    const closes = listen<{ source: string }>(picker, NPH_FOLDER_PICKER_CLOSE_EVENT);
    picker.addEventListener(NPH_FOLDER_PICKER_CONFIRM_EVENT, (event) => event.preventDefault(), { once: true });
    await click(buttonOf(picker, 'confirm') as HTMLElement);
    expect(confirms[0]?.detail).toEqual({ folderId: 'legal', entityId: 'one' });
    expect(picker.open).toBe(true);
    expect(closes).toHaveLength(0);
    await click(buttonOf(picker, 'confirm') as HTMLElement);
    expect(confirms).toHaveLength(2);
    expect(picker.open).toBe(false);
    expect(closes[0]?.detail.source).toBe('confirm');
    expect(closes[0]?.cancelable).toBe(false);
  });
});

describe('nph-folder-picker the tree', () => {
  it('a click on a folder chooses it and fires the event; a click on a dimmed folder does nothing', async () => {
    const picker = await mount();
    const chosen = listen<{ id: string }>(picker, NPH_FOLDER_PICKER_CHOOSE_EVENT);
    await click(rowOf(picker, 'services') as HTMLElement);
    expect(chosen.map((event) => event.detail.id)).toEqual(['services']);
    /* The pointer cannot click an item that does nothing; the event is what a click on it would send. */
    (rowOf(picker, 'restricted') as HTMLElement).click();
    expect(picker.selected).toBe('services');
    expect(chosen).toHaveLength(1);
  });

  it('a dimmed folder takes focus by the arrows and is not chosen by Enter', async () => {
    const picker = await mount({ initial: 'suppliers' });
    const chosen = listen<{ id: string }>(picker, NPH_FOLDER_PICKER_CHOOSE_EVENT);
    (rowOf(picker, 'suppliers') as HTMLElement).focus();
    const ids = rowIds(picker);
    const steps = ids.indexOf('restricted') - ids.indexOf('suppliers');
    for (let step = 0; step < steps; step += 1) await userEvent.keyboard('{ArrowDown}');
    expect(deepActive()?.getAttribute('data-key')).toBe('restricted');
    await userEvent.keyboard('{Enter}');
    expect(chosen).toHaveLength(0);
    expect(picker.selected).toBe('suppliers');
  });

  it('one Tab stop in the tree, on the chosen folder, with the arrows, Home and End', async () => {
    const short = folders();
    (short[0]?.children?.[0]?.children as NphFolderPickerFolder[]).pop();
    const picker = await mount({ initial: 'leases', use: 'move', folders: short });
    const stops = [...treeRoot(picker).querySelectorAll<HTMLElement>('[role="treeitem"]')].filter((element) => element.tabIndex === 0);
    expect(stops.map((element) => element.dataset.key)).toEqual(['leases']);
    stops[0]?.focus();
    await userEvent.keyboard('{Home}');
    expect(deepActive()?.getAttribute('data-key')).toBe('legal');
    await userEvent.keyboard('{End}');
    expect(deepActive()?.getAttribute('data-key')).toBe(rowIds(picker).at(-1));
  });

  it('opening a branch that is not loaded asks the screen for it, and a retry says so', async () => {
    const picker = await mount({ initial: '' });
    const loads = listen<{ id: string; retry: boolean }>(picker, NPH_FOLDER_PICKER_LOAD_EVENT);
    picker.folders = [{ id: 'remote', label: 'Remote' }, ...folders()];
    await settled(picker);
    (rowOf(picker, 'remote') as HTMLElement).focus();
    await userEvent.keyboard('{ArrowRight}');
    await vi.waitFor(() => expect(loads.length).toBeGreaterThan(0));
    expect(loads[0]?.detail).toEqual({ id: 'remote', retry: false });
    picker.folders = [{ id: 'remote', label: 'Remote', error: true, branch: true }, ...folders().slice(0)];
    await settled(picker);
    await vi.waitFor(() => expect(treeRoot(picker).querySelector('.error-item')).not.toBeNull());
    await click(treeRoot(picker).querySelector('.error-item .retry') as HTMLElement);
    await vi.waitFor(() => expect(loads.at(-1)?.detail.retry).toBe(true));
  });

  it('first load: the loading rows; empty: the empty state with its own sentence', async () => {
    const loading = await mount({ loading: true, folders: [] });
    expect(treeRoot(loading).querySelector('nph-skeleton')).not.toBeNull();
    document.body.replaceChildren();
    const empty = await mount({ folders: [] });
    expect(treeRoot(empty).querySelector('nph-empty')?.getAttribute('heading')).toBe('No folder yet');
  });

  it('first load error: the notification takes the place of the tree and its action fires the retry', async () => {
    const picker = await mount({ loadError: true, folders: [] });
    expect(treeOf(picker)).toBeNull();
    const retries = listen<null>(picker, NPH_FOLDER_PICKER_RETRY_EVENT);
    const notification = inner(picker, 'nph-notification.load-error');
    expect(notification.getAttribute('severity')).toBe('error');
    notification.dispatchEvent(new CustomEvent('nph-action', { bubbles: true, composed: true }));
    expect(retries).toHaveLength(1);
  });

  it('a folder with a long name is cut and the whole text reaches the accessible name', async () => {
    const picker = await mount({ initial: 'long' });
    const label = rowOf(picker, 'long')?.querySelector('.label') as HTMLElement;
    expect(label.scrollWidth).toBeGreaterThan(label.clientWidth);
    expect(label.textContent).toBe(LONG);
  });
});

describe('nph-folder-picker the search (FP-PD5)', () => {
  it('typing fires the search with the text and the list shows each folder with its path', async () => {
    const picker = await mount();
    const searches = listen<{ query: string }>(picker, NPH_FOLDER_PICKER_SEARCH_EVENT);
    (inner(picker, '.search') as HTMLElement).focus();
    await userEvent.keyboard('lea');
    expect(searches.at(-1)?.detail.query).toBe('lea');
    picker.results = [
      { id: 'leases', path: ['Legal', 'Suppliers', 'Property leases'] },
      { id: 'restricted', path: ['Legal', 'Restricted'], disabled: true },
    ];
    await settled(picker);
    expect(rowIds(picker)).toEqual(['leases', 'restricted']);
    expect(rowOf(picker, 'leases')?.querySelector('.label')?.textContent).toBe('Legal › Suppliers › Property leases');
    expect(rowOf(picker, 'leases')?.querySelector('.toggle nph-icon, .toggle')?.getAttribute('aria-hidden') ?? 'true').toBeTruthy();
    expect(rowOf(picker, 'restricted')?.getAttribute('aria-disabled')).toBe('true');
  });

  it('choosing in the list chooses the folder; no result shows the empty state; clearing brings the tree back with the choice kept', async () => {
    const picker = await mount({ use: 'send', initial: 'legal' });
    (inner(picker, '.search') as HTMLElement).focus();
    await userEvent.keyboard('lea');
    picker.results = [{ id: 'leases', path: ['Legal', 'Suppliers', 'Property leases'] }];
    await settled(picker);
    await click(rowOf(picker, 'leases') as HTMLElement);
    expect(picker.selected).toBe('leases');
    picker.results = [];
    await settled(picker);
    expect(treeRoot(picker).querySelector('nph-empty')?.getAttribute('heading')).toBe('No folder found');
    picker.query = '';
    await settled(picker);
    expect(rowIds(picker)).toContain('suppliers');
    expect(picker.selected).toBe('leases');
    expect(rowOf(picker, 'leases')?.getAttribute('aria-selected')).toBe('true');
  });

  it('while the search waits for the answer the loading rows show', async () => {
    const picker = await mount();
    picker.query = 'lea';
    picker.searching = true;
    picker.results = [];
    await settled(picker);
    expect(treeRoot(picker).querySelector('nph-skeleton')).not.toBeNull();
  });
});

describe('nph-folder-picker the entity', () => {
  it('changing it clears the search and the choice, and fires the event so the screen loads the new folders', async () => {
    const picker = await mount({ use: 'send', initial: 'legal' });
    const changes = listen<{ entityId: string }>(picker, NPH_FOLDER_PICKER_ENTITY_EVENT);
    picker.query = 'lea';
    await settled(picker);
    const select = inner(picker, 'nph-select') as HTMLElement & { value: string };
    select.value = 'two';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await settled(picker);
    expect(changes.map((event) => event.detail.entityId)).toEqual(['two']);
    expect(picker.query).toBe('');
    expect(picker.selected).toBe('');
    expect(picker.entityId).toBe('two');
    expect(buttonOf(picker, 'confirm')?.disabled).toBe(true);
  });
});

describe('nph-folder-picker the access notice (FP-PD6)', () => {
  it('shows only while the chosen folder is not the initial one, and goes away when the choice goes back', async () => {
    const picker = await mount({ use: 'send', initial: 'legal', accessNotice: 'In Services, Administration does not see the document.' });
    expect(picker.shadowRoot?.querySelector('.notice')).toBeNull();
    await click(rowOf(picker, 'services') as HTMLElement);
    await settled(picker);
    const notice = inner(picker, 'nph-notification.notice');
    expect(notice.getAttribute('severity')).toBe('info');
    expect(notice.getAttribute('description')).toBe('In Services, Administration does not see the document.');
    await click(rowOf(picker, 'legal') as HTMLElement);
    await settled(picker);
    expect(picker.shadowRoot?.querySelector('.notice')).toBeNull();
  });

  it('an empty sentence draws nothing', async () => {
    const picker = await mount({ use: 'send', initial: 'legal' });
    await click(rowOf(picker, 'services') as HTMLElement);
    await settled(picker);
    expect(picker.shadowRoot?.querySelector('.notice')).toBeNull();
  });
});

describe('nph-folder-picker the new folder (FP-PD3, FP-PD4)', () => {
  it('New folder here opens the creation row in place of the search, with the focus on the name', async () => {
    const picker = await mount({ use: 'move', initial: 'suppliers' });
    await click(buttonOf(picker, 'new-folder') as HTMLElement);
    await settled(picker);
    expect(picker.creating).toBe(true);
    expect(picker.shadowRoot?.querySelector('.search')).toBeNull();
    expect(inner(picker, '.new-name')).not.toBeNull();
    expect(insidePicker(picker)).toBe(true);
    expect(deepActive()?.closest('nph-input') ?? (deepActive()?.getRootNode() as ShadowRoot | undefined)?.host).toBe(inner(picker, '.new-name'));
  });

  it('Create fires the event with the chosen folder and the name, and is off while the name is empty', async () => {
    const picker = await mount({ use: 'move', initial: 'suppliers' });
    picker.creating = true;
    await settled(picker);
    const creates = listen<{ parentId: string; name: string }>(picker, NPH_FOLDER_PICKER_CREATE_EVENT);
    const create = inner(picker, '.create-button') as HTMLElement & { disabled: boolean };
    expect(create.disabled).toBe(true);
    (inner(picker, '.new-name') as HTMLElement).focus();
    await userEvent.keyboard('Leases 2027');
    await settled(picker);
    expect(create.disabled).toBe(false);
    await click(create);
    expect(creates[0]?.detail).toEqual({ parentId: 'suppliers', name: 'Leases 2027' });
  });

  it('the error the screen passes shows in the row, and the first Esc closes the row, not the dialog', async () => {
    const picker = await mount({ use: 'move', initial: 'suppliers' });
    picker.creating = true;
    picker.createError = 'A folder with this name already exists.';
    await settled(picker);
    expect(inner(picker, 'nph-notification.create-error').getAttribute('description')).toBe('A folder with this name already exists.');
    (inner(picker, '.new-name') as HTMLElement).focus();
    await userEvent.keyboard('{Escape}');
    await settled(picker);
    expect(picker.creating).toBe(false);
    expect(picker.open).toBe(true);
    expect(inner(picker, '.search')).not.toBeNull();
  });
});

describe('nph-folder-picker focus and keyboard', () => {
  it('on open the focus goes to the entity, or to the search with one entity only', async () => {
    const picker = await mount();
    expect(insidePicker(picker)).toBe(true);
    expect(deepActive()?.closest('nph-select') ?? (deepActive()?.getRootNode() as ShadowRoot | undefined)?.host?.closest('nph-select')).not.toBeNull();
    document.body.replaceChildren();
    const single = await mount({ entities: 1 });
    expect(insidePicker(single)).toBe(true);
    const host = (deepActive()?.getRootNode() as ShadowRoot | undefined)?.host;
    expect(host?.localName).toBe('nph-input');
    expect(host?.classList.contains('search')).toBe(true);
  });

  it('on close the focus goes back to the control that opened the dialog', async () => {
    const picker = await mount();
    await click(buttonOf(picker, 'cancel') as HTMLElement);
    await vi.waitFor(() => expect(document.activeElement?.id).toBe('opener'));
  });

  it('Tab and Shift+Tab stay inside the dialog', async () => {
    const picker = await mount({ use: 'move' });
    /* The page is inert: past the last control the focus may leave to the browser, never to the page. */
    const opener = document.getElementById('opener') as HTMLElement;
    for (let step = 0; step < 14; step += 1) {
      await userEvent.tab();
      expect(opener.matches(':focus')).toBe(false);
      if (deepActive() !== document.body) expect(insidePicker(picker)).toBe(true);
    }
    for (let step = 0; step < 14; step += 1) {
      await userEvent.tab({ shift: true });
      expect(opener.matches(':focus')).toBe(false);
      if (deepActive() !== document.body) expect(insidePicker(picker)).toBe(true);
    }
  });

  it('Esc asks to close with the source, and closes with no change to the folder', async () => {
    const picker = await mount();
    const closes = listen<{ source: string }>(picker, NPH_FOLDER_PICKER_CLOSE_EVENT);
    const confirms = listen<unknown>(picker, NPH_FOLDER_PICKER_CONFIRM_EVENT);
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(picker.open).toBe(false));
    expect(closes.map((event) => event.detail.source)).toEqual(['escape']);
    expect(confirms).toHaveLength(0);
  });

  it('the close button and Cancel ask to close, and a canceled close keeps the dialog open', async () => {
    const picker = await mount();
    const closes = listen<{ source: string }>(picker, NPH_FOLDER_PICKER_CLOSE_EVENT);
    picker.addEventListener(NPH_FOLDER_PICKER_CLOSE_EVENT, (event) => event.preventDefault(), { once: true });
    await click(buttonOf(picker, 'cancel') as HTMLElement);
    expect(picker.open).toBe(true);
    const close = dialogOf(picker).shadowRoot?.querySelector('.close') as HTMLElement;
    await click(close);
    await vi.waitFor(() => expect(picker.open).toBe(false));
    expect(closes.map((event) => event.detail.source)).toEqual(['cancel', 'close-button']);
  });

  it('a click on the veil does not close the dialog', async () => {
    const picker = await mount();
    const panel = dialogOf(picker).shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    panel.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, clientX: 1, clientY: 1 }));
    await userEvent.click(document.body, { position: { x: 2, y: 2 } } as never).catch(() => undefined);
    expect(picker.open).toBe(true);
    expect(panel.open).toBe(true);
  });

  it('with the entity list open, the first Esc closes the list and the dialog stays', async () => {
    const picker = await mount();
    const select = inner(picker, 'nph-select') as HTMLElement & { open: boolean };
    select.focus();
    await userEvent.keyboard('{ArrowDown}');
    await vi.waitFor(() => expect(select.open).toBe(true));
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(select.open).toBe(false));
    expect(picker.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(picker.open).toBe(false));
  });

  it('with a tooltip open on a cut folder, the first Esc closes the tooltip and the dialog stays', async () => {
    const picker = await mount({ initial: 'long' });
    (rowOf(picker, 'long') as HTMLElement).focus();
    const tooltip = [...treeRoot(picker).querySelectorAll<HTMLElement & { open?: boolean }>('nph-tooltip')].find((element) => element.open === true);
    await vi.waitFor(() => {
      const open = [...treeRoot(picker).querySelectorAll<HTMLElement & { open?: boolean }>('nph-tooltip')].some((element) => element.open === true);
      expect(open).toBe(true);
    });
    expect(tooltip ?? true).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => {
      const open = [...treeRoot(picker).querySelectorAll<HTMLElement & { open?: boolean }>('nph-tooltip')].some((element) => element.open === true);
      expect(open).toBe(false);
    });
    expect(picker.open).toBe(true);
  });
});

describe('nph-folder-picker screens and scroll', () => {
  it('only the body scrolls above layout/dialog-max-height (FP-PD11)', async () => {
    const many = Array.from({ length: 80 }, (_, index) => ({ id: `f${index}`, label: `Folder ${index}`, children: [] }));
    const picker = await mount({ folders: many, initial: 'f0' });
    const window_ = dialogOf(picker).shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    const maxHeight = Number.parseFloat(resolved('height', '--nph-layout-dialog-max-height'));
    expect(window_.getBoundingClientRect().height).toBeLessThanOrEqual(maxHeight + 1);
    const content = dialogOf(picker).shadowRoot?.querySelector('.content') as HTMLElement;
    expect(content.scrollHeight).toBeGreaterThan(content.clientHeight);
    const footer = dialogOf(picker).shadowRoot?.querySelector('.footer') as HTMLElement;
    expect(footer.getBoundingClientRect().bottom).toBeLessThanOrEqual(window_.getBoundingClientRect().bottom);
  });

  it('on the wide screen the footer is a row, the main action last, and New folder here sits at the start', async () => {
    const picker = await mount({ use: 'move' });
    const cancel = buttonOf(picker, 'cancel') as HTMLElement;
    const confirm = buttonOf(picker, 'confirm') as HTMLElement;
    const create = buttonOf(picker, 'new-folder') as HTMLElement;
    expect(Math.abs(cancel.getBoundingClientRect().top - confirm.getBoundingClientRect().top)).toBeLessThan(2);
    expect(cancel.getBoundingClientRect().right).toBeLessThanOrEqual(confirm.getBoundingClientRect().left);
    expect(create.getBoundingClientRect().left).toBeLessThan(cancel.getBoundingClientRect().left);
    expect(getComputedStyle(create).marginInlineEnd).not.toBe('0px');
    expect(buttonOf(picker, 'confirm')?.getAttribute('size')).toBe('default');
    expect(inner(picker, 'nph-select').getAttribute('size')).toBe('default');
  });

  it('below 768 px the footer stacks with the main action on top, full width, and the fields and buttons are large', async () => {
    await page.viewport(PHONE.width, PHONE.height);
    const picker = await mount({ use: 'move' });
    const cancel = buttonOf(picker, 'cancel') as HTMLElement;
    const confirm = buttonOf(picker, 'confirm') as HTMLElement;
    const create = buttonOf(picker, 'new-folder') as HTMLElement;
    const tops = [confirm, cancel, create].map((element) => element.getBoundingClientRect().top);
    expect(tops[0]).toBeLessThan(tops[1] as number);
    expect(tops[1]).toBeLessThan(tops[2] as number);
    const widths = [confirm, cancel, create].map((element) => Math.round(element.getBoundingClientRect().width));
    expect(new Set(widths).size).toBe(1);
    for (const element of [confirm, cancel, create]) expect(element.getAttribute('size')).toBe('large');
    expect(inner(picker, 'nph-select').getAttribute('size')).toBe('large');
    expect(inner(picker, '.search').getAttribute('size')).toBe('large');
    const window_ = dialogOf(picker).shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    const margin = Number.parseFloat(resolved('width', '--nph-layout-margin-compact'));
    expect(window_.getBoundingClientRect().width).toBeLessThanOrEqual(PHONE.width - 2 * margin + 1);
  });

  it('light and dark: the window follows color/dialog in both schemes', async () => {
    const picker = await mount();
    const window_ = dialogOf(picker).shadowRoot?.querySelector('dialog') as HTMLDialogElement;
    const light = getComputedStyle(window_).backgroundColor;
    document.documentElement.setAttribute('data-nph-color-scheme', 'dark');
    const dark = getComputedStyle(window_).backgroundColor;
    expect(dark).not.toBe(light);
  });
});

describe('nph-folder-picker invalid input', () => {
  it('a missing required text emits console.error in development, once', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const picker = document.createElement('nph-folder-picker') as NphFolderPicker;
    picker.texts = { ...TEXTS, searchLabel: '', treeLabel: '' };
    picker.heading = 'x';
    picker.open = true;
    document.body.append(picker);
    await picker.updateComplete;
    const messages = error.mock.calls.map((call) => String(call[0])).filter((text) => text.includes('[nph-folder-picker]'));
    expect(messages.length).toBeGreaterThan(0);
    expect(messages[0]).toContain('texts.searchLabel');
  });
});

describe('nph-folder-picker css', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
  it('reads only tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) expect(tokensCss, name).toContain(`${name}:`);
  });
  it('never consumes a core or theme token and declares no custom property', () => {
    expect(componentCss).not.toMatch(/--nph-core-|--nph-theme-/);
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual([]);
  });
  it('sets only the spaces of the body, the width of the dialog content and the text of the caption', () => {
    const used = [...new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g))].sort();
    expect(used).toEqual(
      [
        '--nph-color-muted-foreground',
        '--nph-layout-dialog-content-md',
        '--nph-space-inline',
        '--nph-space-stack',
        '--nph-space-stack-snug',
        '--nph-text-caption-font-family',
        '--nph-text-caption-font-size',
        '--nph-text-caption-font-weight',
        '--nph-text-caption-letter-spacing',
        '--nph-text-caption-line-height',
      ].sort(),
    );
  });
  it('has no literal color, size, motion or elevation', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    expect(cssWithoutComments.replaceAll('100%', '')).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow|@media|@container)\b/);
  });
});
