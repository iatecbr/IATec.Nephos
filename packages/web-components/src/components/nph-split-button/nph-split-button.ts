/**
 * `nph-split-button` — a group of two parts: the main part runs the most common action with one
 * click, and the arrow opens a menu with variations of that action.
 *
 * Contract accepted in Figma (documentation frame `7995:6038`, root `7735:2`, set `7735:338`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-109, sheet
 * `fichas/nph-split-button.md` and `design.md`. The group is a composition of three Nephos pieces and
 * adds only what the pieces do not know: the junction, the focus on top, one focus color, the
 * tooltip hidden while the menu is open and the loading that locks the arrow.
 * - `text`: the label of the main part, already localized. Required: it is the accessible name of
 *   the main part, and the main part has no icon-only form. `icon-start`: an optional core name of
 *   `nph-icon` on the main part. There is no end icon;
 * - `severity` (the Figma `tipo`): `secondary` (default), `primary` or `danger`. `emphasis` (the
 *   `enfase`): `solid` (default), `outline`, `light` or `ghost`. `light` exists only in primary and
 *   `danger` only in outline; `size`: `compact`, `default` (default) or `large`. Both parts take the
 *   same four values, so a group never mixes types;
 * - `menu-label`: the accessible name of the arrow and the text of its tooltip, already localized,
 *   such as "More options for Save". Empty: `More options for` and the `text` of the main part;
 * - `label`: an optional name of the group, the `aria-label` of its `role="group"`;
 * - `items`: the entries of the `nph-dropdown-menu` of the arrow, the same list the menu takes
 *   (`nph-dropdown-menu.ts`). Up to five actions is a usage guide: more renders anyway and warns;
 * - `disabled`: the whole group; `main-disabled` and `menu-disabled`: one part only, the other stays
 *   normal. `loading`: the spinner of the `nph-button` on the main part, which stays focusable with
 *   `aria-busy`; the arrow is disabled while it lasts and, if it had the focus, the focus goes to the
 *   main part;
 * - the event `nph-main-action` (bubbles, composed): the main part ran its action, by click, Enter or
 *   Space. It never fires while the part is disabled or loading. A native `click` also bubbles from
 *   the arrow, which is why the action has its own event. Neither part submits a form: the native
 *   button of the `nph-button` is always `type="button"`, so a submit runs in the handler of
 *   `nph-main-action`;
 * - the event `nph-item-select` (bubbles, composed): the menu of the arrow re-fired out of the
 *   shadow root, with the same `detail: { value, checked }`;
 * - a part that becomes disabled while it has the focus keeps it: it stays in the Tab order with
 *   `aria-disabled="true"` and does nothing until it loses the focus, and then leaves the Tab order
 *   (item 12 of the approval; the same rule for a part disabled alone). The focus never falls on the
 *   body. Loading with the focus on the arrow moves the focus to the main part. A group disabled
 *   with the menu open closes the menu without a selection and gives the focus back to the arrow;
 * - a click on the main part with the menu open closes the menu and runs the action in the same
 *   click (item 13): the press outside closes the menu and the click still reaches the main part;
 * - the main part does nothing on Down Arrow and Up Arrow (item 11). The arrow opens the menu on
 *   Enter, Space and Down Arrow, on the first item, and on Up Arrow, on the last: the
 *   `nph-dropdown-menu` handles it, and writes `aria-haspopup="menu"` and `aria-expanded`;
 * - the junction corners, the focus border and the halo of the two parts come from the hooks of the
 *   `nph-button` (DSA-110), on the `split-button/*` tokens; the part with focus is painted over its
 *   neighbor, so the ring shows whole over the gap;
 * - no slot, no `::part`, no color property and no form association;
 * - invalid input does not render and emits `console.error` only in development, one per cause
 *   (the rule of P21): a value outside the lists, `light` outside primary, `danger` outside outline,
 *   and an empty `text`. A menu with no item renders, with the arrow disabled, and warns.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';

import '../nph-button/nph-button';
import '../nph-dropdown-menu/nph-dropdown-menu';
import type { NphButton } from '../nph-button/nph-button';
import type { NphDropdownMenu, NphDropdownMenuEntry, NphDropdownMenuItemSelectDetail } from '../nph-dropdown-menu/nph-dropdown-menu';
import splitButtonCss from './nph-split-button.css?inline';

const TAG = 'nph-split-button';

/** Internal marker, not API: present only when the input is valid. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

/** The `id` of the arrow, which the menu finds by `for`; unique in the shadow root. */
const ARROW_ID = 'arrow';

/** The event of the main part. */
export const NPH_SPLIT_BUTTON_MAIN_ACTION_EVENT = 'nph-main-action';

/** Up to this many actions in the menu is the usage guide; more still renders. */
export const NPH_SPLIT_BUTTON_ITEM_GUIDE = 5;

export const NPH_SPLIT_BUTTON_SEVERITIES = ['secondary', 'primary', 'danger'] as const;
export type NphSplitButtonSeverity = (typeof NPH_SPLIT_BUTTON_SEVERITIES)[number];

export const NPH_SPLIT_BUTTON_EMPHASES = ['solid', 'outline', 'light', 'ghost'] as const;
export type NphSplitButtonEmphasis = (typeof NPH_SPLIT_BUTTON_EMPHASES)[number];

export const NPH_SPLIT_BUTTON_SIZES = ['compact', 'default', 'large'] as const;
export type NphSplitButtonSize = (typeof NPH_SPLIT_BUTTON_SIZES)[number];

/** The phrase of the arrow when `menu-label` is empty, before the label of the main part. */
const DEFAULT_MENU_LABEL = 'More options for';

type Part = 'main' | 'arrow';

/** Development message; outside a bundler with `import.meta.env`, it stays silent. */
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

function oneOf<T extends string>(list: readonly T[], value: string): value is T {
  return (list as readonly string[]).includes(value);
}

export class NphSplitButton extends LitElement {
  static override styles = unsafeCSS(splitButtonCss);

  static override properties = {
    /* The reflected ones are read by the internal CSS. */
    severity: { type: String, reflect: true },
    emphasis: { type: String, reflect: true },
    size: { type: String, reflect: true },
    text: { type: String },
    iconStart: { type: String, attribute: 'icon-start' },
    menuLabel: { type: String, attribute: 'menu-label' },
    label: { type: String },
    items: { attribute: false },
    disabled: { type: Boolean, reflect: true },
    mainDisabled: { type: Boolean, attribute: 'main-disabled', reflect: true },
    menuDisabled: { type: Boolean, attribute: 'menu-disabled', reflect: true },
    loading: { type: Boolean, reflect: true },
  };

  declare severity: NphSplitButtonSeverity;
  declare emphasis: NphSplitButtonEmphasis;
  declare size: NphSplitButtonSize;
  /** The label of the main part, already localized by the consuming application. */
  declare text: string;
  /** A core name of `nph-icon`: the optional start icon of the main part. */
  declare iconStart: string;
  /** The accessible name of the arrow and the text of its tooltip. Empty: built from `text`. */
  declare menuLabel: string;
  /** An optional name of the group. */
  declare label: string;
  /** The entries of the menu of the arrow. */
  declare items: readonly NphDropdownMenuEntry[];
  declare disabled: boolean;
  declare mainDisabled: boolean;
  declare menuDisabled: boolean;
  declare loading: boolean;

  private valid = false;
  private menuOpen = false;
  /** The parts that are disabled but hold the focus: they stay focusable until they lose it. */
  private readonly soft = new Set<Part>();
  private expandedObserver: MutationObserver | undefined;
  private observedArrow: Element | null = null;
  private reported = '';

  constructor() {
    super();
    this.severity = 'secondary';
    this.emphasis = 'solid';
    this.size = 'default';
    this.text = '';
    this.iconStart = '';
    this.menuLabel = '';
    this.label = '';
    this.items = [];
    this.disabled = false;
    this.mainDisabled = false;
    this.menuDisabled = false;
    this.loading = false;
  }

  /* ----- what each part is ------------------------------------------------------- */

  private get hasItems(): boolean {
    return (this.items ?? []).some((entry) => entry !== null && typeof entry === 'object' && (entry.type === undefined || entry.type === 'item'));
  }

  /** Whether a part is disabled, for any reason. */
  private off(part: Part): boolean {
    if (this.disabled) return true;
    if (part === 'main') return this.mainDisabled;
    return this.menuDisabled || this.loading || !this.hasItems;
  }

  private partElement(part: Part): NphButton | null {
    return this.renderRoot.querySelector<NphButton>(part === 'main' ? '.main' : '.arrow');
  }

  private hasFocus(part: Part): boolean {
    const element = this.partElement(part);
    return element !== null && this.shadowRoot?.activeElement === element;
  }

  private get menu(): NphDropdownMenu | null {
    return this.renderRoot.querySelector<NphDropdownMenu>('nph-dropdown-menu');
  }

  /* ----- validity ---------------------------------------------------------------- */

  protected override willUpdate(_changed: PropertyValues): void {
    const severity = this.severity ?? '';
    const emphasis = this.emphasis ?? '';
    const size = this.size ?? '';
    const causes: string[] = [];

    if (!oneOf(NPH_SPLIT_BUTTON_SEVERITIES, severity)) {
      causes.push(`severity "${severity}" does not exist. Use ${NPH_SPLIT_BUTTON_SEVERITIES.join(', ')}.`);
    }
    if (!oneOf(NPH_SPLIT_BUTTON_EMPHASES, emphasis)) {
      causes.push(`emphasis "${emphasis}" does not exist. Use ${NPH_SPLIT_BUTTON_EMPHASES.join(', ')}.`);
    } else if (emphasis === 'light' && severity !== 'primary') {
      causes.push(`emphasis "light" does not exist in severity "${severity}": only primary has it.`);
    } else if (severity === 'danger' && emphasis !== 'outline') {
      causes.push(`emphasis "${emphasis}" does not exist in severity "danger": only outline has it.`);
    }
    if (!oneOf(NPH_SPLIT_BUTTON_SIZES, size)) {
      causes.push(`size "${size}" does not exist. Use ${NPH_SPLIT_BUTTON_SIZES.join(', ')}.`);
    }
    if ((this.text ?? '').trim() === '') {
      causes.push('text is required: it is the label and the accessible name of the main part.');
    }

    this.report(causes);
    this.valid = causes.length === 0;
    this.toggleAttribute(RENDERED_ATTRIBUTE, this.valid);

    if (!this.valid) {
      this.soft.clear();
      return;
    }

    if (!this.hasItems) {
      this.reportComposition('the menu has no item: the arrow is disabled.');
    } else if ((this.items ?? []).filter((entry) => entry !== null && typeof entry === 'object' && (entry.type === undefined || entry.type === 'item')).length > NPH_SPLIT_BUTTON_ITEM_GUIDE) {
      this.reportComposition(`the menu has more than ${NPH_SPLIT_BUTTON_ITEM_GUIDE} actions: from six on, use the nph-dropdown-menu on an nph-button.`);
    }

    this.settleFocus();
  }

  private readonly warned = new Set<string>();

  private reportComposition(message: string): void {
    if (!this.warned.has(message)) {
      this.warned.add(message);
      devWarn(message);
    }
  }

  private report(causes: string[]): void {
    const key = causes.join('\n');
    if (key === this.reported) {
      return;
    }
    this.reported = key;
    for (const cause of causes) {
      devError(cause);
    }
  }

  /** The arrow is off only because of `loading`: the menu stays usable to close, and the focus goes to the main part. */
  private get loadingOnly(): boolean {
    return this.loading && !this.disabled && !this.menuDisabled && this.hasItems;
  }

  /**
   * What happens to the focus when a part becomes disabled (item 12). It runs before the render,
   * while the part still has the focus, so the focus never falls on the body.
   */
  private settleFocus(): void {
    if (this.off('main') && !this.soft.has('main') && this.hasFocus('main')) {
      this.soft.add('main');
    }
    if (!this.off('main')) {
      this.soft.delete('main');
    }

    if (!this.off('arrow')) {
      this.soft.delete('arrow');
      return;
    }
    if (this.soft.has('arrow')) {
      return;
    }
    const focused = this.hasFocus('arrow');
    if (this.loadingOnly) {
      if (focused) {
        if (this.off('main')) {
          this.soft.add('arrow');
        } else {
          this.partElement('main')?.focus();
        }
      }
      return;
    }
    /* Disabled for any other reason: an open menu closes with no selection and gives the focus back to the arrow. */
    if (focused || this.menuOpen) {
      this.soft.add('arrow');
      if (this.menuOpen) {
        this.closeMenu();
        this.partElement('arrow')?.focus();
      }
    }
  }

  private closeMenu(): void {
    const menu = this.menu;
    if (menu !== null && menu.open) {
      menu.open = false;
    }
  }

  /* ----- interaction ------------------------------------------------------------- */

  /** A part that is disabled but still holds the focus does nothing: no click, no key that opens the menu. */
  private readonly blockSoft = (part: Part) => (event: Event): void => {
    if (!this.soft.has(part)) {
      return;
    }
    if (event instanceof KeyboardEvent && event.key === 'Tab') {
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  private readonly blockMain = this.blockSoft('main');
  private readonly blockArrow = this.blockSoft('arrow');

  /** The focus left a part that was held by the soft rule: now it leaves the Tab order. */
  private readonly onFocusOut = (part: Part) => (): void => {
    if (this.soft.has(part)) {
      /* Wait for the new target: moving between parts is not leaving the group, but the part is released either way. */
      this.soft.delete(part);
      this.requestUpdate();
    }
  };

  private readonly onMainFocusOut = this.onFocusOut('main');
  private readonly onArrowFocusOut = this.onFocusOut('arrow');

  private readonly onMainClick = (): void => {
    if (this.off('main') || this.soft.has('main')) {
      return;
    }
    this.dispatchEvent(new CustomEvent(NPH_SPLIT_BUTTON_MAIN_ACTION_EVENT, { bubbles: true, composed: true }));
  };

  private readonly onItemSelect = (event: Event): void => {
    event.stopPropagation();
    const { detail } = event as CustomEvent<NphDropdownMenuItemSelectDetail>;
    this.dispatchEvent(
      new CustomEvent<NphDropdownMenuItemSelectDetail>('nph-item-select', { bubbles: true, composed: true, detail }),
    );
  };

  /** The menu writes `aria-expanded` on the arrow: the group follows it to draw `chevron-up`. */
  private watchArrow(): void {
    const arrow = this.partElement('arrow');
    if (arrow === this.observedArrow) {
      return;
    }
    this.expandedObserver?.disconnect();
    this.observedArrow = arrow;
    if (arrow === null) {
      return;
    }
    this.expandedObserver ??= new MutationObserver(() => this.syncOpen());
    this.expandedObserver.observe(arrow, { attributes: true, attributeFilter: ['aria-expanded'] });
    this.syncOpen();
  }

  private syncOpen(): void {
    const open = this.observedArrow?.getAttribute('aria-expanded') === 'true';
    if (open !== this.menuOpen) {
      this.menuOpen = open;
      this.requestUpdate();
      if (!open) {
        this.rescueFocus();
        queueMicrotask(() => this.rescueFocus());
      }
    }
  }

  /** The menu closed over an arrow that cannot take the focus back (loading): the main part takes it. */
  private rescueFocus(): void {
    const active = this.shadowRoot?.activeElement ?? null;
    /* The focus is still in the closing menu, or already on the body: either way it has nowhere to go back to. */
    const lost = active === this.menu || (active === null && (document.activeElement === document.body || document.activeElement === null));
    if (lost && this.off('arrow') && !this.soft.has('arrow') && !this.off('main')) {
      this.partElement('main')?.focus();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.expandedObserver?.disconnect();
    this.observedArrow = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.requestUpdate();
    }
  }

  private readonly guarded = new WeakSet<Element>();

  /** Capture, so a part held by the soft rule is stopped before the button and the menu hear the event. */
  private guard(): void {
    for (const [part, block] of [
      ['main', this.blockMain],
      ['arrow', this.blockArrow],
    ] as const) {
      const element = this.partElement(part);
      if (element !== null && !this.guarded.has(element)) {
        this.guarded.add(element);
        for (const type of ['click', 'keydown', 'keyup']) {
          element.addEventListener(type, block, { capture: true });
        }
      }
    }
  }

  protected override updated(_changed: PropertyValues): void {
    this.guard();
    this.watchArrow();
    /* A part held by the soft rule is announced disabled on the native button, which stays focusable. */
    for (const part of ['main', 'arrow'] as const) {
      const native = this.partElement(part)?.shadowRoot?.querySelector('button') ?? null;
      if (native === null) continue;
      if (this.soft.has(part)) {
        native.setAttribute('aria-disabled', 'true');
      } else if (!(part === 'main' && this.loading)) {
        native.removeAttribute('aria-disabled');
      }
    }
  }

  /* ----- render ------------------------------------------------------------------ */

  protected override render(): TemplateResult | typeof nothing {
    if (!this.valid) {
      return nothing;
    }
    const text = this.text.trim();
    const start = (this.iconStart ?? '').trim();
    const menuLabel = (this.menuLabel ?? '').trim() || `${DEFAULT_MENU_LABEL} ${text}`;
    const label = (this.label ?? '').trim();
    const mainOff = this.off('main');
    const arrowOff = this.off('arrow');
    const mainSoft = this.soft.has('main');
    const arrowSoft = this.soft.has('arrow');

    return html`<div class="shell" role="group" aria-label=${label === '' ? nothing : label}>
        <nph-button
          class="main"
          ?data-nph-soft=${mainSoft}
          severity=${this.severity}
          emphasis=${this.emphasis}
          size=${this.size}
          text=${text}
          icon-start=${start}
          ?disabled=${mainOff && !mainSoft}
          ?loading=${this.loading}
          @click=${this.onMainClick}
          @focusout=${this.onMainFocusOut}
        ></nph-button>
        <nph-button
          id=${ARROW_ID}
          class="arrow"
          ?data-nph-soft=${arrowSoft}
          severity=${this.severity}
          emphasis=${this.emphasis}
          size=${this.size}
          shape="square"
          label=${menuLabel}
          icon-start=${this.menuOpen ? 'chevron-up' : 'chevron-down'}
          ?disabled=${arrowOff && !arrowSoft}
          @focusout=${this.onArrowFocusOut}
        ></nph-button>
      </div>
      <nph-dropdown-menu for=${ARROW_ID} align="end" .items=${this.items} @nph-item-select=${this.onItemSelect}></nph-dropdown-menu>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphSplitButton);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-split-button': NphSplitButton;
  }
  interface HTMLElementEventMap {
    'nph-main-action': CustomEvent<undefined>;
  }
}
