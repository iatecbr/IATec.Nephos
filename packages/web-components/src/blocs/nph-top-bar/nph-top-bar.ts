/**
 * `nph-top-bar` — the Top bar block: the strip at the top of the content of a signed-in screen,
 * with the breadcrumb of the page and the global controls.
 *
 * It is a Web Component like any other, so it carries the `nph-` prefix; only its spec and its
 * task name it without the prefix (`blocos/top-bar`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame
 * `2248:15374`, Annex `2248:15380`, COMPONENT_SET `1046:1449`), recorded as text in the evidence of
 * the `figma-docs-accepted` gate of DSA-194, and the spec `fichas/blocos/top-bar.md`. The
 * interface is the code owner's (DP-TB10); the choices below follow the recommendation:
 * - the bar only lays out and only triggers. Its parts are slots, so each one stays in the DOM
 *   root of the page: a panel (`nph-dropdown-menu`, `nph-popover`) finds its trigger by `for` in
 *   its own root, and a trigger inside the shadow root of the bar would never be found, so the
 *   block needs no light DOM exception (P150 asks for its own decision for one);
 * - the slots, in the order they are drawn on the wide and the medium screens: `breadcrumb` (an
 *   `nph-breadcrumb`), `entity` (an `nph-select` with an icon at the start and a `label`),
 *   `notifications` and `apps` (icon-only `nph-button`, secondary ghost) and `account` (a native
 *   `button` around an `nph-avatar` with `aria-hidden`). The order never changes (Annex B);
 * - the screens. The wide and the medium screens have the same layout: the breadcrumb keeps its
 *   width, the entity selector takes the space left up to `layout/input-width`, and the free
 *   space is before it (DP-TB2). The phone screen is the `phone` attribute: the menu button, the
 *   title and the account trigger; the breadcrumb, the selector, the notifications and the apps
 *   are not drawn (DP-TB9). The Shell sets `phone` below 768 px of window (design.md `md`), the
 *   width where its side menu becomes a drawer: the strip is 616 px at 768, so a measure of the
 *   container could not tell the medium screen from the phone;
 * - `page-title` is the text of the phone screen, plain text, cut on one line with an ellipsis. It
 *   is not a heading: the page header keeps the one `h1`. `menu-label` is the accessible name of
 *   the menu button, and the bar writes no word of its own (DP-TB8): a menu button with no name is
 *   not drawn and emits `console.error` only in development, once;
 * - `menu-open` reflects and is the `aria-expanded` of the menu button. The button fires
 *   `nph-top-bar-menu` (bubbles, composed) and nothing else: the Shell opens the drawer, and gives
 *   the focus back to the button when it closes;
 * - the bar draws no landmark and no role. In the Shell, its area is the banner of the page;
 * - the focus of the account trigger is the ring of `nph-button` (DP-TB12), drawn by the bar on the
 *   slotted button. On the phone the trigger has a touch area of `control/height-large`.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import topBarCss from './nph-top-bar.css?inline';
const TAG = 'nph-top-bar';
/** The event the menu button of the phone screen fires; the Shell opens its drawer. */
export const NPH_TOP_BAR_MENU_EVENT = 'nph-top-bar-menu';
/** The icon of the menu button, a core name of `nph-icon`. */
const MENU_ICON = 'bars';
/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}
export class NphTopBar extends LitElement {
  static override styles = unsafeCSS(topBarCss);
  static override properties = {
    /* Reflects because the internal CSS selects the phone screen by it. */
    phone: { type: Boolean, reflect: true },
    pageTitle: { type: String, attribute: 'page-title' },
    menuLabel: { type: String, attribute: 'menu-label' },
    /* Reflects so the page and the CSS can read the state of the menu button. */
    menuOpen: { type: Boolean, attribute: 'menu-open', reflect: true },
  };
  /** The phone screen: the menu button, the title and the account trigger. Set by the Shell below 768 px of window. */
  declare phone: boolean;
  /** The title of the phone screen, already localized: the last level of the breadcrumb. */
  declare pageTitle: string;
  /** The accessible name and the tooltip of the menu button, already localized. */
  declare menuLabel: string;
  /** Whether the drawer the menu button opens is open: the `aria-expanded` of the button. */
  declare menuOpen: boolean;
  private menuLabelErrored = false;
  constructor() {
    super();
    this.phone = false;
    this.pageTitle = '';
    this.menuLabel = '';
    this.menuOpen = false;
  }
  /** Moves the focus to the menu button, for the Shell to call when the drawer closes. */
  focusMenuButton(): void {
    this.renderRoot.querySelector<HTMLElement>('.menu')?.focus();
  }
  protected override render(): TemplateResult {
    const label = (this.menuLabel ?? '').trim();
    const title = (this.pageTitle ?? '').trim();
    if (label === '' && !this.menuLabelErrored) {
      this.menuLabelErrored = true;
      devError('"menu-label" is empty: the menu button of the phone screen has no accessible name, so it is not drawn.');
    }
    if (label !== '') this.menuLabelErrored = false;
    return html`
      <div class="bar">
        <div class="menu-area">
          ${label === ''
            ? nothing
            : html`<nph-button
                class="menu"
                severity="secondary"
                emphasis="ghost"
                size="large"
                icon-start=${MENU_ICON}
                label=${label}
                aria-haspopup="dialog"
                aria-expanded=${this.menuOpen ? 'true' : 'false'}
                @click=${this.onMenu}
              ></nph-button>`}
        </div>
        <span class="title" ?hidden=${title === ''}>${title}</span>
        <div class="breadcrumb"><slot name="breadcrumb"></slot></div>
        <div class="entity"><slot name="entity"></slot></div>
        <div class="controls">
          <slot name="notifications"></slot>
          <slot name="apps"></slot>
        </div>
        <div class="account"><slot name="account"></slot></div>
      </div>
    `;
  }
  private onMenu = (): void => {
    this.dispatchEvent(new CustomEvent(NPH_TOP_BAR_MENU_EVENT, { bubbles: true, composed: true }));
  };
}
if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphTopBar);
}
declare global {
  interface HTMLElementTagNameMap {
    'nph-top-bar': NphTopBar;
  }
}
