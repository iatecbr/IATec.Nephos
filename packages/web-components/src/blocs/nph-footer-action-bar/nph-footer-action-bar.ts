/**
 * `nph-footer-action-bar` — the Footer action bar block: the bar that closes the task of a step
 * or of a form, with one main action that moves on, Back and at most one secondary action,
 * always in reach.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame
 * `371:3164`, COMPONENT_SET `351:1991`), recorded as text in the evidence of the
 * `figma-docs-accepted` gate of DSA-165, and the spec `fichas/blocos/footer-action-bar.md`. The
 * block creates no token: it takes the semantic tokens and the tokens of the pieces it carries.
 * The decisions F-PD1 to F-PD10 of DSA-165 follow their provisional behavior until the code owner
 * answers.
 * - the actions are slots of `nph-button` (or, for the main action, an `nph-split-button`):
 *   `back`, `draft` (Save draft), `cancel`, `secondary` (the one secondary action) and the
 *   default slot, the main action. The main action is required and one only (F-PD2). The others
 *   are optional. The pieces go in as direct children;
 * - `back-position` (the Figma `Posição do Voltar`): `isolated` (default), Back at the start of
 *   the row and the rest at the end, or `grouped`, everything at the end. Reflects;
 * - `background` (the Figma `Fundo`): `divider` (default), on `color/background` with the top line
 *   of an `nph-separator` (F-PD1), or `card`, on `color/card` with the outline `color/border-subtle`
 *   and `elevation/raised`, with no line. Reflects;
 * - the layout is not a property: a row while it fits, stacked at full width when the row does not
 *   fit the width of the bar, measured on the bar and not on the window (F-PD5, P16 A). When
 *   stacked, the main action comes first in the DOM, and the order of the DOM is the focus order
 *   (WCAG 1.3.2 and 2.4.3): it is never moved by CSS `order`;
 * - more than three actions (Back, Cancel, Save draft, the secondary one and the main one): the
 *   bar shows two actions and the More actions trigger, an icon-only `nph-button` in the row and a
 *   button with text when stacked, which opens an `nph-dropdown-menu` aligned to the end edge
 *   (F-PD3). The secondary action, Cancel and Save draft leave in that order, and the menu lists
 *   them in that order. Back and the main action never leave. An item of the menu clicks the
 *   button that left, which stays in its slot, hidden, so the consumer's listener runs;
 * - `more-label`: the text of the More actions trigger, already localized, such as "More actions".
 *   It is the accessible name of the icon-only trigger. Empty with more than three actions, the
 *   block renders anyway and emits `console.warn` only in development;
 * - `status`: the text of the announcement, already localized by the product, such as "Sending" and
 *   then the result (F-PD9). It is drawn in one `role="status"` polite region, visually hidden,
 *   that exists in the DOM before it gets text and is empty at rest. The label of the button does
 *   not change;
 * - `label`: an optional name for the bar. With it the bar is a `role="group"` named by it; without
 *   it the bar has no role. The bar is never a `toolbar`, and never a `footer` (Accessibility
 *   `369:12027`);
 * - the bar is sticky at the bottom of the scroll container of the content column, not fixed to
 *   the window (F-PD4), over `color/background` so the content passes under it. The consumer gives
 *   its scroll container a bottom `scroll-padding` equal to the height of the bar, so a focused
 *   field is never hidden by it (WCAG 2.4.11, technique C43). The block cannot reach the
 *   scroll container, so that padding is the consumer's;
 * - the side padding follows the page margin (F-PD6): `layout/margin-compact` below 768 px,
 *   `layout/margin-default`, and `layout/margin-wide` from 1280 px, measured on the width of the
 *   container;
 * - the block never submits: the `nph-button` is always `type="button"` and the bar does not
 *   listen to Enter in a field (F-PD10). It has no event, no `::part` and no color property.
 *   Hover, focus, disabled and loading belong to the pieces in the slots; the main action
 *   takes the `loading` of `nph-button` (F-PD8), and the error message above the bar belongs to
 *   block 06 or to the product;
 * - invalid input: a `back-position` or a `background` outside their lists draws nothing and emits
 *   `console.error` only in development (the rule of P21). A bar with no main action renders
 *   anyway and emits `console.warn` only in development, once while it lasts.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import '../../components/nph-button/nph-button';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import '../../components/nph-separator/nph-separator';
import type { NphDropdownMenuEntry, NphDropdownMenuItemSelectDetail } from '../../components/nph-dropdown-menu/nph-dropdown-menu';
import footerActionBarCss from './nph-footer-action-bar.css?inline';

const TAG = 'nph-footer-action-bar';

/** The two positions of Back (the Figma `Posição do Voltar`). */
export const NPH_FOOTER_ACTION_BAR_BACK_POSITIONS = ['isolated', 'grouped'] as const;
export type NphFooterActionBarBackPosition = (typeof NPH_FOOTER_ACTION_BAR_BACK_POSITIONS)[number];

/** The two backgrounds (the Figma `Fundo`). */
export const NPH_FOOTER_ACTION_BAR_BACKGROUNDS = ['divider', 'card'] as const;
export type NphFooterActionBarBackground = (typeof NPH_FOOTER_ACTION_BAR_BACKGROUNDS)[number];

/** The most positions the bar shows, counting the More actions trigger (F-PD3). */
export const NPH_FOOTER_ACTION_BAR_MAX_POSITIONS = 3;

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
/** Internal mark, not API: present while the actions are stacked. */
const STACKED_ATTRIBUTE = 'data-nph-stacked';

/** The slots that hold an action, in the order the drawing writes them. */
type ActionSlot = 'back' | 'draft' | 'cancel' | 'secondary' | 'main';
/** Who can leave for the menu, in the order they leave (F-PD3). */
const LEAVING_ORDER = ['secondary', 'cancel', 'draft'] as const satisfies readonly ActionSlot[];
type LeavingSlot = (typeof LEAVING_ORDER)[number];
type Present = Record<ActionSlot, boolean>;

/** One item of the row, in DOM order. `spacer` is the elastic space of the row. */
type Slot = ActionSlot | 'more' | 'spacer';

const NONE_PRESENT: Present = { back: false, draft: false, cancel: false, secondary: false, main: false };

let nextId = 0;

/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

/**
 * The order of the DOM, which is the focus order and the visual order (Anatomy, "Order in the
 * drawing"). Row, isolated: Back, Save draft, the elastic space, Cancel, the secondary action, More
 * actions, the main action. Row, grouped: the space, Back, Cancel, Save draft, the secondary action,
 * More actions, the main action. Stacked: the main action first, then Back, and Save draft before
 * Cancel when isolated and Cancel before Save draft when grouped, the secondary action and More
 * actions. The elastic space exists only in the row.
 */
export function footerActionBarOrder(position: NphFooterActionBarBackPosition, stacked: boolean): readonly Slot[] {
  if (stacked) {
    return position === 'isolated'
      ? ['main', 'back', 'draft', 'cancel', 'secondary', 'more']
      : ['main', 'back', 'cancel', 'draft', 'secondary', 'more'];
  }
  return position === 'isolated'
    ? ['back', 'draft', 'spacer', 'cancel', 'secondary', 'more', 'main']
    : ['spacer', 'back', 'cancel', 'draft', 'secondary', 'more', 'main'];
}

/**
 * The actions that go to the menu. With three actions or fewer, none. With more, the bar shows two
 * of them and the trigger: the secondary action, Cancel and Save draft leave in that order, as many
 * as needed, and Back and the main action never leave (F-PD3).
 */
export function footerActionBarLeaving(present: Readonly<Present>): readonly LeavingSlot[] {
  const total = Object.values(present).filter(Boolean).length;
  if (total <= NPH_FOOTER_ACTION_BAR_MAX_POSITIONS) return [];
  const candidates = LEAVING_ORDER.filter((slot) => present[slot]);
  return candidates.slice(0, total - (NPH_FOOTER_ACTION_BAR_MAX_POSITIONS - 1));
}

/** Whether a slot holds something: an element, or a text with more than spaces. */
function hasContent(slot: HTMLSlotElement | null): boolean {
  if (slot === null) return false;
  return slot
    .assignedNodes({ flatten: true })
    .some((node) => node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim() !== '');
}

/** The text of an action the menu lists: its slot text, or the deprecated `text` of `nph-button`. */
function textOfAction(element: Element): string {
  const own = (element.textContent ?? '').trim();
  if (own !== '') return own;
  return (element.getAttribute('text') ?? '').trim();
}

export class NphFooterActionBar extends LitElement {
  static override styles = unsafeCSS(footerActionBarCss);

  static override properties = {
    /* The reflected ones are read by the internal CSS. */
    backPosition: { type: String, attribute: 'back-position', reflect: true },
    background: { type: String, reflect: true },
    moreLabel: { type: String, attribute: 'more-label' },
    status: { type: String },
    label: { type: String },
    present: { state: true },
    stacked: { state: true },
  };

  /** The Figma `Posição do Voltar`: `isolated` (default) or `grouped`. */
  declare backPosition: NphFooterActionBarBackPosition;
  /** The Figma `Fundo`: `divider` (default) or `card`. */
  declare background: NphFooterActionBarBackground;
  /** The text of the More actions trigger, already localized. */
  declare moreLabel: string;
  /** The text of the announcement, already localized. Empty at rest. */
  declare status: string;
  /** An optional name of the bar: with it the bar is a `role="group"`. */
  declare label: string;

  private declare present: Present;
  private declare stacked: boolean;

  private readonly uid = `nph-footer-action-bar-${(nextId += 1)}`;
  private resizeObserver: ResizeObserver | undefined;
  private lastWidth = -1;
  private measureFrame = 0;
  private mainMissingWarned = false;
  private moreLabelWarned = false;
  /** The first `slotchange` has run: before it, the slots look empty and nothing is a warning. */
  private slotsRead = false;

  constructor() {
    super();
    this.backPosition = 'isolated';
    this.background = 'divider';
    this.moreLabel = '';
    this.status = '';
    this.label = '';
    this.present = { ...NONE_PRESENT };
    this.stacked = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        const width = entry?.contentRect.width ?? this.getBoundingClientRect().width;
        /* Only a change of width counts: the layout changes the height, which must not measure again. */
        if (width === this.lastWidth) return;
        this.lastWidth = width;
        this.scheduleMeasure();
      });
      this.resizeObserver.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    cancelAnimationFrame(this.measureFrame);
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('backPosition') || changed.has('background') || !this.hasUpdated) {
      const validPosition = (NPH_FOOTER_ACTION_BAR_BACK_POSITIONS as readonly string[]).includes(this.backPosition);
      const validBackground = (NPH_FOOTER_ACTION_BAR_BACKGROUNDS as readonly string[]).includes(this.background);
      if (!validPosition) {
        devError(
          `"back-position" must be one of ${NPH_FOOTER_ACTION_BAR_BACK_POSITIONS.join(', ')}; got "${String(this.backPosition)}". The piece draws nothing.`,
        );
      }
      if (!validBackground) {
        devError(
          `"background" must be one of ${NPH_FOOTER_ACTION_BAR_BACKGROUNDS.join(', ')}; got "${String(this.background)}". The piece draws nothing.`,
        );
      }
      this.toggleAttribute(RENDERED_ATTRIBUTE, validPosition && validBackground);
    }
  }

  protected override updated(changed: PropertyValues): void {
    this.toggleAttribute(STACKED_ATTRIBUTE, this.stacked);
    if (changed.has('present') || changed.has('backPosition') || changed.has('moreLabel')) {
      if (this.slotsRead) this.warnMissing();
      this.scheduleMeasure();
    }
  }

  private warnMissing(): void {
    if (!this.present.main && !this.mainMissingWarned && this.hasAttribute(RENDERED_ATTRIBUTE)) {
      this.mainMissingWarned = true;
      devWarn('the main action is the default slot and it is empty: the bar has nothing that moves on.');
    }
    if (this.present.main) this.mainMissingWarned = false;
    const needsMore = footerActionBarLeaving(this.present).length > 0;
    if (needsMore && this.moreLabel.trim() === '' && !this.moreLabelWarned) {
      this.moreLabelWarned = true;
      devWarn('more than three actions need "more-label": the trigger of the menu has no name.');
    }
    if (!needsMore || this.moreLabel.trim() !== '') this.moreLabelWarned = false;
  }

  /**
   * One measure per frame. The row is the layout until its content does not fit the width of the bar,
   * and it comes back when it does (F-PD5). The row is drawn first, then measured, in the same
   * frame and before the paint, so the person never sees the wrong layout.
   */
  private scheduleMeasure(): void {
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = requestAnimationFrame(() => void this.measure());
  }

  private async measure(): Promise<void> {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE) || !this.isConnected) return;
    if (this.stacked) {
      this.stacked = false;
      await this.updateComplete;
    }
    const row = this.renderRoot.querySelector<HTMLElement>('.row');
    if (row === null) return;
    if (row.scrollWidth > row.clientWidth) this.stacked = true;
  }

  private readonly onSlotChange = (): void => {
    const has = (name: string): boolean =>
      hasContent(this.renderRoot.querySelector<HTMLSlotElement>(name === 'main' ? 'slot:not([name])' : `slot[name='${name}']`));
    const next: Present = {
      back: has('back'),
      draft: has('draft'),
      cancel: has('cancel'),
      secondary: has('secondary'),
      main: has('main'),
    };
    this.slotsRead = true;
    const same = (Object.keys(next) as ActionSlot[]).every((key) => next[key] === this.present[key]);
    if (!same) this.present = next;
    else {
      this.warnMissing();
      this.scheduleMeasure();
    }
  };

  /** The element a slot holds, for the menu to read its text and to click it. */
  private actionOf(name: LeavingSlot): Element | undefined {
    return this.renderRoot.querySelector<HTMLSlotElement>(`slot[name='${name}']`)?.assignedElements({ flatten: true })[0];
  }

  private menuItems(leaving: readonly LeavingSlot[]): NphDropdownMenuEntry[] {
    return leaving.flatMap((name) => {
      const element = this.actionOf(name);
      if (element === undefined) return [];
      return [{ value: name, text: textOfAction(element), disabled: element.hasAttribute('disabled') }];
    });
  }

  private readonly onItemSelect = (event: CustomEvent<NphDropdownMenuItemSelectDetail>): void => {
    event.stopPropagation();
    const element = this.actionOf(event.detail.value as LeavingSlot);
    if (element instanceof HTMLElement) element.click();
  };

  private slotFor(name: ActionSlot, hidden: boolean): TemplateResult {
    return name === 'main'
      ? html`<slot class="action" ?hidden=${hidden} @slotchange=${this.onSlotChange}></slot>`
      : html`<slot name=${name} class="action" ?hidden=${hidden} @slotchange=${this.onSlotChange}></slot>`;
  }

  private renderMore(leaving: readonly LeavingSlot[]): TemplateResult | typeof nothing {
    if (leaving.length === 0) return nothing;
    const triggerId = `${this.uid}-more`;
    const label = this.moreLabel.trim();
    return html`
      ${this.stacked
        ? html`<nph-button id=${triggerId} class="more" severity="secondary" emphasis="ghost" icon-start="ellipsis">${label}</nph-button>`
        : html`<nph-button
            id=${triggerId}
            class="more"
            severity="secondary"
            emphasis="ghost"
            icon-start="ellipsis"
            label=${label}
          ></nph-button>`}
      <nph-dropdown-menu
        for=${triggerId}
        align="end"
        label=${label}
        .items=${this.menuItems(leaving)}
        @nph-item-select=${this.onItemSelect}
      ></nph-dropdown-menu>
    `;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const leaving = footerActionBarLeaving(this.present);
    const order = footerActionBarOrder(this.backPosition, this.stacked);
    const named = this.label.trim() !== '';
    return html`
      <div class="bar" role=${named ? 'group' : nothing} aria-label=${named ? this.label.trim() : nothing}>
        ${this.background === 'divider' ? html`<nph-separator class="line"></nph-separator>` : nothing}
        <div class="announcement" role="status" aria-live="polite">${this.status}</div>
        <div class="row">
          ${repeat(
            order,
            (slot) => slot,
            (slot) => {
              if (slot === 'spacer') return html`<span class="spacer" aria-hidden="true"></span>`;
              if (slot === 'more') return this.renderMore(leaving);
              return this.slotFor(slot, (leaving as readonly string[]).includes(slot));
            },
          )}
        </div>
      </div>
    `;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphFooterActionBar);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-footer-action-bar': NphFooterActionBar;
  }
}
