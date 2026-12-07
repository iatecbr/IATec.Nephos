/**
 * `nph-summary-row-with-action` — the Summary row with action block: a row that shows one setting of a step,
 * with its label and its current value, and lets the person change that value in place, in an editor that opens
 * inside the row and pushes down what comes after it.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:11`, documentation `2065:12846`,
 * annex `2065:12609`, COMPONENT_SET `663:4669`), recorded as text in the evidence of the `figma-docs-accepted`
 * gate of DSA-177, and the spec `fichas/blocos/summary-row-with-action.md`. The block creates no token. The
 * decisions DP-SR1, DP-SR3, DP-SR5 to DP-SR14 follow their recommended and provisional behavior until the code
 * owner decides; DP-SR2 (the value in `text/body-md` and `color/foreground`, the label in `text/heading-xs`) and
 * DP-SR4 are decided by the design owner.
 * - the container is a local piece of the block, not `nph-card` (a card never holds a card): `card/background`,
 *   `card/border`, `border/width`, `card/padding` and `radius/inset`;
 * - `label` (required): the name of the setting, plain text, already localized. It wraps and is never cut. It is
 *   never `nph-label`, which names a form control;
 * - `value`: the current value, plain text, already localized, wrapped and never cut; a long word breaks inside
 *   the card (DP-SR1). An empty value is a visible text the page gives, such as "Not provided" (it writes no word
 *   of its own); `value-error` writes it in `status/error-text` (a pending item or an error, in text);
 *   `value-loading` puts an `nph-skeleton` in its place, hidden from assistive technology, and the row `aria-busy`;
 * - `icon`: an optional decorative `nph-icon`, a core name, light, size `sm`, before the label;
 * - `action-text` and `collapse-text`: the text of the action while closed (the verb, "Change") and while open
 *   ("Collapse"), already localized. The action exists only while `action-text` is not empty: a row the person
 *   cannot change has no action and never a disabled button. The action is a secondary ghost `nph-button` with an
 *   end chevron, right while closed and up while open, and it is the trigger of a disclosure: `aria-expanded`,
 *   `controls` pointing to the open area, and the row label as its `description` (P121, P127);
 * - `open`: the open state. The person changes it with the action, and the event says so; setting it from code
 *   fires nothing, so the page closes the row after `Cancel` or a successful save by setting `open` to false, and a
 *   failed save keeps it true. Reflects. Esc and a click outside do nothing;
 * - `layout`: `stacked` (default) or `side-by-side`. Side by side puts the label, the value and the action in
 *   columns and only applies when the row is at least 600 px wide, read from the row and not from the window
 *   (DP-SR3); below that both layouts are the stacked one, and the action moves below the value;
 * - `size`: `auto` (default), `default` or `large`. `auto` is `default` and becomes `large` on a touch screen
 *   (DP-SR5). `compact` is never valid;
 * - `action-loading`: the action shows its loading state, stays focusable and the click does not reach the
 *   page (the `nph-button` rule);
 * - slots: the default slot is the editor, drawn only while open, below an `nph-separator`; `cancel` and `save`
 *   take the `nph-button` of `Cancel` (secondary solid) and of the save action (primary solid), at the end of the
 *   editor, in that order. The product owns their text, their `loading` and what a click does. A slot with nothing
 *   in it draws no space;
 * - focus: it stays on the action on open and on collapse; when the row closes while the focus is inside it, on
 *   `Cancel`, on the save action or in the editor, it goes back to the action;
 * - `nph-summary-row-toggle`: `bubbles` and `composed`, with `detail: { open }`, fired only when the person opens or
 *   collapses the row with the action. It is not `nph-toggle`, so a Collapsible option group around the row does
 *   not take it for its own;
 * - the block has no live region (the product announces a save with `nph-notification`), no `::part`, no color
 *   property and no animation of its own;
 * - invalid input: a `label` that is empty, or a `layout` or `size` outside their lists, draws nothing and emits
 *   `console.error` only in development; an `icon` that is not a core name draws no icon and says so (the rule of
 *   P21).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-icon/nph-icon';
import '../../components/nph-separator/nph-separator';
import '../../components/nph-skeleton/nph-skeleton';
import { isCoreName } from '../../components/nph-icon/nph-icon.icons';
import type { NphButton } from '../../components/nph-button/nph-button';
import rowCss from './nph-summary-row-with-action.css?inline';

const TAG = 'nph-summary-row-with-action';

/** The two layouts of the row (the Figma `disposição`). */
export const NPH_SUMMARY_ROW_LAYOUTS = ['stacked', 'side-by-side'] as const;
export type NphSummaryRowLayout = (typeof NPH_SUMMARY_ROW_LAYOUTS)[number];

/** The sizes of the action: `auto` is `default` and `large` on a touch screen (DP-SR5). Never `compact`. */
export const NPH_SUMMARY_ROW_SIZES = ['auto', 'default', 'large'] as const;
export type NphSummaryRowSize = (typeof NPH_SUMMARY_ROW_SIZES)[number];

/** What the event says: the state the person left the row in. */
export interface NphSummaryRowToggleDetail {
  open: boolean;
}

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
/** The `id` of the open area, which the action controls. */
const EDITOR_ID = 'editor';
/** Touch screens: the action grows to the large size (DP-SR5). */
const COARSE_POINTER = '(pointer: coarse)';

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

/** Whether a slot holds something: an element, or a text with more than spaces. */
function hasContent(slot: HTMLSlotElement | null): boolean {
  if (slot === null) return false;
  return slot
    .assignedNodes({ flatten: true })
    .some((node) => node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim() !== '');
}

type AreaSlot = 'editor' | 'actions';

export class NphSummaryRowWithAction extends LitElement {
  static override styles = unsafeCSS(rowCss);

  static override properties = {
    /* The reflected ones are read by the internal CSS and by the state of the row. */
    label: { type: String },
    value: { type: String },
    icon: { type: String },
    actionText: { type: String, attribute: 'action-text' },
    collapseText: { type: String, attribute: 'collapse-text' },
    open: { type: Boolean, reflect: true },
    layout: { type: String, reflect: true },
    size: { type: String },
    actionLoading: { type: Boolean, attribute: 'action-loading', reflect: true },
    valueLoading: { type: Boolean, attribute: 'value-loading', reflect: true },
    valueError: { type: Boolean, attribute: 'value-error', reflect: true },
    coarsePointer: { state: true },
    areaHas: { state: true },
  };

  /** The name of the setting, already localized. Required. */
  declare label: string;
  /** The current value, already localized. */
  declare value: string;
  /** The name of the start icon, a core name of `nph-icon`; empty draws none. */
  declare icon: string;
  /** The text of the action while closed; empty means no action. */
  declare actionText: string;
  /** The text of the action while open. */
  declare collapseText: string;
  /** Whether the editor is open. */
  declare open: boolean;
  declare layout: NphSummaryRowLayout;
  declare size: NphSummaryRowSize;
  /** The action in its loading state. */
  declare actionLoading: boolean;
  /** The value in its loading state: a skeleton takes its place. */
  declare valueLoading: boolean;
  /** The value states a pending item or an error, in `status/error-text`. */
  declare valueError: boolean;
  private declare coarsePointer: boolean;
  private declare areaHas: Readonly<Record<AreaSlot, boolean>>;

  private readonly pointer = typeof matchMedia === 'function' ? matchMedia(COARSE_POINTER) : null;
  /** The focus was inside the row when it closed: the action takes it back once the area is hidden. */
  private returnFocus = false;
  private emptyValueWarned = false;
  private collapseWarned = false;

  constructor() {
    super();
    this.label = '';
    this.value = '';
    this.icon = '';
    this.actionText = '';
    this.collapseText = '';
    this.open = false;
    this.layout = 'stacked';
    this.size = 'auto';
    this.actionLoading = false;
    this.valueLoading = false;
    this.valueError = false;
    this.coarsePointer = this.pointer?.matches ?? false;
    this.areaHas = { editor: false, actions: false };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.pointer?.addEventListener('change', this.onPointerChange);
    this.coarsePointer = this.pointer?.matches ?? false;
  }

  override disconnectedCallback(): void {
    this.pointer?.removeEventListener('change', this.onPointerChange);
    super.disconnectedCallback();
  }

  private readonly onPointerChange = (event: MediaQueryListEvent): void => {
    this.coarsePointer = event.matches;
  };

  /** Puts the keyboard focus on the action, when the row has one. */
  focusAction(): void {
    this.actionButton?.focus();
  }

  private get actionButton(): NphButton | null {
    return this.shadowRoot?.querySelector<NphButton>('nph-button.action') ?? null;
  }

  private get hasAction(): boolean {
    return typeof this.actionText === 'string' && this.actionText.trim() !== '';
  }

  private get iconValid(): boolean {
    return typeof this.icon === 'string' && this.icon !== '' && isCoreName(this.icon);
  }

  /** The size the action is drawn at: `large` on a touch screen unless the page chose one (DP-SR5). */
  private get actionSize(): 'default' | 'large' {
    if (this.size === 'default' || this.size === 'large') return this.size;
    return this.coarsePointer ? 'large' : 'default';
  }

  protected override willUpdate(changed: PropertyValues): void {
    const layoutValid = (NPH_SUMMARY_ROW_LAYOUTS as readonly unknown[]).includes(this.layout);
    const sizeValid = (NPH_SUMMARY_ROW_SIZES as readonly unknown[]).includes(this.size);
    const labelValid = typeof this.label === 'string' && this.label.trim() !== '';
    if (!layoutValid) {
      devError(`"layout" must be one of ${NPH_SUMMARY_ROW_LAYOUTS.join(', ')}; got "${String(this.layout)}". The piece draws nothing.`);
    }
    if (!sizeValid) {
      devError(`"size" must be one of ${NPH_SUMMARY_ROW_SIZES.join(', ')}, never compact; got "${String(this.size)}". The piece draws nothing.`);
    }
    if (!labelValid) {
      devError('"label" is required: it names the setting. The piece draws nothing without it.');
    }
    if (typeof this.icon === 'string' && this.icon !== '' && !isCoreName(this.icon)) {
      devError(`"icon" must be a core name of nph-icon; got "${this.icon}". The row draws no icon.`);
    }
    this.toggleAttribute(RENDERED_ATTRIBUTE, layoutValid && sizeValid && labelValid);

    if (labelValid && !this.valueLoading && (this.value ?? '').trim() === '' && !this.emptyValueWarned) {
      this.emptyValueWarned = true;
      devWarn('"value" is empty: an empty value is a visible text the page gives, such as "Not provided".');
    }
    if (this.hasAction && this.open && (this.collapseText ?? '').trim() === '' && !this.collapseWarned) {
      this.collapseWarned = true;
      devWarn('"collapse-text" is empty while the row is open: the action keeps the text it had closed.');
    }
    if (changed.has('open') && changed.get('open') === true && !this.open) {
      /* The editor, Cancel and the save action are about to be hidden: the focus must not fall to the page. */
      this.returnFocus = this.matches(':focus-within');
    }
  }

  protected override updated(): void {
    const button = this.actionButton;
    if (button !== null) {
      button.controls = this.shadowRoot?.getElementById(EDITOR_ID) ?? null;
    }
    if (this.returnFocus) {
      this.returnFocus = false;
      this.focusAction();
    }
  }

  private readonly onActionClick = (): void => {
    if (this.actionLoading) return;
    this.open = !this.open;
    this.dispatchEvent(
      /* The literal name, so the manifest of the package lists the event. */
      new CustomEvent<NphSummaryRowToggleDetail>('nph-summary-row-toggle', {
        detail: { open: this.open },
        bubbles: true,
        composed: true,
      }),
    );
  };

  /** Which parts of the open area hold something: an empty one draws no space. */
  private readonly onSlotChange = (): void => {
    const root = this.shadowRoot;
    const slot = (selector: string): HTMLSlotElement | null => root?.querySelector<HTMLSlotElement>(selector) ?? null;
    const editor = hasContent(slot('slot:not([name])'));
    const actions = hasContent(slot('slot[name="cancel"]')) || hasContent(slot('slot[name="save"]'));
    if (editor !== this.areaHas.editor || actions !== this.areaHas.actions) {
      this.areaHas = { editor, actions };
    }
  };

  private renderValue(): TemplateResult {
    if (this.valueLoading) {
      return html`<div class="value"><nph-skeleton shape="line"></nph-skeleton></div>`;
    }
    return html`<div class="value" ?data-error=${this.valueError}>${this.value}</div>`;
  }

  private renderAction(): TemplateResult | typeof nothing {
    if (!this.hasAction) return nothing;
    const text = this.open && (this.collapseText ?? '').trim() !== '' ? this.collapseText : this.actionText;
    return html`<div class="action-cell">
      <nph-button
        class="action"
        severity="secondary"
        emphasis="ghost"
        size=${this.actionSize}
        icon-end=${this.open ? 'chevron-up' : 'chevron-right'}
        aria-expanded=${this.open ? 'true' : 'false'}
        .description=${this.label}
        ?loading=${this.actionLoading}
        @click=${this.onActionClick}
        >${text}</nph-button
      >
    </div>`;
  }

  private renderOpenArea(): TemplateResult | typeof nothing {
    if (!this.hasAction) return nothing;
    return html`<div class="open-area" id=${EDITOR_ID} ?hidden=${!this.open}>
      <nph-separator></nph-separator>
      <div class="editor" ?data-has=${this.areaHas.editor}><slot @slotchange=${this.onSlotChange}></slot></div>
      <div class="actions" ?data-has=${this.areaHas.actions}>
        <slot name="cancel" @slotchange=${this.onSlotChange}></slot>
        <slot name="save" @slotchange=${this.onSlotChange}></slot>
      </div>
    </div>`;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const icon = this.iconValid;
    return html`<div class="row" aria-busy=${this.valueLoading ? 'true' : nothing}>
      <div class="line" data-layout=${this.layout} ?data-icon=${icon} ?data-action=${this.hasAction}>
        ${icon ? html`<nph-icon class="icon" name=${this.icon} size="sm" aria-hidden="true"></nph-icon>` : nothing}
        <div class="text">
          <div class="label">${this.label.trim()}</div>
          ${this.renderValue()}
        </div>
        ${this.renderAction()}
      </div>
      ${this.renderOpenArea()}
    </div>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphSummaryRowWithAction);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-summary-row-with-action': NphSummaryRowWithAction;
  }
  interface HTMLElementEventMap {
    'nph-summary-row-toggle': CustomEvent<NphSummaryRowToggleDetail>;
  }
}
