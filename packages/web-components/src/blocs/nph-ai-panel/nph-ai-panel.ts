/**
 * `nph-ai-panel` — the AI panel block: the result of an AI inside the screen, with no chat, that
 * shows the summary of one document. It has two forms, `inline` (a card in the page, below the tool
 * row of the send form) and `modal` (a window over the list of documents), each in the states
 * `result`, `generating` and `error`. Generation starts when the block opens, so it has no empty
 * state, and the screen works without the block when the product ships without AI.
 *
 * It is a block of the repository (DSA-171). A block is a Web Component like any other, so the
 * element carries the `nph-` prefix; only its spec and its task name it without it
 * (`blocos/ai-panel`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:15`, documentation frame
 * `2267:3833`, annex `2267:3835`, COMPONENT_SET `2255:955`), recorded as text in the evidence of the
 * `figma-docs-accepted` gate of DSA-171, and the spec `fichas/blocos/ai-panel.md`. The pending
 * decisions AI-PD1 to AI-PD10 follow the provisional behavior of the task until the code owner answers:
 * - AI-PD1 and AI-PD2: the modal is a local shell over a native `<dialog>` opened modal (the page
 *   behind is inert and the focus stays inside), not the `nph-dialog` element, whose heading has no
 *   zone beside it for the badge. `nph-dialog` stays as it is. The size ceiling is `layout/dialog-md`,
 *   a click on the scrim closes (the window only shows information, DSA-44 D5), and below 768 px the
 *   footer stacks with `Copiar resumo` on top (DSA-44 D1);
 * - AI-PD3: the skeleton is used as it is, with no new token and no override over `color/dialog`;
 * - AI-PD4: the icon place before the badge is an `nph-skeleton` of the block shape, 16 px and
 *   decorative, in the modal result. Until `sparkles` is in `nph-icon` it stays a skeleton;
 * - AI-PD5: the inline form is an `nph-card` of the `section` type, elevated, with the badge in its
 *   status slot, the notice in its description, the detection line in its default slot, the pairs in
 *   `items` and the two actions in its footer. The inline form draws no icon place, because the status
 *   slot of the card takes one badge. `aria-busy` is on the element that wraps the content while
 *   generating, because the card sets it only with its own `loading`, which is never used;
 * - AI-PD6: the page sets `form`, `state` and the data, and listens to the events. The block has no
 *   default text: every text is consumer content, already localized, as in the other blocks. The
 *   action `Gerar de novo` fires `nph-regenerate`, `Tentar de novo` fires `nph-retry` and
 *   `Copiar resumo` fires `nph-copy`; the page writes the clipboard and shows its toast. The modal asks to close with a cancelable
 *   `nph-close` (`detail.source`: `close-button`, `footer-button`, `escape` or `backdrop`), and the block
 *   closes unless it is canceled;
 * - AI-PD7: the button `Resumo com IA` of the page opens and closes the inline form by `hidden` on this
 *   element; the page sets `generating` when it opens, and shows the last result on a second opening;
 * - AI-PD8: in the inline form, when the control that has the focus leaves, the focus goes to the group
 *   that the title names, with no ring and out of the Tab order. In the modal the initial focus goes by
 *   the chain of `nph-dialog` (autofocus, the first focusable of the content, of the footer, the close
 *   button): `Fechar` in result, generating and the error of a document with no text, `Tentar de novo` in
 *   a passing error; when it leaves, the focus goes to `Fechar`. On close it goes back to what had it;
 * - AI-PD9: a status region says `generating-text` and then `ready-text`, once each; in error it says
 *   nothing, and the role alert of the error `nph-notification` is the only announcement. `aria-busy`
 *   is on at once; the waiting look and its announcement wait for 1 second, and never show if the result
 *   or the error comes first. On the first opening the inline form stays hidden until then;
 * - AI-PD11: the toast of the page is under the scrim and not announced while the modal is open, so
 *   the modal says `copied-text` in its own status region, inside the dialog;
 * - AI-PD10: the card appears and leaves with no transition in every mode; the modal changes only
 *   the opacity, with `motion/enter-*`, `motion/exit-*` and `motion/reduced-duration`.
 *
 * Properties:
 * - `form` (the Figma `forma`): `inline` (default) or `modal`. `state`: `result` (default), `generating`
 *   or `error`. Both reflect;
 * - `heading` (required), `heading-level` (2 to 6, 3 by default, the title of the inline card),
 *   `description` (the line of the document, in the modal), `badge-text` (the badge "IA", in the result),
 *   `notice` (the notice of every result);
 * - `detection-text`: the detection line, in the inline result only; empty turns it off. `items`: the
 *   pairs `{ key, value }[]` of the inline result. `blocks`: the blocks `{ heading, text?, items? }[]` of
 *   the modal result. Both property only;
 * - `generating-text`, `ready-text`, `error-heading`, `error-text`, `retry-label` (empty: no action, the
 *   error of a document with no text), `regenerate-label`, `copy-label` and `close-label` (required in
 *   the modal): the texts, already localized. An empty label leaves its control out;
 * - `copied-text`: what the status region of the modal says after a copy (AI-PD11); the page sets it
 *   when it has written the clipboard. The toast stays the page's, for the inline form;
 * - `open` (the modal): the state. The block sets it to `false` when it closes;
 * - no slot, no `::part` and no color property. Hover, focus and disabled belong to the pieces.
 *
 * Invalid input draws nothing and emits `console.error` only in development (the rule of P21): a
 * `form`, `state` or `heading-level` outside its list, a missing `heading`, and a modal with no
 * `close-label`. A property that does not apply to the form is ignored with a `console.warn`.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-button/nph-button';
import '../../components/nph-card/nph-card';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-skeleton/nph-skeleton';
import aiPanelCss from './nph-ai-panel.css?inline';

const TAG = 'nph-ai-panel';

/** The two forms of the Figma `forma`. */
export const NPH_AI_PANEL_FORMS = ['inline', 'modal'] as const;
export type NphAiPanelForm = (typeof NPH_AI_PANEL_FORMS)[number];

/** The three states of the Figma `estado`. */
export const NPH_AI_PANEL_STATES = ['result', 'generating', 'error'] as const;
export type NphAiPanelState = (typeof NPH_AI_PANEL_STATES)[number];

export const NPH_AI_PANEL_HEADING_LEVELS = [2, 3, 4, 5, 6] as const;
export type NphAiPanelHeadingLevel = (typeof NPH_AI_PANEL_HEADING_LEVELS)[number];

/** What asked the modal to close. */
export type NphAiPanelCloseSource = 'close-button' | 'footer-button' | 'escape' | 'backdrop';

/** Detail of `nph-close`. */
export interface NphAiPanelCloseDetail {
  readonly source: NphAiPanelCloseSource;
}

/** A pair of the inline result: the key at the start of the row, the value at its end. */
export interface NphAiPanelItem {
  readonly key: string;
  readonly value: string;
}

/** A block of the modal result: a title and a text, or a title and a list. */
export interface NphAiPanelBlock {
  readonly heading: string;
  readonly text?: string;
  readonly items?: readonly string[];
}

/** How long a generation takes before the waiting look and its announcement appear (AI-PD9). */
export const NPH_AI_PANEL_WAIT_DELAY = 1000;

/** The number of waiting lines, in the shape of the summary. */
const WAIT_LINES = [0, 1, 2, 3] as const;

/** The 768 px breakpoint is read by the CSS; nothing here depends on it. */

/** Internal marks, not API: the piece draws something; and the inline form is held back for the first second. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
const QUIET_ATTRIBUTE = 'data-nph-quiet';

const NATIVE_FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex], [contenteditable="true"]';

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

function trimmed(value: string | null | undefined): string {
  return (value ?? '').trim();
}

function oneOf<T extends string | number>(list: readonly T[], value: unknown): value is T {
  return (list as readonly unknown[]).includes(value);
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

/** The children of an element as the person sees them: into an open shadow root, and from a slot to what is assigned. */
function composedChildren(element: Element): Element[] {
  return element instanceof HTMLSlotElement ? element.assignedElements({ flatten: true }) : [...(element.shadowRoot ?? element).children];
}

/**
 * The elements of `roots` and what they draw that may take focus, in composed order. A control
 * that delegates focus is one candidate; what it draws inside is its own.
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
    const children = composedChildren(element);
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
    const children = composedChildren(element);
    for (let index = children.length - 1; index >= 0; index -= 1) {
      stack.push(children[index] as Element);
    }
  }
  return all;
}

/** Waits until every piece in `roots` has drawn: a piece that has not drawn cannot take the focus. */
async function drawn(roots: readonly Element[]): Promise<void> {
  await Promise.all(
    composedElements(roots)
      .map((piece) => (piece as Partial<{ updateComplete: Promise<unknown> }>).updateComplete)
      .filter((done): done is Promise<unknown> => done !== undefined),
  );
}

/** Focuses `element` and says whether the focus really landed in it. */
function tryFocus(element: HTMLElement): boolean {
  element.focus();
  return within(deepActiveElement(), element);
}

/* The page behind does not scroll while a modal is open. The values the root had are given back. */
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

export class NphAiPanel extends LitElement {
  static override styles = unsafeCSS(aiPanelCss);

  static override properties = {
    /* Reflects because the internal CSS and the consumer's selectors read them. */
    form: { type: String, reflect: true },
    state: { type: String, reflect: true },
    open: { type: Boolean, reflect: true },
    heading: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
    description: { type: String },
    badgeText: { type: String, attribute: 'badge-text' },
    notice: { type: String },
    detectionText: { type: String, attribute: 'detection-text' },
    items: { attribute: false },
    blocks: { attribute: false },
    generatingText: { type: String, attribute: 'generating-text' },
    readyText: { type: String, attribute: 'ready-text' },
    errorHeading: { type: String, attribute: 'error-heading' },
    errorText: { type: String, attribute: 'error-text' },
    retryLabel: { type: String, attribute: 'retry-label' },
    regenerateLabel: { type: String, attribute: 'regenerate-label' },
    copyLabel: { type: String, attribute: 'copy-label' },
    closeLabel: { type: String, attribute: 'close-label' },
    copiedText: { type: String, attribute: 'copied-text' },
    waitShown: { state: true },
    announcement: { state: true },
  };

  /** `inline` (default), a card in the page, or `modal`, a window over the list. */
  declare form: NphAiPanelForm;
  /** `result` (default), `generating` or `error`. The page chooses it. */
  declare state: NphAiPanelState;
  /** The modal is open. The block sets it to `false` when it closes; the page sets it to open. */
  declare open: boolean;
  /** The title, such as `Resumo com IA`. Required. */
  declare heading: string;
  /** The level of the title of the inline card: 2 to 6, 3 by default. */
  declare headingLevel: NphAiPanelHeadingLevel;
  /** The line of the document, in the modal. It describes the dialog. */
  declare description: string;
  /** The badge "IA", in the result. */
  declare badgeText: string;
  /** The notice of every result: the summary is made from the text and does not replace the reading. */
  declare notice: string;
  /** The detection line, in the inline result only. Empty: off. */
  declare detectionText: string;
  /** The pairs of the inline result. */
  declare items: readonly NphAiPanelItem[];
  /** The blocks of the modal result. */
  declare blocks: readonly NphAiPanelBlock[];
  /** The visible wait text and its announcement, such as `Gerando resumo`. */
  declare generatingText: string;
  /** The announcement of the result, such as `Resumo pronto`. */
  declare readyText: string;
  declare errorHeading: string;
  declare errorText: string;
  /** The label of the action of the error. Empty: no action, the error of a document with no text. */
  declare retryLabel: string;
  declare regenerateLabel: string;
  declare copyLabel: string;
  /** The accessible name of the close button and the text of `Fechar`. Required in the modal. */
  declare closeLabel: string;
  /**
   * What the status region of the modal says after a copy, such as `Resumo copiado`. The page sets it
   * once it has written the clipboard and clears it afterwards; the toast of the page cannot be heard
   * over a modal (AI-PD11). The inline form ignores it: the toast region of the page announces there.
   */
  declare copiedText: string;

  private declare waitShown: boolean;
  private declare announcement: string;

  private lastState: NphAiPanelState | null = null;
  private seenOutcome = false;
  private waitTimer: number | undefined;
  private hadFocus = false;
  private shown = false;
  private returnFocus: Element | null = null;
  private closeTimer: number | undefined;
  private pointerDownOutside = false;
  private readonly warned = new Set<string>();
  private readonly scrollWatch = new ResizeObserver(() => {
    this.syncScroll();
  });

  constructor() {
    super();
    this.form = 'inline';
    this.state = 'result';
    this.open = false;
    this.heading = '';
    this.headingLevel = 3;
    this.description = '';
    this.badgeText = '';
    this.notice = '';
    this.detectionText = '';
    this.items = [];
    this.blocks = [];
    this.generatingText = '';
    this.readyText = '';
    this.errorHeading = '';
    this.errorText = '';
    this.retryLabel = '';
    this.regenerateLabel = '';
    this.copyLabel = '';
    this.closeLabel = '';
    this.copiedText = '';
    this.waitShown = false;
    this.announcement = '';
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.scrollWatch.disconnect();
    this.clearWait();
    if (this.closeTimer !== undefined) {
      clearTimeout(this.closeTimer);
      this.closeTimer = undefined;
    }
    this.leaveNow(false);
  }

  private get panel(): HTMLDialogElement | null {
    return this.renderRoot?.querySelector<HTMLDialogElement>('dialog.panel') ?? null;
  }

  /** Moves the focus to the group the title names (the inline form) or to `Fechar` (the modal), by script (AI-PD8). */
  focusRegion(): void {
    if (this.form === 'modal') {
      const close = this.renderRoot.querySelector<HTMLElement>('.footer nph-button.close-action');
      (close ?? this.renderRoot.querySelector<HTMLElement>('.close'))?.focus();
      return;
    }
    this.renderRoot.querySelector<HTMLElement>('.region')?.focus();
  }

  /* ----- validation and the wait ----------------------------------------------------------- */

  protected override willUpdate(changed: PropertyValues<this>): void {
    const tracked = ['form', 'state', 'heading', 'headingLevel', 'closeLabel'] as const;
    if (!this.hasUpdated || tracked.some((name) => changed.has(name))) {
      this.toggleAttribute(RENDERED_ATTRIBUTE, this.validate());
    }
    if (!this.hasUpdated || changed.has('state')) {
      if (this.hasUpdated) this.hadFocus = within(deepActiveElement(), this);
      this.trackState();
    }
    if (changed.has('copiedText') && this.form === 'modal' && trimmed(this.copiedText) !== '') {
      this.announcement = trimmed(this.copiedText);
    }
    this.warnIgnored();
    this.toggleAttribute(QUIET_ATTRIBUTE, this.form === 'inline' && this.state === 'generating' && !this.waitShown && !this.seenOutcome);
  }

  private validate(): boolean {
    let valid = true;
    if (!oneOf(NPH_AI_PANEL_FORMS, this.form)) {
      devError(`form "${String(this.form)}" does not exist. Use ${NPH_AI_PANEL_FORMS.join(', ')}; the piece draws nothing.`);
      valid = false;
    }
    if (!oneOf(NPH_AI_PANEL_STATES, this.state)) {
      devError(`state "${String(this.state)}" does not exist. Use ${NPH_AI_PANEL_STATES.join(', ')}; the piece draws nothing.`);
      valid = false;
    }
    if (!oneOf(NPH_AI_PANEL_HEADING_LEVELS, this.headingLevel)) {
      devError(`heading-level "${String(this.headingLevel)}" does not exist. Use ${NPH_AI_PANEL_HEADING_LEVELS.join(', ')}; the piece draws nothing.`);
      valid = false;
    }
    if (trimmed(this.heading) === '') {
      devError('heading is required: it names the card and the dialog; the piece draws nothing.');
      valid = false;
    }
    if (valid && this.form === 'modal' && trimmed(this.closeLabel) === '') {
      devError('close-label is required in the modal: it is the name of the close button and the text of `Fechar`; the piece draws nothing.');
      valid = false;
    }
    return valid;
  }

  /** A property the form does not have is ignored, and said once in development (AI-PD6). */
  private warnIgnored(): void {
    const say = (key: string, message: string): void => {
      if (this.warned.has(key)) return;
      this.warned.add(key);
      devWarn(message);
    };
    if (this.form === 'modal' && trimmed(this.detectionText) !== '') {
      say('detection', 'detection-text acts only in the inline result: in the modal it has no effect.');
    }
    if (this.form === 'modal' && (this.items ?? []).length > 0) {
      say('items', '`items` are the pairs of the inline result: in the modal they have no effect. Use `blocks`.');
    }
    if (this.form === 'inline' && (this.blocks ?? []).length > 0) {
      say('blocks', '`blocks` are the blocks of the modal result: in the inline form they have no effect. Use `items`.');
    }
    if (this.form === 'inline' && trimmed(this.description) !== '') {
      say('description', 'description is the line of the document in the modal: in the inline form the notice is the description of the card.');
    }
  }

  /** The state moved: the waiting look starts its second, or the outcome arrives (AI-PD9). */
  private trackState(): void {
    const previous = this.lastState;
    this.lastState = this.state;
    this.clearWait();
    this.waitShown = false;
    if (this.state === 'generating') {
      this.announcement = '';
      this.waitTimer = window.setTimeout(() => {
        this.waitTimer = undefined;
        this.waitShown = true;
        this.announcement = trimmed(this.generatingText);
      }, NPH_AI_PANEL_WAIT_DELAY);
      return;
    }
    if (oneOf(NPH_AI_PANEL_STATES, this.state)) this.seenOutcome = true;
    /* In error the status region says nothing: the role alert of the notification is the announcement. */
    this.announcement = this.state === 'result' && previous === 'generating' ? trimmed(this.readyText) : '';
  }

  private clearWait(): void {
    if (this.waitTimer !== undefined) {
      clearTimeout(this.waitTimer);
      this.waitTimer = undefined;
    }
  }

  protected override updated(changed: PropertyValues): void {
    const wanted = this.form === 'modal' && this.open && this.hasAttribute(RENDERED_ATTRIBUTE);
    if (this.panel !== null) {
      this.scrollWatch.disconnect();
      const content = this.renderRoot.querySelector<HTMLElement>('.modal-content');
      if (content !== null) this.scrollWatch.observe(content);
    }
    this.syncPanel(wanted);
    if (changed.has('state') && this.hadFocus) {
      this.hadFocus = false;
      void this.keepFocus();
    }
    this.syncScroll();
  }

  /** The control that had the focus left with the state: the focus goes to the region, or to `Fechar` (AI-PD8). */
  private async keepFocus(): Promise<void> {
    if (this.state !== 'generating') return;
    await this.updateComplete;
    const active = deepActiveElement();
    if (active !== null && active !== document.body && within(active, this)) return;
    await drawn([...this.renderRoot.querySelectorAll('nph-button')]);
    this.focusRegion();
  }

  /* ----- opening and closing the modal ------------------------------------------------------ */

  private syncPanel(wanted: boolean): void {
    const panel = this.panel;
    if (panel === null) {
      if (this.shown) this.leaveNow();
      return;
    }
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
    /* The first style is the transparent one; the next one starts the enter transition. */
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

  /** Closes at once, releases the page and gives the focus back to what opened the window. */
  private leaveNow(giveFocusBack = true): void {
    if (!this.shown) return;
    this.shown = false;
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

  /* ----- focus in the modal -------------------------------------------------------------------- */

  private get contentChildren(): Element[] {
    const content = this.renderRoot.querySelector<HTMLElement>('.modal-content');
    return content === null ? [] : [...content.children];
  }

  /** The chain of `nph-dialog` (AI-PD8): autofocus, the content, the footer, the close button, the window. */
  private moveFocusIn(panel: HTMLDialogElement): void {
    const root = this.renderRoot as ShadowRoot;
    const content = this.contentChildren;
    const autofocus = composedElements(content).filter((element): element is HTMLElement => element instanceof HTMLElement && element.hasAttribute('autofocus'));
    const footer = [...root.querySelectorAll<HTMLElement>('.footer nph-button')];
    const close = root.querySelector<HTMLElement>('.close');
    const order = [...autofocus, ...focusables(content), ...footer, ...(close ? [close] : [])].filter((candidate) => !turnedOff(candidate));
    for (const candidate of order) {
      const landed = tryFocus(candidate) ? deepActiveElement() : null;
      if (landed !== null && !turnedOff(landed)) return;
    }
    panel.focus();
  }

  /** A piece that has not drawn yet cannot take the focus; once it draws, the chain runs again if the focus did not move. */
  private async refocusWhenDrawn(panel: HTMLDialogElement): Promise<void> {
    const landed = deepActiveElement();
    await drawn([...this.contentChildren, ...(this.renderRoot as ShadowRoot).querySelectorAll('nph-button')]);
    if (this.shown && deepActiveElement() === landed) {
      this.moveFocusIn(panel);
    }
  }

  /**
   * The content that scrolls with nothing focusable inside is a region named by the title, in the Tab
   * order, so the keyboard reaches the scroll (WCAG 2.1.1; DSA-32, as `nph-dialog`).
   */
  private syncScroll(): void {
    const content = this.renderRoot?.querySelector<HTMLElement>('.modal-content');
    if (content === null || content === undefined) return;
    const scrolls = content.scrollHeight > content.clientHeight;
    const reachable = focusables([...content.children]).length > 0;
    if (scrolls && !reachable) {
      content.setAttribute('tabindex', '0');
      content.setAttribute('role', 'region');
      content.setAttribute('aria-labelledby', 'title');
    } else {
      content.removeAttribute('tabindex');
      content.removeAttribute('role');
      content.removeAttribute('aria-labelledby');
    }
  }

  /* ----- requests ----------------------------------------------------------------------------- */

  /** Asks to close, as the close button, `Fechar`, Esc and the scrim do. The page can cancel it. */
  private requestClose(source: NphAiPanelCloseSource): void {
    if (!this.open) return;
    const goOn = this.dispatchEvent(
      new CustomEvent<NphAiPanelCloseDetail>('nph-close', { bubbles: true, composed: true, cancelable: true, detail: { source } }),
    );
    if (goOn) this.open = false;
  }

  /** Esc: the browser asks the dialog to close. The block holds it and asks as the close button does. */
  private readonly onPanelCancel = (event: Event): void => {
    event.preventDefault();
    this.requestClose('escape');
  };

  /** A click on the scrim: the target is the dialog itself and the point is outside its box. Both ends of the click count. */
  private readonly onPanelPointerDown = (event: PointerEvent): void => {
    this.pointerDownOutside = this.outside(event);
  };

  private readonly onPanelClick = (event: MouseEvent): void => {
    const startedOutside = this.pointerDownOutside;
    this.pointerDownOutside = false;
    if (event.target === this.panel && startedOutside && this.outside(event)) this.requestClose('backdrop');
  };

  private outside(event: MouseEvent): boolean {
    const panel = this.panel;
    if (panel === null || event.target !== panel) return false;
    const box = panel.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  }

  private fire(name: 'nph-regenerate' | 'nph-retry' | 'nph-copy'): void {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
  }

  /** The action of the error is the block's retry: the raw `nph-action` of the notification stays inside. */
  private readonly onNotificationAction = (event: Event): void => {
    event.stopPropagation();
    this.fire('nph-retry');
  };

  /* ----- render -------------------------------------------------------------------------------- */

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    return this.form === 'modal' ? this.renderModal() : this.renderInline();
  }

  /** The status region, present before the change, that says each change once (AI-PD9). */
  private renderLive(): TemplateResult {
    return html`<div class="live" role="status">${this.announcement}</div>`;
  }

  /** The waiting look: the text and four skeleton lines. It waits for 1 second (AI-PD9). */
  private renderWait(): TemplateResult | typeof nothing {
    if (!this.waitShown) return nothing;
    return html`<p class="wait">${trimmed(this.generatingText)}</p>
      <div class="lines">${repeat(WAIT_LINES, (line) => line, () => html`<nph-skeleton shape="line"></nph-skeleton>`)}</div>`;
  }

  /** The error: an inline `nph-notification` that stops the person, with the action when there is one (P108). */
  private renderError(): TemplateResult {
    return html`<nph-notification
      placement="inline"
      severity="error"
      emphasis="subtle"
      layout="stacked"
      heading=${trimmed(this.errorHeading)}
      description=${trimmed(this.errorText)}
      action=${trimmed(this.retryLabel)}
      hide-close
      @nph-action=${this.onNotificationAction}
    ></nph-notification>`;
  }

  private renderInline(): TemplateResult {
    const result = this.state === 'result';
    const badge = trimmed(this.badgeText);
    const detection = trimmed(this.detectionText);
    const regenerate = trimmed(this.regenerateLabel);
    const copy = trimmed(this.copyLabel);
    return html`
      ${this.renderLive()}
      <div class="region" tabindex="-1" role="group" aria-label=${trimmed(this.heading)}>
        <nph-card
          type="section"
          surface="elevated"
          heading=${trimmed(this.heading)}
          heading-level=${String(this.headingLevel)}
          description=${result ? trimmed(this.notice) : ''}
          wrap-heading
          .items=${result ? (this.items ?? []) : []}
        >
          ${result && badge !== '' ? html`<nph-badge slot="status" severity="secondary" emphasis="light" text=${badge}></nph-badge>` : nothing}
          <div class="content" aria-busy=${this.state === 'generating' ? 'true' : 'false'}>
            ${result && detection !== '' ? html`<p class="detection">${detection}</p>` : nothing}
            ${this.state === 'generating' ? this.renderWait() : nothing} ${this.state === 'error' ? this.renderError() : nothing}
          </div>
          ${result && (regenerate !== '' || copy !== '')
            ? html`<div slot="footer" class="actions">
                ${regenerate !== ''
                  ? html`<nph-button class="regenerate" severity="secondary" emphasis="solid" @click=${() => this.fire('nph-regenerate')}>${regenerate}</nph-button>`
                  : nothing}
                ${copy !== ''
                  ? html`<nph-button class="copy" severity="primary" emphasis="solid" @click=${() => this.fire('nph-copy')}>${copy}</nph-button>`
                  : nothing}
              </div>`
            : nothing}
        </nph-card>
      </div>
    `;
  }

  private renderBlock(block: NphAiPanelBlock): TemplateResult {
    const text = trimmed(block.text);
    const items = block.items ?? [];
    return html`<section class="block">
      <h3 class="block-title">${trimmed(block.heading)}</h3>
      ${text !== '' ? html`<p class="block-text">${text}</p>` : nothing}
      ${items.length > 0 ? html`<ul class="block-list">${items.map((item) => html`<li class="block-item">${item}</li>`)}</ul>` : nothing}
    </section>`;
  }

  private renderModal(): TemplateResult {
    const result = this.state === 'result';
    const description = trimmed(this.description);
    const badge = trimmed(this.badgeText);
    const notice = trimmed(this.notice);
    const copy = trimmed(this.copyLabel);
    const close = trimmed(this.closeLabel);
    return html`
      <dialog
        class="panel"
        aria-modal="true"
        aria-labelledby="title"
        aria-describedby=${description !== '' ? 'description' : nothing}
        @cancel=${this.onPanelCancel}
        @pointerdown=${this.onPanelPointerDown}
        @click=${this.onPanelClick}
      >
        ${this.renderLive()}
        <header class="header">
          <div class="titles">
            <div class="title-line">
              <h2 class="title" id="title">${trimmed(this.heading)}</h2>
              ${result && badge !== ''
                ? html`<span class="marks">
                    <nph-skeleton class="icon-place" shape="block"></nph-skeleton>
                    <nph-badge severity="secondary" emphasis="light" text=${badge}></nph-badge>
                  </span>`
                : nothing}
            </div>
            ${description !== '' ? html`<p class="description" id="description">${description}</p>` : nothing}
          </div>
          <nph-button
            class="close"
            severity="secondary"
            emphasis="ghost"
            size="compact"
            icon-start="xmark"
            label=${close}
            @click=${() => this.requestClose('close-button')}
          ></nph-button>
        </header>
        <div class="modal-content" aria-busy=${this.state === 'generating' ? 'true' : 'false'}>
          ${this.state === 'generating' ? this.renderWait() : nothing} ${this.state === 'error' ? this.renderError() : nothing}
          ${result ? html`${(this.blocks ?? []).map((block) => this.renderBlock(block))}${notice !== '' ? html`<p class="notice">${notice}</p>` : nothing}` : nothing}
        </div>
        <footer class="footer">
          <nph-button class="close-action" severity="secondary" emphasis="solid" @click=${() => this.requestClose('footer-button')}>${close}</nph-button>
          ${result && copy !== ''
            ? html`<nph-button class="copy" severity="primary" emphasis="solid" @click=${() => this.fire('nph-copy')}>${copy}</nph-button>`
            : nothing}
        </footer>
      </dialog>
    `;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphAiPanel);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-ai-panel': NphAiPanel;
  }
}
