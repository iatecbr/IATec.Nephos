/**
 * `nph-participant-list` — the Participant list block: the list of the people who take part in a
 * document or a folder, with the role of each person. In the send of a document it says who signs
 * and in which order (`type="send"`, with `ordered` or not); in the share of a folder it says who has
 * access and with which permission (`type="access"`). It has the add field, the order switch, the
 * handle, the row menu, the active person and the loading, empty, error and reorder cases.
 *
 * It is a Web Component like any other, so it carries the `nph-` prefix; only its spec and its task
 * name it without it (`blocos/participant-list`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:13`, Root `2817:916`,
 * documentation `3119:10118`, Annex `3126:17754`, COMPONENT_SET `2817:1417`), recorded as text in the
 * task DSA-199 and the spec `fichas/blocos/participant-list.md`. The interface is the code owner's
 * (LP-PD17); the choices below follow the recommendation of the task, and every pending decision
 * stays open in the task:
 * - the block composes `nph-combobox` (add field), `nph-switch` (`Seguir ordem`), `nph-button`
 *   (handle, row menu, `Reordenar`, `Concluir`, the access button of the phone), `nph-dropdown-menu`
 *   (row menu and access menu), `nph-avatar`, `nph-badge`, `nph-select` (row fields), `nph-field`
 *   (the label of each field in the card), `nph-icon` (lock), `nph-skeleton`, `nph-empty` and
 *   `nph-notification` (list error, and the toast with `Desfazer` in the `nph-toast-region` of the
 *   page). It changes none of them; the only color it paints is the icon of the handle;
 * - the screen owns the people. It passes `participants`, `options` (the roles, the levels of
 *   authentication, the ways of sending and the accesses), `suggestions` of the add field, the
 *   limits and the texts, and listens to the events. The block keeps the order, the field values and
 *   the removal on its own copy of `participants` so the list answers at once, and tells the screen
 *   with an event; the screen may replace `participants` at any time;
 * - the screen is chosen by the width of the block, never by the window (LP-PD3): wide from 1024 px,
 *   medium from 768 to 1023, phone below 768. The block measures itself with a `ResizeObserver`;
 * - move with no drag (WCAG 2.5.7): the row menu has `Mover para cima`, `Mover para baixo` and
 *   `Mover para o topo`, hiding the one that changes nothing at the ends (LP-PD9); the focus goes
 *   back to the row menu of the moved person (LP-PD8). The drag is by the handle, with the pointer;
 * - remove takes the person out at once and puts a toast with `Desfazer` in the `nph-toast-region` of
 *   the page; the focus goes to the next row (LP-PD7). The block never draws its own toast region: with
 *   none in the page it warns in development and removes with no toast;
 * - the status region (LP-PD6) is the block's own: `role="status"`, polite and atomic, empty from the
 *   mount, hidden only on screen. The same sentence is cleared and written again about 100 ms later.
 *
 * Nothing the person sees is written by the block: every text comes already localized in `texts`.
 * A missing required text draws what it can and emits `console.error` only in development, once.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { findDropIndex, findMoveTarget, reorder } from '@iatec/nephos-behaviors/core';
import type { ReorderMove } from '@iatec/nephos-behaviors/core';
import '../../components/nph-avatar/nph-avatar';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-button/nph-button';
import '../../components/nph-combobox/nph-combobox';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import '../../components/nph-empty/nph-empty';
import '../../components/nph-field/nph-field';
import '../../components/nph-icon/nph-icon';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../../components/nph-skeleton/nph-skeleton';
import '../../components/nph-switch/nph-switch';
import type { NphComboboxEntry } from '../../components/nph-combobox/nph-combobox';
import type { NphDropdownMenuEntry } from '../../components/nph-dropdown-menu/nph-dropdown-menu';
import participantListCss from './nph-participant-list.css?inline';
const TAG = 'nph-participant-list';
/** The two types of the set `tipo`: the send of a document and the access to a folder. */
export const NPH_PARTICIPANT_LIST_TYPES = ['send', 'access'] as const;
export type NphParticipantListType = (typeof NPH_PARTICIPANT_LIST_TYPES)[number];
/** The three screens of the set `tela`, by the width of the block. */
export type NphParticipantListScreen = 'wide' | 'medium' | 'phone';
/** The two failures of the list (the set `estado=erro`): the load keeps no list, the save keeps it. */
export const NPH_PARTICIPANT_LIST_ERRORS = ['', 'load', 'save'] as const;
export type NphParticipantListError = (typeof NPH_PARTICIPANT_LIST_ERRORS)[number];
/** The four row fields: the three of the send and the one of the access. */
export type NphParticipantListField = 'role' | 'authentication' | 'delivery' | 'access';
/** A person, a group or an outside e-mail of the list. */
export interface NphParticipant {
  readonly id: string;
  readonly name: string;
  /** The line below the name: the e-mail, or where the access comes from. */
  readonly support?: string;
  /** The photo of the `nph-avatar`; absent draws the person icon of the piece. */
  readonly avatar?: string;
  /** The owner or an inherited row: the access in text with a lock, no field and no menu. */
  readonly fixed?: boolean;
  /** The written access of a fixed row (`Dono`, `Pode ver`). */
  readonly accessText?: string;
  /** An e-mail with no account: the `Externo` badge and the invitation line. */
  readonly external?: boolean;
  /** Other badges, in secondary light (`Mínimo do tipo`, `Exigido a mais`). */
  readonly badges?: readonly string[];
  /** The value of each field: the `value` of one of the `options`. */
  readonly role?: string;
  readonly authentication?: string;
  readonly delivery?: string;
  readonly access?: string;
  /** The sentence of the row error, below the e-mail. Draws the role field in error. */
  readonly error?: string;
}
/** One choice of a row field. */
export interface NphParticipantListOption {
  readonly value: string;
  readonly label: string;
}
/** The choices of the row fields. */
export interface NphParticipantListOptions {
  roles?: readonly NphParticipantListOption[];
  authentications?: readonly NphParticipantListOption[];
  deliveries?: readonly NphParticipantListOption[];
  accesses?: readonly NphParticipantListOption[];
}
/** The texts of the block, already localized. `{name}`, `{n}`, `{position}`, `{total}` and `{field}` are replaced. */
export interface NphParticipantListTexts {
  /** The title with the count, such as `Quem vai assinar · {n}` (required). */
  title: string;
  /** `Seguir ordem`. */
  orderLabel?: string;
  /** The accessible name of the add field (required unless read only). */
  addLabel: string;
  addPlaceholder?: string;
  /** The create row of the add field for an e-mail with no account, such as `Convidar por e-mail`. */
  addCreateLabel?: string;
  addEmptyHeading?: string;
  addEmptyDescription?: string;
  /** The column labels and the label of each field. */
  personLabel?: string;
  roleLabel?: string;
  authenticationLabel?: string;
  deliveryLabel?: string;
  accessLabel?: string;
  /** The accessible name of a row field in a column, such as `{field} de {name}`. */
  fieldName?: string;
  /** The label of the list (required). */
  listLabel: string;
  /** The accessible name of the handle, such as `Reordenar {name}, posição {position} de {total}` (required). */
  handleLabel: string;
  /** The accessible name of the row menu, such as `Mais ações de {name}` (required). */
  moreLabel: string;
  moveUp: string;
  moveDown: string;
  moveTop: string;
  removeLabel: string;
  /** The `Remover` of the phone access menu, with the person: `Remover {name}`. */
  removePersonLabel?: string;
  /** The reason of `Remover` at the minimum. */
  minimumReason?: string;
  /** The reason below the add field at the maximum. */
  maximumReason?: string;
  activeBadge?: string;
  externalBadge?: string;
  /** The line of an outside e-mail: `Sem conta: recebe convite por e-mail`, and the short one of the phone. */
  externalSupport?: string;
  externalSupportShort?: string;
  /** The accessible name of the access menu of the phone, such as `Acesso de {name}`. */
  accessMenuLabel?: string;
  reorderLabel?: string;
  doneLabel?: string;
  loadingLabel?: string;
  emptyHeading?: string;
  emptyDescription?: string;
  errorText?: string;
  retryLabel?: string;
  /** The sentences of the status region. */
  movedStatus?: string;
  countStatus?: string;
  countStatusOne?: string;
  emptyStatus?: string;
  reorderEnterStatus?: string;
  reorderLeaveStatus?: string;
  /** The toast of the remove. */
  removedToast?: string;
  undoLabel?: string;
  toastCloseLabel?: string;
}
/** The person asked to add: a person or group of `suggestions`, or an e-mail with no account. */
export const NPH_PARTICIPANT_LIST_ADD_EVENT = 'nph-participant-list-add';
export interface NphParticipantListAddDetail {
  /** The `value` of the suggestion, or the e-mail typed. */
  readonly value: string;
  /** An e-mail with no account: the screen invites it. */
  readonly external: boolean;
}
/** The text of the add field changed: the screen answers with `suggestions`. */
export const NPH_PARTICIPANT_LIST_SEARCH_EVENT = 'nph-participant-list-search';
export interface NphParticipantListSearchDetail {
  readonly query: string;
}
/** The person changed a row field. */
export const NPH_PARTICIPANT_LIST_CHANGE_EVENT = 'nph-participant-list-change';
export interface NphParticipantListChangeDetail {
  readonly id: string;
  readonly field: NphParticipantListField;
  readonly value: string;
}
/** The order changed, by the menu or by a drag. */
export const NPH_PARTICIPANT_LIST_REORDER_EVENT = 'nph-participant-list-reorder';
export interface NphParticipantListReorderDetail {
  readonly id: string;
  readonly from: number;
  readonly to: number;
  /** The ids in the new order. */
  readonly order: readonly string[];
}
/** The person took someone out of the list. */
export const NPH_PARTICIPANT_LIST_REMOVE_EVENT = 'nph-participant-list-remove';
export interface NphParticipantListRemoveDetail {
  readonly id: string;
  readonly index: number;
}
/** The person undid the remove: the block put the person back in the same place. */
export const NPH_PARTICIPANT_LIST_RESTORE_EVENT = 'nph-participant-list-restore';
/** The person turned `Seguir ordem` on or off. */
export const NPH_PARTICIPANT_LIST_ORDER_EVENT = 'nph-participant-list-order';
export interface NphParticipantListOrderDetail {
  readonly ordered: boolean;
}
/** The person tried again after the list error; no detail. */
export const NPH_PARTICIPANT_LIST_RETRY_EVENT = 'nph-participant-list-retry';
/** Below this width of the block, in px, the screen is the phone one: the 768 px `md` of `design.md`. */
export const NPH_PARTICIPANT_LIST_PHONE_BELOW = 768;
/** From this width of the block, in px, the screen is the wide one: the 1024 px `lg` of `design.md`. */
export const NPH_PARTICIPANT_LIST_WIDE_FROM = 1024;
/** From this many people the list scrolls inside a maximum height (LP-PD16). */
export const NPH_PARTICIPANT_LIST_SCROLLS_FROM = 8;
/** The wait before the same sentence is written again in the status region (LP-PD6). */
const REPEAT_DELAY = 100;
const warned = new Set<string>();
/** Development messages, once per cause; outside a bundler with `import.meta.env`, they stay silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV && !warned.has(message)) {
    warned.add(message);
    console.error(`[${TAG}] ${message}`);
  }
}
const EMPTY_TEXTS: NphParticipantListTexts = {
  title: '',
  addLabel: '',
  listLabel: '',
  handleLabel: '',
  moreLabel: '',
  moveUp: '',
  moveDown: '',
  moveTop: '',
  removeLabel: '',
};
/** The required texts: without one, an element of the list has no name. */
const REQUIRED_TEXTS = ['title', 'addLabel', 'listLabel', 'handleLabel', 'moreLabel', 'moveUp', 'moveDown', 'moveTop', 'removeLabel'] as const;
/** Replaces `{key}` in a text with its value. */
export function fill(template: string | undefined, values: Record<string, string | number>): string {
  return (template ?? '').replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
/** The screen of a width of the block, in px. */
export function screenOf(width: number): NphParticipantListScreen {
  if (width < NPH_PARTICIPANT_LIST_PHONE_BELOW) return 'phone';
  return width < NPH_PARTICIPANT_LIST_WIDE_FROM ? 'medium' : 'wide';
}
type Layout = 'grid' | 'card' | 'compact';
export class NphParticipantList extends LitElement {
  static override styles = unsafeCSS(participantListCss);
  static override properties = {
    /* Reflects because the CSS and the page read the state. */
    type: { type: String, reflect: true },
    ordered: { type: Boolean, reflect: true },
    participants: { attribute: false },
    activeId: { type: String, attribute: 'active-id' },
    options: { attribute: false },
    suggestions: { attribute: false },
    texts: { attribute: false },
    minimum: { type: Number },
    maximum: { type: Number },
    loading: { type: Boolean, reflect: true },
    error: { type: String, reflect: true },
    readonly: { type: Boolean, reflect: true },
    reordering: { type: Boolean, reflect: true },
    headingLevel: { type: Number, attribute: 'heading-level' },
    screen: { type: String, reflect: true },
    statusText: { state: true },
    dragFrom: { state: true },
    dragTo: { state: true },
    dragPoint: { state: true },
  };
  /** `send` (the default) or `access`. */
  declare type: NphParticipantListType;
  /** `Seguir ordem` is on: each person receives after the previous one, with the handle and the number. Send only. */
  declare ordered: boolean;
  /** The people of the list, in order. */
  declare participants: readonly NphParticipant[];
  /** The id of the person who is placing fields on the sheet. One at a time. */
  declare activeId: string;
  /** The choices of the row fields. */
  declare options: NphParticipantListOptions;
  /** The entries of the add field, people and groups in one list. The screen filters them. */
  declare suggestions: readonly NphComboboxEntry[];
  /** Every text the block draws, already localized. */
  declare texts: NphParticipantListTexts;
  /** The minimum of people of the document type; `Remover` is disabled at it. 0 is no minimum. */
  declare minimum: number;
  /** The maximum of people; the add field is disabled at it. 0 is no maximum. */
  declare maximum: number;
  /** The list is loading: skeleton rows, the add field and the switch off. */
  declare loading: boolean;
  /** `load` or `save`: the notice with `Tentar de novo` above the list. A save keeps the list. */
  declare error: NphParticipantListError;
  /** A document already sent or no permission: no handle, no menu and no add field; values as text. */
  declare readonly: boolean;
  /** The `Reordenar` mode of the phone. The block sets it; the screen may too. */
  declare reordering: boolean;
  /** The level of the title, 2 to 6; default 2. */
  declare headingLevel: number;
  /** The screen the block is on, by its own width. Read only: the block sets it. */
  declare screen: NphParticipantListScreen;
  private declare statusText: string;
  private declare dragFrom: number;
  private declare dragTo: number;
  private declare dragPoint: { x: number; y: number } | null;
  private resizeObserver: ResizeObserver | undefined;
  private readonly rowIds = new Map<string, string>();
  private announceTimer: ReturnType<typeof setTimeout> | undefined;
  private lastRemoved: { participant: NphParticipant; index: number } | null = null;
  private toast: HTMLElement | null = null;
  private pendingFocus: (() => void) | null = null;
  constructor() {
    super();
    this.type = 'send';
    this.ordered = false;
    this.participants = [];
    this.activeId = '';
    this.options = {};
    this.suggestions = [];
    this.texts = EMPTY_TEXTS;
    this.minimum = 0;
    this.maximum = 0;
    this.loading = false;
    this.error = '';
    this.readonly = false;
    this.reordering = false;
    this.headingLevel = 2;
    this.screen = 'wide';
    this.statusText = '';
    this.dragFrom = -1;
    this.dragTo = -1;
    this.dragPoint = null;
  }
  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry !== undefined && entry.contentRect.width > 0) this.screen = screenOf(entry.contentRect.width);
      });
      this.resizeObserver.observe(this);
    }
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    clearTimeout(this.announceTimer);
    this.dismissToast();
    this.stopDrag();
  }
  /* ----- the model ---------------------------------------------------------- */
  private get t(): NphParticipantListTexts {
    return { ...EMPTY_TEXTS, ...(this.texts ?? {}) };
  }
  private get list(): readonly NphParticipant[] {
    return this.participants ?? [];
  }
  private get isSend(): boolean {
    return this.type !== 'access';
  }
  /** The order is on: send only (LP-PD, `Seguir ordem` has no meaning in the access). */
  private get orderOn(): boolean {
    return this.isSend && this.ordered === true;
  }
  private get layout(): Layout {
    if (this.isSend && this.screen !== 'wide') return 'card';
    return this.screen === 'phone' ? 'compact' : 'grid';
  }
  private get large(): boolean {
    return this.screen !== 'wide';
  }
  private get size(): 'default' | 'large' {
    return this.large ? 'large' : 'default';
  }
  /** `Reordenar` exists on the phone send with the order on, and not read only. */
  private get hasReorderMode(): boolean {
    return this.screen === 'phone' && this.orderOn && !this.readonly;
  }
  private get inReorderMode(): boolean {
    return this.reordering === true && this.hasReorderMode;
  }
  private get atMaximum(): boolean {
    return this.maximum > 0 && this.list.length >= this.maximum;
  }
  private get atMinimum(): boolean {
    return this.minimum > 0 && this.list.length <= this.minimum;
  }
  private get scrolls(): boolean {
    return this.list.length >= NPH_PARTICIPANT_LIST_SCROLLS_FROM;
  }
  private rowId(id: string): string {
    let value = this.rowIds.get(id);
    if (value === undefined) {
      value = `row-${this.rowIds.size}`;
      this.rowIds.set(id, value);
    }
    return value;
  }
  private count(n: number): string {
    return n === 0
      ? (this.t.emptyStatus ?? '')
      : fill(n === 1 ? (this.t.countStatusOne ?? this.t.countStatus) : this.t.countStatus, { n });
  }
  private optionsOf(field: NphParticipantListField): readonly NphParticipantListOption[] {
    const o = this.options ?? {};
    return (field === 'role' ? o.roles : field === 'authentication' ? o.authentications : field === 'delivery' ? o.deliveries : o.accesses) ?? [];
  }
  private labelOf(field: NphParticipantListField): string {
    const t = this.t;
    return (field === 'role' ? t.roleLabel : field === 'authentication' ? t.authenticationLabel : field === 'delivery' ? t.deliveryLabel : t.accessLabel) ?? '';
  }
  private fields(): NphParticipantListField[] {
    return this.isSend ? ['role', 'authentication', 'delivery'] : ['access'];
  }
  /* ----- life cycle ---------------------------------------------------------- */
  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('type') && !NPH_PARTICIPANT_LIST_TYPES.includes(this.type)) {
      devError(`type "${String(this.type)}" does not exist. Use ${NPH_PARTICIPANT_LIST_TYPES.join(' or ')}.`);
    }
    if (changed.has('error') && !NPH_PARTICIPANT_LIST_ERRORS.includes(this.error)) {
      devError(`error "${String(this.error)}" does not exist. Use "load" or "save".`);
    }
    if (!this.hasUpdated || changed.has('texts')) {
      const missing = REQUIRED_TEXTS.filter((name) => (this.t[name] ?? '').trim() === '');
      if (missing.length > 0) {
        devError(`${missing.map((name) => `texts.${name}`).join(', ')} ${missing.length === 1 ? 'is' : 'are'} empty: the element it names has no accessible name or no text.`);
      }
    }
    /* The mode ends with the phone, the order or the read only list. */
    if (this.reordering && !this.hasReorderMode && this.hasUpdated) this.reordering = false;
  }
  protected override updated(): void {
    const focus = this.pendingFocus;
    if (focus !== null) {
      this.pendingFocus = null;
      void this.updateComplete.then(focus);
    }
  }
  /* ----- focus ------------------------------------------------------------------ */
  private anchorOf(id: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`[data-row="${this.rowId(id)}"] [data-anchor]`);
  }
  private handleOf(id: string): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`[data-row="${this.rowId(id)}"] .handle`);
  }
  private reveal(element: HTMLElement): void {
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'auto' });
  }
  private focusElement(element: HTMLElement | null | undefined): void {
    if (element === null || element === undefined) return;
    element.focus({ preventScroll: true });
    this.reveal(element);
  }
  /** Moves the focus to the add field. */
  focusAddField(): void {
    this.focusElement(this.renderRoot.querySelector<HTMLElement>('.add'));
  }
  /* ----- status region ---------------------------------------------------------- */
  private announce(text: string): void {
    clearTimeout(this.announceTimer);
    this.statusText = '';
    if (text === '') return;
    this.announceTimer = setTimeout(() => {
      this.statusText = text;
    }, REPEAT_DELAY);
  }
  /* ----- events ------------------------------------------------------------------ */
  private emit<T>(name: string, detail: T): void {
    this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true, composed: true }));
  }
  private readonly onOrderChange = (event: Event): void => {
    const ordered = (event.target as HTMLElement & { checked: boolean }).checked;
    this.ordered = ordered;
    if (!ordered) this.reordering = false;
    this.emit<NphParticipantListOrderDetail>(NPH_PARTICIPANT_LIST_ORDER_EVENT, { ordered });
  };
  private readonly onAddChange = (event: Event): void => {
    const field = event.target as HTMLElement & { value: string };
    const value = field.value;
    const known = (this.suggestions ?? []).some((entry) => 'value' in entry && entry.value === value);
    if (value === '' || !known) return;
    this.emit<NphParticipantListAddDetail>(NPH_PARTICIPANT_LIST_ADD_EVENT, { value, external: false });
    this.resetAddField(field);
  };
  private readonly onAddCreate = (event: Event): void => {
    const { text } = (event as CustomEvent<{ text: string }>).detail;
    this.emit<NphParticipantListAddDetail>(NPH_PARTICIPANT_LIST_ADD_EVENT, { value: text, external: true });
    this.resetAddField(event.target as HTMLElement & { value: string });
  };
  private resetAddField(field: HTMLElement & { value: string; query?: string }): void {
    field.value = '';
    field.query = '';
  }
  private readonly onAddSearch = (event: Event): void => {
    const { query } = (event as CustomEvent<{ query: string }>).detail;
    this.emit<NphParticipantListSearchDetail>(NPH_PARTICIPANT_LIST_SEARCH_EVENT, { query });
  };
  private changeField(id: string, field: NphParticipantListField, value: string): void {
    const current = this.list.find((p) => p.id === id);
    if (current === undefined || current[field] === value) return;
    const next: NphParticipant = { ...current, [field]: value };
    /* Choosing a role takes the row error away (Annex B). */
    const { error: _error, ...withoutError } = next;
    const cleared: NphParticipant = field === 'role' && value !== '' ? withoutError : next;
    this.participants = this.list.map((p) => (p.id === id ? cleared : p));
    this.emit<NphParticipantListChangeDetail>(NPH_PARTICIPANT_LIST_CHANGE_EVENT, { id, field, value });
  }
  private onFieldChange(id: string, field: NphParticipantListField, event: Event): void {
    this.changeField(id, field, (event.target as HTMLElement & { value: string }).value);
  }
  private readonly onRetry = (): void => {
    this.emit(NPH_PARTICIPANT_LIST_RETRY_EVENT, null);
  };
  private readonly onReorderMode = (): void => {
    this.reordering = !this.reordering;
    this.announce(this.reordering ? (this.t.reorderEnterStatus ?? '') : (this.t.reorderLeaveStatus ?? ''));
  };
  /* ----- move ---------------------------------------------------------------------- */
  private applyMove(id: string, from: number, to: number, focus: 'menu' | 'handle'): void {
    const next = reorder(this.list, from, to);
    this.participants = next;
    this.emit<NphParticipantListReorderDetail>(NPH_PARTICIPANT_LIST_REORDER_EVENT, { id, from, to, order: next.map((p) => p.id) });
    const name = next[to]?.name ?? '';
    this.announce(fill(this.t.movedStatus, { name, position: to + 1, total: next.length }));
    /* The row moved in the DOM, which takes the focus off it: it goes back to the control that was used (LP-PD8). */
    this.pendingFocus = () => this.focusElement(focus === 'handle' ? this.handleOf(id) : this.anchorOf(id));
  }
  private move(id: string, move: ReorderMove): void {
    const from = this.list.findIndex((p) => p.id === id);
    const to = findMoveTarget(this.list.length, from, move);
    if (to !== null) this.applyMove(id, from, to, 'menu');
  }
  /* ----- remove and undo ------------------------------------------------------------- */
  private removeParticipant(id: string): void {
    const index = this.list.findIndex((p) => p.id === id);
    const participant = this.list[index];
    if (participant === undefined || this.atMinimum) return;
    this.dismissToast();
    this.lastRemoved = { participant, index };
    const next = this.list.filter((p) => p.id !== id);
    this.participants = next;
    this.emit<NphParticipantListRemoveDetail>(NPH_PARTICIPANT_LIST_REMOVE_EVENT, { id, index });
    this.announce(this.count(next.length));
    this.showToast(participant);
    this.pendingFocus = () => this.focusAfterRemove(index);
  }
  /** LP-PD7: the next row; with none, the row menu of the previous person (or the add field); with the list empty, the title of the empty state. */
  private focusAfterRemove(index: number): void {
    const list = this.list;
    if (list.length === 0) {
      const empty = this.renderRoot.querySelector<HTMLElement>('.empty');
      if (empty !== null) this.focusElement(empty);
      else this.focusAddField();
      return;
    }
    const target = list[index] ?? list[index - 1];
    const anchor = target === undefined ? null : this.anchorOf(target.id);
    if (anchor !== null) this.focusElement(anchor);
    else this.focusAddField();
  }
  private findToastRegion(): HTMLElement | null {
    const root = this.getRootNode() as Document | ShadowRoot;
    return root.querySelector?.<HTMLElement>('nph-toast-region') ?? document.querySelector<HTMLElement>('nph-toast-region');
  }
  private showToast(participant: NphParticipant): void {
    const region = this.findToastRegion();
    if (region === null) {
      devError('no `nph-toast-region` in the page: the person is removed with no toast and no undo action.');
      return;
    }
    const toast = document.createElement('nph-notification');
    toast.setAttribute('placement', 'toast');
    toast.setAttribute('severity', 'neutral');
    toast.setAttribute('emphasis', 'subtle');
    toast.setAttribute('layout', 'single-line');
    toast.setAttribute('description', fill(this.t.removedToast, { name: participant.name }));
    toast.setAttribute('action', this.t.undoLabel ?? '');
    toast.setAttribute('close-label', this.t.toastCloseLabel ?? '');
    toast.addEventListener('nph-action', () => {
      this.undoRemove();
    });
    toast.addEventListener('nph-close', () => {
      if (this.toast === toast) this.toast = null;
      queueMicrotask(() => toast.remove());
    });
    region.append(toast);
    this.toast = toast;
  }
  private dismissToast(): void {
    this.toast?.remove();
    this.toast = null;
  }
  /** Puts the last person removed back in the same place with the same values. Called by `Desfazer`. */
  undoRemove(): void {
    const removed = this.lastRemoved;
    if (removed === null) return;
    this.lastRemoved = null;
    this.dismissToast();
    const next = [...this.list];
    const index = Math.min(removed.index, next.length);
    next.splice(index, 0, removed.participant);
    this.participants = next;
    this.emit<NphParticipantListRemoveDetail>(NPH_PARTICIPANT_LIST_RESTORE_EVENT, { id: removed.participant.id, index });
    this.announce(this.count(next.length));
    this.pendingFocus = () => this.focusElement(this.anchorOf(removed.participant.id));
  }
  /* ----- drag ----------------------------------------------------------------------------- */
  private readonly onHandleDown = (event: PointerEvent, id: string): void => {
    if (event.button !== 0 || this.readonly || !this.orderOn) return;
    const from = this.list.findIndex((p) => p.id === id);
    if (from < 0) return;
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.dragFrom = from;
    this.dragTo = from;
    this.dragPoint = { x: event.clientX, y: event.clientY };
    document.addEventListener('keydown', this.onDragKey, true);
  };
  private readonly onHandleMove = (event: PointerEvent): void => {
    if (this.dragFrom < 0) return;
    const rows = [...this.renderRoot.querySelectorAll<HTMLElement>('.row[data-row]')];
    const middles = rows.map((row) => {
      const box = row.getBoundingClientRect();
      return box.top + box.height / 2;
    });
    this.dragTo = Math.max(findDropIndex(middles, event.clientY, this.dragFrom), 0);
    this.dragPoint = { x: event.clientX, y: event.clientY };
  };
  private readonly onHandleUp = (event: PointerEvent): void => {
    if (this.dragFrom < 0) return;
    const from = this.dragFrom;
    const to = this.dragTo;
    const id = this.list[from]?.id;
    (event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId);
    this.stopDrag();
    if (id !== undefined && to !== from && to >= 0) this.applyMove(id, from, to, 'handle');
  };
  private readonly onHandleCancel = (): void => {
    this.stopDrag();
  };
  /** Esc during a pointer drag cancels it and the row goes back to its place. */
  private readonly onDragKey = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.dragFrom >= 0) {
      event.stopPropagation();
      event.preventDefault();
      this.stopDrag();
    }
  };
  private stopDrag(): void {
    document.removeEventListener('keydown', this.onDragKey, true);
    this.dragFrom = -1;
    this.dragTo = -1;
    this.dragPoint = null;
  }
  /* ----- render: pieces ------------------------------------------------------------------- */
  private renderHandle(p: NphParticipant, index: number): TemplateResult | typeof nothing {
    if (!this.orderOn || this.readonly) return nothing;
    return html`<nph-button
      class="handle"
      severity="secondary"
      emphasis="ghost"
      size=${this.size}
      icon-start="grip-vertical"
      label=${fill(this.t.handleLabel, { name: p.name, position: index + 1, total: this.list.length })}
      @pointerdown=${(event: PointerEvent) => this.onHandleDown(event, p.id)}
      @pointermove=${this.onHandleMove}
      @pointerup=${this.onHandleUp}
      @pointercancel=${this.onHandleCancel}
    ></nph-button>`;
  }
  private renderNumber(index: number): TemplateResult | typeof nothing {
    return this.orderOn ? html`<span class="number">${index + 1}</span>` : nothing;
  }
  private renderAvatar(p: NphParticipant): TemplateResult {
    return html`<nph-avatar size="sm" src=${p.avatar ?? ''}></nph-avatar>`;
  }
  private supportOf(p: NphParticipant): string {
    if (p.external === true) return (this.screen === 'phone' ? this.t.externalSupportShort : this.t.externalSupport) ?? p.support ?? '';
    return p.support ?? '';
  }
  private renderPerson(p: NphParticipant, folded: boolean): TemplateResult {
    const t = this.t;
    const support = this.supportOf(p);
    const active = p.id === this.activeId && !folded;
    const badges: TemplateResult[] = [];
    if (active && (t.activeBadge ?? '') !== '') badges.push(html`<nph-badge severity="primary" emphasis="light" text=${t.activeBadge ?? ''}></nph-badge>`);
    if (p.external === true && (t.externalBadge ?? '') !== '') badges.push(html`<nph-badge severity="secondary" emphasis="light" text=${t.externalBadge ?? ''}></nph-badge>`);
    for (const text of p.badges ?? []) badges.push(html`<nph-badge severity="secondary" emphasis="light" text=${text}></nph-badge>`);
    const error = (p.error ?? '').trim();
    return html`<div class="person">
      <span class="name">${p.name}</span>
      ${support !== '' ? html`<span class="support">${support}</span>` : nothing}
      ${badges.length > 0 ? html`<span class="badges">${badges}</span>` : nothing}
      ${error !== '' && !this.readonly && !folded ? html`<span class="row-error">${error}</span>` : nothing}
    </div>`;
  }
  private renderSelect(p: NphParticipant, field: NphParticipantListField): TemplateResult {
    const label = this.labelOf(field);
    const choices = this.optionsOf(field);
    const value = p[field] ?? '';
    const error = (p.error ?? '').trim();
    const invalid = field === 'role' && error !== '';
    if (this.readonly) {
      const shown = choices.find((choice) => choice.value === value)?.label ?? '';
      return html`<span class="field" data-field=${field}>
        ${this.layout === 'grid' ? nothing : html`<span class="field-label">${label}</span>`}
        <span class="value">${shown}</span>
      </span>`;
    }
    const select = html`<nph-select
      size=${this.size}
      label=${this.layout === 'grid' || this.layout === 'compact' ? fill(this.t.fieldName, { field: label, name: p.name }) : label}
      description=${invalid ? error : ''}
      ?invalid=${invalid}
      .value=${value}
      @change=${(event: Event) => this.onFieldChange(p.id, field, event)}
      >${choices.map((choice) => html`<nph-option value=${choice.value}>${choice.label}</nph-option>`)}</nph-select
    >`;
    return html`<span class="field" data-field=${field}>${this.layout === 'card' ? html`<nph-field label=${label}>${select}</nph-field>` : select}</span>`;
  }
  private menuItems(index: number): NphDropdownMenuEntry[] {
    const t = this.t;
    const items: NphDropdownMenuEntry[] = [];
    if (this.orderOn) {
      const count = this.list.length;
      if (findMoveTarget(count, index, 'up') !== null) items.push({ value: 'up', text: t.moveUp });
      if (findMoveTarget(count, index, 'down') !== null) items.push({ value: 'down', text: t.moveDown });
      if (findMoveTarget(count, index, 'top') !== null) items.push({ value: 'top', text: t.moveTop });
      if (items.length > 0) items.push({ type: 'separator' });
    }
    items.push({
      value: 'remove',
      text: t.removeLabel,
      severity: 'destructive',
      ...(this.atMinimum ? { disabled: true, description: t.minimumReason ?? '' } : {}),
    });
    return items;
  }
  private readonly onMenuSelect = (event: Event, id: string): void => {
    const { value } = (event as CustomEvent<{ value: string }>).detail;
    if (value === 'up' || value === 'down' || value === 'top') this.move(id, value);
    else if (value === 'remove') this.removeParticipant(id);
  };
  private renderMenu(p: NphParticipant, index: number): TemplateResult | typeof nothing {
    if (this.readonly || p.fixed === true) return nothing;
    const trigger = `menu-${this.rowId(p.id)}`;
    return html`<span class="menu">
      <nph-button
        id=${trigger}
        class="more"
        data-anchor
        severity="secondary"
        emphasis="ghost"
        size=${this.size}
        icon-start="ellipsis-vertical"
        label=${fill(this.t.moreLabel, { name: p.name })}
      ></nph-button>
      <nph-dropdown-menu
        for=${trigger}
        align="end"
        .items=${this.menuItems(index)}
        @nph-item-select=${(event: Event) => this.onMenuSelect(event, p.id)}
      ></nph-dropdown-menu>
    </span>`;
  }
  /** The access of the phone: the written access in a button with the arrow, and the menu of accesses and `Remover`. */
  private renderPhoneAccess(p: NphParticipant, index: number): TemplateResult {
    const t = this.t;
    const choices = this.optionsOf('access');
    const current = p.access ?? '';
    const shown = choices.find((choice) => choice.value === current)?.label ?? '';
    if (p.fixed === true || this.readonly) return this.renderFixedAccess(p, p.fixed === true ? (p.accessText ?? shown) : shown);
    const trigger = `access-${this.rowId(p.id)}`;
    const items: NphDropdownMenuEntry[] = [
      ...choices.map((choice) => ({ value: `access:${choice.value}`, text: choice.label, selection: 'single' as const, checked: choice.value === current })),
      { type: 'separator' },
      {
        value: 'remove',
        text: fill(t.removePersonLabel ?? t.removeLabel, { name: p.name }),
        severity: 'destructive',
        ...(this.atMinimum ? { disabled: true, description: t.minimumReason ?? '' } : {}),
      },
    ];
    return html`<span class="menu">
      <nph-button
        id=${trigger}
        class="access-trigger"
        data-anchor
        severity="secondary"
        emphasis="ghost"
        size="large"
        icon-end="chevron-down"
        description=${fill(t.accessMenuLabel, { name: p.name })}
        >${shown}</nph-button
      >
      <nph-dropdown-menu
        for=${trigger}
        align="end"
        label=${fill(t.accessMenuLabel, { name: p.name })}
        .items=${items}
        @nph-item-select=${(event: Event) => {
          const { value } = (event as CustomEvent<{ value: string }>).detail;
          if (value.startsWith('access:')) this.changeField(p.id, 'access', value.slice('access:'.length));
          else this.onMenuSelect(event, p.id);
        }}
      ></nph-dropdown-menu>
    </span>`;
    void index;
  }
  private renderFixedAccess(p: NphParticipant, text: string): TemplateResult {
    return html`<span class="field fixed-access" data-field="access"
      >${p.fixed === true ? html`<nph-icon name="lock" size="sm"></nph-icon>` : nothing}<span class="value">${text}</span></span
    >`;
  }
  private renderFields(p: NphParticipant, index: number): TemplateResult | typeof nothing {
    if (this.layout === 'compact') return this.renderPhoneAccess(p, index);
    if (p.fixed === true) return this.renderFixedAccess(p, p.accessText ?? '');
    return html`${this.fields().map((field) => this.renderSelect(p, field))}`;
  }
  /* ----- render: rows -------------------------------------------------------------------------- */
  private rowAttributes(p: NphParticipant, index: number): Record<string, string | boolean> {
    return {
      'data-row': this.rowId(p.id),
      'data-active': p.id === this.activeId,
      'data-dragging': this.dragFrom === index,
      'data-drop': this.dragFrom >= 0 && this.dragTo === index && this.dragFrom !== index ? (this.dragTo > this.dragFrom ? 'after' : 'before') : '',
    };
  }
  private renderRow(p: NphParticipant, index: number): TemplateResult {
    const layout = this.layout;
    const folded = this.inReorderMode;
    const marker = this.isSend ? html`<span class="marker" aria-hidden="true"></span>` : nothing;
    const attrs = this.rowAttributes(p, index);
    const lead = html`<span class="lead">${this.renderHandle(p, index)}${this.renderNumber(index)}${marker}${this.renderAvatar(p)}</span>`;
    if (layout === 'card') {
      return html`<li class="row card" data-row=${attrs['data-row'] as string} ?data-active=${attrs['data-active']} ?data-dragging=${attrs['data-dragging']} data-drop=${attrs['data-drop'] as string} data-folded=${folded ? '' : nothing}>
        <div class="top">${lead}${this.renderPerson(p, folded)}${this.renderMenu(p, index)}</div>
        ${folded ? nothing : html`<div class="fields">${this.renderFields(p, index)}</div>`}
      </li>`;
    }
    if (layout === 'compact') {
      return html`<li class="row compact" data-row=${attrs['data-row'] as string} ?data-active=${attrs['data-active']} data-drop="">
        <span class="lead">${this.renderAvatar(p)}</span>${this.renderPerson(p, false)}${this.renderFields(p, index)}
      </li>`;
    }
    return html`<li class="row grid" data-row=${attrs['data-row'] as string} ?data-active=${attrs['data-active']} ?data-dragging=${attrs['data-dragging']} data-drop=${attrs['data-drop'] as string}>
      ${lead}${this.renderPerson(p, false)}${this.renderFields(p, index)}${this.renderMenu(p, index)}
    </li>`;
  }
  private renderLabels(): TemplateResult | typeof nothing {
    if (this.layout !== 'grid') return nothing;
    const t = this.t;
    return html`<div class="labels" aria-hidden="true">
      <span class="label-lead"></span><span class="caption">${t.personLabel ?? ''}</span>
      ${this.fields().map((field) => html`<span class="caption">${this.labelOf(field)}</span>`)}<span></span>
    </div>`;
  }
  private renderSkeleton(): TemplateResult {
    const rows = [0, 1, 2];
    const fields = this.layout === 'compact' ? 1 : this.fields().length;
    return html`<div class="loading" role="status">
      <span class="visually-hidden">${this.t.loadingLabel ?? ''}</span>
      <ul class="skeleton-list" aria-hidden="true">
        ${rows.map(
          () => html`<li class="skeleton-row">
            <nph-skeleton shape="avatar-sm"></nph-skeleton>
            <span class="skeleton-person"><nph-skeleton></nph-skeleton><nph-skeleton></nph-skeleton></span>
            ${Array.from({ length: this.layout === 'card' ? 0 : fields }, () => html`<nph-skeleton shape="block" class="skeleton-field"></nph-skeleton>`)}
          </li>`,
        )}
      </ul>
    </div>`;
  }
  private renderEmpty(): TemplateResult {
    return html`<div class="empty" tabindex="-1">
      <nph-empty heading=${this.t.emptyHeading ?? ''} description=${this.t.emptyDescription ?? ''}></nph-empty>
    </div>`;
  }
  private renderList(): TemplateResult | typeof nothing {
    if (this.loading) return html`<div class="grid-area" data-layout=${this.layout}>${this.renderLabels()}${this.renderSkeleton()}</div>`;
    const list = this.list;
    if (list.length === 0) {
      /* A failed load does not know whether the list is empty (not drawn): only the notice shows. */
      return this.error === 'load' ? nothing : this.renderEmpty();
    }
    return html`<div class="grid-area" data-layout=${this.layout} data-type=${this.type}>
      ${this.renderLabels()}
      <ul class="rows" aria-label=${this.t.listLabel}>
        ${repeat(list, (p) => p.id, (p, index) => this.renderRow(p, index))}
      </ul>
    </div>`;
  }
  private renderTitleLine(): TemplateResult {
    const t = this.t;
    const level = Math.min(Math.max(Math.round(Number(this.headingLevel)) || 2, 2), 6);
    return html`<div class="title-line">
      <span class="title" role="heading" aria-level=${level}>${fill(t.title, { n: this.list.length })}</span>
      ${this.isSend && (t.orderLabel ?? '') !== ''
        ? html`<nph-switch
            class="order"
            text=${t.orderLabel ?? ''}
            ?checked=${this.ordered}
            ?disabled=${this.readonly || this.loading}
            @change=${this.onOrderChange}
          ></nph-switch>`
        : nothing}
    </div>`;
  }
  private renderAdd(): TemplateResult | typeof nothing {
    if (this.readonly) return nothing;
    const t = this.t;
    const blocked = this.atMaximum;
    return html`<div class="add-area">
      <nph-combobox
        class="add"
        size=${this.size}
        label=${t.addLabel}
        placeholder=${t.addPlaceholder ?? ''}
        filter="none"
        ?creatable=${(t.addCreateLabel ?? '') !== ''}
        create-label=${t.addCreateLabel ?? ''}
        empty-heading=${t.addEmptyHeading ?? ''}
        empty-description=${t.addEmptyDescription ?? ''}
        ?disabled=${blocked || this.loading}
        .options=${this.suggestions ?? []}
        @change=${this.onAddChange}
        @nph-create=${this.onAddCreate}
        @nph-search=${this.onAddSearch}
      ></nph-combobox>
      ${blocked && (t.maximumReason ?? '') !== '' ? html`<span class="reason">${t.maximumReason}</span>` : nothing}
    </div>`;
  }
  private renderListActions(): TemplateResult | typeof nothing {
    if (!this.hasReorderMode || this.loading) return nothing;
    const t = this.t;
    return html`<div class="list-actions">
      <nph-button
        class="reorder-mode"
        severity=${this.inReorderMode ? 'primary' : 'secondary'}
        emphasis=${this.inReorderMode ? 'solid' : 'outline'}
        size="large"
        @click=${this.onReorderMode}
        >${this.inReorderMode ? (t.doneLabel ?? '') : (t.reorderLabel ?? '')}</nph-button
      >
    </div>`;
  }
  private renderError(): TemplateResult | typeof nothing {
    if (this.error === '') return nothing;
    return html`<nph-notification
      class="error"
      severity="error"
      emphasis="subtle"
      layout="single-line"
      hide-close
      description=${this.t.errorText ?? ''}
      action=${this.t.retryLabel ?? ''}
      @nph-action=${this.onRetry}
    ></nph-notification>`;
  }
  private renderPreview(): TemplateResult | typeof nothing {
    const dragged = this.list[this.dragFrom];
    if (dragged === undefined || this.dragPoint === null) return nothing;
    return html`<div class="preview" aria-hidden="true" style="inset-block-start:${this.dragPoint.y}px;inset-inline-start:${this.dragPoint.x}px">
      ${this.renderAvatar(dragged)}<span class="name">${dragged.name}</span>
    </div>`;
  }
  protected override render(): TemplateResult {
    return html`<div
      class="shell"
      data-screen=${this.screen}
      data-layout=${this.layout}
      data-type=${this.type}
      ?data-scrolls=${this.scrolls}
      ?data-reordering=${this.inReorderMode}
      ?data-dragging=${this.dragFrom >= 0}
    >
      ${this.renderTitleLine()} ${this.renderAdd()} ${this.renderError()} ${this.renderListActions()}
      <div class="scroller">${this.renderList()}</div>
      <div class="status" role="status" aria-live="polite" aria-atomic="true">${this.statusText}</div>
      ${this.renderPreview()}
    </div>`;
  }
}
if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphParticipantList);
}
declare global {
  interface HTMLElementTagNameMap {
    'nph-participant-list': NphParticipantList;
  }
}
