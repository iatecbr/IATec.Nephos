/**
 * `nph-app-grid` — the App grid block: the body of the apps page, where the apps of the person are
 * shown as clickable `nph-card` cards, grouped by area or in one flat grid, with the number of
 * columns set by the width of the block, and with the loading, empty, no-result and error states of
 * the Empty and loading states block.
 *
 * It is a Web Component like any other, so it carries the `nph-` prefix; only its spec and its
 * task name it without the prefix (`blocos/app-grid`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame
 * `2215:7054`, Annex `2215:7056`, COMPONENT_SET `2818:25026`), recorded as text in the evidence of
 * the `figma-docs-accepted` gate of DSA-195, and the spec `fichas/blocos/app-grid.md`. The interface
 * is the code owner's (GC-PD10); the choices below follow the recommendation:
 * - the data is a property, as in the App launcher: `areas` is a list of `{ label, description?,
 *   count?, icon?, apps }` (the grouped grid) and `apps` is a list of apps (the flat grid). An app
 *   is `{ label, href, description?, logo?, icon?, badge?, detail?, meta? }`. Figma's `conteúdo`
 *   (`agrupada` or `plana`) is derived from it: with an area, the grid is grouped, with the outlined
 *   cards inside an outlined container; with only `apps`, it is flat, with elevated cards. The
 *   block draws one surface and one density per grid; the page cannot mix them. The page filters
 *   the apps the person cannot open (GC-PD3): the block draws what it is given, and an area with
 *   no app is not drawn;
 * - `state` (the Figma `conteúdo`, its four non-content values): `ready` (default), `loading`,
 *   `empty`, `no-results` or `error`. The four states are the Empty and loading states block, in
 *   place of the grid (GC-PD5), so the loading is announced once. The texts are consumer content,
 *   already localized: `loading-label`, `empty-heading`, `empty-description`, `no-results-heading`,
 *   `no-results-description`, `clear-label`, `error-text` and `retry-label`;
 * - the columns come from the width of the block, never of the window: one column below 768 px,
 *   two from 768, three from 1024 and four from 1280 px (design.md, `md`, `lg`, `xl`). The CSS
 *   does it with a container query on the host. Below 768 px (the phone screen) the cards take the
 *   compact density, the description is cut at 2 lines with `description-lines` of `nph-card`
 *   (GC-PD11), the detail line and the meta line are not drawn, and the area has no outline and no
 *   padding. The block measures its own width with a `ResizeObserver`, because the density and the
 *   line limit are properties of another element, which a container query cannot set;
 * - semantics (GC-PD4): one `ul` per area, named by the area title (`aria-labelledby`); the flat
 *   grid is one `ul` named by `list-label`, the title of the place that holds it, given by the page.
 *   `heading-level` (2 to 5, default 2) is the level of the area title, and the card title is one
 *   level below, as `nph-card` draws the title of a collection (`heading-level` of the card, 3 by
 *   default). The title of the area is plain text in `role="heading"`;
 * - each card is a clickable `nph-card`: the title is the link, stretched over the card, the only
 *   Tab stop; Enter opens the app and Space does nothing. The logo is an `nph-image` in the `leading`
 *   slot with an empty alternative text, because the card title already names the app; with no logo,
 *   `icon` (a core name) is the start icon of the card. Never both: the logo wins. `badge` is the text
 *   of an `nph-badge` (secondary, light) in the `status` slot. `detail` and `meta` are the optional
 *   body and footer of the card, short lines, drawn on the wide and medium screens only;
 * - focus (GC-PD12): after `Try again` the focus goes to the block, which takes it with
 *   `tabindex="-1"`, never to the start of the page; after `Clear filters` it goes to the element
 *   with the id `search-for`, looked up in the root of the block, and to the block when there is none.
 *   When the new try fails, the Empty and loading states block shows the error and keeps the focus;
 * - events: `Clear filters` is `nph-filter-clear`, re-sent by the host (the one of the Empty and
 *   loading states block does not leave this shadow root), and `Try again` is the `nph-action` of
 *   the inline notification, which is composed and reaches the host, as in the Empty and loading
 *   states block and in the App launcher. The block clears and loads nothing: the page does;
 * - invalid input: a `state` outside the five or a `heading-level` outside 2 to 5 draws nothing,
 *   each with `console.error` only in development (the rule of P21). Development warnings, once
 *   each: an app with a `logo` and another with an `icon`, `areas` and `apps` given together
 *   (`areas` wins), and a `ready` grid with no app.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-card/nph-card';
import '../../components/nph-icon/nph-icon';
import '../../components/nph-image/nph-image';
import '../nph-empty-and-loading-states/nph-empty-and-loading-states';
import { isCoreName } from '../../components/nph-icon/nph-icon.icons';
import appGridCss from './nph-app-grid.css?inline';
const TAG = 'nph-app-grid';
/** The five states of the block: the content, and the four states of the Empty and loading states block. */
export const NPH_APP_GRID_STATES = ['ready', 'loading', 'empty', 'no-results', 'error'] as const;
export type NphAppGridState = (typeof NPH_APP_GRID_STATES)[number];
/** The levels the title of an area takes; the card title is one level below, up to 6. */
export const NPH_APP_GRID_HEADING_LEVELS = [2, 3, 4, 5] as const;
export type NphAppGridHeadingLevel = (typeof NPH_APP_GRID_HEADING_LEVELS)[number];
/** Below this width of the block, in px, the screen is the phone one: the 768 px `md` of `design.md`. */
export const NPH_APP_GRID_PHONE_BELOW = 768;
/** The lines of the card description on the phone screen (Annex G, item 7; GC-PD11). */
export const NPH_APP_GRID_PHONE_DESCRIPTION_LINES = 2;
/** The event of `Clear filters`: the name and the meaning of the Empty and loading states block's own. */
export const NPH_APP_GRID_CLEAR_EVENT = 'nph-filter-clear';
/** One app: a clickable card. */
export interface NphAppGridApp {
  /** The name of the app: the title of the card and its link. */
  readonly label: string;
  /** Where the app is. The whole card is the link. */
  readonly href: string;
  /** One short sentence below the title. */
  readonly description?: string;
  /** The URL of the logo; decorative, with an empty alternative text. It wins over `icon`. */
  readonly logo?: string;
  /** The icon of the start when there is no logo, a core name of `nph-icon`. */
  readonly icon?: string;
  /** The text of the badge, such as `New`, already localized. */
  readonly badge?: string;
  /** The optional body of the card: a short notice. Wide and medium screens only. */
  readonly detail?: string;
  /** The optional footer of the card, such as the last access. Wide and medium screens only. */
  readonly meta?: string;
}
/** One area: its header and its apps. */
export interface NphAppGridArea {
  readonly label: string;
  /** What the area is, one line, before the count. */
  readonly description?: string;
  /** The count text, already localized and in the right number, such as `6 apps`. */
  readonly count?: string;
  /** The icon of the area, a core name of `nph-icon`. */
  readonly icon?: string;
  readonly apps: readonly NphAppGridApp[];
}
/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
const STATES_TAG = 'nph-empty-and-loading-states';
/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devMessage(kind: 'error' | 'warn', message: string): void {
  if (import.meta.env?.DEV) {
    console[kind](`[${TAG}] ${message}`);
  }
}
function isState(value: string): value is NphAppGridState {
  return (NPH_APP_GRID_STATES as readonly string[]).includes(value);
}
function isLevel(value: unknown): value is NphAppGridHeadingLevel {
  return (NPH_APP_GRID_HEADING_LEVELS as readonly unknown[]).includes(value);
}
/** The text with the spaces at both ends removed; `null` and `undefined` become empty. */
function trimmed(value: string | null | undefined): string {
  return (value ?? '').trim();
}
let nextId = 0;
export class NphAppGrid extends LitElement {
  static override styles = unsafeCSS(appGridCss);
  static override properties = {
    /* Reflects because the internal CSS selects the content and the states by it. */
    state: { type: String, reflect: true },
    areas: { attribute: false },
    apps: { attribute: false },
    headingLevel: { type: Number, attribute: 'heading-level' },
    listLabel: { type: String, attribute: 'list-label' },
    searchFor: { type: String, attribute: 'search-for' },
    loadingLabel: { type: String, attribute: 'loading-label' },
    emptyHeading: { type: String, attribute: 'empty-heading' },
    emptyDescription: { type: String, attribute: 'empty-description' },
    noResultsHeading: { type: String, attribute: 'no-results-heading' },
    noResultsDescription: { type: String, attribute: 'no-results-description' },
    clearLabel: { type: String, attribute: 'clear-label' },
    errorText: { type: String, attribute: 'error-text' },
    retryLabel: { type: String, attribute: 'retry-label' },
    phone: { state: true },
  };
  /** `ready` by default; the other four are the states of the Empty and loading states block. */
  declare state: NphAppGridState;
  /** The areas and their apps: the grouped grid. */
  declare areas: readonly NphAppGridArea[];
  /** The apps of the flat grid, used when there is no area. */
  declare apps: readonly NphAppGridApp[];
  /** The level of the area title, 2 to 5; the card title is one below. 2 by default. */
  declare headingLevel: NphAppGridHeadingLevel;
  /** The name of the list of the flat grid: the title of the place that holds it, already localized. */
  declare listLabel: string;
  /** The `id` of the search field of the page, which takes the focus after `Clear filters`. */
  declare searchFor: string;
  declare loadingLabel: string;
  declare emptyHeading: string;
  declare emptyDescription: string;
  declare noResultsHeading: string;
  declare noResultsDescription: string;
  declare clearLabel: string;
  declare errorText: string;
  declare retryLabel: string;
  private declare phone: boolean;
  private readonly uid = `nph-app-grid-${(nextId += 1)}`;
  private resizeObserver: ResizeObserver | undefined;
  private lastAction: 'retry' | 'clear' | null = null;
  private hadStateFocus = false;
  private reported = new Set<string>();
  constructor() {
    super();
    this.state = 'ready';
    this.areas = [];
    this.apps = [];
    this.headingLevel = 2;
    this.listLabel = '';
    this.searchFor = '';
    this.loadingLabel = '';
    this.emptyHeading = '';
    this.emptyDescription = '';
    this.noResultsHeading = '';
    this.noResultsDescription = '';
    this.clearLabel = '';
    this.errorText = '';
    this.retryLabel = '';
    this.phone = false;
  }
  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (entry !== undefined) this.phone = entry.contentRect.width < NPH_APP_GRID_PHONE_BELOW;
      });
      this.resizeObserver.observe(this);
    }
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
  }
  /* ----- validation -------------------------------------------------------------------------------- */
  private report(kind: 'error' | 'warn', message: string): void {
    if (this.reported.has(message)) return;
    this.reported.add(message);
    devMessage(kind, message);
  }
  /** The areas that have at least one app: an area with no card is not drawn. */
  private shownAreas(): NphAppGridArea[] {
    return (Array.isArray(this.areas) ? this.areas : []).filter((area) => Array.isArray(area.apps) && area.apps.length > 0);
  }
  private flatApps(): NphAppGridApp[] {
    return Array.isArray(this.apps) ? [...this.apps] : [];
  }
  private allApps(): NphAppGridApp[] {
    const areas = this.shownAreas();
    return areas.length > 0 ? areas.flatMap((area) => [...area.apps]) : this.flatApps();
  }
  protected override willUpdate(): void {
    /* Read before the render: the control that has the focus may leave with this update (GC-PD12). */
    const active = this.shadowRoot?.activeElement;
    this.hadStateFocus = active !== null && active !== undefined && active.localName === STATES_TAG;
    const state = trimmed(this.state);
    const stateValid = isState(state);
    if (!stateValid) {
      this.report('error', `state "${state}" does not exist. Use ${NPH_APP_GRID_STATES.map((value) => `"${value}"`).join(', ')}.`);
    }
    const levelValid = isLevel(Number(this.headingLevel));
    if (!levelValid) {
      this.report('error', `heading-level "${String(this.headingLevel)}" does not exist. Use ${NPH_APP_GRID_HEADING_LEVELS.join(', ')}.`);
    }
    this.toggleAttribute(RENDERED_ATTRIBUTE, stateValid && levelValid);
    if (!stateValid || !levelValid || this.state !== 'ready') return;
    if (this.shownAreas().length > 0 && this.flatApps().length > 0) {
      this.report('warn', '`areas` and `apps` are both given: the grid is grouped and `apps` is ignored.');
    }
    const apps = this.allApps();
    if (apps.length === 0) {
      this.report('warn', 'state "ready" with no app: nothing is drawn. Use state "empty" when the person has no app.');
    }
    const logos = apps.filter((app) => trimmed(app.logo) !== '').length;
    const icons = apps.filter((app) => trimmed(app.logo) === '' && trimmed(app.icon) !== '').length;
    if (logos > 0 && icons > 0) {
      this.report('warn', 'logos and icons are mixed in one grid: use one kind of start for the whole grid.');
    }
  }
  protected override updated(changed: PropertyValues<this>): void {
    /* The focus was on the states block and the grid came back, taking it away: it does not fall to the page (GC-PD12). */
    if (!changed.has('state')) return;
    const gone = this.state === 'ready' && this.hasAttribute(RENDERED_ATTRIBUTE);
    if (gone && this.hadStateFocus && (this.shadowRoot?.activeElement ?? null) === null) {
      this.restoreFocus();
    }
    if (this.state === 'ready') this.lastAction = null;
  }
  private restoreFocus(): void {
    if (this.lastAction === 'clear') {
      const id = trimmed(this.searchFor);
      const root = this.getRootNode() as Document | ShadowRoot;
      const target = id === '' ? null : root.getElementById?.(id) ?? null;
      if (target !== null) {
        target.focus({ preventScroll: true });
        if (target.matches(':focus') || (target.getRootNode() as Document | ShadowRoot).activeElement === target) return;
      }
    }
    this.setAttribute('tabindex', '-1');
    /*
     * The tabindex lasts while the host itself has the focus. A focus that moves from the host into one of its own
     * cards raises no event on the host (the target is retargeted to the same element), so it is read in the shadow root.
     */
    const release = (): void => {
      this.removeAttribute('tabindex');
      this.removeEventListener('focusout', release);
      this.shadowRoot?.removeEventListener('focusin', release);
    };
    this.addEventListener('focusout', release);
    this.shadowRoot?.addEventListener('focusin', release);
    this.focus({ preventScroll: true });
  }
  /* ----- drawing ----------------------------------------------------------------------------------- */
  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    if (this.state !== 'ready') return this.renderState();
    const areas = this.shownAreas();
    if (areas.length > 0) {
      return html`<div class="areas" data-layout="grouped">${areas.map((area, index) => this.renderArea(area, index))}</div>`;
    }
    const apps = this.flatApps();
    if (apps.length === 0) return nothing;
    return html`<div class="areas" data-layout="flat">${this.renderList(apps, 'elevated', nothing, trimmed(this.listLabel))}</div>`;
  }
  private renderState(): TemplateResult {
    const noResults = this.state === 'no-results';
    return html`<nph-empty-and-loading-states
      state=${this.state}
      loading-label=${trimmed(this.loadingLabel)}
      heading=${noResults ? trimmed(this.noResultsHeading) : trimmed(this.emptyHeading)}
      description=${noResults ? trimmed(this.noResultsDescription) : trimmed(this.emptyDescription)}
      clear-label=${trimmed(this.clearLabel)}
      error-text=${trimmed(this.errorText)}
      retry-label=${trimmed(this.retryLabel)}
      @nph-filter-clear=${this.onClear}
      @nph-action=${this.onRetry}
    ></nph-empty-and-loading-states>`;
  }
  private onClear = (event: Event): void => {
    /* The event of the states block does not leave this shadow root: the host sends it on, once. */
    event.stopPropagation();
    this.lastAction = 'clear';
    this.dispatchEvent(new CustomEvent(NPH_APP_GRID_CLEAR_EVENT, { bubbles: true }));
  };
  private onRetry = (): void => {
    this.lastAction = 'retry';
  };
  private renderArea(area: NphAppGridArea, index: number): TemplateResult {
    const titleId = `${this.uid}-area-${index}`;
    const icon = trimmed(area.icon);
    const meta = [trimmed(area.description), trimmed(area.count)].filter((part) => part !== '').join(' · ');
    return html`<div class="area">
      <div class="area-header">
        ${isCoreName(icon) ? html`<nph-icon class="area-icon" name=${icon} size="sm" aria-hidden="true"></nph-icon>` : nothing}
        <div class="area-titles">
          <div class="area-title" id=${titleId} role="heading" aria-level=${String(this.headingLevel)}>${trimmed(area.label)}</div>
          ${meta === '' ? nothing : html`<p class="area-meta">${meta}</p>`}
        </div>
      </div>
      ${this.renderList(area.apps, 'outlined', titleId, '')}
    </div>`;
  }
  /** One `ul`, named by the area title (`labelledBy`) or by the label the page gives. */
  private renderList(
    apps: readonly NphAppGridApp[],
    surface: 'outlined' | 'elevated',
    labelledBy: string | typeof nothing,
    label: string,
  ): TemplateResult {
    return html`<ul
      class="cards"
      role="list"
      aria-labelledby=${labelledBy}
      aria-label=${labelledBy === nothing && label !== '' ? label : nothing}
    >
      ${apps.map((app) => html`<li>${this.renderCard(app, surface)}</li>`)}
    </ul>`;
  }
  private renderCard(app: NphAppGridApp, surface: 'outlined' | 'elevated'): TemplateResult {
    const logo = trimmed(app.logo);
    const icon = trimmed(app.icon);
    const badge = trimmed(app.badge);
    const detail = trimmed(app.detail);
    const meta = trimmed(app.meta);
    const phone = this.phone;
    const description = trimmed(app.description);
    return html`<nph-card
      type="clickable"
      surface=${surface}
      density=${phone ? 'compact' : 'default'}
      heading=${trimmed(app.label)}
      heading-level=${String(Number(this.headingLevel) + 1)}
      href=${trimmed(app.href)}
      description=${description === '' ? nothing : description}
      description-lines=${phone && description !== '' ? String(NPH_APP_GRID_PHONE_DESCRIPTION_LINES) : nothing}
      icon=${logo === '' && isCoreName(icon) ? icon : nothing}
    >
      ${logo === '' ? nothing : html`<nph-image slot="leading" src=${logo} alt=""></nph-image>`}
      ${badge === '' ? nothing : html`<nph-badge slot="status" text=${badge} severity="secondary" emphasis="light"></nph-badge>`}
      ${!phone && detail !== '' ? html`<span>${detail}</span>` : nothing}
      ${!phone && meta !== '' ? html`<span slot="footer">${meta}</span>` : nothing}
    </nph-card>`;
  }
}
if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphAppGrid);
}
declare global {
  interface HTMLElementTagNameMap {
    'nph-app-grid': NphAppGrid;
  }
  interface HTMLElementEventMap {
    'nph-filter-clear': CustomEvent<undefined>;
  }
}
