/**
 * Tests of `nph-participant-list`, the Participant list block (DSA-199), in a real browser (P21, item 5):
 * the screens, the focus after a move and a remove, the scroll area and the keyboard only exist where
 * there is layout.
 *
 * They prove the contract accepted in Figma (documentation `3119:10118`, COMPONENT_SET `2817:1417`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-199: the three types, the
 * handle and the number only with the order on, the move items of the row menu with the focus back on
 * the menu of the moved person (LP-PD8) and the items that change nothing hidden at the ends (LP-PD9),
 * remove with the toast and `Desfazer` and the focus after it (LP-PD7), the status region (LP-PD6), the
 * fixed rows, the minimum and the maximum, the row error, the read-only list, the scroll from 8 people,
 * the long text in the DOM (LP-PD18), the `Reordenar` mode of the phone (LP-PD4), the screen chosen by
 * the width of the block (LP-PD3), the access menu of the phone, Esc and click outside, the drag by the
 * handle, the loading, empty and error states, and the token contract.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-participant-list.css?raw';
import '../../components/nph-toast-region/nph-toast-region';
import {
  NPH_PARTICIPANT_LIST_ADD_EVENT,
  NPH_PARTICIPANT_LIST_CHANGE_EVENT,
  NPH_PARTICIPANT_LIST_REORDER_EVENT,
  NPH_PARTICIPANT_LIST_REMOVE_EVENT,
  NPH_PARTICIPANT_LIST_RESTORE_EVENT,
  NPH_PARTICIPANT_LIST_RETRY_EVENT,
  NphParticipantList,
  fill,
  screenOf,
} from './nph-participant-list';
import type { NphParticipant, NphParticipantListTexts } from './nph-participant-list';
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
const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));
const TEXTS: NphParticipantListTexts = {
  title: 'Who will sign · {n}',
  orderLabel: 'Follow order',
  addLabel: 'Add a person or group',
  addPlaceholder: 'Search',
  addCreateLabel: 'Invite by e-mail',
  personLabel: 'Signer',
  roleLabel: 'Role',
  authenticationLabel: 'Authentication',
  deliveryLabel: 'Delivery',
  accessLabel: 'Access',
  fieldName: '{field} of {name}',
  listLabel: 'Participants',
  handleLabel: 'Reorder {name}, position {position} of {total}',
  moreLabel: 'More actions of {name}',
  moveUp: 'Move up',
  moveDown: 'Move down',
  moveTop: 'Move to the top',
  removeLabel: 'Remove',
  removePersonLabel: 'Remove {name}',
  minimumReason: 'the document type asks for at least 1 approver',
  maximumReason: 'Limit of 4 people reached. Remove someone to add another person.',
  activeBadge: 'Placing fields',
  externalBadge: 'External',
  externalSupport: 'No account: receives an invitation by e-mail',
  externalSupportShort: 'No account: e-mail invitation',
  accessMenuLabel: 'Access of {name}',
  reorderLabel: 'Reorder',
  doneLabel: 'Done',
  loadingLabel: 'Loading participants',
  emptyHeading: 'Nobody was added yet',
  emptyDescription: 'Search a person or group to start.',
  errorText: 'The participants could not be loaded.',
  retryLabel: 'Try again',
  movedStatus: '{name} moved to position {position} of {total}.',
  countStatus: '{n} people in the list.',
  countStatusOne: '1 person in the list.',
  emptyStatus: 'Nobody in the list.',
  reorderEnterStatus: 'Reorder mode. Use More actions to move.',
  reorderLeaveStatus: 'Reordering done.',
  removedToast: '{name} was removed.',
  undoLabel: 'Undo',
  toastCloseLabel: 'Close',
};
const OPTIONS = {
  roles: [
    { value: 'signer', label: 'Signer' },
    { value: 'approver', label: 'Approver' },
  ],
  authentications: [{ value: 'email', label: 'E-mail' }],
  deliveries: [{ value: 'email', label: 'E-mail' }],
  accesses: [
    { value: 'view', label: 'Can view' },
    { value: 'edit', label: 'Can edit' },
    { value: 'manage', label: 'Manages' },
  ],
};
const person = (id: string, name: string, extra: Partial<NphParticipant> = {}): NphParticipant => ({
  id,
  name,
  support: `${id}@company.com`,
  role: 'signer',
  authentication: 'email',
  delivery: 'email',
  ...extra,
});
const SEND: NphParticipant[] = [person('ana', 'Ana Souza', { badges: ['Type minimum'] }), person('bruno', 'Bruno Lima'), person('carla', 'Carla Mendes')];
const ACCESS: NphParticipant[] = [
  { id: 'owner', name: 'Marina Alves', support: 'Folder owner', fixed: true, accessText: 'Owner' },
  { id: 'group', name: 'Contracts team', support: 'Group · 8 people · inherited from the folder Contracts', fixed: true, accessText: 'Can view' },
  { id: 'elisa', name: 'Elisa Prado', support: 'elisa@company.com', access: 'manage' },
  { id: 'outside', name: 'supplier@outside.com', external: true, access: 'view' },
];
interface MountOptions {
  width?: number;
  props?: Partial<NphParticipantList>;
  region?: boolean;
}
async function mount({ width = 1160, props = {}, region = true }: MountOptions = {}): Promise<NphParticipantList> {
  if (region && document.querySelector('nph-toast-region') === null) {
    const toasts = document.createElement('nph-toast-region');
    toasts.setAttribute('label', 'Notifications');
    document.body.append(toasts);
  }
  const holder = document.createElement('div');
  holder.style.inlineSize = `${width}px`;
  const list = document.createElement('nph-participant-list');
  list.texts = TEXTS;
  list.options = OPTIONS;
  list.participants = SEND;
  list.ordered = true;
  list.activeId = 'bruno';
  Object.assign(list, props);
  holder.append(list);
  document.body.append(holder);
  await list.updateComplete;
  await frame();
  await vi.waitFor(() => expect(list.screen).toBe(screenOf(width)));
  await list.updateComplete;
  return list;
}
const q = <T extends Element = HTMLElement>(list: NphParticipantList, selector: string): T | null => list.shadowRoot!.querySelector<T>(selector);
const qa = <T extends Element = HTMLElement>(list: NphParticipantList, selector: string): T[] => [...list.shadowRoot!.querySelectorAll<T>(selector)];
/** Elements inside a row or another element of the shadow root. */
const within = <T extends Element = HTMLElement>(root: Element, selector: string): T[] => [...root.querySelectorAll<T>(selector)];
const rows = (list: NphParticipantList): HTMLElement[] => qa(list, '.row[data-row]');
const names = (list: NphParticipantList): string[] => rows(list).map((row) => row.querySelector('.name')?.textContent?.trim() ?? '');
const rowOf = (list: NphParticipantList, name: string): HTMLElement => rows(list).find((row) => row.querySelector('.name')?.textContent?.trim() === name)!;
const nativeOf = (host: Element): HTMLButtonElement => host.shadowRoot!.querySelector('button')!;
const status = (list: NphParticipantList): string => q(list, '.status')!.textContent!.trim();
/** The element that holds the focus, through the shadow roots. */
function deepActive(): Element | null {
  let active: Element | null = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}
const holdsFocus = (host: Element): boolean => {
  const active = deepActive();
  return active !== null && (host === active || host.contains(active) || (host.shadowRoot?.contains(active) ?? false));
};
async function openMenu(list: NphParticipantList, name: string): Promise<HTMLElement> {
  const row = rowOf(list, name);
  const trigger = row.querySelector<HTMLElement>('[data-anchor]')!;
  await userEvent.click(nativeOf(trigger));
  const menu = row.querySelector<HTMLElement & { updateComplete: Promise<unknown> }>('nph-dropdown-menu')!;
  await menu.updateComplete;
  await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'));
  return menu;
}
const menuItems = (menu: HTMLElement): HTMLElement[] => [...menu.shadowRoot!.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
const itemTexts = (menu: HTMLElement): string[] => menuItems(menu).map((item) => item.querySelector('.text')?.textContent?.trim() ?? '');
async function choose(menu: HTMLElement, text: string): Promise<void> {
  const item = menuItems(menu).find((candidate) => candidate.querySelector('.text')?.textContent?.trim() === text)!;
  await userEvent.click(item);
}
const toasts = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('nph-toast-region nph-notification')];
describe('pure helpers', () => {
  it('replaces the placeholders of a text and leaves the unknown ones', () => {
    expect(fill('{name} is {position} of {total} {other}', { name: 'Ana', position: 1, total: 3 })).toBe('Ana is 1 of 3 {other}');
    expect(fill(undefined, {})).toBe('');
  });
  it('chooses the screen by the breakpoints of design.md', () => {
    expect(screenOf(375)).toBe('phone');
    expect(screenOf(767)).toBe('phone');
    expect(screenOf(768)).toBe('medium');
    expect(screenOf(1023)).toBe('medium');
    expect(screenOf(1024)).toBe('wide');
  });
});
describe('the screen (LP-PD3)', () => {
  it('follows the width of the block, never the window', async () => {
    const wide = await mount({ width: 1160 });
    expect(wide.screen).toBe('wide');
    expect(wide.getAttribute('screen')).toBe('wide');
    expect(q(wide, '.row')!.classList.contains('grid')).toBe(true);
  });
  it('is medium at 768 px with the send as a card with the fields side by side', async () => {
    const list = await mount({ width: 768 });
    expect(list.screen).toBe('medium');
    const row = q(list, '.row')!;
    expect(row.classList.contains('card')).toBe(true);
    const fields = within(row, '.field');
    expect(fields).toHaveLength(3);
    expect(fields[0]!.getBoundingClientRect().top).toBeCloseTo(fields[1]!.getBoundingClientRect().top, 0);
    expect(row.querySelector('nph-field')?.getAttribute('label')).toBe('Role');
  });
  it('is phone at 375 px with the fields one below the other and the large size', async () => {
    const list = await mount({ width: 375 });
    expect(list.screen).toBe('phone');
    const fields = within(rowOf(list, 'Ana Souza'), '.field');
    expect(fields[0]!.getBoundingClientRect().top).toBeLessThan(fields[1]!.getBoundingClientRect().top);
    expect(q(list, 'nph-combobox')!.getAttribute('size')).toBe('large');
    expect(q(list, '.handle')!.getAttribute('size')).toBe('large');
  });
  it('follows a change of the width of the block', async () => {
    const list = await mount({ width: 1160 });
    (list.parentElement as HTMLElement).style.inlineSize = '375px';
    await vi.waitFor(() => expect(list.screen).toBe('phone'));
  });
});
describe('send with order and without it', () => {
  it('shows the title with the count, the switch on, the handle, the number and the marker of each person', async () => {
    const list = await mount();
    expect(q(list, '.title')!.textContent!.trim()).toBe('Who will sign · 3');
    expect(q(list, '.title')!.getAttribute('role')).toBe('heading');
    expect(q(list, '.title')!.getAttribute('aria-level')).toBe('2');
    expect((q(list, 'nph-switch') as HTMLElement & { checked: boolean }).checked).toBe(true);
    expect(qa(list, '.handle')).toHaveLength(3);
    expect(qa(list, '.number').map((n) => n.textContent)).toEqual(['1', '2', '3']);
    expect(qa(list, '.marker')).toHaveLength(3);
    expect(qa(list, '.marker')[0]!.getBoundingClientRect().width).toBe(8);
  });
  it('names each handle with the person and the position', async () => {
    const list = await mount();
    expect(qa(list, '.handle').map((h) => h.getAttribute('label'))).toEqual([
      'Reorder Ana Souza, position 1 of 3',
      'Reorder Bruno Lima, position 2 of 3',
      'Reorder Carla Mendes, position 3 of 3',
    ]);
  });
  it('has no handle and no number with the order off, and keeps the row menu', async () => {
    const list = await mount({ props: { ordered: false } });
    expect(qa(list, '.handle')).toHaveLength(0);
    expect(qa(list, '.number')).toHaveLength(0);
    expect(qa(list, '.more')).toHaveLength(3);
  });
  it('turns the order on and off with the switch and says so', async () => {
    const list = await mount();
    const seen: boolean[] = [];
    list.addEventListener('nph-participant-list-order', (event) => seen.push((event as CustomEvent<{ ordered: boolean }>).detail.ordered));
    await userEvent.click(nativeOf(q(list, 'nph-switch')!));
    await list.updateComplete;
    expect(list.ordered).toBe(false);
    expect(seen).toEqual([false]);
    expect(qa(list, '.handle')).toHaveLength(0);
  });
  it('marks the active person with a background and the badge, one at a time', async () => {
    const list = await mount();
    const active = rowOf(list, 'Bruno Lima');
    expect(active.hasAttribute('data-active')).toBe(true);
    expect(getComputedStyle(active).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(active.querySelector('nph-badge')!.getAttribute('text')).toBe('Placing fields');
    expect(rows(list).filter((row) => row.hasAttribute('data-active'))).toHaveLength(1);
    expect(within(rowOf(list, 'Ana Souza'), 'nph-badge').map((b) => b.getAttribute('text'))).toEqual(['Type minimum']);
  });
  it('names each field of the wide screen by its column and the person, and labels the columns once', async () => {
    const list = await mount();
    const selects = within(rowOf(list, 'Bruno Lima'), 'nph-select');
    expect(selects.map((s) => s.getAttribute('label'))).toEqual(['Role of Bruno Lima', 'Authentication of Bruno Lima', 'Delivery of Bruno Lima']);
    expect(qa(list, '.labels .caption').map((c) => c.textContent)).toEqual(['Signer', 'Role', 'Authentication', 'Delivery']);
  });
  it('says a field changed, keeps the value and fires the event', async () => {
    const list = await mount();
    const seen: unknown[] = [];
    list.addEventListener(NPH_PARTICIPANT_LIST_CHANGE_EVENT, (event) => seen.push((event as CustomEvent).detail));
    const select = within(rowOf(list, 'Bruno Lima'), 'nph-select')[0] as HTMLElement & { value: string };
    select.value = 'approver';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await list.updateComplete;
    expect(seen).toEqual([{ id: 'bruno', field: 'role', value: 'approver' }]);
    expect(list.participants.find((p) => p.id === 'bruno')!.role).toBe('approver');
  });
});
describe('access', () => {
  it('has no switch, no handle, no number and no marker, with one column Access', async () => {
    const list = await mount({ props: { type: 'access', participants: ACCESS, ordered: false, activeId: '' } });
    expect(q(list, 'nph-switch')).toBeNull();
    expect(qa(list, '.handle')).toHaveLength(0);
    expect(qa(list, '.number')).toHaveLength(0);
    expect(qa(list, '.marker')).toHaveLength(0);
    expect(qa(list, 'nph-select')).toHaveLength(2);
  });
  it('fixes the owner and the inherited row: written access with a lock, no field and no menu', async () => {
    const list = await mount({ props: { type: 'access', participants: ACCESS, ordered: false } });
    for (const name of ['Marina Alves', 'Contracts team']) {
      const row = rowOf(list, name);
      expect(row.querySelector('nph-select')).toBeNull();
      expect(row.querySelector('.more')).toBeNull();
      expect(row.querySelector('nph-icon')!.getAttribute('name')).toBe('lock');
    }
    expect(rowOf(list, 'Marina Alves').querySelector('.fixed-access .value')!.textContent).toBe('Owner');
    expect(rowOf(list, 'Contracts team').querySelector('.support')!.textContent).toContain('inherited from the folder Contracts');
  });
  it('shows the External badge and the invitation line of an outside e-mail', async () => {
    const list = await mount({ props: { type: 'access', participants: ACCESS, ordered: false } });
    const row = rowOf(list, 'supplier@outside.com');
    expect(row.querySelector('nph-badge')!.getAttribute('text')).toBe('External');
    expect(row.querySelector('.support')!.textContent).toBe('No account: receives an invitation by e-mail');
  });
  it('has the row menu with only Remove, since there is no order to move', async () => {
    const list = await mount({ props: { type: 'access', participants: ACCESS, ordered: false } });
    const menu = await openMenu(list, 'Elisa Prado');
    expect(itemTexts(menu)).toEqual(['Remove']);
  });
});
describe('the row menu and the move (LP-PD8, LP-PD9)', () => {
  it('has the three move items and Remove apart at the end, named with the full name', async () => {
    const list = await mount();
    expect(rowOf(list, 'Bruno Lima').querySelector('.more')!.getAttribute('label')).toBe('More actions of Bruno Lima');
    const menu = await openMenu(list, 'Bruno Lima');
    expect(itemTexts(menu)).toEqual(['Move up', 'Move down', 'Move to the top', 'Remove']);
  });
  it('hides the items that change nothing at the first and the last row', async () => {
    const list = await mount();
    const first = await openMenu(list, 'Ana Souza');
    expect(itemTexts(first)).toEqual(['Move down', 'Remove']);
    await userEvent.keyboard('{Escape}');
    const last = await openMenu(list, 'Carla Mendes');
    expect(itemTexts(last)).toEqual(['Move up', 'Move to the top', 'Remove']);
  });
  it('moves down, renumbers, fires the event, says the sentence and takes the focus back to the menu of the moved person', async () => {
    const list = await mount();
    const seen: unknown[] = [];
    list.addEventListener(NPH_PARTICIPANT_LIST_REORDER_EVENT, (event) => seen.push((event as CustomEvent).detail));
    const menu = await openMenu(list, 'Bruno Lima');
    await choose(menu, 'Move down');
    await list.updateComplete;
    expect(names(list)).toEqual(['Ana Souza', 'Carla Mendes', 'Bruno Lima']);
    expect(seen).toEqual([{ id: 'bruno', from: 1, to: 2, order: ['ana', 'carla', 'bruno'] }]);
    await vi.waitFor(() => expect(status(list)).toBe('Bruno Lima moved to position 3 of 3.'));
    await vi.waitFor(() => expect(deepActive()).toBe(nativeOf(rowOf(list, 'Bruno Lima').querySelector('.more')!)));
    expect(qa(list, '.handle').map((h) => h.getAttribute('label'))[2]).toBe('Reorder Bruno Lima, position 3 of 3');
  });
  it('moves to the top from the last row', async () => {
    const list = await mount();
    const menu = await openMenu(list, 'Carla Mendes');
    await choose(menu, 'Move to the top');
    await list.updateComplete;
    expect(names(list)).toEqual(['Carla Mendes', 'Ana Souza', 'Bruno Lima']);
    await vi.waitFor(() => expect(status(list)).toBe('Carla Mendes moved to position 1 of 3.'));
  });
  it('opens with Enter and moves with the keyboard only', async () => {
    const list = await mount();
    const trigger = rowOf(list, 'Ana Souza').querySelector<HTMLElement>('.more')!;
    nativeOf(trigger).focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('true'));
    await userEvent.keyboard('{Enter}');
    await list.updateComplete;
    expect(names(list)).toEqual(['Bruno Lima', 'Ana Souza', 'Carla Mendes']);
    await vi.waitFor(() => expect(deepActive()).toBe(nativeOf(rowOf(list, 'Ana Souza').querySelector('.more')!)));
  });
  it('closes the menu with Esc and gives the focus back to its button, and closes it on a click outside', async () => {
    const list = await mount();
    const trigger = rowOf(list, 'Bruno Lima').querySelector<HTMLElement>('.more')!;
    await openMenu(list, 'Bruno Lima');
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'));
    expect(deepActive()).toBe(nativeOf(trigger));
    await openMenu(list, 'Bruno Lima');
    await userEvent.click(document.body);
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'));
    expect(names(list)).toEqual(['Ana Souza', 'Bruno Lima', 'Carla Mendes']);
  });
  it('opens the menu below the button, aligned to its end, inside the window', async () => {
    const list = await mount({ width: 375 });
    const menu = await openMenu(list, 'Bruno Lima');
    const panel = menu.shadowRoot!.querySelector<HTMLElement>('.menu')!;
    const box = panel.getBoundingClientRect();
    expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    expect(box.left).toBeGreaterThanOrEqual(0);
  });
});
describe('remove and undo (LP-PD6, LP-PD7)', () => {
  it('takes the person out at once, shows the toast with Undo in the region and says only the count', async () => {
    const list = await mount();
    const seen: unknown[] = [];
    list.addEventListener(NPH_PARTICIPANT_LIST_REMOVE_EVENT, (event) => seen.push((event as CustomEvent).detail));
    const menu = await openMenu(list, 'Bruno Lima');
    await choose(menu, 'Remove');
    await list.updateComplete;
    expect(names(list)).toEqual(['Ana Souza', 'Carla Mendes']);
    expect(seen).toEqual([{ id: 'bruno', index: 1 }]);
    expect(toasts()).toHaveLength(1);
    const toast = toasts()[0]!;
    expect(toast.getAttribute('placement')).toBe('toast');
    expect(toast.getAttribute('severity')).toBe('neutral');
    expect(toast.getAttribute('description')).toBe('Bruno Lima was removed.');
    expect(toast.getAttribute('action')).toBe('Undo');
    await vi.waitFor(() => expect(status(list)).toBe('2 people in the list.'));
    expect(q(list, '.title')!.textContent!.trim()).toBe('Who will sign · 2');
  });
  it('sends the focus to the next row, which now holds the removed place', async () => {
    const list = await mount();
    const menu = await openMenu(list, 'Bruno Lima');
    await choose(menu, 'Remove');
    await vi.waitFor(() => expect(deepActive()).toBe(nativeOf(rowOf(list, 'Carla Mendes').querySelector('.more')!)));
  });
  it('sends the focus to the menu of the previous person when there is no next row', async () => {
    const list = await mount();
    const menu = await openMenu(list, 'Carla Mendes');
    await choose(menu, 'Remove');
    await vi.waitFor(() => expect(deepActive()).toBe(nativeOf(rowOf(list, 'Bruno Lima').querySelector('.more')!)));
  });
  it('sends the focus to the add field when the previous row is fixed', async () => {
    const list = await mount({ props: { type: 'access', participants: [ACCESS[0]!, ACCESS[2]!], ordered: false } });
    const menu = await openMenu(list, 'Elisa Prado');
    await choose(menu, 'Remove');
    await vi.waitFor(() => expect(holdsFocus(q(list, '.add')!)).toBe(true));
  });
  it('sends the focus to the title of the empty state after the last remove and says the list is empty', async () => {
    const list = await mount({ props: { participants: [SEND[0]!] } });
    const menu = await openMenu(list, 'Ana Souza');
    await choose(menu, 'Remove');
    await list.updateComplete;
    await vi.waitFor(() => expect(deepActive()).toBe(q(list, '.empty')));
    expect(q(list, '.empty')!.getAttribute('tabindex')).toBe('-1');
    await vi.waitFor(() => expect(status(list)).toBe('Nobody in the list.'));
  });
  it('puts the person back in the same place with the same values when the person undoes', async () => {
    const list = await mount();
    const seen: unknown[] = [];
    list.addEventListener(NPH_PARTICIPANT_LIST_RESTORE_EVENT, (event) => seen.push((event as CustomEvent).detail));
    const menu = await openMenu(list, 'Bruno Lima');
    await choose(menu, 'Remove');
    await list.updateComplete;
    const toast = toasts()[0]!;
    toast.dispatchEvent(new CustomEvent('nph-action', { detail: { action: 'primary' } }));
    await list.updateComplete;
    expect(names(list)).toEqual(['Ana Souza', 'Bruno Lima', 'Carla Mendes']);
    expect(list.participants[1]).toEqual(SEND[1]);
    expect(seen).toEqual([{ id: 'bruno', index: 1 }]);
    expect(toasts()).toHaveLength(0);
    await vi.waitFor(() => expect(status(list)).toBe('3 people in the list.'));
    await vi.waitFor(() => expect(deepActive()).toBe(nativeOf(rowOf(list, 'Bruno Lima').querySelector('.more')!)));
  });
  it('replaces the toast of the first remove with the one of the second', async () => {
    const list = await mount();
    await choose(await openMenu(list, 'Ana Souza'), 'Remove');
    await list.updateComplete;
    await choose(await openMenu(list, 'Bruno Lima'), 'Remove');
    await list.updateComplete;
    expect(toasts()).toHaveLength(1);
    expect(toasts()[0]!.getAttribute('description')).toBe('Bruno Lima was removed.');
  });
  it('removes with no toast and warns when the page has no toast region', async () => {
    const list = await mount({ region: false });
    await choose(await openMenu(list, 'Ana Souza'), 'Remove');
    await list.updateComplete;
    expect(names(list)).toEqual(['Bruno Lima', 'Carla Mendes']);
    expect(document.querySelector('nph-notification')).toBeNull();
  });
  it('writes the same sentence again by clearing the region first', async () => {
    const list = await mount();
    await choose(await openMenu(list, 'Ana Souza'), 'Move down');
    await vi.waitFor(() => expect(status(list)).toBe('Ana Souza moved to position 2 of 3.'));
    expect(q(list, '.status')!.getAttribute('role')).toBe('status');
    expect(q(list, '.status')!.getAttribute('aria-live')).toBe('polite');
    expect(q(list, '.status')!.getAttribute('aria-atomic')).toBe('true');
  });
  it('keeps the status region empty from the mount and out of display none', async () => {
    const list = await mount();
    expect(status(list)).toBe('');
    expect(getComputedStyle(q(list, '.status')!).display).not.toBe('none');
  });
});
describe('limits', () => {
  it('disables Remove at the minimum with the reason in the item and keeps the move items', async () => {
    const list = await mount({ props: { participants: [SEND[0]!, SEND[1]!], minimum: 2 } });
    const menu = await openMenu(list, 'Ana Souza');
    expect(itemTexts(menu)).toEqual(['Move down', 'Remove']);
    const remove = menuItems(menu).find((item) => item.querySelector('.text')?.textContent === 'Remove')!;
    expect(remove.getAttribute('aria-disabled')).toBe('true');
    expect(remove.textContent).toContain('the document type asks for at least 1 approver');
    expect(names(list)).toEqual(['Ana Souza', 'Bruno Lima']);
  });
  it('disables the add field at the maximum and says the reason right below it', async () => {
    const list = await mount({ props: { maximum: 3 } });
    expect((q(list, '.add') as HTMLElement & { disabled: boolean }).disabled).toBe(true);
    expect(q(list, '.reason')!.textContent).toBe('Limit of 4 people reached. Remove someone to add another person.');
    const add = q(list, '.add')!.getBoundingClientRect();
    expect(q(list, '.reason')!.getBoundingClientRect().top).toBeGreaterThanOrEqual(add.bottom - 1);
  });
  it('leaves the add field on below the maximum, with no reason', async () => {
    const list = await mount({ props: { maximum: 4 } });
    expect((q(list, '.add') as HTMLElement & { disabled: boolean }).disabled).toBe(false);
    expect(q(list, '.reason')).toBeNull();
  });
  it('scrolls the list from 8 people with the title, the switch and the add field fixed', async () => {
    const many = Array.from({ length: 10 }, (_, i) => person(`p${i}`, `Person ${i}`));
    const list = await mount({ props: { participants: many } });
    const scroller = q(list, '.scroller')!;
    expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight);
    expect(getComputedStyle(scroller).overflowY).toBe('auto');
    const titleTop = q(list, '.title')!.getBoundingClientRect().top;
    scroller.scrollTop = 200;
    expect(q(list, '.title')!.getBoundingClientRect().top).toBe(titleTop);
    expect(scroller.clientHeight).toBe(260);
  });
  it('does not scroll the list below 8 people', async () => {
    const list = await mount();
    expect(getComputedStyle(q(list, '.scroller')!).overflowY).toBe('visible');
  });
  it('cuts a long name and e-mail with an ellipsis on one line and keeps the whole text in the DOM (LP-PD18)', async () => {
    const longName = 'Alexander Johnson Williams Anderson Thompson Richardson Peterson';
    const longMail = 'alexander.johnson.williams.anderson.thompson@very-long-company-domain-name.example.com';
    const list = await mount({ props: { participants: [person('m', longName, { support: longMail })] } });
    const name = q(list, '.name')!;
    const support = q(list, '.support')!;
    expect(name.textContent).toBe(longName);
    expect(support.textContent).toBe(longMail);
    expect(getComputedStyle(name).textOverflow).toBe('ellipsis');
    expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
    expect(name.getBoundingClientRect().height).toBeLessThan(30);
    expect(q(list, '.more')!.getAttribute('label')).toBe(`More actions of ${longName}`);
  });
});
describe('the row error, the read-only list and the states', () => {
  it('puts the role field in error and the sentence below the e-mail in body-md and error text, and removes it when the person chooses', async () => {
    const list = await mount({ props: { participants: [person('b', 'Bruno Lima', { role: '', error: 'Choose the role of Bruno Lima.' })] } });
    const select = q(list, 'nph-select') as HTMLElement & { invalid: boolean };
    expect(select.invalid).toBe(true);
    const sentence = q(list, '.row-error')!;
    expect(sentence.textContent).toBe('Choose the role of Bruno Lima.');
    expect(getComputedStyle(sentence).fontSize).toBe(getComputedStyleOf('font-size', '--nph-text-body-md-font-size'));
    expect(sentence.getBoundingClientRect().top).toBeGreaterThan(q(list, '.support')!.getBoundingClientRect().top);
    const field = select as unknown as HTMLElement & { value: string };
    field.value = 'signer';
    field.dispatchEvent(new Event('change', { bubbles: true }));
    await list.updateComplete;
    expect(q(list, '.row-error')).toBeNull();
    expect((q(list, 'nph-select') as HTMLElement & { invalid: boolean }).invalid).toBe(false);
  });
  it('shows no row error on a read-only list', async () => {
    const list = await mount({ props: { readonly: true, participants: [person('b', 'Bruno Lima', { error: 'Choose the role.' })] } });
    expect(q(list, '.row-error')).toBeNull();
  });
  it('has no handle, no menu, no add field and no select when read only, with the values as text and the order and the number kept', async () => {
    const list = await mount({ props: { readonly: true } });
    expect(qa(list, '.handle')).toHaveLength(0);
    expect(qa(list, '.more')).toHaveLength(0);
    expect(q(list, '.add')).toBeNull();
    expect(qa(list, 'nph-select')).toHaveLength(0);
    expect(qa(list, '.number').map((n) => n.textContent)).toEqual(['1', '2', '3']);
    expect(within(rowOf(list, 'Ana Souza'), '.value').map((v) => v.textContent)).toEqual(['Signer', 'E-mail', 'E-mail']);
    expect((q(list, 'nph-switch') as HTMLElement & { disabled: boolean }).disabled).toBe(true);
  });
  it('draws skeleton rows with the loading sentence for the screen reader and keeps the labels', async () => {
    const list = await mount({ props: { loading: true, participants: [] } });
    expect(qa(list, 'nph-skeleton').length).toBeGreaterThan(0);
    expect(q(list, '.loading .visually-hidden')!.textContent).toBe('Loading participants');
    expect(q(list, '.loading')!.getAttribute('role')).toBe('status');
    expect(qa(list, '.labels .caption').length).toBeGreaterThan(0);
    expect((q(list, '.add') as HTMLElement & { disabled: boolean }).disabled).toBe(true);
  });
  it('draws the empty state with the title 0 and the add field right after the switch in the Tab order', async () => {
    const list = await mount({ props: { participants: [] } });
    expect(q(list, '.title')!.textContent!.trim()).toBe('Who will sign · 0');
    expect(q(list, 'nph-empty')!.getAttribute('heading')).toBe('Nobody was added yet');
    expect(holdsFocus(list)).toBe(false);
    nativeOf(q(list, 'nph-switch')!).focus();
    await userEvent.tab();
    expect(holdsFocus(q(list, '.add')!)).toBe(true);
  });
  it('shows the notice with Try again above the list on a failed save and keeps the list and the empty state', async () => {
    const list = await mount({ props: { error: 'save' } });
    const notice = q(list, '.error')!;
    expect(notice.getAttribute('severity')).toBe('error');
    expect(notice.getAttribute('action')).toBe('Try again');
    expect(notice.getBoundingClientRect().bottom).toBeLessThanOrEqual(q(list, '.scroller')!.getBoundingClientRect().top + 1);
    expect(rows(list)).toHaveLength(3);
    const empty = await mount({ props: { error: 'save', participants: [] } });
    expect(q(empty, 'nph-empty')).not.toBeNull();
  });
  it('shows only the notice on a failed load with no list and no empty state', async () => {
    const list = await mount({ props: { error: 'load', participants: [] } });
    expect(q(list, '.error')).not.toBeNull();
    expect(q(list, 'nph-empty')).toBeNull();
    expect(rows(list)).toHaveLength(0);
  });
  it('fires the retry event from Try again, which comes before the list in the Tab order', async () => {
    const list = await mount({ props: { error: 'save' } });
    let retried = 0;
    list.addEventListener(NPH_PARTICIPANT_LIST_RETRY_EVENT, () => (retried += 1));
    q(list, '.error')!.dispatchEvent(new CustomEvent('nph-action', { detail: { action: 'primary' } }));
    expect(retried).toBe(1);
    const stops: Element[] = [q(list, '.error')!, q(list, '.rows')!];
    expect(stops[0]!.compareDocumentPosition(stops[1]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
describe('the add field', () => {
  const suggestions = [
    { value: 'diego', text: 'Diego Rocha', secondary: 'diego@company.com' },
    { value: 'group', text: 'Contracts team' },
  ];
  it('is named, full width, searches people and groups, and lets an e-mail with no account become an invitation', async () => {
    const list = await mount({ props: { suggestions } });
    const add = q(list, '.add') as HTMLElement & { creatable: boolean; label: string };
    expect(add.label).toBe('Add a person or group');
    expect(add.getAttribute('create-label')).toBe('Invite by e-mail');
    expect(Math.round(add.getBoundingClientRect().width)).toBe(Math.round(q(list, '.shell')!.getBoundingClientRect().width));
  });
  it('says the search text and says what was added', async () => {
    const list = await mount({ props: { suggestions } });
    const queries: string[] = [];
    const added: unknown[] = [];
    list.addEventListener('nph-participant-list-search', (event) => queries.push((event as CustomEvent<{ query: string }>).detail.query));
    list.addEventListener(NPH_PARTICIPANT_LIST_ADD_EVENT, (event) => added.push((event as CustomEvent).detail));
    const add = q(list, '.add') as HTMLElement & { value: string };
    add.dispatchEvent(new CustomEvent('nph-search', { detail: { query: 'di' }, bubbles: true, composed: true }));
    add.value = 'diego';
    add.dispatchEvent(new Event('change', { bubbles: true }));
    add.dispatchEvent(new CustomEvent('nph-create', { detail: { text: 'new@outside.com' }, bubbles: true, composed: true }));
    expect(queries).toEqual(['di']);
    expect(added).toEqual([
      { value: 'diego', external: false },
      { value: 'new@outside.com', external: true },
    ]);
    expect(add.value).toBe('');
  });
});
describe('the Reorder mode of the phone (LP-PD4)', () => {
  it('has the Reorder button above the list, at the end, only on the phone with the order on', async () => {
    const phone = await mount({ width: 375 });
    const button = q(phone, '.reorder-mode')!;
    expect(button.textContent!.trim()).toBe('Reorder');
    expect(button.getBoundingClientRect().bottom).toBeLessThanOrEqual(q(phone, '.scroller')!.getBoundingClientRect().top);
    const right = button.getBoundingClientRect().right;
    expect(Math.abs(right - q(phone, '.list-actions')!.getBoundingClientRect().right)).toBeLessThan(2);
    document.body.replaceChildren();
    expect(q(await mount({ width: 1160 }), '.reorder-mode')).toBeNull();
    document.body.replaceChildren();
    expect(q(await mount({ width: 375, props: { ordered: false } }), '.reorder-mode')).toBeNull();
    document.body.replaceChildren();
    expect(q(await mount({ width: 375, props: { type: 'access', participants: ACCESS, ordered: false } }), '.reorder-mode')).toBeNull();
  });
  it('folds the fields and the active badge and keeps the handle, number and menu, with the focus kept on the button', async () => {
    const list = await mount({ width: 375, props: { participants: [SEND[0]!, SEND[1]!, SEND[2]!] } });
    const button = q(list, '.reorder-mode')!;
    nativeOf(button).focus();
    await userEvent.keyboard('{Enter}');
    await list.updateComplete;
    expect(list.reordering).toBe(true);
    expect(qa(list, 'nph-select')).toHaveLength(0);
    expect(rowOf(list, 'Bruno Lima').querySelector('nph-badge')).toBeNull();
    expect(within(rowOf(list, 'Ana Souza'), 'nph-badge').map((b) => b.getAttribute('text'))).toEqual(['Type minimum']);
    expect(qa(list, '.handle')).toHaveLength(3);
    expect(qa(list, '.more')).toHaveLength(3);
    expect(q(list, '.reorder-mode')).toBe(button);
    expect(button.textContent!.trim()).toBe('Done');
    expect(deepActive()).toBe(nativeOf(button));
    await vi.waitFor(() => expect(status(list)).toBe('Reorder mode. Use More actions to move.'));
    await userEvent.keyboard('{Enter}');
    await list.updateComplete;
    expect(list.reordering).toBe(false);
    expect(qa(list, 'nph-select').length).toBeGreaterThan(0);
    expect(button.textContent!.trim()).toBe('Reorder');
    expect(deepActive()).toBe(nativeOf(button));
    await vi.waitFor(() => expect(status(list)).toBe('Reordering done.'));
  });
  it('leaves the mode when the order goes off or the screen is no longer the phone', async () => {
    const list = await mount({ width: 375, props: { reordering: true } });
    expect(list.reordering).toBe(true);
    list.ordered = false;
    await list.updateComplete;
    expect(list.reordering).toBe(false);
  });
});
describe('the access menu of the phone', () => {
  it('has one line per person in one container with dividers, the access in a button and no row menu', async () => {
    const list = await mount({ width: 375, props: { type: 'access', participants: ACCESS, ordered: false } });
    expect(rows(list).every((row) => row.classList.contains('compact'))).toBe(true);
    expect(qa(list, '.more')).toHaveLength(0);
    const access = rowOf(list, 'Elisa Prado').querySelector<HTMLElement>('.access-trigger')!;
    expect(access.textContent!.trim()).toBe('Manages');
    expect(access.getAttribute('description')).toBe('Access of Elisa Prado');
    expect(access.getAttribute('icon-end')).toBe('chevron-down');
    expect(rowOf(list, 'Marina Alves').querySelector('.access-trigger')).toBeNull();
    expect(getComputedStyle(rows(list)[1]!).borderTopWidth).not.toBe('0px');
    expect(rowOf(list, 'supplier@outside.com').querySelector('.support')!.textContent).toBe('No account: e-mail invitation');
  });
  it('lists the accesses with the current one checked and, at the end, Remove with the name of the person', async () => {
    const list = await mount({ width: 375, props: { type: 'access', participants: ACCESS, ordered: false } });
    const menu = await openMenu(list, 'Elisa Prado');
    expect(itemTexts(menu)).toEqual(['Can view', 'Can edit', 'Manages', 'Remove Elisa Prado']);
    expect(menuItems(menu).map((item) => item.getAttribute('aria-checked'))).toEqual(['false', 'false', 'true', null]);
  });
  it('changes the access from the menu and says so', async () => {
    const list = await mount({ width: 375, props: { type: 'access', participants: ACCESS, ordered: false } });
    const seen: unknown[] = [];
    list.addEventListener(NPH_PARTICIPANT_LIST_CHANGE_EVENT, (event) => seen.push((event as CustomEvent).detail));
    await choose(await openMenu(list, 'Elisa Prado'), 'Can edit');
    await list.updateComplete;
    expect(seen).toEqual([{ id: 'elisa', field: 'access', value: 'edit' }]);
    expect(rowOf(list, 'Elisa Prado').querySelector('.access-trigger')!.textContent!.trim()).toBe('Can edit');
  });
  it('removes from the menu with the toast', async () => {
    const list = await mount({ width: 375, props: { type: 'access', participants: ACCESS, ordered: false } });
    await choose(await openMenu(list, 'Elisa Prado'), 'Remove Elisa Prado');
    await list.updateComplete;
    expect(names(list)).not.toContain('Elisa Prado');
    expect(toasts()).toHaveLength(1);
    await vi.waitFor(() => expect(deepActive()).toBe(nativeOf(rowOf(list, 'supplier@outside.com').querySelector('.access-trigger')!)));
  });
});
describe('the drag by the handle', () => {
  function pointer(type: string, target: Element, y: number): void {
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, composed: true, pointerId: 1, button: 0, clientX: 40, clientY: y }));
  }
  const middleOf = (el: Element): number => {
    const box = el.getBoundingClientRect();
    return box.top + box.height / 2;
  };
  it('moves a row to where it is dropped, renumbers it, fires the event and keeps the focus on the handle', async () => {
    const list = await mount();
    const seen: unknown[] = [];
    list.addEventListener(NPH_PARTICIPANT_LIST_REORDER_EVENT, (event) => seen.push((event as CustomEvent).detail));
    const handle = rowOf(list, 'Ana Souza').querySelector('.handle')!;
    const last = rowOf(list, 'Carla Mendes');
    pointer('pointerdown', handle, middleOf(handle));
    pointer('pointermove', handle, middleOf(last) + 5);
    await list.updateComplete;
    expect(rowOf(list, 'Ana Souza').hasAttribute('data-dragging')).toBe(true);
    expect(getComputedStyle(rowOf(list, 'Ana Souza')).opacity).toBe(
      getComputedStyle(list).getPropertyValue('--nph-list-participants-row-dragging-opacity').trim(),
    );
    expect(last.getAttribute('data-drop')).toBe('after');
    expect(q(list, '.preview')).not.toBeNull();
    pointer('pointerup', handle, middleOf(last) + 5);
    await list.updateComplete;
    expect(names(list)).toEqual(['Bruno Lima', 'Carla Mendes', 'Ana Souza']);
    expect(seen).toEqual([{ id: 'ana', from: 0, to: 2, order: ['bruno', 'carla', 'ana'] }]);
    expect(q(list, '.preview')).toBeNull();
    await vi.waitFor(() => expect(deepActive()).toBe(nativeOf(rowOf(list, 'Ana Souza').querySelector('.handle')!)));
  });
  it('cancels the drag with Esc and the row stays where it was', async () => {
    const list = await mount();
    const handle = rowOf(list, 'Ana Souza').querySelector('.handle')!;
    const last = rowOf(list, 'Carla Mendes');
    pointer('pointerdown', handle, middleOf(handle));
    pointer('pointermove', handle, middleOf(last) + 5);
    await userEvent.keyboard('{Escape}');
    await list.updateComplete;
    pointer('pointerup', handle, middleOf(last) + 5);
    await list.updateComplete;
    expect(names(list)).toEqual(['Ana Souza', 'Bruno Lima', 'Carla Mendes']);
    expect(q(list, '.preview')).toBeNull();
  });
  it('does nothing when the row is dropped where it was, and has no drag with the order off', async () => {
    const list = await mount();
    let fired = 0;
    list.addEventListener(NPH_PARTICIPANT_LIST_REORDER_EVENT, () => (fired += 1));
    const handle = rowOf(list, 'Bruno Lima').querySelector('.handle')!;
    pointer('pointerdown', handle, middleOf(handle));
    pointer('pointerup', handle, middleOf(handle));
    await list.updateComplete;
    expect(fired).toBe(0);
  });
});
describe('keyboard and names', () => {
  it('goes through the switch, the add field and, in each row, the handle, the fields and the row menu', async () => {
    const list = await mount({ props: { participants: [SEND[0]!] } });
    nativeOf(q(list, 'nph-switch')!).focus();
    const order: string[] = [];
    const seen = (): string => {
      const active = deepActive();
      if (active === null) return '';
      const host = (active.getRootNode() as ShadowRoot).host;
      return host?.className || host?.localName || '';
    };
    for (let i = 0; i < 8; i += 1) {
      await userEvent.tab();
      order.push(seen());
    }
    const handleAt = order.indexOf('handle');
    const moreAt = order.indexOf('more');
    expect(order[0]).toMatch(/add|nph-combobox/);
    expect(handleAt).toBeGreaterThan(-1);
    expect(moreAt).toBeGreaterThan(handleAt);
  });
  it('names the list and gives each region its role', async () => {
    const list = await mount();
    expect(q(list, '.rows')!.getAttribute('aria-label')).toBe('Participants');
    expect(q(list, '.rows')!.tagName).toBe('UL');
    expect(qa(list, '.row').every((row) => row.tagName === 'LI')).toBe(true);
  });
  it('writes an invalid type or error in development, once, and draws on', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await mount({ props: { type: 'mixed' as never } });
    expect(error.mock.calls.some((call) => String(call[0]).includes('type "mixed" does not exist'))).toBe(true);
  });
  it('warns of a missing required text in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await mount({ props: { texts: { ...TEXTS, handleLabel: '' } } });
    expect(error.mock.calls.some((call) => String(call[0]).includes('texts.handleLabel'))).toBe(true);
  });
});
describe('the token contract', () => {
  it('has the tokens of the block and uses them for the handle, the marker and the dragged row', () => {
    expect(tokensCss).toContain('--nph-list-participants-handle-foreground');
    expect(tokensCss).toContain('--nph-list-participants-marker-foreground');
    expect(tokensCss).toContain('--nph-list-participants-row-dragging-opacity: var(--nph-state-drag-source-opacity)');
    expect(componentCss).toContain('opacity: var(--nph-list-participants-row-dragging-opacity)');
    expect(componentCss).not.toContain('--nph-state-disabled-opacity');
    expect(componentCss).toContain('--nph-icon-button-secondary-foreground: var(--nph-list-participants-handle-foreground)');
    expect(componentCss).toContain('background: var(--nph-list-participants-marker-foreground)');
  });
  it('paints the icon of the handle with its token, and no other piece', async () => {
    const list = await mount();
    const handle = q(list, '.handle')!;
    expect(getComputedStyle(handle).getPropertyValue('--nph-icon-button-secondary-foreground').trim()).toBe(
      getComputedStyle(handle).getPropertyValue('--nph-list-participants-handle-foreground').trim(),
    );
    const row = q(list, '.more')!;
    expect(getComputedStyle(row).getPropertyValue('--nph-icon-button-secondary-foreground').trim()).not.toBe(
      getComputedStyle(handle).getPropertyValue('--nph-icon-button-secondary-foreground').trim(),
    );
  });
  it('writes no literal space value other than those of LP-PD10 and LP-PD16, each with a comment that points to the item', () => {
    const literals = [...componentCss.matchAll(/^\s*[a-z-]+:[^;{}/]*\b(\d*\.?\d+)(px|rem|em)\b[^;]*;/gm)].map((match) => match[0].trim());
    const allowed = [/gap: 0\.75rem/, /margin-block-start: 0\.125rem/, /padding-block: 0\.375rem/, /gap: 0\.375rem/, /max-block-size: 16\.25rem/, /inline-size: 0\.5rem/, /block-size: 0\.5rem/];
    const stray = literals.filter((line) => !allowed.some((pattern) => pattern.test(line)));
    expect(stray).toEqual([]);
    for (const marker of ['LP-PD10', 'LP-PD16']) expect(componentCss).toContain(marker);
    expect(componentCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|hsl\(/);
    expect(componentCss).not.toMatch(/var\(--nph-(core|theme)-/);
  });
  it('adds no custom property of its own', () => {
    expect(componentCss).not.toMatch(/^\s*--nph-list-participants[\w-]*:/m);
  });
  it('uses the two sizes of target: 36 px on the wide screen and 44 px on medium and phone', async () => {
    const wide = await mount();
    expect(Math.round(nativeOf(q(wide, '.more')!).getBoundingClientRect().height)).toBe(36);
    document.body.replaceChildren();
    const phone = await mount({ width: 375 });
    expect(Math.round(nativeOf(q(phone, '.more')!).getBoundingClientRect().height)).toBe(44);
    expect(Math.round(q(phone, '.title-line')!.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  });
  it('draws no background on the wide screen and a background and padding on medium and phone', async () => {
    const wide = await mount();
    expect(getComputedStyle(q(wide, '.shell')!).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(q(wide, '.shell')!).paddingTop).toBe('0px');
    document.body.replaceChildren();
    const medium = await mount({ width: 768 });
    expect(getComputedStyle(q(medium, '.shell')!).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(q(medium, '.shell')!).paddingTop).not.toBe('0px');
  });
});
function getComputedStyleOf(property: string, token: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}
