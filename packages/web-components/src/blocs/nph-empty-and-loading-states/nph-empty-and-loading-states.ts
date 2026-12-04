/**
 * `nph-empty-and-loading-states` — the Empty and loading states block: in place of the data of a
 * list, table or area, it shows what is happening instead (wait, nothing here yet, nothing found
 * for the search, or the load failed) and the one action that helps.
 *
 * It is the second block of the repository (DSA-161). A block is a Web Component like any other,
 * so the element carries the `nph-` prefix; only its spec and its task name it without it
 * (`blocos/empty-and-loading-states`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame
 * `1592:856`, delivery `1593:868`, COMPONENT_SET `226:43388`), recorded as text in the evidence of
 * the `figma-docs-accepted` gate of DSA-161, and the spec `fichas/blocos/empty-and-loading-states.md`:
 * - `state` (the Figma `estado`): `loading` (known shape: static `nph-skeleton` lines),
 *   `loading-unknown` (an `nph-spinner` md with the waiting text next to it), `empty` (fully
 *   empty), `no-results` and `error`. The sixth value of the set, the error on several lines, is
 *   not a state: it is the `error` below 768 px of the container, which the block chooses by the
 *   width it measures on itself and never by the window;
 * - one state at a time, in the same area. With data on screen the block is not shown: the
 *   consumer removes it or hides it;
 * - the texts are consumer content, already localized: `loading-label` (the waiting text and the
 *   notice of both loading states), `heading` and `description` (the `nph-empty` of `empty` and
 *   `no-results`), `count-text` (the result count, added to the notice of `no-results`),
 *   `clear-label` (the Clear filters button of `no-results`; with no text, no button),
 *   `error-text` (the message of the error) and `retry-label` (the Try again action, required);
 * - `lines` is the number of skeleton lines of `loading`; the consumer decides it, the block
 *   defines the shape. It is a positive integer, 3 by default;
 * - one `role="status"` region, always mounted and visually hidden, announces each state once: the
 *   waiting text while loading, the heading of `empty`, the heading and the count of `no-results`.
 *   On `error` it says nothing, because the inline `nph-notification` already is a `role="alert"`
 *   and the alert is never repeated. The first render leaves the region empty and fills it one
 *   frame later, so the text is a change of a mounted region;
 * - `aria-busy="true"` goes on the host while a loading state shows, and only there: the block is
 *   the container, so the mark is not repeated on each piece;
 * - events: Clear filters fires `nph-filter-clear` on the host, with the same name and meaning as
 *   the `nph-data-table`. Try again is the `nph-action` of the `nph-notification`, which is
 *   composed and reaches the host, so the consumer listens to it there; the two stay apart (E-PD8).
 *   The block moves no focus (E-PD10), with one exception: when the control the person used (Try
 *   again) goes away with the state change and the focus was inside the block, the focus goes to the
 *   host, so it does not fall to the start of the page;
 * - the error is an inline `nph-notification`, severity `error`, emphasis `subtle`, with no close
 *   button and no illustration. It is single-line from 768 px of container and stacked below it;
 * - the space above and below the state is `space/section`, between its pieces `space/stack`. The
 *   block has no minimum height (E-PD11), no background, no border and no token of its own;
 * - invalid input: a `state` outside the five draws nothing, and a `lines` that is not a positive
 *   integer draws nothing, each with `console.error` only in development (the rule of P21). A
 *   loading state with no `loading-label` still renders and emits `console.warn` only in
 *   development, once while it lasts: the spinner would be the only signal.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-empty/nph-empty';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-skeleton/nph-skeleton';
import '../../components/nph-spinner/nph-spinner';
import statesCss from './nph-empty-and-loading-states.css?inline';

const TAG = 'nph-empty-and-loading-states';

/** The five states the block draws; the Figma set has six, the sixth being the error stacked. */
export const NPH_EMPTY_AND_LOADING_STATE_NAMES = ['loading', 'loading-unknown', 'empty', 'no-results', 'error'] as const;
export type NphEmptyAndLoadingState = (typeof NPH_EMPTY_AND_LOADING_STATE_NAMES)[number];

/** The event of Clear filters: the name and the meaning of the `nph-data-table`'s own. */
export const NPH_FILTER_CLEAR_EVENT = 'nph-filter-clear';

/** The skeleton lines of `loading` when the consumer gives no number. */
export const NPH_EMPTY_AND_LOADING_DEFAULT_LINES = 3;

/**
 * The 768 px breakpoint of `design.md`: below it the error is stacked. A container query cannot
 * change an attribute of another element, so the width is measured here, on the host.
 */
const STACKED_BELOW = 768;

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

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

function isState(value: string): value is NphEmptyAndLoadingState {
  return (NPH_EMPTY_AND_LOADING_STATE_NAMES as readonly string[]).includes(value);
}

/** The text with the spaces at both ends removed; `null` and `undefined` become empty. */
function trimmed(value: string | null | undefined): string {
  return (value ?? '').trim();
}

export class NphEmptyAndLoadingStates extends LitElement {
  static override styles = unsafeCSS(statesCss);

  static override properties = {
    /* Reflects because the internal CSS selects the layout of the state by it. */
    state: { type: String, reflect: true },
    lines: { type: Number },
    loadingLabel: { type: String, attribute: 'loading-label' },
    heading: { type: String },
    description: { type: String },
    countText: { type: String, attribute: 'count-text' },
    clearLabel: { type: String, attribute: 'clear-label' },
    errorText: { type: String, attribute: 'error-text' },
    retryLabel: { type: String, attribute: 'retry-label' },
    stacked: { state: true },
    announcing: { state: true },
  };

  /** The Figma `estado`: `loading` by default. */
  declare state: NphEmptyAndLoadingState;
  /** The number of skeleton lines of `loading`; a positive integer, 3 by default. */
  declare lines: number;
  /** The waiting text of both loading states: next to the spinner, and the notice of the status region. */
  declare loadingLabel: string;
  /** What is missing, in `empty` and `no-results`. Required there. */
  declare heading: string;
  /** What the person can do, in `empty` and `no-results`. Optional. */
  declare description: string;
  /** The result count of `no-results`, such as `0 results`, added to the notice. Optional. */
  declare countText: string;
  /** The text of Clear filters in `no-results`. With no text, there is no button. */
  declare clearLabel: string;
  /** What happened and how to solve it, in `error`. Required there. */
  declare errorText: string;
  /** The text of Try again in `error`. Required there. */
  declare retryLabel: string;

  private declare stacked: boolean;
  private declare announcing: boolean;

  private resizeObserver: ResizeObserver | undefined;
  private frame = 0;
  private waitingWarned = false;
  private linesReported = false;
  private stateReported: string | null = null;
  private hadFocus = false;

  constructor() {
    super();
    this.state = 'loading';
    this.lines = NPH_EMPTY_AND_LOADING_DEFAULT_LINES;
    this.loadingLabel = '';
    this.heading = '';
    this.description = '';
    this.countText = '';
    this.clearLabel = '';
    this.errorText = '';
    this.retryLabel = '';
    this.stacked = false;
    this.announcing = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (entry !== undefined) this.stacked = entry.contentRect.width < STACKED_BELOW;
      });
      this.resizeObserver.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    cancelAnimationFrame(this.frame);
    this.announcing = false;
  }

  protected override willUpdate(): void {
    /* Read before the render: the control that has the focus may leave with this update (E-PD10). */
    this.hadFocus = this.matches(':focus-within');
    const stateValid = isState(this.state ?? '');
    const linesValid = Number.isInteger(this.lines) && this.lines >= 1;
    if (!stateValid) {
      if (this.stateReported !== this.state) {
        this.stateReported = this.state;
        devError(`"state" must be one of ${NPH_EMPTY_AND_LOADING_STATE_NAMES.join(', ')}; got "${String(this.state)}". The piece draws nothing.`);
      }
    } else {
      this.stateReported = null;
    }
    if (stateValid && this.state === 'loading' && !linesValid) {
      if (!this.linesReported) {
        this.linesReported = true;
        devError(`"lines" must be a positive integer; got "${String(this.lines)}". The piece draws nothing.`);
      }
    } else {
      this.linesReported = false;
    }
    const drawn = stateValid && (this.state !== 'loading' || linesValid);
    this.toggleAttribute(RENDERED_ATTRIBUTE, drawn);

    /* The block is the container: aria-busy is on the host, only while a loading state shows. */
    if (drawn && (this.state === 'loading' || this.state === 'loading-unknown')) {
      this.setAttribute('aria-busy', 'true');
    } else {
      this.removeAttribute('aria-busy');
    }

    const waiting = drawn && (this.state === 'loading' || this.state === 'loading-unknown') && trimmed(this.loadingLabel) === '';
    if (waiting && !this.waitingWarned) {
      this.waitingWarned = true;
      devWarn('a loading state needs "loading-label": the spinner or the skeleton would be the only signal.');
    }
    if (!waiting) this.waitingWarned = false;
  }

  protected override updated(changed: PropertyValues): void {
    /* The focus was on a control of the block and the state change took it away: keep it in the block (E-PD10). */
    if (changed.has('state') && this.hadFocus && !this.matches(':focus-within') && this.hasAttribute(RENDERED_ATTRIBUTE)) {
      this.setAttribute('tabindex', '-1');
      this.addEventListener('blur', () => this.removeAttribute('tabindex'), { once: true });
      this.focus({ preventScroll: true });
    }
  }
  protected override firstUpdated(): void {
    /* The region is empty on the first render; the text arrives one frame later, as a change. */
    this.frame = requestAnimationFrame(() => {
      this.announcing = true;
    });
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    return html`
      <div class="status" role="status">${this.announcing ? this.notice() : nothing}</div>
      <div class="state" data-state=${this.state}>${this.renderState()}</div>
    `;
  }

  /** What the status region says, once, for the current state. The error says nothing: the alert is its own. */
  private notice(): string {
    switch (this.state) {
      case 'loading':
      case 'loading-unknown':
        return trimmed(this.loadingLabel);
      case 'empty':
        return trimmed(this.heading);
      case 'no-results':
        return [trimmed(this.heading), trimmed(this.countText)].filter((part) => part !== '').join('. ');
      default:
        return '';
    }
  }

  private renderState(): TemplateResult | typeof nothing {
    switch (this.state) {
      case 'loading':
        return html`<div class="lines">
          ${Array.from({ length: this.lines }, () => html`<nph-skeleton shape="line"></nph-skeleton>`)}
        </div>`;
      case 'loading-unknown':
        /* The spinner and its text are hidden from assistive technology: the status region gives the notice. */
        return html`<div class="waiting" aria-hidden="true">
          <nph-spinner size="md"></nph-spinner>
          <span class="waiting-text">${trimmed(this.loadingLabel)}</span>
        </div>`;
      case 'empty':
        return html`<nph-empty heading=${trimmed(this.heading)} description=${trimmed(this.description)}></nph-empty>`;
      case 'no-results': {
        const clear = trimmed(this.clearLabel);
        return html`<nph-empty heading=${trimmed(this.heading)} description=${trimmed(this.description)}></nph-empty>
          ${clear === ''
            ? nothing
            : html`<nph-button severity="secondary" emphasis="outline" @click=${this.onClear}>${clear}</nph-button>`}`;
      }
      case 'error':
        return html`<nph-notification
          placement="inline"
          severity="error"
          emphasis="subtle"
          layout=${this.stacked ? 'stacked' : 'single-line'}
          description=${trimmed(this.errorText)}
          action=${trimmed(this.retryLabel)}
          hide-close
        ></nph-notification>`;
      default:
        return nothing;
    }
  }

  private onClear = (): void => {
    this.dispatchEvent(new CustomEvent(NPH_FILTER_CLEAR_EVENT, { bubbles: true }));
  };
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphEmptyAndLoadingStates);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-empty-and-loading-states': NphEmptyAndLoadingStates;
  }
  interface HTMLElementEventMap {
    'nph-filter-clear': CustomEvent<undefined>;
  }
}
