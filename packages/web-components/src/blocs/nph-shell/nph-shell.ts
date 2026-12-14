/**
 * `nph-shell` — the Shell block: the frame of every working screen of the product, with the side
 * menu, the top bar, the content and the action bar.
 *
 * It is a Web Component like any other, so it carries the `nph-` prefix; only its spec and its
 * task name it without the prefix (`blocos/shell`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:13`, Root `2819:7724`,
 * documentation `2823:14049`, Annex `2823:23475`, COMPONENT_SET `2819:10121`), recorded as text in
 * the evidence of the `figma-docs-accepted` gate of DSA-201, and the spec `fichas/blocos/shell.md`.
 * The interface is the code owner's; the choices below follow the recommendation of each
 * pending decision (DP-SH8 to DP-SH18), which stay open in the task:
 * - the frame only lays out and coordinates. Its parts are slots, so each piece stays in the DOM
 *   root of the page (a panel finds its trigger by `for` in its own root, as in the Top bar): the
 *   `menu` slot holds one `nph-sidebar`, the `top` slot one `nph-top-bar`, the default slot is the
 *   content of the screen and the `actions` slot one `nph-footer-action-bar`. The block imports no
 *   other block: the page imports the three it slots;
 * - `menu` (the Figma `menu`): `open`, `collapsed`, `mobile` or `top-only`. Empty (default) is the
 *   default of the screen: open on the wide screen, collapsed on the medium and the phone
 *   screens. Reflects. The Shell writes `mode`, `open`, `loading`, `background` and
 *   `hide-corner-button` on the `nph-sidebar`, `phone` and `menu-open` on the `nph-top-bar` and
 *   `background="card"` on the `nph-footer-action-bar`: those are the Shell's, the page does not
 *   set them. On the phone both the closed and the open drawer are `nph-sidebar` in mode
 *   `mobile`: `collapsed` (and `open`) is the closed drawer, `mobile` the open one (DP-SH15). The
 *   collapse button of the menu and the close of the drawer change `menu` and fire
 *   `nph-menu-change` (`detail: { menu }`), so the page keeps it;
 * - `screen` (the Figma `tela`): `wide`, `medium` or `phone`. Empty (default) follows the window:
 *   `medium` from 768 px (design.md `md`), `wide` from 1024 px (`lg`). A page sets it only to
 *   force a screen, as the stories do. It is the screen the Shell tells the Top bar and
 *   `nph-sidebar`; the Top bar gets `phone` below 768 px;
 * - `loading` (the Figma `estado=carregando`): reflects; sets `loading` on `nph-sidebar` and
 *   `aria-busy` on the content area. The skeleton inside the slot is the page's (DP-SH16: no
 *   skeleton title line straight on the page background; the height of the title is reserved,
 *   DP-SH9). A page that slots the Empty and loading states block in its loading state leaves
 *   `loading` off here, because that block carries its own `aria-busy`;
 * - the action bar is on when the `actions` slot holds an element, and off otherwise (the Figma
 *   boolean `barra de ações`); the area takes no room while the slot is empty;
 * - `skip-label`: the text of the skip to content link (DP-SH8, provisional): the first focusable
 *   item of the page, drawn only on focus, that moves the focus to the main region. The block
 *   writes no word of its own: with no `skip-label` the link is not drawn and the block emits
 *   `console.error` only in development, once while it lasts;
 * - `changeRoute(title)` (DP-SH10, provisional): sets `document.title` and calls `focusTitle()` of
 *   the Page header in the content, so the screen reader reads the new title. The block adds no
 *   live region of its own. `focusMain()` moves the focus to the main region;
 * - regions: the `nph-sidebar` is the navigation (named by its own `label`), the top area is the
 *   banner and the content with the action bar is the main region. The block draws no other role;
 * - the content area scrolls on its own, with the menu, the top and the action bar in place; it
 *   takes the room of the focus ring on each edge, so no ring of a piece is clipped. Above
 *   `layout/max-app` the column beside the menu stops and is centered (DP-SH18);
 * - the block has no event other than `nph-menu-change` and no `::part` and no color property.
 *   Invalid input: a `menu` or a `screen` outside the lists draws nothing and emits
 *   `console.error` only in development (the rule of P21).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-sidebar/nph-sidebar';
import type { NphSidebar } from '../../components/nph-sidebar/nph-sidebar';
import shellCss from './nph-shell.css?inline';
const TAG = 'nph-shell';
/** The four menu modes (the Figma `menu`: `aberto`, `recolhido`, `móvel`, `só topo`). */
export const NPH_SHELL_MENUS = ['open', 'collapsed', 'mobile', 'top-only'] as const;
export type NphShellMenu = (typeof NPH_SHELL_MENUS)[number];
/** The three screens (the Figma `tela`: `larga`, `média`, `celular`). */
export const NPH_SHELL_SCREENS = ['wide', 'medium', 'phone'] as const;
export type NphShellScreen = (typeof NPH_SHELL_SCREENS)[number];
/** `nph-menu-change`: the menu mode changed because of the collapse button or the close of the drawer. */
export const NPH_SHELL_MENU_CHANGE_EVENT = 'nph-menu-change';
export interface NphShellMenuChangeDetail {
  menu: NphShellMenu;
}
/** The events of the pieces the Shell listens to, as strings: the block imports no other block. */
const TOP_BAR_MENU_EVENT = 'nph-top-bar-menu';
const SIDEBAR_MODE_CHANGE_EVENT = 'nph-mode-change';
const SIDEBAR_CLOSE_EVENT = 'nph-close';
/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
/** The two window widths that tell the screens apart: design.md `md` (768 px) and `lg` (1024 px). */
const MEDIUM_QUERY = '(min-width: 48rem)';
const WIDE_QUERY = '(min-width: 64rem)';
/** The longest the Shell waits for the drawer to leave the top layer before it moves the focus, in milliseconds. */
const CLOSE_WAIT = 1000;
/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}
/** What the Shell writes on the Top bar and the Footer action bar, by structure: the block imports neither. */
interface TopBarLike extends HTMLElement {
  phone: boolean;
  menuOpen: boolean;
  focusMenuButton?: () => void;
}
interface FooterBarLike extends HTMLElement {
  background: string;
}
interface PageHeaderLike extends HTMLElement {
  focusTitle?: () => void;
}
function isMenu(value: string): value is NphShellMenu {
  return (NPH_SHELL_MENUS as readonly string[]).includes(value);
}
function isScreen(value: string): value is NphShellScreen {
  return (NPH_SHELL_SCREENS as readonly string[]).includes(value);
}
/** The screen the window tells, or `wide` where there is no `matchMedia`. */
function screenOfWindow(): NphShellScreen {
  if (typeof matchMedia !== 'function') return 'wide';
  if (matchMedia(WIDE_QUERY).matches) return 'wide';
  return matchMedia(MEDIUM_QUERY).matches ? 'medium' : 'phone';
}
export class NphShell extends LitElement {
  static override styles = unsafeCSS(shellCss);
  static override properties = {
    /* Both reflect: the page and the internal CSS read the choice. Empty is the default of the screen. */
    menu: { type: String, reflect: true },
    screen: { type: String, reflect: true },
    loading: { type: Boolean, reflect: true },
    skipLabel: { type: String, attribute: 'skip-label' },
    windowScreen: { state: true },
    hasActions: { state: true },
  };
  /** The menu mode; empty is the default of the screen. */
  declare menu: NphShellMenu | '';
  /** The screen; empty follows the window. */
  declare screen: NphShellScreen | '';
  /** The loading state: the menu and the content show it, the top and the action bar stay the same. */
  declare loading: boolean;
  /** The text of the skip to content link, already localized. */
  declare skipLabel: string;
  declare private windowScreen: NphShellScreen;
  declare private hasActions: boolean;
  /** The menu to give back when the drawer closes: what it was before the drawer opened. */
  private drawerReturn: NphShellMenu | '' = '';
  private skipErrored = false;
  private mediaLists: MediaQueryList[] = [];
  constructor() {
    super();
    this.menu = '';
    this.screen = '';
    this.loading = false;
    this.skipLabel = '';
    this.windowScreen = screenOfWindow();
    this.hasActions = false;
    this.addEventListener(TOP_BAR_MENU_EVENT, this.onTopBarMenu);
    this.addEventListener(SIDEBAR_MODE_CHANGE_EVENT, this.onModeChange);
    this.addEventListener(SIDEBAR_CLOSE_EVENT, this.onClose);
  }
  override connectedCallback(): void {
    super.connectedCallback();
    this.windowScreen = screenOfWindow();
    if (typeof matchMedia === 'function') {
      this.mediaLists = [matchMedia(MEDIUM_QUERY), matchMedia(WIDE_QUERY)];
      for (const list of this.mediaLists) list.addEventListener('change', this.onWindowChange);
    }
  }
  override disconnectedCallback(): void {
    for (const list of this.mediaLists) list.removeEventListener('change', this.onWindowChange);
    this.mediaLists = [];
    super.disconnectedCallback();
  }
  /** The screen in use: the one the page forced, or the one the window tells. */
  private currentScreen(): NphShellScreen {
    return isScreen(this.screen) ? this.screen : this.windowScreen;
  }
  /** The menu mode in use: the one the page chose, or the default of the screen. */
  private currentMenu(): NphShellMenu {
    if (isMenu(this.menu)) return this.menu;
    return this.currentScreen() === 'wide' ? 'open' : 'collapsed';
  }
  /** Moves the focus to the main region: the target of the skip link. */
  focusMain(): void {
    this.renderRoot.querySelector<HTMLElement>('.main')?.focus();
  }
  /**
   * A route change (DP-SH10, provisional): sets `document.title` and puts the focus on the title of
   * the Page header of the content, so the screen reader reads the new title.
   */
  async changeRoute(title: string): Promise<void> {
    const text = (title ?? '').trim();
    if (text !== '') document.title = text;
    await this.updateComplete;
    const header = this.querySelector<PageHeaderLike>('nph-page-header');
    if (header !== null && typeof header.focusTitle === 'function') {
      await (header as unknown as { updateComplete?: Promise<unknown> }).updateComplete;
      header.focusTitle();
    }
  }
  private child(slot: string): HTMLElement | null {
    return [...this.children].find((element): element is HTMLElement => element instanceof HTMLElement && element.getAttribute('slot') === slot) ?? null;
  }
  private setMenu(menu: NphShellMenu | ''): void {
    if (this.menu === menu) return;
    this.menu = menu;
    this.dispatchEvent(
      new CustomEvent<NphShellMenuChangeDetail>(NPH_SHELL_MENU_CHANGE_EVENT, { bubbles: true, composed: true, detail: { menu: this.currentMenu() } }),
    );
  }
  private onWindowChange = (): void => {
    this.windowScreen = screenOfWindow();
  };
  /** The menu button of the phone screen of the Top bar opens the drawer. */
  private onTopBarMenu = (): void => {
    if (this.currentMenu() === 'top-only') return;
    this.setMenu('mobile');
  };
  /** The collapse button of the menu: the mode the person chose is the menu now. */
  private onModeChange = (event: Event): void => {
    const mode = (event as CustomEvent<{ mode: string }>).detail?.mode;
    if (mode === 'collapsed') this.setMenu('collapsed');
    else if (mode === 'expanded') this.setMenu('open');
  };
  /** The close of the drawer, by the X, Esc or the dim background, unless the page vetoed it. */
  private onClose = (event: Event): void => {
    if (event.defaultPrevented || this.currentMenu() !== 'mobile') return;
    this.setMenu(this.drawerReturn);
    void this.giveFocusBack();
  };
  /**
   * The drawer closed: the focus goes back to the menu button of the Top bar (APG, modal dialog).
   * `nph-sidebar` leaves the top layer when its exit ends and gives the focus to the element that was
   * focused when it opened, so the Shell waits for the dialog to close before it moves the focus.
   */
  private async giveFocusBack(): Promise<void> {
    await this.updateComplete;
    const sidebar = this.child('menu') as (HTMLElement & { updateComplete?: Promise<unknown> }) | null;
    await sidebar?.updateComplete;
    const dialog = sidebar?.shadowRoot?.querySelector('dialog') ?? null;
    const limit = performance.now() + CLOSE_WAIT;
    /* The sidebar closes its dialog on its own: wait for it one frame at a time, up to the limit. */
    // oxlint-disable-next-line no-unmodified-loop-condition -- the dialog is closed by another component
    while (dialog?.open === true && performance.now() < limit) {
      // oxlint-disable-next-line no-await-in-loop -- one frame per turn: the turns cannot run together
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    }
    const bar = this.child('top') as TopBarLike | null;
    if (bar !== null && bar.phone && typeof bar.focusMenuButton === 'function') bar.focusMenuButton();
  }
  protected override willUpdate(changed: PropertyValues<this>): void {
    const valid = this.isValid();
    this.toggleAttribute(RENDERED_ATTRIBUTE, valid);
    if (changed.has('menu') && this.menu === 'mobile') {
      const before = changed.get('menu');
      this.drawerReturn = before === undefined || before === 'mobile' ? this.drawerReturn : before;
    }
    if (this.skipLabel.trim() === '' && !this.skipErrored && valid) {
      this.skipErrored = true;
      devError('"skip-label" is empty: the skip to content link has no text, so it is not drawn.');
    }
    if (this.skipLabel.trim() !== '') this.skipErrored = false;
  }
  private isValid(): boolean {
    let valid = true;
    if (this.menu !== '' && !isMenu(this.menu)) {
      valid = false;
      devError(`"menu" must be one of ${NPH_SHELL_MENUS.join(', ')}; got "${String(this.menu)}".`);
    }
    if (this.screen !== '' && !isScreen(this.screen)) {
      valid = false;
      devError(`"screen" must be one of ${NPH_SHELL_SCREENS.join(', ')}; got "${String(this.screen)}".`);
    }
    return valid;
  }
  protected override updated(): void {
    if (this.hasAttribute(RENDERED_ATTRIBUTE)) this.syncPieces();
  }
  /** Writes the state the Shell owns on the three pieces it frames. */
  private syncPieces(): void {
    const screen = this.currentScreen();
    const menu = this.currentMenu();
    const sidebar = this.child('menu') as NphSidebar | null;
    if (sidebar !== null && menu !== 'top-only') {
      sidebar.background = 'neutral';
      sidebar.hideCornerButton = true;
      sidebar.loading = this.loading;
      sidebar.mode = screen === 'phone' || menu === 'mobile' ? 'mobile' : menu === 'collapsed' ? 'collapsed' : 'expanded';
      sidebar.open = menu === 'mobile';
    }
    const bar = this.child('top') as TopBarLike | null;
    if (bar !== null) {
      bar.phone = screen === 'phone';
      bar.menuOpen = menu === 'mobile';
    }
    const actions = this.child('actions') as FooterBarLike | null;
    if (actions !== null) actions.background = 'card';
  }
  private onSkip = (event: Event): void => {
    event.preventDefault();
    this.focusMain();
  };
  private onActionsChange = (event: Event): void => {
    this.hasActions = (event.target as HTMLSlotElement).assignedElements({ flatten: true }).length > 0;
  };
  protected override render(): TemplateResult {
    const label = (this.skipLabel ?? '').trim();
    return html`
      <div class="frame" data-screen=${this.currentScreen()} data-menu=${this.currentMenu()}>
        ${label === '' ? nothing : html`<a class="skip" href="#main" @click=${this.onSkip}>${label}</a>`}
        <div class="menu"><slot name="menu"></slot></div>
        <div class="column">
          <div class="top" role="banner"><slot name="top"></slot></div>
          <main class="main" id="main" tabindex="-1">
            <div class="content" aria-busy=${this.loading ? 'true' : nothing}><slot></slot></div>
            <div class="actions" ?hidden=${!this.hasActions}><slot name="actions" @slotchange=${this.onActionsChange}></slot></div>
          </main>
        </div>
      </div>
    `;
  }
}
if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphShell);
}
declare global {
  interface HTMLElementTagNameMap {
    'nph-shell': NphShell;
  }
}
