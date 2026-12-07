/**
 * `nph-page-thumbnails` — the Page thumbnails block: a strip with the thumbnail of each page of a document,
 * beside or below the document viewer, so the person sees where they are and goes to another page.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:18`, documentation `2503:880`, annex
 * `2503:882`, component sets `1910:88` for the strip and `1910:29` for the item), recorded as text in the evidence of
 * the `figma-docs-accepted` gate of DSA-172, and the spec `fichas/blocos/page-thumbnails.md`. The block creates no
 * token and changes no piece. The decisions PT-PD1 to PT-PD9 follow their recommended and provisional behavior until
 * the code owner decides.
 * - `orientation`: `vertical` (default), a panel with the title `heading` beside the viewer, or `horizontal`, a row with
 *   no title below the viewer. Reflects, because the internal CSS selects the layout by it;
 * - `total` is the number of pages and `current` the page in view, both from 1. The page owns them: a change written
 *   from the viewer marks and scrolls to the new page and fires no event, so the two never loop (PT-PD7). With no page
 *   (`total` below 1) the block draws nothing;
 * - `images` holds the address of the image of each page, the first for page 1. The block gives it to the `nph-image`
 *   of a thumbnail only when the thumbnail is near the view (an `IntersectionObserver` with a margin of one length of
 *   the list on each side), so the browser loads only those images; a page with no address shows the empty
 *   `nph-image` (PT-PD3, PT-PD6, PT-PD7). Every item exists in the DOM: there is no virtualization (PT-PD3);
 * - each thumbnail is a native `<button>` with the `nph-image` of the page, size lg, with no `alt` and not interactive,
 *   so its host is `aria-hidden` and the focus belongs to the button (PT-PD5), and the page number below it. The
 *   current page carries `aria-current="page"` (PT-PD7). The strip is a `role="group"` named by `label`;
 * - Enter, Space or a click marks the thumbnail as current at once and fires `nph-thumbnail-change`
 *   (`{ page }`, bubbles, composed, not cancelable) once, only when the page changes. The arrows move the focus and
 *   never change the page (PT-PD7);
 * - the strip is one Tab stop. While the focus is outside it, the stop is the current thumbnail; while the focus is
 *   inside, the stop moves with the focus (roving `tabindex`); when the focus leaves, the stop goes back to the
 *   current page (PT-PD8). The vertical strip answers Up and Down only and the horizontal one Left and Right only,
 *   mirrored in right-to-left writing; Home and End go to the ends and the arrows wrap (PT-PD2);
 * - a change of `current` scrolls the list to the nearest position, never moves the focus and never scrolls the
 *   page (PT-PD8). In the vertical strip only the list scrolls, under the title (PT-PD9);
 * - `disabled` turns the whole strip to `state/disabled-opacity`: no item takes focus or click, and the current one
 *   keeps its mark. The item has no disabled state of its own (PT-PD4);
 * - the block draws no field marker over the page image (PT-PD1);
 * - texts: `heading`, `label` and `item-label` (a template with `{page}` and `{total}`), already localized by the
 *   product or, without them, by the `lang` nearest to the block (Portuguese, the default, English or Spanish, as
 *   `nph-carousel`);
 * - no slot, no `::part`, no form association;
 * - invalid input renders what it can and emits `console.error` or `console.warn` only in development, once while it
 *   lasts (rule of P21): an `orientation` outside the two values draws nothing; `total` that is not a whole number
 *   draws nothing; `current` outside `1..total` marks no page.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { hasCommandModifier, nextIndex } from '@iatec/nephos-behaviors/core';
import { isRTL } from '@iatec/nephos-behaviors/dom';
import '../../components/nph-image/nph-image';
import thumbnailsCss from './nph-page-thumbnails.css?inline';
const TAG = 'nph-page-thumbnails';
/** Internal marker, not API: present only when the input is valid and the strip has pages. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';
export const NPH_PAGE_THUMBNAILS_ORIENTATIONS = ['vertical', 'horizontal'] as const;
export type NphPageThumbnailsOrientation = (typeof NPH_PAGE_THUMBNAILS_ORIENTATIONS)[number];
/** Detail of `nph-thumbnail-change`: the page the person chose, from 1. */
export interface NphPageThumbnailsChangeDetail {
  page: number;
}
/* The default names are Portuguese and Spanish on purpose (P127): the spelling proof reads English only. */
/* cspell:disable */
/** The default texts, by language: the `lang` nearest to the block decides, as `nph-carousel` does. */
const NAMES = {
  pt: { heading: 'Páginas', label: 'Miniaturas das páginas', item: 'Página {page} de {total}' },
  en: { heading: 'Pages', label: 'Page thumbnails', item: 'Page {page} of {total}' },
  es: { heading: 'Páginas', label: 'Miniaturas de las páginas', item: 'Página {page} de {total}' },
} as const;
/* cspell:enable */
type NameKey = keyof (typeof NAMES)['en'];
/** The list is observed with this margin: one length of the list on each side (PT-PD7). */
const NEAR_MARGIN = '100% 100% 100% 100%';
/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devMessage(level: 'error' | 'warn', message: string): void {
  if (import.meta.env?.DEV) {
    console[level](`[${TAG}] ${message}`);
  }
}
function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}
function isOrientation(value: unknown): value is NphPageThumbnailsOrientation {
  return (NPH_PAGE_THUMBNAILS_ORIENTATIONS as readonly unknown[]).includes(value);
}
export class NphPageThumbnails extends LitElement {
  static override styles = unsafeCSS(thumbnailsCss);
  static override properties = {
    /* Reflected: the internal CSS selects the layout by it. */
    orientation: { type: String, reflect: true },
    total: { type: Number },
    current: { type: Number, reflect: true },
    images: { attribute: false },
    disabled: { type: Boolean, reflect: true },
    heading: { type: String },
    label: { type: String },
    itemLabel: { type: String, attribute: 'item-label' },
    /* Internal state, not API. */
    focusPage: { state: true },
    near: { state: true },
  };
  /** `vertical` (default), beside the viewer, or `horizontal`, below it. */
  declare orientation: NphPageThumbnailsOrientation;
  /** The number of pages in the document. */
  declare total: number;
  /** The page in view, from 1. */
  declare current: number;
  /** The address of the image of each page, the first for page 1. */
  declare images: readonly (string | null | undefined)[];
  /** The whole strip at `state/disabled-opacity`. */
  declare disabled: boolean;
  /** The title of the vertical strip, already localized. */
  declare heading: string | null;
  /** The name of the group, already localized. */
  declare label: string | null;
  /** The name of each thumbnail, a template with `{page}` and `{total}`, already localized. */
  declare itemLabel: string | null;
  /** The page whose thumbnail holds the focus or the roving Tab stop while the focus is inside. Not API. */
  declare focusPage: number | null;
  /** The pages whose thumbnail has been near the view: only they get an image address. Not API. */
  declare near: ReadonlySet<number>;
  private reported = new Set<string>();
  private observer: IntersectionObserver | undefined;
  constructor() {
    super();
    this.orientation = 'vertical';
    this.total = 0;
    this.current = 1;
    this.images = [];
    this.disabled = false;
    this.heading = null;
    this.label = null;
    this.itemLabel = null;
    this.focusPage = null;
    this.near = new Set();
  }
  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.observer?.disconnect();
    this.observer = undefined;
  }
  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) {
      this.observeItems();
    }
  }
  private report(level: 'error' | 'warn', key: string, message: string): void {
    if (this.reported.has(key)) return;
    this.reported.add(key);
    devMessage(level, message);
  }
  /** The pages of the strip: from 1 to `total`, or none when `total` is not a whole number of at least 1. */
  private get pages(): number {
    return Number.isInteger(this.total) && this.total >= 1 ? this.total : 0;
  }
  private get hasCurrent(): boolean {
    return Number.isInteger(this.current) && this.current >= 1 && this.current <= this.pages;
  }
  /* ----- texts ---------------------------------------------------------------------------------- */
  /** The language of the default texts: the `lang` nearest to the block, through shadow roots. */
  private language(): keyof typeof NAMES {
    let node: Element | null = this;
    while (node !== null) {
      const lang = trimmed(node.getAttribute('lang')).toLowerCase();
      if (lang !== '') {
        return /^es(-|_|$)/.test(lang) ? 'es' : /^en(-|_|$)/.test(lang) ? 'en' : 'pt';
      }
      const root: Node = node.getRootNode();
      node = node.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
    }
    return 'pt';
  }
  private nameOf(key: NameKey): string {
    const given: Record<NameKey, string | null> = { heading: this.heading, label: this.label, item: this.itemLabel };
    const own = trimmed(given[key]);
    return own !== '' ? own : NAMES[this.language()][key];
  }
  private itemName(page: number): string {
    return this.nameOf('item').replaceAll('{page}', String(page)).replaceAll('{total}', String(this.pages));
  }
  /* ----- validation ----------------------------------------------------------------------------- */
  protected override willUpdate(changed: PropertyValues<this>): void {
    this.reported.clear();
    let valid = true;
    if (!isOrientation(this.orientation)) {
      this.report('error', 'orientation', `"orientation" must be one of ${NPH_PAGE_THUMBNAILS_ORIENTATIONS.join(', ')}; got "${String(this.orientation)}". The block draws nothing.`);
      valid = false;
    }
    if (this.pages === 0) {
      if (!(Number.isInteger(this.total) && this.total >= 0)) {
        this.report('error', 'total', `"total" must be a whole number of pages from 1; got "${String(this.total)}". The block draws nothing.`);
      }
      valid = false;
    }
    if (valid && !this.hasCurrent) {
      this.report('warn', 'current', `"current" must be a page from 1 to ${this.pages}; got "${String(this.current)}". No thumbnail is marked.`);
    }
    if (!this.hasUpdated || changed.has('orientation') || changed.has('total')) {
      this.toggleAttribute(RENDERED_ATTRIBUTE, valid);
    }
    if (changed.has('total') || changed.has('orientation')) {
      this.focusPage = null;
    }
  }
  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has('total') || changed.has('orientation') || this.observer === undefined) {
      this.observeItems();
    }
    if ((changed.has('current') || changed.has('total')) && this.hasCurrent) {
      const page = this.current;
      this.reveal(page);
      /* The photos draw in their own update: once they have, the items have their height and the list is measured again. */
      requestAnimationFrame(() => {
        if (this.isConnected && this.current === page && this.focusPage === null) this.reveal(page);
      });
    }
  }
  /* ----- images near the view ------------------------------------------------------------------- */
  /** Watches every thumbnail: the ones that come near the list get the address of their image. */
  private observeItems(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    const list = this.renderRoot.querySelector<HTMLElement>('.list');
    if (list === null || typeof IntersectionObserver === 'undefined') return;
    this.observer = new IntersectionObserver(
      (entries) => {
        const added = entries.filter((entry) => entry.isIntersecting).map((entry) => Number((entry.target as HTMLElement).dataset['page']));
        const fresh = added.filter((page) => Number.isInteger(page) && !this.near.has(page));
        if (fresh.length > 0) {
          this.near = new Set([...this.near, ...fresh]);
        }
      },
      { root: list, rootMargin: NEAR_MARGIN },
    );
    for (const item of list.querySelectorAll<HTMLElement>('.item')) {
      this.observer.observe(item);
    }
  }
  private imageOf(page: number): string {
    if (!this.near.has(page)) return '';
    const images: unknown = this.images;
    const address = Array.isArray(images) ? images[page - 1] : undefined;
    return trimmed(address);
  }
  /* ----- scroll --------------------------------------------------------------------------------- */
  /** Scrolls the list just enough to show the thumbnail of `page`, with the room of its focus ring, and nothing else. */
  private reveal(page: number): void {
    const list = this.renderRoot.querySelector<HTMLElement>('.list');
    const item = this.buttonOf(page);
    if (list === null || item === null) return;
    const room = Number.parseFloat(getComputedStyle(item).scrollMargin) || 0;
    const box = list.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    if (rect.top - room < box.top) list.scrollTop -= box.top - (rect.top - room);
    else if (rect.bottom + room > box.bottom) list.scrollTop += rect.bottom + room - box.bottom;
    if (rect.left - room < box.left) list.scrollLeft -= box.left - (rect.left - room);
    else if (rect.right + room > box.right) list.scrollLeft += rect.right + room - box.right;
  }
  /* ----- interaction ---------------------------------------------------------------------------- */
  private buttonOf(page: number): HTMLButtonElement | null {
    return this.renderRoot.querySelector<HTMLButtonElement>(`.item[data-page="${page}"]`);
  }
  /** The thumbnail that holds the one Tab stop: the one with the focus, else the current page, else the first. */
  private get tabStop(): number {
    if (this.focusPage !== null) return this.focusPage;
    return this.hasCurrent ? this.current : 1;
  }
  private readonly onFocusin = (event: FocusEvent): void => {
    const page = Number((event.target as HTMLElement | null)?.closest<HTMLElement>('.item')?.dataset['page']);
    if (Number.isInteger(page)) this.focusPage = page;
  };
  private readonly onFocusout = (event: FocusEvent): void => {
    const to = event.relatedTarget;
    if (to instanceof Node && this.renderRoot.contains(to)) return;
    this.focusPage = null;
  };
  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || hasCommandModifier(event)) return;
    const from = Number((event.target as HTMLElement | null)?.closest<HTMLElement>('.item')?.dataset['page']);
    if (!Number.isInteger(from)) return;
    const target = nextIndex(this.pages, from - 1, event, { orientation: this.orientation, rtl: isRTL(this) });
    if (target === undefined) return;
    event.preventDefault();
    if (target < 0) return;
    this.focusPage = target + 1;
    const button = this.buttonOf(target + 1);
    button?.focus();
    if (button !== null) this.reveal(target + 1);
  };
  private choose(page: number): void {
    if (this.disabled || page === this.current) return;
    this.current = page;
    this.dispatchEvent(
      new CustomEvent<NphPageThumbnailsChangeDetail>('nph-thumbnail-change', { bubbles: true, composed: true, detail: { page } }),
    );
  }
  /* ----- render --------------------------------------------------------------------------------- */
  private renderItem(page: number, stop: number): TemplateResult {
    const current = this.hasCurrent && page === this.current;
    return html`<button
      type="button"
      class="item"
      data-page=${page}
      tabindex=${page === stop ? 0 : -1}
      aria-label=${this.itemName(page)}
      aria-current=${current ? 'page' : nothing}
      ?disabled=${this.disabled}
      @click=${() => this.choose(page)}
    >
      <nph-image size="lg" src=${this.imageOf(page)}></nph-image>
      <span class="number">${page}</span>
    </button>`;
  }
  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE) || this.pages === 0 || !isOrientation(this.orientation)) return nothing;
    const stop = this.tabStop;
    const vertical = this.orientation === 'vertical';
    return html`<div class="panel">
      ${vertical ? html`<div class="title">${this.nameOf('heading')}</div>` : nothing}
      <div
        class="list"
        role="group"
        aria-label=${this.nameOf('label')}
        @keydown=${this.onKeydown}
        @focusin=${this.onFocusin}
        @focusout=${this.onFocusout}
      >
        ${Array.from({ length: this.pages }, (_unused, index) => this.renderItem(index + 1, stop))}
      </div>
    </div>`;
  }
}
if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphPageThumbnails);
}
declare global {
  interface HTMLElementTagNameMap {
    'nph-page-thumbnails': NphPageThumbnails;
  }
  interface HTMLElementEventMap {
    'nph-thumbnail-change': CustomEvent<NphPageThumbnailsChangeDetail>;
  }
}
