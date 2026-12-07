/**
 * `nph-edit-panel` — the Edit panel block: a modal side panel on the right, over a list and its
 * scrim, where the person edits one record without leaving the list. It has a header (title,
 * description, close and, by use, Back and a badge), a free body that is the only part that
 * scrolls, and a footer with an optional tertiary action, Cancel and the save action. Nothing
 * changes until the person saves.
 *
 * It is a block of the repository (DSA-170). A block is a Web Component like any other, so the
 * element carries the `nph-` prefix; only its spec and its task name it without it
 * (`blocos/edit-panel`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `1504:94205`,
 * documentation frame `2317:15120`, annex `2317:15124`, COMPONENT_SET `2306:9124`), recorded as
 * text in the evidence of the `figma-docs-accepted` gate of DSA-170, and the spec
 * `fichas/blocos/edit-panel.md`. The pending decisions EP-PD1 to EP-PD10 follow the provisional
 * behavior of the task:
 * - EP-PD1: the shell is a local piece of the block, one native `<dialog>` opened modal (the page
 *   behind is inert and the focus stays inside). It is not the `nph-dialog` element, whose width
 *   hugs the content and whose shadow is `elevation/modal`. A click on the scrim does not close;
 * - EP-PD2: until `nph-popconfirm` answers its use inside a modal dialog, Cancel, close and Esc
 *   ask to close with no confirmation. The discard confirmation is not part of this version;
 * - EP-PD3: while `state` is `saving`, Cancel, close and Esc stay enabled and ask to close, even
 *   with changes. The send goes on and the consumer reports its result to the person (a toast);
 * - EP-PD4 and EP-PD10: the initial focus goes to the control with `autofocus`, else to the first
 *   focusable of the body, then of the footer (never the tertiary action), then to close. While
 *   loading it goes to close. When loading ends the block moves no focus. When the body is swapped
 *   and the focus is lost, the same chain runs again;
 * - EP-PD5: below 768 px of the window the panel is the full screen, with no corner, its own
 *   buttons are large and the footer is stacked with the save action on top. `size="large"` makes
 *   the own buttons large on a wide screen too (touch). The fields of the body are the consumer's;
 * - EP-PD6: when the tertiary action is danger, its focus border uses `focus/border` through
 *   `--nph-button-focus-border` on that button only, never on the footer;
 * - EP-PD7: the consumer tells the block there are changes with `dirty`. The block never reads
 *   the fields of the body. Save without changes asks to close and sends nothing;
 * - EP-PD8: the consumer sets `open` and `state` (`rest`, `loading`, `saving`, `save-error`). Save
 *   fires `nph-save`; Cancel, close, Esc and Save without changes fire a cancelable `nph-close`
 *   with the `source`, and the block closes unless it is canceled. Back fires `nph-back` and the
 *   tertiary action fires `nph-tertiary`. In `loading` the body is replaced by the Empty and
 *   loading states block (`loading-unknown`) and Save is disabled. In `save-error` an inline error
 *   `nph-notification` sits at the top of the body and the focus goes to the first control of the
 *   body marked invalid. The texts are consumer content, already localized: the block has no
 *   default text of its own;
 * - EP-PD9: the panel slides in from the right and the scrim fades in, on `motion/enter-*` and
 *   `motion/exit-*`; with reduced motion there is no slide and the duration is `motion/reduced-duration`.
 *
 * The block writes no token and no color property, and has no `::part`. Hover, focus, disabled and
 * loading belong to each piece. Invalid input: a missing `heading`, `close-label`, `cancel-label`
 * or `save-label`, or a `state` outside the four, draws nothing and emits `console.error` only in
 * development (the rule of P21).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-button/nph-button';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-separator/nph-separator';
import '../nph-empty-and-loading-states/nph-empty-and-loading-states';
import editPanelCss from './nph-edit-panel.css?inline';

const TAG = 'nph-edit-panel';

/** The states of the set `Estado`. */
export const NPH_EDIT_PANEL_STATES = ['rest', 'loading', 'saving', 'save-error'] as const;
export type NphEditPanelState = (typeof NPH_EDIT_PANEL_STATES)[number];

/** The size of the block's own buttons. The narrow width always uses `large`. */
export const NPH_EDIT_PANEL_SIZES = ['default', 'large'] as const;
export type NphEditPanelSize = (typeof NPH_EDIT_PANEL_SIZES)[number];

/** What asked the panel to close. */
export type NphEditPanelCloseSource = 'cancel' | 'close-button' | 'escape' | 'save';

/** Detail of `nph-close`. */
export interface NphEditPanelCloseDetail {
  readonly source: NphEditPanelCloseSource;
}

/** The 768 px breakpoint of `design.md` (`breakpoint/md`). A media query takes no custom property. */
const WIDE_QUERY = '(min-width: 48rem)';

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

const NATIVE_FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]';

function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}

function trimmed(value: string | null | undefined): string {
  return (value ?? '').trim();
}

/** The element that has the focus, inside shadow roots too. */
function deepActiveElement(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/** `node` is `ancestor` or sits inside it, going up across shadow roots. */
function within(node: Node | null, ancestor: Node): boolean {
  let current: Node | null = node;
  while (current !== null) {
    if (current === ancestor) return true;
    current = current.parentNode ?? (current instanceof ShadowRoot ? current.host : null);
  }
  return false;
}

/** The element is turned off: natively, by `aria-disabled` or by `disabled` on a custom element. */
function turnedOff(element: Element): boolean {
  return (
    element.matches(':disabled') ||
    element.getAttribute('aria-disabled') === 'true' ||
    (element.localName.includes('-') && element.hasAttribute('disabled'))
  );
}

function takesFocus(element: HTMLElement): boolean {
  if (turnedOff(element) || element.inert || !element.checkVisibility({ visibilityProperty: true })) return false;
  const tabindex = element.getAttribute('tabindex');
  return tabindex === null || Number.parseInt(tabindex, 10) >= 0;
}

/**
 * The elements of `roots` and what they draw that may take focus, in composed order: into open
 * shadow roots and from a slot to what is assigned to it. A control that delegates focus is one
 * candidate; what it draws inside is its own.
 */
function focusables(roots: readonly Element[]): HTMLElement[] {
  const found: HTMLElement[] = [];
  const stack = [...roots].reverse();
  while (stack.length > 0) {
    const element = stack.pop() as Element;
    const delegates = element.shadowRoot?.delegatesFocus === true;
    if (element instanceof HTMLElement && (element.matches(NATIVE_FOCUSABLE) || delegates) && takesFocus(element)) {
      found.push(element);
      if (delegates) continue;
    }
    const children =
      element instanceof HTMLSlotElement ? element.assignedElements({ flatten: true }) : [...(element.shadowRoot ?? element).children];
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push(children[index] as Element);
    }
  }
  return found;
}

/** Every element of `roots` and what they draw, in composed order. */
function composedElements(roots: readonly Element[]): Element[] {
  const all: Element[] = [];
  const stack = [...roots].reverse();
  while (stack.length > 0) {
    const element = stack.pop() as Element;
    all.push(element);
    const children =
      element instanceof HTMLSlotElement ? element.assignedElements({ flatten: true }) : [...(element.shadowRoot ?? element).children];
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push(children[index] as Element);
    }
  }
  return all;
}

/** Focuses `element` and says whether the focus really landed in it. */
function tryFocus(element: HTMLElement): boolean {
  element.focus();
  return within(deepActiveElement(), element);
}

/* The page behind does not scroll while a panel is open. The values the root had are given back. */
let locks = 0;
let savedOverflow: { value: string; priority: string } | null = null;
function lockScroll(): void {
  locks += 1;
  if (locks > 1) return;
  const root = document.documentElement;
  savedOverflow = { value: root.style.getPropertyValue('overflow'), priority: root.style.getPropertyPriority('overflow') };
  root.style.setProperty('overflow', 'hidden');
}
function unlockScroll(): void {
  if (locks === 0) return;
  locks -= 1;
  if (locks > 0 || savedOverflow === null) return;
  const root = document.documentElement;
  if (savedOverflow.value === '') {
    root.style.removeProperty('overflow');
  } else {
    root.style.setProperty('overflow', savedOverflow.value, savedOverflow.priority);
  }
  savedOverflow = null;
}

export class NphEditPanel extends LitElement {
  static override styles = unsafeCSS(editPanelCss);

  static override properties = {
    /* Reflects because the consumer's selectors read it. */
    open: { type: Boolean, reflect: true },
    /* Reflects because the internal CSS and the tests read it. */
    state: { type: String, reflect: true },
    size: { type: String, reflect: true },
    heading: { type: String },
    description: { type: String },
    dirty: { type: Boolean },
    back: { type: Boolean },
    backLabel: { type: String, attribute: 'back-label' },
    badgeText: { type: String, attribute: 'badge-text' },
    headerSeparator: { type: Boolean, attribute: 'header-separator' },
    closeLabel: { type: String, attribute: 'close-label' },
    cancelLabel: { type: String, attribute: 'cancel-label' },
    saveLabel: { type: String, attribute: 'save-label' },
    tertiaryLabel: { type: String, attribute: 'tertiary-label' },
    tertiaryDanger: { type: Boolean, attribute: 'tertiary-danger' },
    loadingLabel: { type: String, attribute: 'loading-label' },
    errorText: { type: String, attribute: 'error-text' },
    wide: { state: true },
  };

  /** The panel is open. The block sets it to `false` when it closes; the consumer sets it to open. */
  declare open: boolean;
  /** `rest`, `loading` (on open), `saving` (after Save) or `save-error`. */
  declare state: NphEditPanelState;
  /** `large` makes the own buttons 44 px on a wide touch screen. The narrow width is always large. */
  declare size: NphEditPanelSize;
  /** The name of the task. Required; it names the dialog. */
  declare heading: string;
  /** The reach of the change; it describes the dialog. */
  declare description: string;
  /** The body has changes. The page tells the block; the block never reads the fields (EP-PD7). */
  declare dirty: boolean;
  /** Shows Back, for a second level inside the panel. */
  declare back: boolean;
  declare backLabel: string;
  /** The situation of the record; with text, the warning badge shows beside the title. */
  declare badgeText: string;
  declare headerSeparator: boolean;
  /** The accessible name of close. Required. */
  declare closeLabel: string;
  /** Required. */
  declare cancelLabel: string;
  /** The verb of the task, such as `Save permissions`. Required. */
  declare saveLabel: string;
  /** With text, the tertiary action shows at the start of the footer. */
  declare tertiaryLabel: string;
  declare tertiaryDanger: boolean;
  /** The waiting text of `loading`. */
  declare loadingLabel: string;
  /** The text of the inline notice of `save-error`. */
  declare errorText: string;

  private declare wide: boolean;

  private readonly wideQuery = typeof matchMedia === 'function' ? matchMedia(WIDE_QUERY) : undefined;
  private shown = false;
  private returnFocus: Element | null = null;
  private closeTimer: number | undefined;
  private lastState: NphEditPanelState = 'rest';
  /* The control of the body that had the focus last, the one that opens a second level, and whether Back was just pressed (EP-PD10). */
  private lastBodyFocus: HTMLElement | null = null;
  private opener: HTMLElement | null = null;
  private backPending = false;

  constructor() {
    super();
    this.open = false;
    this.state = 'rest';
    this.size = 'default';
    this.heading = '';
    this.description = '';
    this.dirty = false;
    this.back = false;
    this.backLabel = '';
    this.badgeText = '';
    this.headerSeparator = false;
    this.closeLabel = '';
    this.cancelLabel = '';
    this.saveLabel = '';
    this.tertiaryLabel = '';
    this.tertiaryDanger = false;
    this.loadingLabel = '';
    this.errorText = '';
    this.wide = this.wideQuery?.matches ?? true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.wideQuery?.addEventListener('change', this.onWideChange);
    this.addEventListener('focusin', this.onFocusin);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.wideQuery?.removeEventListener('change', this.onWideChange);
    this.removeEventListener('focusin', this.onFocusin);
    if (this.closeTimer !== undefined) {
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
    this.leaveNow(false);
  }

  private get panel(): HTMLDialogElement | null {
    return this.renderRoot?.querySelector<HTMLDialogElement>('dialog.panel') ?? null;
  }

  private readonly onWideChange = (): void => {
    this.wide = this.wideQuery?.matches ?? true;
  };

  protected override willUpdate(changed: PropertyValues<this>): void {
    const tracked = ['heading', 'closeLabel', 'cancelLabel', 'saveLabel', 'state'] as const;
    if (!this.hasUpdated || tracked.some((name) => changed.has(name))) {
      const missing = [
        ['heading', this.heading],
        ['close-label', this.closeLabel],
        ['cancel-label', this.cancelLabel],
        ['save-label', this.saveLabel],
      ]
        .filter(([, text]) => trimmed(text) === '')
        .map(([name]) => name);
      const stateKnown = (NPH_EDIT_PANEL_STATES as readonly string[]).includes(this.state);
      if (missing.length > 0) {
        devError(`${missing.join(', ')} ${missing.length > 1 ? 'are' : 'is'} required: the piece draws nothing.`);
      }
      if (!stateKnown) {
        devError(`state "${String(this.state)}" does not exist. Use ${NPH_EDIT_PANEL_STATES.join(', ')}; the piece draws nothing.`);
      }
      this.toggleAttribute(RENDERED_ATTRIBUTE, missing.length === 0 && stateKnown);
    }
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('open') || changed.has('wide') || changed.has('state') || !this.hasUpdated) {
      this.syncPanel();
    }
    if (changed.has('state')) {
      const before = this.lastState;
      this.lastState = this.state;
      if (this.shown && this.state === 'save-error' && before !== 'save-error') {
        void this.focusFirstInvalid();
      }
    }
  }

  /* ----- opening and closing -------------------------------------------------- */

  private syncPanel(): void {
    const panel = this.panel;
    if (panel === null) return;
    const wanted = this.open && this.hasAttribute(RENDERED_ATTRIBUTE);
    if (wanted && !this.shown) {
      this.enter(panel);
    } else if (wanted && this.closeTimer !== undefined) {
      /* Open again during the exit: the exit no longer happens. */
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
      panel.setAttribute('data-open', '');
    } else if (!wanted && this.shown) {
      this.leave(panel);
    }
  }

  private enter(panel: HTMLDialogElement): void {
    this.shown = true;
    this.returnFocus = deepActiveElement();
    lockScroll();
    try {
      if (!panel.open) panel.showModal();
    } catch {
      this.leaveNow(false);
      return;
    }
    this.moveFocusIn(panel);
    /* The first style is the off-screen one; the next one starts the enter transition. */
    void panel.offsetWidth;
    panel.setAttribute('data-open', '');
    void this.refocusWhenDrawn(panel);
  }

  /** Starts the exit; the dialog leaves the top layer when the exit ends. */
  private leave(panel: HTMLDialogElement): void {
    panel.removeAttribute('data-open');
    if (this.closeTimer !== undefined) return;
    const duration = parseFloat(getComputedStyle(panel).transitionDuration) * 1000;
    if (!(duration > 0)) {
      this.leaveNow();
      return;
    }
    this.closeTimer = window.setTimeout(() => {
      this.closeTimer = undefined;
      this.leaveNow();
    }, duration);
  }

  /** Closes at once, releases the page and gives the focus back to what opened the panel. */
  private leaveNow(giveFocusBack = true): void {
    if (!this.shown) return;
    this.shown = false;
    this.lastBodyFocus = null;
    this.opener = null;
    this.backPending = false;
    unlockScroll();
    const panel = this.panel;
    if (panel !== null) {
      panel.removeAttribute('data-open');
      if (panel.open) panel.close();
    }
    const back = this.returnFocus;
    this.returnFocus = null;
    if (giveFocusBack && back instanceof HTMLElement && back.isConnected) {
      back.focus();
    }
  }

  /* ----- focus ------------------------------------------------------------------ */

  private get bodySlot(): HTMLSlotElement | null {
    return this.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])');
  }

  private get bodyElements(): Element[] {
    return this.bodySlot?.assignedElements({ flatten: true }) ?? [];
  }

  /** The chain of EP-PD4 and EP-PD10: autofocus, the body, the footer (not the tertiary action), close. While loading, close. */
  private moveFocusIn(panel: HTMLDialogElement): void {
    const root = this.renderRoot as ShadowRoot;
    const close = root.querySelector<HTMLElement>('.close');
    const footer = [...root.querySelectorAll<HTMLElement>('.footer nph-button:not(.tertiary)')];
    const loading = this.state === 'loading';
    const body = loading ? [] : this.bodyElements;
    const autofocus = composedElements(body).filter((element): element is HTMLElement => element instanceof HTMLElement && element.hasAttribute('autofocus'));
    const order = [...autofocus, ...focusables(body), ...(loading ? [] : footer), ...(close ? [close] : [])].filter(
      (candidate) => !turnedOff(candidate),
    );
    for (const candidate of order) {
      const landed = tryFocus(candidate) ? deepActiveElement() : null;
      if (landed !== null && !turnedOff(landed)) return;
    }
    panel.focus();
  }

  /** A piece that has not drawn yet cannot take the focus; once it draws, the chain runs again if the focus did not move. */
  private async refocusWhenDrawn(panel: HTMLDialogElement): Promise<void> {
    const landed = deepActiveElement();
    const pieces = [...composedElements([...this.bodyElements, ...(this.renderRoot as ShadowRoot).querySelectorAll('nph-button')])];
    await Promise.all(
      pieces.map((piece) => (piece as Partial<{ updateComplete: Promise<unknown> }>).updateComplete).filter((done): done is Promise<unknown> => done !== undefined),
    );
    if (this.shown && deepActiveElement() === landed) {
      this.moveFocusIn(panel);
    }
  }

  /** The focus goes to the first control of the body marked invalid. */
  private async focusFirstInvalid(): Promise<void> {
    await this.updateComplete;
    const pieces = composedElements(this.bodyElements);
    await Promise.all(
      pieces.map((piece) => (piece as Partial<{ updateComplete: Promise<unknown> }>).updateComplete).filter((done): done is Promise<unknown> => done !== undefined),
    );
    const invalid = composedElements(this.bodyElements).filter(
      (element): element is HTMLElement =>
        element instanceof HTMLElement &&
        element.localName !== 'nph-field' &&
        (element.hasAttribute('invalid') || element.getAttribute('aria-invalid') === 'true') &&
        takesFocus(element),
    );
    for (const element of invalid) {
      if (tryFocus(element)) return;
    }
  }

  /** Remembers the control of the body that has the focus: it is the one that opens a second level. */
  private readonly onFocusin = (event: FocusEvent): void => {
    const target = event.target;
    if (target instanceof HTMLElement && target.parentElement === this) this.lastBodyFocus = target;
  };

  /**
   * The body was swapped (a second level, or back) and the focus fell out of the panel. Going in,
   * the control that had it is kept as the opener. On Back, the focus returns to the opener if the
   * page put it back; otherwise, or going in, the chain runs again (EP-PD10).
   */
  private readonly onSlotChange = (): void => {
    const panel = this.panel;
    if (panel === null || !this.shown) return;
    const active = deepActiveElement();
    if (active !== null && within(active, this)) return;
    const wasBack = this.backPending;
    this.backPending = false;
    if (!wasBack) this.opener = this.lastBodyFocus;
    const opener = this.opener;
    if (wasBack && opener !== null && opener.isConnected && this.contains(opener) && takesFocus(opener) && tryFocus(opener)) {
      this.opener = null;
      return;
    }
    this.moveFocusIn(panel);
    void this.refocusWhenDrawn(panel);
  };

  /* ----- requests ----------------------------------------------------------------- */

  /** Asks to close, as Cancel, close, Esc and Save without changes do. The page can cancel it. */
  private requestClose(source: NphEditPanelCloseSource): boolean {
    if (!this.open) return false;
    const goOn = this.dispatchEvent(
      new CustomEvent<NphEditPanelCloseDetail>('nph-close', { bubbles: true, composed: true, cancelable: true, detail: { source } }),
    );
    if (goOn) this.open = false;
    return goOn;
  }

  /** Esc: the browser asks the dialog to close. The block holds it and asks as close does. */
  private readonly onPanelCancel = (event: Event): void => {
    event.preventDefault();
    this.requestClose('escape');
  };

  private readonly onSave = (): void => {
    if (this.state === 'loading' || this.state === 'saving') return;
    if (!this.dirty) {
      this.requestClose('save');
      return;
    }
    this.dispatchEvent(new CustomEvent('nph-save', { bubbles: true, composed: true }));
  };

  private readonly onBack = (): void => {
    this.backPending = true;
    this.dispatchEvent(new CustomEvent('nph-back', { bubbles: true, composed: true }));
  };

  private readonly onTertiary = (): void => {
    this.dispatchEvent(new CustomEvent('nph-tertiary', { bubbles: true, composed: true }));
  };

  /* ----- render ------------------------------------------------------------------- */

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const narrow = !this.wide;
    const size = narrow || this.size === 'large' ? 'large' : 'default';
    const loading = this.state === 'loading';
    const saving = this.state === 'saving';
    const description = trimmed(this.description);
    const badge = trimmed(this.badgeText);
    const tertiary = trimmed(this.tertiaryLabel) !== '' ? this.renderTertiary(size) : nothing;
    const cancel = html`<nph-button
      class="cancel"
      severity="secondary"
      emphasis="outline"
      size=${size}
      @click=${() => this.requestClose('cancel')}
      >${trimmed(this.cancelLabel)}</nph-button
    >`;
    const save = html`<nph-button
      class="save"
      severity="primary"
      emphasis="solid"
      size=${size}
      ?disabled=${loading}
      ?loading=${saving}
      @click=${this.onSave}
      >${trimmed(this.saveLabel)}</nph-button
    >`;
    return html`
      <dialog
        class="panel"
        data-width=${narrow ? 'narrow' : 'default'}
        aria-modal="true"
        aria-labelledby="title"
        aria-describedby=${description !== '' ? 'description' : nothing}
        @cancel=${this.onPanelCancel}
      >
        <div class="shell" tabindex="-1">
          <header class="header">
            ${this.back
              ? html`<nph-button
                  class="back"
                  severity="secondary"
                  emphasis="ghost"
                  size=${size}
                  icon-start="arrow-left"
                  label=${trimmed(this.backLabel)}
                  @click=${this.onBack}
                ></nph-button>`
              : nothing}
            <div class="titles">
              <div class="title-line">
                <h2 class="title" id="title">${trimmed(this.heading)}</h2>
                ${badge !== '' ? html`<nph-badge class="badge" severity="warn" emphasis="light" text=${badge}></nph-badge>` : nothing}
              </div>
              ${description !== '' ? html`<p class="description" id="description">${description}</p>` : nothing}
            </div>
            <nph-button
              class="close"
              severity="secondary"
              emphasis="ghost"
              size=${size}
              icon-start="xmark"
              label=${trimmed(this.closeLabel)}
              @click=${() => this.requestClose('close-button')}
            ></nph-button>
          </header>
          ${this.headerSeparator ? html`<nph-separator class="header-separator"></nph-separator>` : nothing}
          <div class="body">
            ${this.state === 'save-error' && trimmed(this.errorText) !== ''
              ? html`<nph-notification
                  class="error"
                  placement="inline"
                  severity="error"
                  emphasis="subtle"
                  description=${trimmed(this.errorText)}
                  hide-close
                ></nph-notification>`
              : nothing}
            ${loading
              ? html`<nph-empty-and-loading-states state="loading-unknown" loading-label=${trimmed(this.loadingLabel)}></nph-empty-and-loading-states>`
              : nothing}
            <div class="fields" ?hidden=${loading}><slot @slotchange=${this.onSlotChange}></slot></div>
          </div>
          <nph-separator class="footer-separator"></nph-separator>
          <footer class="footer" data-width=${narrow ? 'narrow' : 'default'}>
            ${narrow ? html`${save}${cancel}${tertiary}` : html`${tertiary}<span class="spacer"></span>${cancel}${save}`}
          </footer>
        </div>
      </dialog>
    `;
  }

  /** The tertiary action: secondary ghost, danger when it deletes. Its focus border is `focus/border` (EP-PD6). */
  private renderTertiary(size: string): TemplateResult {
    return html`<nph-button
      class="tertiary"
      data-danger=${this.tertiaryDanger ? '' : nothing}
      severity=${this.tertiaryDanger ? 'danger' : 'secondary'}
      emphasis="ghost"
      size=${size}
      @click=${this.onTertiary}
      >${trimmed(this.tertiaryLabel)}</nph-button
    >`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphEditPanel);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-edit-panel': NphEditPanel;
  }
}
