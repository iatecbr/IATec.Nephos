/**
 * `nph-action-result` — the Action result block: the answer the screen gives to an action the person
 * made, saying what worked, what was left pending or what failed, and offering the next step.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation `1848:2731`, annex
 * `1852:4753`, COMPONENT_SET `1735:1475`), recorded as text in the evidence of the `figma-docs-accepted`
 * gate of DSA-167, and the spec `fichas/blocos/action-result.md`. The block creates no token. The
 * decisions R-PD11, R-PD13, R-PD19, R-PD20, R-PD22, R-PD23, R-PD24, R-PD27 and R-PD28 of DSA-167 follow
 * their provisional behavior until the code owner answers.
 * - `type` (the Figma `tipo`): `success` (default), `warning` or `error`. It sets the icon, in the
 *   color of the status, and nothing else: change the type, never the icon. Reflects;
 * - `container`: `region` (default), a region of the page right after the action; `page`, the whole
 *   page; or `modal`, an `nph-dialog`, only for an error or a warning that asks for an answer (R-PD13).
 *   Success never goes in a modal: it draws nothing and emits `console.error` in development. Reflects;
 * - `heading` (required): what happened, in a short sentence. It wraps on as many lines as it needs and is
 *   never cut (Pend. 26): the card is asked for its `wrap-heading`. `description`: the item or the
 *   document the result refers to. `heading-level`: 2 to 6, 2 by default;
 * - the default slot is the result text, one sentence that says what was saved, what is pending or what the
 *   person does now. It wraps and nothing is cut;
 * - the slots `secondary` and `main` take one `nph-button` each: the secondary one first and the main one
 *   last, aligned to the end. The main action follows the created item (success), fixes the pending
 *   (warning) or tries again (error). When the two do not fit the width, they stack at full width with the
 *   main on top, and the main comes first in the DOM, so the focus order follows the reading (R-PD23). In
 *   the modal the footer is the one of `nph-dialog` (R-PD24);
 * - the slot `order` takes an `nph-timeline` of the process type, below the card, with `order-label` as
 *   its label (Pend. 16: the whole list, no `has-more`). There is never an order in an error: nothing was
 *   sent. An order with `type="error"` is ignored and emits `console.warn` in development;
 * - the region is a `section` named by the title (`aria-label`, R-PD28), because the card is not a
 *   landmark and its title lives in its shadow root. The status icon is decorative. How the result is
 *   announced depends on where it appears: in a region that changes on the same page while the trigger
 *   stays on screen, `role="status"` for success and `role="alert"` for warning and error, with the
 *   focus not moved (P108 by analogy); with `replaces-content`, the result takes the place of the content
 *   that had the focus, so there is no live role and the focus goes to the region, which the title names
 *   (R-PD27); in the whole `page` there is no live role, because loading the page already is the
 *   announcement (R-PD11). `focusTitle()` moves the focus to the region by hand;
 * - the card width is `layout/max-reading` (R-PD22) and the title is 4 px from the description
 *   (`space/stack-tight`, R-PD19), through the public `--nph-card-header-gap` of the card;
 * - `open` and `close-label` are for the modal: `open` is the state, set to `false` when the person
 *   closes it, and `close-label` names the close button, already localized. The events of
 *   `nph-dialog` (`nph-close`, `nph-open-change`) cross the block as they are;
 * - no event of its own, no `::part` and no color property. Hover, focus and disabled belong to the
 *   buttons;
 * - invalid input: a `type`, `container` or `heading-level` outside the lists, an empty `heading` and a
 *   success in a modal draw nothing and emit `console.error` only in development (the rule of P21).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import '../../components/nph-card/nph-card';
import '../../components/nph-dialog/nph-dialog';
import actionResultCss from './nph-action-result.css?inline';

const TAG = 'nph-action-result';

/** The three types of the Figma `tipo`. */
export const NPH_ACTION_RESULT_TYPES = ['success', 'warning', 'error'] as const;
export type NphActionResultType = (typeof NPH_ACTION_RESULT_TYPES)[number];

/** Where the result appears. */
export const NPH_ACTION_RESULT_CONTAINERS = ['region', 'page', 'modal'] as const;
export type NphActionResultContainer = (typeof NPH_ACTION_RESULT_CONTAINERS)[number];

export const NPH_ACTION_RESULT_HEADING_LEVELS = [2, 3, 4, 5, 6] as const;
export type NphActionResultHeadingLevel = (typeof NPH_ACTION_RESULT_HEADING_LEVELS)[number];

/** The icon of each type (Anatomy 1848:5031). */
const ICONS: Record<NphActionResultType, string> = {
  success: 'circle-check',
  warning: 'triangle-exclamation',
  error: 'circle-xmark',
};

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
/** Internal mark, not API: present while the two actions are stacked. */
const STACKED_ATTRIBUTE = 'data-nph-stacked';

type Present = { secondary: boolean; main: boolean; order: boolean };
const NONE_PRESENT: Present = { secondary: false, main: false, order: false };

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

function oneOf<T extends string | number>(list: readonly T[], value: unknown): value is T {
  return (list as readonly unknown[]).includes(value);
}

/** Whether a slot holds something: an element, or a text with more than spaces. */
function hasContent(slot: HTMLSlotElement | null): boolean {
  if (slot === null) return false;
  return slot
    .assignedNodes({ flatten: true })
    .some((node) => node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim() !== '');
}

/** The role of the live region, or none (R-PD11, R-PD27). */
export function actionResultLiveRole(
  container: NphActionResultContainer,
  type: NphActionResultType,
  replacesContent: boolean,
): 'status' | 'alert' | null {
  if (container !== 'region' || replacesContent) return null;
  return type === 'success' ? 'status' : 'alert';
}

export class NphActionResult extends LitElement {
  static override styles = unsafeCSS(actionResultCss);

  static override properties = {
    /* The reflected ones are read by the internal CSS. */
    type: { type: String, reflect: true },
    container: { type: String, reflect: true },
    heading: { type: String },
    description: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
    orderLabel: { type: String, attribute: 'order-label' },
    replacesContent: { type: Boolean, attribute: 'replaces-content' },
    open: { type: Boolean, reflect: true },
    closeLabel: { type: String, attribute: 'close-label' },
    present: { state: true },
    stacked: { state: true },
  };

  /** The Figma `tipo`: `success` (default), `warning` or `error`. */
  declare type: NphActionResultType;
  /** `region` (default), `page` or `modal`. */
  declare container: NphActionResultContainer;
  /** What happened, in a short sentence. Required. */
  declare heading: string;
  /** The item or the document the result refers to. */
  declare description: string;
  /** The level of the title, 2 by default. */
  declare headingLevel: NphActionResultHeadingLevel;
  /** The label of the order, already localized. */
  declare orderLabel: string;
  /** The result takes the place of content that had the focus: no live role, the focus goes to the region. */
  declare replacesContent: boolean;
  /** The modal is open. */
  declare open: boolean;
  /** The accessible name of the close button of the modal, already localized. */
  declare closeLabel: string;

  private declare present: Present;
  private declare stacked: boolean;

  private resizeObserver: ResizeObserver | undefined;
  private lastWidth = -1;
  private measureFrame = 0;
  private focused = false;

  constructor() {
    super();
    this.type = 'success';
    this.container = 'region';
    this.heading = '';
    this.description = '';
    this.headingLevel = 2;
    this.orderLabel = '';
    this.replacesContent = false;
    this.open = false;
    this.closeLabel = '';
    this.present = { ...NONE_PRESENT };
    this.stacked = false;
  }

  /** Moves the focus to the region, which the title names (R-PD27). */
  focusTitle(): void {
    this.renderRoot.querySelector<HTMLElement>('.result')?.focus();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const width = entries[entries.length - 1]?.contentRect.width ?? this.getBoundingClientRect().width;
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
    if (
      !this.hasUpdated ||
      changed.has('type') ||
      changed.has('container') ||
      changed.has('heading') ||
      changed.has('headingLevel')
    ) {
      this.toggleAttribute(RENDERED_ATTRIBUTE, this.validate());
    }
  }

  private validate(): boolean {
    let valid = true;
    if (!oneOf(NPH_ACTION_RESULT_TYPES, this.type)) {
      devError(`"type" must be one of ${NPH_ACTION_RESULT_TYPES.join(', ')}; got "${String(this.type)}". The piece draws nothing.`);
      valid = false;
    }
    if (!oneOf(NPH_ACTION_RESULT_CONTAINERS, this.container)) {
      devError(`"container" must be one of ${NPH_ACTION_RESULT_CONTAINERS.join(', ')}; got "${String(this.container)}". The piece draws nothing.`);
      valid = false;
    }
    if (!oneOf(NPH_ACTION_RESULT_HEADING_LEVELS, this.headingLevel)) {
      devError(`"heading-level" must be one of ${NPH_ACTION_RESULT_HEADING_LEVELS.join(', ')}; got "${String(this.headingLevel)}". The piece draws nothing.`);
      valid = false;
    }
    if (typeof this.heading !== 'string' || this.heading.trim() === '') {
      devError('"heading" is required: it says what happened. The piece draws nothing without it.');
      valid = false;
    }
    if (valid && this.container === 'modal' && this.type === 'success') {
      devError('a success never goes in a modal: use the region or the page. The piece draws nothing.');
      valid = false;
    }
    return valid;
  }

  protected override updated(changed: PropertyValues): void {
    this.toggleAttribute(STACKED_ATTRIBUTE, this.stacked);
    if (this.hasAttribute(RENDERED_ATTRIBUTE) && this.present.order && this.type === 'error') {
      this.warnOrderInError();
    }
    if (this.replacesContent && !this.focused && this.hasAttribute(RENDERED_ATTRIBUTE) && this.container !== 'modal') {
      this.focused = true;
      this.focusTitle();
    }
    if (!this.replacesContent) this.focused = false;
    if (changed.has('present') || changed.has('type') || changed.has('container')) this.scheduleMeasure();
  }

  private orderWarned = false;
  private warnOrderInError(): void {
    if (this.orderWarned) return;
    this.orderWarned = true;
    devWarn('there is no order in an error: nothing was sent. The `order` slot is ignored.');
  }

  private scheduleMeasure(): void {
    cancelAnimationFrame(this.measureFrame);
    this.measureFrame = requestAnimationFrame(() => void this.measure());
  }

  /** The actions stay in a row while they fit the footer, and stack when they do not (R-PD23). */
  private async measure(): Promise<void> {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE) || !this.isConnected) return;
    if (this.stacked) {
      this.stacked = false;
      await this.updateComplete;
    }
    const actions = this.renderRoot.querySelector<HTMLElement>('.actions');
    if (actions === null) return;
    /* The actions sit at the end, so an overflow goes to the start, where the scroll width cannot see it: add them up. */
    const widths = [...actions.querySelectorAll('slot')]
      .flatMap((slot) => slot.assignedElements({ flatten: true }))
      .map((element) => element.getBoundingClientRect().width);
    const gap = Number.parseFloat(getComputedStyle(actions).columnGap) || 0;
    const needed = widths.reduce((sum, width) => sum + width, 0) + gap * Math.max(widths.length - 1, 0);
    if (needed > actions.clientWidth) this.stacked = true;
  }

  private readonly onSlotChange = (): void => {
    const slot = (name: string): HTMLSlotElement | null => this.renderRoot.querySelector<HTMLSlotElement>(`slot[name='${name}']`);
    const next: Present = {
      secondary: hasContent(slot('secondary')),
      main: hasContent(slot('main')),
      order: hasContent(slot('order')),
    };
    if (next.secondary !== this.present.secondary || next.main !== this.present.main || next.order !== this.present.order) {
      this.present = next;
    } else {
      this.scheduleMeasure();
    }
  };

  private readonly onOpenChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ open: boolean }>).detail;
    this.open = detail.open;
  };

  private get showsOrder(): boolean {
    return this.type !== 'error';
  }

  private renderOrder(): TemplateResult {
    const label = (this.orderLabel ?? '').trim();
    return html`<div class="order" ?hidden=${!this.present.order || !this.showsOrder}>
      ${label === '' ? nothing : html`<p class="order-label">${label}</p>`}
      <slot name="order" @slotchange=${this.onSlotChange}></slot>
    </div>`;
  }

  private renderActions(): TemplateResult {
    const order = this.stacked ? (['main', 'secondary'] as const) : (['secondary', 'main'] as const);
    return html`<div class="actions" ?hidden=${!this.present.main && !this.present.secondary}>
      ${repeat(
        order,
        (name) => name,
        (name) => html`<slot name=${name} @slotchange=${this.onSlotChange}></slot>`,
      )}
    </div>`;
  }

  private renderModal(): TemplateResult {
    return html`<nph-dialog
      heading=${this.heading.trim()}
      description=${this.description.trim()}
      status=${this.type === 'warning' ? 'warning' : 'error'}
      close-label=${this.closeLabel}
      ?open=${this.open}
      @nph-open-change=${this.onOpenChange}
    >
      <div class="modal-content">
        <p class="text"><slot></slot></p>
        ${this.renderOrder()}
      </div>
      <div slot="footer" class="modal-actions">
        <slot name="secondary" @slotchange=${this.onSlotChange}></slot>
        <slot name="main" @slotchange=${this.onSlotChange}></slot>
      </div>
    </nph-dialog>`;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    if (this.container === 'modal') return this.renderModal();
    const live = actionResultLiveRole(this.container, this.type, this.replacesContent);
    return html`
      <section class="result" tabindex="-1" aria-label=${this.heading.trim()}>
        <div class="live" role=${live ?? nothing}>
          <nph-card
            heading=${this.heading.trim()}
            heading-level=${String(this.headingLevel)}
            description=${this.description.trim()}
            icon=${ICONS[this.type]}
            icon-tone=${this.type}
            wrap-heading
          >
            <p class="text"><slot></slot></p>
            <div slot="footer" class="footer-actions">${this.renderActions()}</div>
          </nph-card>
        </div>
        ${this.renderOrder()}
      </section>
    `;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphActionResult);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-action-result': NphActionResult;
  }
}
