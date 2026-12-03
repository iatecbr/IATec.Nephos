/**
 * `nph-button` — the button that triggers an action identified by text.
 *
 * Contract accepted in Figma (documentation frames `4178:15028`, sets `461:13009`, with
 * text, and `498:15671`, icon only, the `nph-icon-button`, frame `4178:24324`; they
 * replace the boards `1197:5449` and `2122:1591`), decisions B1, B5 and B6 of the
 * `Registro` (vault), solid hover on the hover tokens (02-10-2026, supersedes B4),
 * P68 and P86, which amends it. DSA-64: secondary solid and outline on their own
 * component tokens, and no secondary light:
 * - `severity` (the Figma `tipo`): `primary` (default), `secondary`, `info`,
 *   `warn`, `help`, `danger` or `success`. Chosen by the meaning of the action;
 * - `emphasis` (the `enfase`): `solid` (default), `outline`, `light` or `ghost`.
 *   `outline` and `ghost` exist only in primary, secondary and danger, and `light` only in
 *   primary and danger: the secondary light emphasis was removed (B1, DSA-64);
 * - `size`: `compact`, `default` (default, via T4) or `large`;
 * - the text, in the default slot (DSA-166, P149, amends P68): `<nph-button>Save</nph-button>`. It says what
 *   happens on click and it is the accessible name, computed by the browser on the flat tree, so nothing is
 *   copied. Plain text only: the slotted text keeps `text/label-md`, and bold, a counter or other markup inside
 *   the label is not part of the contract. The `text` property is deprecated: it stays for one release
 *   candidate as the fallback of the slot, which wins over it, and says so in development;
 * - `icon-start` and `icon-end`: one `nph-icon` core name each, at
 *   `icon/size-sm` with text. They can coexist (B6). They draw the `light` variant
 *   and switch to `solid` in hover-active, with text (21-10-2026) and in the icon
 *   only (26-10-2026), P88 and its amendment;
 * - without text, with an empty slot and no `text`, the button is the "icon only" (B5): a single icon that
 *   follows the box (sm in compact, md in default, lg in large), and `label` is required as the
 *   accessible name (P68);
 * - `shape` (the `forma`), icon only: `square` (default) on `radius/control` or
 *   `circular` on `radius/full`; the focus border and halo follow the corners and
 *   the box keeps its size (P86). With text, `circular` is invalid input;
 * - the icon-only button renders its own `nph-tooltip` next to the native button, in
 *   its shadow root, with the `label` as text and `relation="name"`: the balloon is
 *   the accessible name, announced once (P77 and its amendment of 22-10-2026, P86).
 *   The tooltip opens on keyboard focus at once and on hover after
 *   `motion/hover-delay`, and gives no balloon while the button is disabled;
 * - `disabled`: the whole button at `state/disabled-opacity` and out of the Tab order;
 * - `loading` (the `carregando`): the `nph-spinner` replaces the start
 *   icon, the end icon disappears and the text stays. The button remains
 *   focusable and the click does not reach the consumer;
 * - the trigger of an open popover or menu (P111, amends P68; DSA-67 D-2): a button that carries
 *   `aria-haspopup="dialog"` (the `nph-popover`) or `aria-haspopup="menu"` (the
 *   `nph-dropdown-menu`) and `aria-expanded="true"` on the host draws the `hover-active`
 *   state, icons included, and hands the two attributes to the native button, which is the
 *   element with a role. It is a state read from the attributes, not a variant. Any other
 *   `aria-haspopup` changes nothing;
 * - no named slot, no own event, no color property and no `::part`. The
 *   click is the native `click`, which crosses the shadow root;
 * - the trigger of a disclosure (P121, amends P68 after P111 and P116; DSA-78): a button whose host carries
 *   `aria-expanded` and no `aria-haspopup` hands `aria-expanded` to the native button and draws nothing new: no
 *   `hover-active`, no color, no state. And `controls`, an element, is given to the native button as
 *   `ariaControlsElements`, because an `id` reference does not cross a shadow root. Property only. A host without
 *   `aria-expanded`, and any `aria-haspopup`, behave as before;
 * - `description` (DSA-74 D-2, DSA-82; P127, amends P68): a text that describes the action, such as the rule
 *   and the reason of a drop zone. An `id` reference does not cross a shadow root, so the button draws the
 *   text itself, hidden, inside its own root and gives the native button an `aria-describedby` to it. Empty by
 *   default and strictly additive: without it the button draws and behaves as before. With the icon only it
 *   describes the button next to the name the balloon gives;
 * - public focus hooks, `--nph-button-focus-border` (DSA-72, P116) and `--nph-button-focus-halo` (DSA-110): the
 *   color of the focus border and of the halo, which the severity sets when the hook is unset.
 *   `nph-sidebar` sets the border one to `focus/border` on its close button; the default focus does not change;
 * - junction corners (DSA-110): `--nph-button-radius-inline-start` and `--nph-button-radius-inline-end` for the
 *   button, `--nph-button-focus-border-radius-inline-*` for its focus border and
 *   `--nph-button-focus-halo-radius-inline-*` for its halo. Each sets the two corners of one logical side, so right
 *   to left mirrors. Set on the button at the junction only; unset, the four corners are the ones of the shape;
 * - the tooltip of an icon-only button that opens a menu (DSA-110): with `aria-haspopup="menu"` and
 *   `aria-expanded="true"` on the host, the balloon stays hidden while the menu is open and does not reopen when
 *   the focus comes back as the menu closes. It comes back on a new hover or a new keyboard focus;
 * - invalid input does not render and emits `console.error` only in
 *   development, one per cause and accumulating (P68, P21 rule). No text and
 *   no icon is a mount: nothing, no error (precedent of `nph-kbd`, P66).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';

import '../nph-icon/nph-icon';
import '../nph-spinner/nph-spinner';
import '../nph-tooltip/nph-tooltip';
import { isCoreName } from '../nph-icon/nph-icon.icons';
import type { NphIconSize } from '../nph-icon/nph-icon.icons';

/** The native button and the reflection the browser gives it for the elements an `aria-controls` points to. */
type ControlsTarget = HTMLButtonElement & { ariaControlsElements: readonly Element[] | null };
import buttonCss from './nph-button.css?inline';

const TAG = 'nph-button';

/** Internal markers, not API. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
const ICON_ONLY_ATTRIBUTE = 'data-nph-icon-only';
/** Present while the button is the trigger of an open popover (P111): the CSS draws `hover-active`. */
const OPEN_ATTRIBUTE = 'data-nph-open';
/** The `id` of the native button, which the tooltip finds by `for`; unique in the shadow root. */
const CONTROL_ID = 'control';
/** The `id` of the hidden description inside the shadow root, which the native button points to. */
const DESCRIPTION_ID = 'description';

export const NPH_BUTTON_SEVERITIES = [
  'primary',
  'secondary',
  'info',
  'warn',
  'help',
  'danger',
  'success',
] as const;
export type NphButtonSeverity = (typeof NPH_BUTTON_SEVERITIES)[number];

export const NPH_BUTTON_EMPHASES = ['solid', 'outline', 'light', 'ghost'] as const;
export type NphButtonEmphasis = (typeof NPH_BUTTON_EMPHASES)[number];

export const NPH_BUTTON_SIZES = ['compact', 'default', 'large'] as const;
export type NphButtonSize = (typeof NPH_BUTTON_SIZES)[number];

/** The `forma` of the icon-only set (P86): square on `radius/control`, circular on `radius/full`. */
export const NPH_BUTTON_SHAPES = ['square', 'circular'] as const;
export type NphButtonShape = (typeof NPH_BUTTON_SHAPES)[number];

/** The severities that exist only in `solid` (B1). */
const SOLID_ONLY: readonly NphButtonSeverity[] = ['info', 'warn', 'help', 'success'];

/** The severities of the outline, light and ghost emphases that have no `light`: secondary lost it (B1, DSA-64). */
const NO_LIGHT: readonly NphButtonSeverity[] = ['secondary'];

/** In icon-only, the icon follows the box (Description of `498:15671`). */
const ICON_ONLY_ICON_SIZE: Readonly<Record<NphButtonSize, NphIconSize>> = {
  compact: 'sm',
  default: 'md',
  large: 'lg',
};

/** The icon-only spinner: `sm` in compact, `md` in default and large (Figma). */
const ICON_ONLY_SPINNER_SIZE: Readonly<Record<NphButtonSize, 'sm' | 'md'>> = {
  compact: 'sm',
  default: 'md',
  large: 'md',
};

/** The `text` property is deprecated (DSA-166): it says so once per page, not once per button. */
let warnedText = false;

/** Development error; outside a bundler with `import.meta.env`, it stays silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}

function oneOf<T extends string>(list: readonly T[], value: string): value is T {
  return (list as readonly string[]).includes(value);
}

export class NphButton extends LitElement {
  static override styles = unsafeCSS(buttonCss);

  /* Host focus goes to the inner native `<button>`. */
  static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override properties = {
    /* The reflected ones are read by the internal CSS. */
    severity: { type: String, reflect: true },
    emphasis: { type: String, reflect: true },
    size: { type: String, reflect: true },
    text: { type: String },
    iconStart: { type: String, attribute: 'icon-start' },
    iconEnd: { type: String, attribute: 'icon-end' },
    label: { type: String },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    shape: { type: String, reflect: true },
    controls: { attribute: false },
    description: { type: String },
  };

  /*
   * The two ARIA attributes of the host are observed without becoming properties, so the
   * public API stays the one of P68 and P86: a popover writes them on its trigger (P111).
   */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, 'aria-expanded', 'aria-haspopup'];
  }

  override attributeChangedCallback(name: string, previous: string | null, value: string | null): void {
    super.attributeChangedCallback(name, previous, value);
    if (name === 'aria-expanded' || name === 'aria-haspopup') {
      this.requestUpdate();
    }
  }

  declare severity: NphButtonSeverity;
  declare emphasis: NphButtonEmphasis;
  declare size: NphButtonSize;
  /**
   * @deprecated Write the text as the content of the button, `<nph-button>Save</nph-button>` (DSA-166, P149). It stays for
   * one release candidate as the fallback of the default slot, which wins over it, and will be removed before 5.0.0.
   */
  declare text: string;
  declare iconStart: string;
  declare iconEnd: string;
  /** Accessible name of the icon-only button. With text, it is not used. */
  declare label: string;
  declare disabled: boolean;
  declare loading: boolean;
  /** Corners of the icon-only button: `square` or `circular`. */
  declare shape: NphButtonShape;
  /** The element this button opens or closes, for the `aria-controls` of a disclosure trigger. Property only. */
  declare controls: HTMLElement | null;
  /** A text that describes the action, already localized. It becomes the `aria-describedby` of the native button. */
  declare description: string;

  private valid = false;
  private iconOnly = false;
  /*
   * A text node edited in place fires no `slotchange`, so the light DOM of the host is watched: whether the
   * default slot holds text decides if the button is icon only, and that is read before the first render.
   */
  private readonly contentWatch = new MutationObserver(() => {
    this.requestUpdate();
  });
  /** The balloon stays hidden: the menu is open, or it closed and no new hover or keyboard focus has come (DSA-110). */
  private held = false;
  /** Watches the `open` of the own tooltip while it is held: the tooltip opens itself on the focus return. */
  private holdObserver: MutationObserver | undefined;
  private heldTooltip: Element | null = null;

  constructor() {
    super();
    this.severity = 'primary';
    this.emphasis = 'solid';
    this.size = 'default';
    this.text = '';
    this.iconStart = '';
    this.iconEnd = '';
    this.label = '';
    this.disabled = false;
    this.loading = false;
    this.shape = 'square';
    this.controls = null;
    this.description = '';
    /* `click()` called on the host itself also stops in disabled and loading. */
    this.addEventListener('click', (event) => this.blockInactive(event), { capture: true });
  }

  /**
   * In disabled or loading, the click does not reach the consumer. Neither does a click
   * on the open balloon: it is composed and reaches the host, but the native button was
   * not activated (P86).
   */
  private blockInactive(event: Event): void {
    if (this.disabled || this.loading || this.fromBalloon(event)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }

  private fromBalloon(event: Event): boolean {
    const tooltip = this.shadowRoot?.querySelector('nph-tooltip') ?? null;
    return tooltip !== null && event.composedPath().includes(tooltip);
  }

  protected override willUpdate(_changed: PropertyValues): void {
    const severity = this.severity ?? '';
    const emphasis = this.emphasis ?? '';
    const size = this.size ?? '';
    const shape = this.shape ?? '';
    const fallback = (this.text ?? '').trim();
    /* The slot wins over the property; either one makes the button a button with text. */
    const text = this.slottedText || fallback !== '' ? 'text' : '';
    const start = (this.iconStart ?? '').trim();
    const end = (this.iconEnd ?? '').trim();
    let valid = true;

    if (fallback !== '' && !warnedText) {
      warnedText = true;
      devError('text is deprecated: write the text as the content of the button, <nph-button>Save</nph-button>. The slot wins over it, and it will be removed before 5.0.0.');
    }

    if (!oneOf(NPH_BUTTON_SEVERITIES, severity)) {
      devError(`severity "${severity}" does not exist. Use ${NPH_BUTTON_SEVERITIES.join(', ')}.`);
      valid = false;
    }
    if (!oneOf(NPH_BUTTON_EMPHASES, emphasis)) {
      devError(`emphasis "${emphasis}" does not exist. Use ${NPH_BUTTON_EMPHASES.join(', ')}.`);
      valid = false;
    } else if (emphasis !== 'solid' && (SOLID_ONLY as readonly string[]).includes(severity)) {
      devError(`emphasis "${emphasis}" does not exist in severity "${severity}": only solid (B1).`);
      valid = false;
    } else if (emphasis === 'light' && (NO_LIGHT as readonly string[]).includes(severity)) {
      devError(`emphasis "light" does not exist in severity "${severity}": only primary and danger have it (B1, DSA-64).`);
      valid = false;
    }
    if (!oneOf(NPH_BUTTON_SIZES, size)) {
      devError(`size "${size}" does not exist. Use ${NPH_BUTTON_SIZES.join(', ')}.`);
      valid = false;
    }
    if (!oneOf(NPH_BUTTON_SHAPES, shape)) {
      devError(`shape "${shape}" does not exist. Use ${NPH_BUTTON_SHAPES.join(', ')}.`);
      valid = false;
    } else if (shape === 'circular' && text !== '') {
      devError('shape "circular" exists only in the icon-only button: with text, the button is square (P86).');
      valid = false;
    }
    if (start !== '' && !isCoreName(start)) {
      devError(`icon-start "${start}" is not a core name of nph-icon.`);
      valid = false;
    }
    if (end !== '' && !isCoreName(end)) {
      devError(`icon-end "${end}" is not a core name of nph-icon.`);
      valid = false;
    }

    const icons = (start !== '' ? 1 : 0) + (end !== '' ? 1 : 0);
    if (text === '' && icons === 2) {
      devError('without text, the button has a single icon: two icons without a label do not say the action.');
      valid = false;
    }
    if (text === '' && icons === 1 && (this.label ?? '').trim() === '') {
      devError('without text, the button needs a label: it is the accessible name of the icon-only button.');
      valid = false;
    }

    /* No text and no icon is a mount, not an error: nothing to draw. */
    this.valid = valid && (text !== '' || icons > 0);
    this.iconOnly = text === '' && icons === 1;
    this.toggleAttribute(RENDERED_ATTRIBUTE, this.valid);
    this.toggleAttribute(ICON_ONLY_ATTRIBUTE, this.valid && this.iconOnly);
    this.toggleAttribute(OPEN_ATTRIBUTE, this.valid && this.popupKind !== null && this.expanded);

    /* The balloon of an icon-only menu trigger: held from the moment the menu opens (DSA-110). */
    const menuTrigger = this.valid && this.iconOnly && this.popupKind === 'menu';
    if (!menuTrigger) {
      this.tooltipHeld = false;
    } else if (this.expanded) {
      this.tooltipHeld = true;
    }
  }

  /** Not a reactive property, so it stays out of the public API: a change asks for its own render. */
  private get tooltipHeld(): boolean {
    return this.held;
  }

  private set tooltipHeld(value: boolean) {
    if (this.held !== value) {
      this.held = value;
      this.requestUpdate();
    }
  }

  /** A new hover ends the hold, before the tooltip hears the same event and waits its delay. */
  private readonly onPointerEnter = (): void => {
    this.tooltipHeld = false;
  };

  /** The focus leaving the button after the menu closed ends the hold: the next keyboard focus is a new one. */
  private readonly onFocusOut = (): void => {
    if (!this.expanded) {
      this.tooltipHeld = false;
    }
  };

  /** While held, the tooltip is closed whenever it opens itself (the focus return, a key press). */
  private closeHeldTooltip = (): void => {
    const tooltip = this.heldTooltip as (Element & { open: boolean }) | null;
    if (this.tooltipHeld && tooltip !== null && tooltip.open) {
      tooltip.open = false;
    }
  };

  private syncTooltipHold(): void {
    const tooltip = this.renderRoot.querySelector('nph-tooltip');
    if (tooltip !== this.heldTooltip) {
      this.holdObserver?.disconnect();
      this.heldTooltip = tooltip;
      if (tooltip !== null) {
        this.holdObserver ??= new MutationObserver(this.closeHeldTooltip);
        this.holdObserver.observe(tooltip, { attributes: true, attributeFilter: ['open'] });
      }
    }
    this.closeHeldTooltip();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.contentWatch.disconnect();
    this.holdObserver?.disconnect();
    this.heldTooltip = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.contentWatch.observe(this, { childList: true, characterData: true, subtree: true });
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }

  /**
   * The default slot holds the text of the button: a text node with something other than spaces, or an element
   * that is not for another slot. Read from the light DOM, so it is known before the shadow root draws.
   */
  private get slottedText(): boolean {
    return [...this.childNodes].some((node) =>
      node.nodeType === Node.TEXT_NODE
        ? (node.textContent ?? '').trim() !== ''
        : node instanceof Element && !node.hasAttribute('slot'),
    );
  }

  /** The `aria-haspopup` of a popover (`dialog`) or of a menu (`menu`) trigger on the host, or `null` (P111, DSA-67). */
  private get popupKind(): 'dialog' | 'menu' | null {
    const value = this.getAttribute('aria-haspopup');
    return value === 'dialog' || value === 'menu' ? value : null;
  }

  private get expanded(): boolean {
    return this.getAttribute('aria-expanded') === 'true';
  }

  /**
   * The `aria-expanded` the native button carries. A popover or menu trigger carries it as the host says (P111).
   * A host with no `aria-haspopup` at all, the trigger of a disclosure, hands over a `true` or a `false` and
   * nothing else (P121). Any other `aria-haspopup` hands over nothing, as before.
   */
  private get expandedForNative(): string | null {
    if (this.popupKind !== null) return String(this.expanded);
    if (this.hasAttribute('aria-haspopup')) return null;
    const value = this.getAttribute('aria-expanded');
    return value === 'true' || value === 'false' ? value : null;
  }

  protected override updated(_changed: PropertyValues): void {
    /* An `id` reference cannot cross the shadow root; the reflection of the elements can (P116). */
    const native = this.renderRoot.querySelector<ControlsTarget>('button');
    if (native !== null) {
      native.ariaControlsElements = this.controls === null || this.controls === undefined ? null : [this.controls];
    }
    this.syncTooltipHold();
  }

  /*
   * Each icon renders as a light and solid pair, with text and in the icon only; the CSS
   * shows one by the hover-active state, the same condition as the background (P88).
   */
  private glyphPair(name: string, size: NphIconSize): TemplateResult {
    return html`<nph-icon class="icon icon-rest" name=${name} size=${size}></nph-icon>
      <nph-icon class="icon icon-active" name=${name} variant="solid" size=${size}></nph-icon>`;
  }

  private spinner(size: 'sm' | 'md'): TemplateResult {
    return html`<nph-spinner class="icon" size=${size}></nph-spinner>`;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.valid) {
      return nothing;
    }
    const size = this.size;
    const fallback = (this.text ?? '').trim();
    const start = (this.iconStart ?? '').trim();
    const end = (this.iconEnd ?? '').trim();

    let content: TemplateResult;
    if (this.iconOnly) {
      content = this.loading
        ? this.spinner(ICON_ONLY_SPINNER_SIZE[size])
        : this.glyphPair(start || end, ICON_ONLY_ICON_SIZE[size]);
    } else {
      const lead = this.loading ? this.spinner('sm') : start !== '' ? this.glyphPair(start, 'sm') : nothing;
      const tail = !this.loading && end !== '' ? this.glyphPair(end, 'sm') : nothing;
      content = html`${lead}<span class="text"><slot>${fallback}</slot></span>${tail}`;
    }

    const label = (this.label ?? '').trim();
    const description = (this.description ?? '').trim();
    /*
     * One root template for both forms: switching between text and icon only keeps the
     * native button, and its focus. Every icon-only button carries its balloon (P86).
     * The `aria-label` stays as a fallback: the `aria-labelledby` the tooltip writes
     * wins in the name computation, with the same text.
     */
    return html`<button
      class="control"
      id=${CONTROL_ID}
      type="button"
      ?disabled=${this.disabled}
      aria-label=${this.iconOnly ? label : nothing}
      aria-disabled=${this.loading && !this.disabled ? 'true' : nothing}
      aria-busy=${this.loading ? 'true' : nothing}
      aria-haspopup=${this.popupKind ?? nothing}
      aria-expanded=${this.expandedForNative ?? nothing}
      aria-describedby=${description === '' ? nothing : DESCRIPTION_ID}
      @click=${(event: Event) => this.blockInactive(event)}
      @pointerenter=${this.onPointerEnter}
      @focusout=${this.onFocusOut}
    >
      ${content}
    </button>${description === '' ? nothing : html`<span id=${DESCRIPTION_ID} hidden>${description}</span>`}${this.iconOnly
      ? html`<nph-tooltip
          for=${CONTROL_ID}
          relation="name"
          .text=${label}
          ?hidden=${this.tooltipHeld}
        ></nph-tooltip>`
      : nothing}`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphButton);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-button': NphButton;
  }
}
