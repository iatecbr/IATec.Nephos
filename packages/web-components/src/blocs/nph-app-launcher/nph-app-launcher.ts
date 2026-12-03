/**
 * `nph-app-launcher` — the App launcher block: the panel that opens from the apps button of the
 * top bar and lists the apps the person can open, grouped by area, so the person goes from the
 * current app to another one.
 *
 * It is the fourth block of the repository (DSA-163). A block is a Web Component like any other,
 * so the element carries the `nph-` prefix; only its spec and its task name it without it
 * (`blocos/app-launcher`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame
 * `903:5712`, delivery `943:20434`, COMPONENT_SET `887:20058`), recorded as text in the evidence of
 * the `figma-docs-accepted` gate of DSA-163, and the spec `fichas/blocos/app-launcher.md`:
 * - the shell is an inner `nph-popover` (title, surface, size, footer with its divider, `Esc`, focus
 *   return). The block gives it `for` (the id of the trigger, which stays in the top bar, outside
 *   the block), `heading` (the title, from the product, already localized) and `open`;
 * - `areas` is the data: a list of `{ label, apps }`, each app `{ label, href, icon?, logo?,
 *   current? }`. One area is one named list (`aria-labelledby` its title); one app is one native
 *   link and the whole cell is the target. The Figma set has one property, `state` (`default` and
 *   `atual`): here it is derived, as the set is the drawing and not the interface. An app with
 *   `current` is the current app (the Figma `atual`): surface `color/primary-surface`, the check
 *   and `aria-current="page"`. With no app marked the block is the Figma `default`;
 * - `state` (M-PD3): `ready` (default), `loading` or `error`. Empty is not a value: it is `ready`
 *   with no app in `areas`. Loading, empty and error swap only the body. The footer stays in all of
 *   them (and never scrolls);
 * - the texts are consumer content, already localized: `heading`, `footer-label` and `footer-href`
 *   (the link "see all", a native link, drawn only when both are given), `empty-heading` and
 *   `empty-description` (the `nph-empty` of the empty body), `error-text` and `retry-label` (the
 *   inline `nph-notification` of the error; Try again is its `nph-action`, which bubbles up to the
 *   host and which the consumer listens to), `loading-label` (the waiting notice for assistive
 *   technology);
 * - the body is a `nav` named by the title, with one list per area and one link per app: no menu
 *   role, since changing app is navigation. `aria-busy="true"` goes on the body container while
 *   loading. The symbol of each app is a decorative `nph-icon` (`icon`, `grid-2` by default) or a
 *   decorative image (`logo`, the URL the product gives), with empty alternative text (M-PD11);
 * - the body scrolls inside a local container, up to half the window; the footer is outside it.
 *   The scroll container leaves `border/width` + `focus/ring-width` on its four sides, so the
 *   focus ring of the cells at the edges is not cut (M-PD17);
 * - width: `nph-popover` `lg`, and `md` below the 768 px breakpoint of the window (M-PD10);
 * - invalid input: a `state` outside the three draws nothing, with `console.error` only in
 *   development (the rule of P21); an area with no app draws no title and no list.
 *
 * LIGHT DOM (M-PD18). The shell finds its trigger by `id`, in its own root (`nph-popover`, `for`).
 * Drawn in a shadow root of this block, the popover would look for the trigger there and never
 * find the button of the top bar. The block therefore draws into its own light DOM, so the
 * popover and the trigger share a root, and adopts its stylesheet once in the root that holds it
 * (the document or a shadow root), as the global style of `nph-label` does (P62.1). Every
 * selector of the stylesheet starts with the tag, so nothing leaks.
 */
import { LitElement, html, nothing } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-empty/nph-empty';
import '../../components/nph-icon/nph-icon';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-popover/nph-popover';
import '../../components/nph-separator/nph-separator';
import '../../components/nph-skeleton/nph-skeleton';
import { isCoreName } from '../../components/nph-icon/nph-icon.icons';
import type { NphPopover } from '../../components/nph-popover/nph-popover';
import appLauncherCss from './nph-app-launcher.css?inline';

const TAG = 'nph-app-launcher';

/** The three states of the body. Empty is `ready` with no app. */
export const NPH_APP_LAUNCHER_STATES = ['ready', 'loading', 'error'] as const;
export type NphAppLauncherState = (typeof NPH_APP_LAUNCHER_STATES)[number];

/** The symbol of an app that gives none: a core icon. */
export const NPH_APP_LAUNCHER_DEFAULT_ICON = 'grid-2';

/** One app of an area: a native link. */
export interface NphAppLauncherApp {
  /** The app name, one line below the symbol. */
  readonly label: string;
  /** Where the app is. The whole cell is the link. */
  readonly href: string;
  /** The symbol, a core icon name (`nph-icon`); ignored when `logo` is given. */
  readonly icon?: string;
  /** The URL of the logo the product gives; decorative, with empty alternative text (M-PD11). */
  readonly logo?: string;
  /** The app the person is in: surface, check and `aria-current="page"`. */
  readonly current?: boolean;
}

/** One area: its title and its apps. */
export interface NphAppLauncherArea {
  readonly label: string;
  readonly apps: readonly NphAppLauncherApp[];
}

/** Below the 768 px breakpoint of `design.md` the panel takes the `md` width (M-PD10). */
const COMPACT_QUERY = '(width < 48rem)';

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

/** Development message; outside a bundler with `import.meta.env`, it stays silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}

function isState(value: string): value is NphAppLauncherState {
  return (NPH_APP_LAUNCHER_STATES as readonly string[]).includes(value);
}

/** The text with the spaces at both ends removed; `null` and `undefined` become empty. */
function trimmed(value: string | null | undefined): string {
  return (value ?? '').trim();
}

/* ----- the stylesheet, adopted once by the root that holds the block ------------------------- */

type StyleRoot = Document | ShadowRoot;

let sharedSheet: CSSStyleSheet | null | undefined;
const fallbackStyles = new WeakMap<StyleRoot, HTMLStyleElement>();

function stylesheet(): CSSStyleSheet | null {
  if (sharedSheet === undefined) {
    try {
      sharedSheet = new CSSStyleSheet();
      sharedSheet.replaceSync(appLauncherCss);
    } catch {
      sharedSheet = null;
    }
  }
  return sharedSheet;
}

/**
 * Gives the root the stylesheet of the block, once. `adoptedStyleSheets` and not a `<style>`
 * element, because a `style-src` policy without `unsafe-inline` does not block it; the `<style>`
 * is the fallback of a browser with no constructable stylesheet.
 */
function adoptStyles(root: StyleRoot): void {
  const sheet = stylesheet();
  if (sheet !== null && 'adoptedStyleSheets' in root) {
    if (!root.adoptedStyleSheets.includes(sheet)) {
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
    }
    return;
  }
  if (fallbackStyles.has(root)) return;
  const style = document.createElement('style');
  style.textContent = appLauncherCss;
  (root instanceof Document ? root.head : root).append(style);
  fallbackStyles.set(root, style);
}

let nextId = 0;

export class NphAppLauncher extends LitElement {
  static override properties = {
    for: { type: String },
    open: { type: Boolean, reflect: true },
    heading: { type: String },
    areas: { attribute: false },
    state: { type: String, reflect: true },
    footerLabel: { type: String, attribute: 'footer-label' },
    footerHref: { type: String, attribute: 'footer-href' },
    emptyHeading: { type: String, attribute: 'empty-heading' },
    emptyDescription: { type: String, attribute: 'empty-description' },
    errorText: { type: String, attribute: 'error-text' },
    retryLabel: { type: String, attribute: 'retry-label' },
    loadingLabel: { type: String, attribute: 'loading-label' },
    compact: { state: true },
  };

  /** The `id` of the element that opens the panel: the apps button of the top bar. Required. */
  declare for: string;
  /** Whether the panel is open. The trigger turns it on and off; the consumer may set it. */
  declare open: boolean;
  /** The title of the panel, from the product, already localized. Required. */
  declare heading: string;
  /** The areas and their apps. */
  declare areas: readonly NphAppLauncherArea[];
  /** `ready` by default; `loading` or `error` swap the body. */
  declare state: NphAppLauncherState;
  /** The text of the footer link, already localized; with `footer-href`, it draws the link. */
  declare footerLabel: string;
  /** Where the footer link goes. */
  declare footerHref: string;
  /** The heading of the empty body (`ready` with no app). */
  declare emptyHeading: string;
  /** The description of the empty body. */
  declare emptyDescription: string;
  /** The message of the error body. */
  declare errorText: string;
  /** The Try again action of the error body. */
  declare retryLabel: string;
  /** The waiting notice of the loading body, for assistive technology. */
  declare loadingLabel: string;
  private declare compact: boolean;

  private readonly uid = `nph-app-launcher-${(nextId += 1)}`;
  private readonly query: MediaQueryList | null =
    typeof matchMedia === 'function' ? matchMedia(COMPACT_QUERY) : null;
  private openObserver: MutationObserver | null = null;

  constructor() {
    super();
    this.for = '';
    this.open = false;
    this.heading = '';
    this.areas = [];
    this.state = 'ready';
    this.footerLabel = '';
    this.footerHref = '';
    this.emptyHeading = '';
    this.emptyDescription = '';
    this.errorText = '';
    this.retryLabel = '';
    this.loadingLabel = '';
    this.compact = this.query?.matches ?? false;
  }

  /** Light DOM: the popover has to share its root with the trigger (M-PD18). */
  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const root = this.getRootNode();
    if (root instanceof Document || root instanceof ShadowRoot) adoptStyles(root);
    this.query?.addEventListener('change', this.onQueryChange);
    this.compact = this.query?.matches ?? false;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.query?.removeEventListener('change', this.onQueryChange);
    this.openObserver?.disconnect();
    this.openObserver = null;
  }

  protected override willUpdate(): void {
    const state = trimmed(this.state);
    const valid = isState(state);
    if (!valid) {
      devError(`state "${state}" does not exist. Use ${NPH_APP_LAUNCHER_STATES.map((value) => `"${value}"`).join(', ')}.`);
    }
    this.toggleAttribute(RENDERED_ATTRIBUTE, valid);
  }

  protected override firstUpdated(_changed: PropertyValues): void {
    /* The trigger opens the popover, which sets its own `open`: the block follows it. */
    const popover = this.querySelector<NphPopover>('nph-popover');
    if (popover === null) return;
    this.openObserver = new MutationObserver(() => {
      const next = popover.hasAttribute('open');
      if (next !== this.open) this.open = next;
    });
    this.openObserver.observe(popover, { attributes: true, attributeFilter: ['open'] });
  }

  private onQueryChange = (event: MediaQueryListEvent): void => {
    this.compact = event.matches;
  };

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const footerLabel = trimmed(this.footerLabel);
    const footerHref = trimmed(this.footerHref);
    const loading = this.state === 'loading';
    return html`<nph-popover
      for=${trimmed(this.for)}
      heading=${trimmed(this.heading)}
      size=${this.compact ? 'md' : 'lg'}
      ?open=${this.open}
    >
      <div class="body" aria-busy=${loading ? 'true' : 'false'}>${this.renderBody()}</div>
      ${footerLabel !== '' && footerHref !== ''
        ? html`<a class="footer-link" slot="footer" href=${footerHref}
            >${footerLabel}<nph-icon name="arrow-right" size="sm"></nph-icon
          ></a>`
        : nothing}
    </nph-popover>`;
  }

  private renderBody(): TemplateResult | typeof nothing {
    switch (this.state) {
      case 'loading':
        return this.renderLoading();
      case 'error':
        return html`<nph-notification
          placement="inline"
          severity="error"
          emphasis="subtle"
          layout="stacked"
          description=${trimmed(this.errorText)}
          action=${trimmed(this.retryLabel)}
          hide-close
        ></nph-notification>`;
      default: {
        const areas = (this.areas ?? []).filter((area) => (area.apps ?? []).length > 0);
        if (areas.length === 0) {
          return html`<nph-empty heading=${trimmed(this.emptyHeading)} description=${trimmed(this.emptyDescription)}></nph-empty>`;
        }
        return html`<nav aria-label=${trimmed(this.heading)}>
          ${areas.map((area, index) => this.renderArea(area, index))}
        </nav>`;
      }
    }
  }

  /** The loading body: the same shape as the grid, two areas of one row, so the layout does not move. */
  private renderLoading(): TemplateResult {
    const label = trimmed(this.loadingLabel);
    const cell = html`<li class="skeleton-cell">
      <nph-skeleton class="skeleton-symbol" shape="block"></nph-skeleton>
      <nph-skeleton class="skeleton-label" shape="line"></nph-skeleton>
    </li>`;
    const area = html`<section class="area">
      <nph-skeleton class="skeleton-title" shape="line"></nph-skeleton>
      <ul class="grid" role="presentation">
        ${cell}${cell}${cell}
      </ul>
    </section>`;
    return html`${label === '' ? nothing : html`<p class="notice" role="status">${label}</p>`}
      <div class="areas" aria-hidden="true">${area}<nph-separator></nph-separator>${area}</div>`;
  }

  private renderArea(area: NphAppLauncherArea, index: number): TemplateResult {
    const titleId = `${this.uid}-area-${index}`;
    return html`${index > 0 ? html`<nph-separator></nph-separator>` : nothing}
      <section class="area">
        <h3 class="area-title" id=${titleId}>${trimmed(area.label)}</h3>
        <ul class="grid" role="list" aria-labelledby=${titleId}>
          ${area.apps.map((app) => this.renderApp(app))}
        </ul>
      </section>`;
  }

  private renderApp(app: NphAppLauncherApp): TemplateResult {
    const current = app.current === true;
    const icon = trimmed(app.icon);
    const name = isCoreName(icon) ? icon : NPH_APP_LAUNCHER_DEFAULT_ICON;
    if (icon !== '' && !isCoreName(icon)) {
      devError(`icon "${icon}" is not a core icon. "${NPH_APP_LAUNCHER_DEFAULT_ICON}" is drawn instead.`);
    }
    const logo = trimmed(app.logo);
    return html`<li>
      <a class="app" href=${trimmed(app.href)} aria-current=${current ? 'page' : nothing}>
        <span class="symbol"
          >${logo === ''
            ? html`<nph-icon name=${name} size="md"></nph-icon>`
            : html`<img class="logo" src=${logo} alt="" />`}</span
        >
        <span class="label-row"
          >${current ? html`<nph-icon class="check" name="check" size="sm"></nph-icon>` : nothing}<span class="label"
            >${trimmed(app.label)}</span
          ></span
        >
      </a>
    </li>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphAppLauncher);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-app-launcher': NphAppLauncher;
  }
}
