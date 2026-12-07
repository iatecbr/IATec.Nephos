/**
 * `nph-draggable-item-palette` — the Draggable item palette block: a narrow panel beside the document viewer with the
 * field types a person places on a document, in groups with a title, for one person at a time.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:16`, documentation `2526:6459`, annex
 * `2526:6461`, COMPONENT_SET `1993:862`), recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-173,
 * and the spec `fichas/blocos/draggable-item-palette.md`. The block creates no token and changes no piece. The
 * decisions DP-PD1 to DP-PD8 and DP-PD12 follow their recommended and provisional behavior until the code owner decides.
 * - `person` is the name of the person whose fields these are. Empty means no person: the notice shows at the top and
 *   every item is disabled (DP-PD7). A name draws the marker, a title such as `Campos de Ana` and the active items;
 * - `groups` (property only) is the list of groups, `{ title, items: [{ id, label, icon }] }`, already localized: the
 *   block has no list of field types of its own (DP-PD7). `icon` is a core name of `nph-icon`. The minimum is one
 *   group with one item;
 * - `heading` is the title with a person, a template with `{name}`; `empty-heading` the title with no person;
 *   `notice` the sentence of the state with no person. All three are already localized by the product or, without
 *   them, by the `lang` nearest to the block (Portuguese, the default, English or Spanish, as `nph-carousel`);
 * - the surface is one `nph-card`, base, outlined and compact (DP-PD2). Its title is the card heading, which wraps, and
 *   the marker is the 8 px dot of its `leading` slot, in skeleton until the color of the person has a token. The
 *   card fills the width of its container, with a minimum inline size of 262 px (DP-PD1), and the card is the scroll
 *   area: with many items the header, the notice and the groups scroll inside the outline (DP-PD12);
 * - the palette is a vertical toolbar: `role="toolbar"`, `aria-orientation="vertical"`, named by `aria-label` with the
 *   same text as the card title, because a reference cannot cross into the shadow root of the card (DP-PD2). Each
 *   group is a `role="group"` named by its own title (`aria-labelledby`); the group title is plain text, not a heading;
 * - each item is a grip (`aria-hidden`, no focus) and an `nph-button`, secondary solid, default size, with only
 *   `icon-start`, named by the label of the type. With no person the button is disabled and carries the notice in
 *   `description`, so the reason reaches the screen reader (DP-PD6, DP-PD7);
 * - one Tab stop, by a roving `tabindex` on the host of each button: Tab enters on the first active item or, when the
 *   person comes back, on the last one that had the focus; the up and down arrows move to the previous and the next
 *   active item across the groups and wrap; Home and End go to the first and the last active item; a disabled item is
 *   skipped; left and right do nothing; a key with a modifier is left alone (DP-PD4). With no person there is no Tab
 *   stop and the notice is read in the reading order;
 * - a click, Enter or Space on an active item fires `nph-field-insert` (`{ type }`, bubbles, composed, not
 *   cancelable) once, and only for an action of the person (P119). The block does not place the field: the page does,
 *   on the visible page of the document (DP-PD3). The focus stays on the item (DP-PD5);
 * - `announcement` is the text of the result, such as `Assinatura de Ana inserida na página 2`, given by the page after
 *   it inserts the field, because only the page knows the page number. The block owns the status region
 *   (`role="status"`, polite, present before the change) that says it (DP-PD5);
 * - dragging uses the native drag and drop of the browser (DP-PD8): the whole item is `draggable`, and on `dragstart`
 *   the type travels in the `dataTransfer` under `application/x-nph-field` as the JSON `{ "type", "person" }`, with the
 *   label as `text/plain`, and the drag image is the preview, an `nph-button` with the type and the name of the
 *   person, which follows the theme of the application and takes `elevation/dropdown`. While the drag lasts the source
 *   stays in place, faded to 0.4. A drop outside a target and Esc cancel it, as the browser does, and nothing is
 *   inserted. The keyboard never drags, a disabled item does not drag, and the drop target belongs to the Document
 *   viewer. On touch the browser starts the drag by a long press, and a swipe scrolls the list;
 * - no slot, no `::part`, no form association and no color property.
 *
 * Invalid input renders what it can and emits `console.error` or `console.warn` only in development, once while it
 * lasts (rule of P21): `groups` that is not a list draws no group; an item with no `id` or no `label` is skipped; an
 * `id` used twice keeps the first; an `icon` that is not a core name draws no icon.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { hasCommandModifier, nextIndex } from '@iatec/nephos-behaviors/core';
import '../../components/nph-button/nph-button';
import '../../components/nph-card/nph-card';
import '../../components/nph-icon/nph-icon';
import { isCoreName } from '../../components/nph-icon/nph-icon.icons';
import paletteCss from './nph-draggable-item-palette.css?inline';

const TAG = 'nph-draggable-item-palette';

/** Internal marker, not API: present only while the block draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

/** The MIME type the drag carries: the JSON `{ "type": string, "person": string }` of the item being dragged. */
export const NPH_FIELD_DRAG_TYPE = 'application/x-nph-field';

/** One field type the person can place on the document. */
export interface NphDraggableItem {
  /** The type id the event and the drag carry. Unique in the palette. */
  id: string;
  /** The name of the type, already localized. */
  label: string;
  /** The core name of the `nph-icon` drawn at the start of the button. */
  icon?: string;
}

/** A group of field types with a title, already localized. */
export interface NphDraggableItemGroup {
  title: string;
  items: readonly NphDraggableItem[];
}

/** Detail of `nph-field-insert`: the type the person chose. */
export interface NphFieldInsertDetail {
  type: string;
}

/** What the drag carries in the `dataTransfer`, as JSON, under `NPH_FIELD_DRAG_TYPE`. */
export interface NphFieldDragPayload {
  type: string;
  person: string;
}

/* The default texts are Portuguese and Spanish on purpose (P127): the spelling proof reads English only. */
/* cspell:disable */
/** The default texts, by language: the `lang` nearest to the block decides, as `nph-carousel` does. */
const NAMES = {
  pt: { heading: 'Campos de {name}', emptyHeading: 'Campos', notice: 'Escolha um participante para posicionar campos' },
  en: { heading: 'Fields of {name}', emptyHeading: 'Fields', notice: 'Choose a participant to place fields' },
  es: { heading: 'Campos de {name}', emptyHeading: 'Campos', notice: 'Elija un participante para colocar campos' },
} as const;
/* cspell:enable */
type NameKey = keyof (typeof NAMES)['en'];

/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devMessage(level: 'error' | 'warn', message: string): void {
  if (import.meta.env?.DEV) {
    console[level](`[${TAG}] ${message}`);
  }
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** An item the block can draw: it has an `id` and a `label`. */
interface DrawnItem {
  id: string;
  label: string;
  icon: string;
}
interface DrawnGroup {
  key: string;
  title: string;
  items: DrawnItem[];
}

export class NphDraggableItemPalette extends LitElement {
  static override styles = unsafeCSS(paletteCss);

  static override properties = {
    person: { type: String, reflect: true },
    groups: { attribute: false },
    heading: { type: String },
    emptyHeading: { type: String, attribute: 'empty-heading' },
    notice: { type: String },
    announcement: { type: String },
    /* Internal state, not API. */
    stopId: { state: true },
    draggingId: { state: true },
  };

  /** The name of the person the fields belong to. Empty means no person. */
  declare person: string;
  /** The groups of field types, already localized. */
  declare groups: readonly NphDraggableItemGroup[];
  /** The title with a person, a template with `{name}`, already localized. */
  declare heading: string | null;
  /** The title with no person, already localized. */
  declare emptyHeading: string | null;
  /** The sentence of the state with no person, already localized. */
  declare notice: string | null;
  /** The result of the last insertion, already localized: the block says it in its status region. */
  declare announcement: string | null;
  /** The item that holds the roving Tab stop: the last one that had the focus. Not API. */
  declare stopId: string | null;
  /** The item being dragged: its source stays in place, faded. Not API. */
  declare draggingId: string | null;

  private reported = new Set<string>();

  constructor() {
    super();
    this.person = '';
    this.groups = [];
    this.heading = null;
    this.emptyHeading = null;
    this.notice = null;
    this.announcement = null;
    this.stopId = null;
    this.draggingId = null;
  }

  private report(level: 'error' | 'warn', key: string, message: string): void {
    if (this.reported.has(key)) return;
    this.reported.add(key);
    devMessage(level, message);
  }

  /* ----- texts ---------------------------------------------------------------------------------- */

  /** The language of the default texts: the `lang` nearest to the block, through shadow roots. */
  private language(): keyof typeof NAMES {
    let node: Element | null = this;
    while (node !== null) {
      const lang = trimmed(node.getAttribute('lang')).toLowerCase();
      if (lang !== '') {
        return /^es(-|_|$)/.test(lang) ? 'es' : /^en(-|_|$)/.test(lang) ? 'en' : 'pt';
      }
      const root: Node = node.getRootNode();
      node = node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    }
    return 'pt';
  }

  private nameOf(key: NameKey): string {
    const given: Record<NameKey, string | null> = { heading: this.heading, emptyHeading: this.emptyHeading, notice: this.notice };
    const own = trimmed(given[key]);
    return own !== '' ? own : NAMES[this.language()][key];
  }

  private get personName(): string {
    return trimmed(this.person);
  }

  private get hasPerson(): boolean {
    return this.personName !== '';
  }

  /** The title of the palette, and the name of the toolbar: the name of the person, or the title with no person. */
  private get paletteTitle(): string {
    return this.hasPerson ? this.nameOf('heading').replaceAll('{name}', this.personName) : this.nameOf('emptyHeading');
  }

  /* ----- data ----------------------------------------------------------------------------------- */

  /** The groups and items the block can draw, in the order the page gave them. */
  private get drawnGroups(): DrawnGroup[] {
    const groups: unknown = this.groups;
    if (!Array.isArray(groups)) {
      if (groups !== undefined && groups !== null) {
        this.report('error', 'groups', `"groups" must be a list of { title, items }; got "${typeof groups}". The block draws no group.`);
      }
      return [];
    }
    const seen = new Set<string>();
    const drawn: DrawnGroup[] = [];
    groups.forEach((group: unknown, index) => {
      const source = group as Partial<NphDraggableItemGroup> | null;
      const items: unknown = source?.items;
      if (source === null || typeof source !== 'object' || !Array.isArray(items)) {
        this.report('error', `group-${index}`, `group ${index} must be { title, items: [] }. It is skipped.`);
        return;
      }
      const kept: DrawnItem[] = [];
      for (const raw of items as unknown[]) {
        const item = raw as Partial<NphDraggableItem> | null;
        const id = trimmed(item?.id);
        const label = trimmed(item?.label);
        if (id === '' || label === '') {
          this.report('warn', `item-${index}-${id}-${label}`, `an item of group ${index} needs an "id" and a "label". It is skipped.`);
          continue;
        }
        if (seen.has(id)) {
          this.report('warn', `duplicate-${id}`, `the item id "${id}" is used twice. The first one is kept.`);
          continue;
        }
        const icon = trimmed(item?.icon);
        if (icon !== '' && !isCoreName(icon)) {
          this.report('error', `icon-${icon}`, `"icon" must be a core name of nph-icon; got "${icon}". The item draws no icon.`);
        }
        seen.add(id);
        kept.push({ id, label, icon: icon !== '' && isCoreName(icon) ? icon : '' });
      }
      if (kept.length > 0) {
        drawn.push({ key: `group-${index}`, title: trimmed(source.title), items: kept });
      }
    });
    return drawn;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.reported.clear();
    if (!this.hasUpdated || changed.has('person') || changed.has('groups')) {
      this.toggleAttribute(RENDERED_ATTRIBUTE, true);
    }
  }

  /* ----- keyboard and the Tab stop -------------------------------------------------------------- */

  /** The buttons that can take the focus: with no person, none. */
  private buttons(): HTMLElement[] {
    return this.hasPerson ? [...this.renderRoot.querySelectorAll<HTMLElement>('.item nph-button')] : [];
  }

  /** The item that holds the one Tab stop: the last one that had the focus, else the first active item. */
  private tabStop(drawn: readonly DrawnGroup[]): string | null {
    if (!this.hasPerson) return null;
    const ids = drawn.flatMap((group) => group.items.map((item) => item.id));
    if (this.stopId !== null && ids.includes(this.stopId)) return this.stopId;
    return ids[0] ?? null;
  }

  private idOf(target: EventTarget | null): string | null {
    const item = target instanceof Element ? target.closest<HTMLElement>('.item') : null;
    return item?.dataset['id'] ?? null;
  }

  private readonly onFocusin = (event: FocusEvent): void => {
    const id = this.idOf(event.target);
    if (id !== null && id !== this.stopId) this.stopId = id;
  };

  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || hasCommandModifier(event)) return;
    const from = this.idOf(event.target);
    if (from === null) return;
    const buttons = this.buttons();
    const position = buttons.findIndex((button) => (button.closest('.item') as HTMLElement).dataset['id'] === from);
    if (position === -1) return;
    const target = nextIndex(buttons.length, position, event, { orientation: 'vertical' });
    if (target === undefined) return;
    event.preventDefault();
    const next = buttons[target];
    if (next === undefined) return;
    this.stopId = (next.closest('.item') as HTMLElement).dataset['id'] ?? null;
    next.focus();
  };

  /* ----- insert --------------------------------------------------------------------------------- */

  private readonly onClick = (event: MouseEvent): void => {
    /* Only the button inserts: the grip is a signal, not an action. */
    if (!(event.target instanceof Element) || event.target.closest('nph-button') === null) return;
    const id = this.idOf(event.target);
    if (id === null || !this.hasPerson) return;
    this.stopId = id;
    this.dispatchEvent(new CustomEvent<NphFieldInsertDetail>('nph-field-insert', { bubbles: true, composed: true, detail: { type: id } }));
  };

  /* ----- drag ----------------------------------------------------------------------------------- */

  private readonly onDragstart = (event: DragEvent): void => {
    const id = this.idOf(event.target);
    const transfer = event.dataTransfer;
    if (id === null || transfer === null || !this.hasPerson) {
      event.preventDefault();
      return;
    }
    const payload: NphFieldDragPayload = { type: id, person: this.personName };
    transfer.effectAllowed = 'copy';
    transfer.setData(NPH_FIELD_DRAG_TYPE, JSON.stringify(payload));
    const item = this.drawnGroups.flatMap((group) => group.items).find((candidate) => candidate.id === id);
    transfer.setData('text/plain', item?.label ?? id);
    const preview = this.renderRoot.querySelector<HTMLElement>(`.preview[data-id="${CSS.escape(id)}"]`);
    if (preview !== null) transfer.setDragImage(preview, 0, 0);
    /* After the browser has taken the image, so the faded source does not reach it. */
    setTimeout(() => {
      this.draggingId = id;
    });
  };

  private readonly onDragend = (): void => {
    this.draggingId = null;
  };

  /* ----- render --------------------------------------------------------------------------------- */

  private renderItem(item: DrawnItem, stop: string | null): TemplateResult {
    const active = this.hasPerson;
    return html`<div
      class="item"
      data-id=${item.id}
      ?data-dragging=${this.draggingId === item.id}
      draggable=${active ? 'true' : 'false'}
      @dragstart=${this.onDragstart}
      @dragend=${this.onDragend}
    >
      <nph-icon class="grip" name="grip-vertical" size="sm"></nph-icon>
      <nph-button
        severity="secondary"
        emphasis="solid"
        size="default"
        icon-start=${item.icon === '' ? nothing : item.icon}
        description=${active ? nothing : this.nameOf('notice')}
        tabindex=${active && item.id === stop ? nothing : '-1'}
        ?disabled=${!active}
        >${item.label}</nph-button
      >
    </div>`;
  }

  private renderGroup(group: DrawnGroup, stop: string | null): TemplateResult {
    const titleId = `${group.key}-title`;
    return html`<div class="group" role="group" aria-labelledby=${titleId}>
      <div class="group-title" id=${titleId}>${group.title}</div>
      <div class="items">${repeat(group.items, (item) => item.id, (item) => this.renderItem(item, stop))}</div>
    </div>`;
  }

  /** The drag image of each item: the type and the name of the person, out of the reading order and the view. */
  private renderPreview(item: DrawnItem): TemplateResult {
    return html`<div class="preview" data-id=${item.id}>
      <nph-button severity="secondary" emphasis="solid" size="default" icon-start=${item.icon === '' ? nothing : item.icon}
        >${item.label} · ${this.personName}</nph-button
      >
    </div>`;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const drawn = this.drawnGroups;
    const stop = this.tabStop(drawn);
    const title = this.paletteTitle;
    return html`<nph-card type="base" surface="outlined" density="compact" heading=${title} heading-level="3" wrap-heading>
        ${this.hasPerson ? html`<span slot="leading" class="marker" aria-hidden="true"></span>` : nothing}
        <div class="body">
          ${this.hasPerson
            ? nothing
            : html`<p class="notice"><nph-icon name="circle-info" size="sm"></nph-icon><span>${this.nameOf('notice')}</span></p>`}
          <div
            class="groups"
            role="toolbar"
            aria-orientation="vertical"
            aria-label=${title}
            @focusin=${this.onFocusin}
            @keydown=${this.onKeydown}
            @click=${this.onClick}
          >
            ${repeat(drawn, (group) => group.key, (group) => this.renderGroup(group, stop))}
          </div>
        </div>
      </nph-card>
      <div class="status" role="status" aria-live="polite">${trimmed(this.announcement)}</div>
      ${this.hasPerson
        ? html`<div class="previews" aria-hidden="true" inert>
            ${repeat(drawn.flatMap((group) => group.items), (item) => item.id, (item) => this.renderPreview(item))}
          </div>`
        : nothing}`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphDraggableItemPalette);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-draggable-item-palette': NphDraggableItemPalette;
  }
  interface HTMLElementEventMap {
    'nph-field-insert': CustomEvent<NphFieldInsertDetail>;
  }
}
