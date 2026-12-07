/**
 * `nph-document-viewer` — the Document viewer block: a frame that shows the pages of a PDF document, with a bar at the
 * top (file name, page counter with Previous and Next, zoom, Download PDF) and the sheet area that scrolls below it.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `1504:94843`, documentation `2551:3468`, annex
 * `2551:3470`, COMPONENT_SETs `1935:416`, `1934:116` and `1936:785`), recorded as text in the evidence of the
 * `figma-docs-accepted` gate of DSA-174, and the spec `fichas/blocos/document-viewer.md`. The block creates no token
 * and changes no piece, and it brings no PDF engine: the product draws each page with its own engine (such as PDF.js)
 * into the slot `page-N` of the sheet. The decisions DP-DV1 to DP-DV12 follow their recommended and provisional
 * behavior until the code owner decides.
 * - `mode` (the Figma `modo`): `sign` (default), `setup` or `reading` (no file name, no box that operates); `navigation`
 *   (`navegação`): `continuous` (default) scroll or `single` page. Both reflect, because the internal CSS selects by them;
 * - `state`: `ready` (default), `loading`, `error`, `empty` or `no-permission`; `loading-shape`: `known` (a block
 *   skeleton on the sheet, default) or `unknown` (an `nph-spinner` md with the waiting text). The area carries
 *   `aria-busy` while loading and the waiting text is said in a status region (DP-DV11);
 * - `file-name`, `total` (the number of pages), `current` (the page in view, from 1), `zoom` (a percent, 100 by default),
 *   `fit` (`width`, `page` or empty: which fit is on, so the menu checks it and the value button shows the percent),
 *   `page-width` and `page-height` (the size of one page at 100%, in CSS pixels, 612 by 792 by default);
 * - `fields` (property only): the boxes over the pages, `{ id, page, x, y, width, height, state, stateText, name, label?,
 *   avatar? }`, the position and size in percent of the page; `state` is `to-sign`, `placed`, `selected`, `signed`,
 *   `missing` or `read-only`; every text already localized. A box that operates (to sign, placed, selected, missing) is a
 *   native button named `label` (default `stateText name`, so the name holds the visible words, WCAG 2.5.3; the product may
 *   add the type after them, such as `A assinar Ellen, Assinatura`); signed and read-only boxes take no focus and no click; the
 *   missing one carries the `Obrigatório` tag, reached through `aria-describedby` (DP-DV7). `avatar`, when present, draws
 *   an `nph-avatar` md beside the box. Reading mode draws no box;
 * - `texts` (property only): the texts of the block, already localized by the product or, for what is missing, by the
 *   `lang` nearest to the block (Portuguese, the default, English or Spanish, as `nph-carousel`);
 * - the sheet is light in both themes (DP-DV1): it carries `data-nph-color-scheme="light"`, and so do its boxes. The 4-4
 *   dash of the boxes to sign and missing is drawn in SVG, the one means that sets the lengths (DP-DV2);
 * - the bar is a toolbar (`role="toolbar"`) with one Tab stop by a roving `tabindex` on the buttons, left and right with
 *   wrap (mirrored in right-to-left writing), Home and End; a disabled button at a limit is skipped and, when it had the
 *   focus, the focus goes to its pair or, failing that, to the next active button or the previous one, never to the body
 *   (DP-DV8). In reading mode the bar has one button and is not a toolbar. On a narrow frame (under 48rem, measured in
 *   the frame) the counter leaves the bar and Download PDF and the zoom go whole to More (DP-DV16);
 * - Previous, Next, minus and plus move through the values of the zoom menu, 50, 75, 100, 125, 150, 200 and 400%, and
 *   through the pages; at the limits the button is disabled. The counter, `Página X de Y`, is text; it is announced, like
 *   the zoom, in a polite status region, only once the page stops changing, without moving the focus (DP-DV10);
 * - the sheet area is one Tab stop right after the bar (`tabindex="0"`), so the arrows and Page Up and Page Down scroll
 *   the document natively (DP-DV9); each sheet is a `role="region"` named `Página N de Y`;
 * - events, all bubbling and composed, each fired only for an action of the person (P119): `nph-viewer-page-change`
 *   (`{ page, source }`, `source` is `button` or `scroll`, once the scroll stops), `nph-viewer-zoom-change`
 *   (`{ zoom, fit }`), `nph-viewer-download`, `nph-viewer-field-activate` (`{ id }`) and `nph-viewer-field-drop`
 *   (`{ type, person, page, x, y }`, the palette field dropped on a sheet, `x` and `y` in percent of that page, DP-DV6).
 *   The error actions come through the `nph-action` of the `nph-notification`. A change of `current`, `zoom` or `fit`
 *   written by the page fires nothing;
 * - `pointToPage(clientX, clientY)` turns a point of the window into `{ page, x, y }` in percent of the sheet under it, or
 *   `null`, for a palette that drags with pointer events (DP-DV6);
 * - while a field of the palette is dragged over a sheet, it draws a dashed box where the field will land, in
 *   `color/primary-border` over `color/primary-surface` (DP-DV13);
 * - the block opens no layer of its own, does not trap the focus, and animates nothing.
 *
 * Invalid input renders what it can and emits `console.error` or `console.warn` only in development, once while it
 * lasts (rule of P21): a `mode`, `navigation`, `state`, `loading-shape` or `fit` outside its list draws nothing for
 * `mode`, `navigation` and `state` and is ignored for the others; `total` that is not a whole number from 0 draws no
 * sheet; a field with a missing id, an unknown state or a page outside `1..total` is skipped.
 */
import { LitElement, html, nothing, svg, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { hasCommandModifier, nextIndex } from '@iatec/nephos-behaviors/core';
import { isRTL } from '@iatec/nephos-behaviors/dom';
import '../../components/nph-avatar/nph-avatar';
import '../../components/nph-button/nph-button';
import '../../components/nph-dropdown-menu/nph-dropdown-menu';
import '../../components/nph-empty/nph-empty';
import '../../components/nph-icon/nph-icon';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-skeleton/nph-skeleton';
import '../../components/nph-spinner/nph-spinner';
import type { NphDropdownMenuEntry } from '../../components/nph-dropdown-menu/nph-dropdown-menu';
import viewerCss from './nph-document-viewer.css?inline';
import { LIGHT_SHEET_CSS } from './nph-document-viewer.scheme';

const TAG = 'nph-document-viewer';

/** Internal marker, not API: present only when the input is valid. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

/** The type the palette drag carries (the Draggable item palette block). */
const FIELD_DRAG_TYPE = 'application/x-nph-field';

export const NPH_DOCUMENT_VIEWER_MODES = ['sign', 'setup', 'reading'] as const;
export type NphDocumentViewerMode = (typeof NPH_DOCUMENT_VIEWER_MODES)[number];
export const NPH_DOCUMENT_VIEWER_NAVIGATION = ['continuous', 'single'] as const;
export type NphDocumentViewerNavigation = (typeof NPH_DOCUMENT_VIEWER_NAVIGATION)[number];
export const NPH_DOCUMENT_VIEWER_STATES = ['ready', 'loading', 'error', 'empty', 'no-permission'] as const;
export type NphDocumentViewerState = (typeof NPH_DOCUMENT_VIEWER_STATES)[number];
export const NPH_DOCUMENT_VIEWER_LOADING_SHAPES = ['known', 'unknown'] as const;
export type NphDocumentViewerLoadingShape = (typeof NPH_DOCUMENT_VIEWER_LOADING_SHAPES)[number];
export const NPH_DOCUMENT_VIEWER_FITS = ['width', 'page'] as const;
export type NphDocumentViewerFit = (typeof NPH_DOCUMENT_VIEWER_FITS)[number];
export const NPH_DOCUMENT_VIEWER_FIELD_STATES = ['to-sign', 'placed', 'selected', 'signed', 'missing', 'read-only'] as const;
export type NphDocumentViewerFieldState = (typeof NPH_DOCUMENT_VIEWER_FIELD_STATES)[number];

/** The values of the zoom menu, in percent (DP-DV8): the steps of minus and plus. */
export const NPH_DOCUMENT_VIEWER_ZOOMS = [50, 75, 100, 125, 150, 200, 400] as const;

/** A box over a page. The position and the size are in percent of the page. */
export interface NphDocumentViewerField {
  id: string;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
  state: NphDocumentViewerFieldState;
  /** The state in words, already localized, such as `a assinar`. */
  stateText: string;
  /** The person, already localized, shown in the box. */
  name: string;
  /** The accessible name of a box that operates, already joined: type, person and state. */
  label?: string;
  /** The photo of the `nph-avatar` md beside the box; an empty string draws the person icon. */
  avatar?: string;
}

/** The texts of the block, already localized. */
export interface NphDocumentViewerTexts {
  region: string;
  toolbar: string;
  previous: string;
  next: string;
  zoomOut: string;
  zoomIn: string;
  zoom: string;
  fitWidth: string;
  fitPage: string;
  download: string;
  more: string;
  page: string;
  zoomStatus: string;
  loading: string;
  errorHeading: string;
  errorText: string;
  retry: string;
  emptyHeading: string;
  emptyText: string;
  noPermissionHeading: string;
  noPermissionText: string;
  required: string;
}

export interface NphDocumentViewerPageChangeDetail {
  page: number;
  source: 'button' | 'scroll';
}
export interface NphDocumentViewerZoomChangeDetail {
  zoom: number;
  fit: NphDocumentViewerFit | '';
}
export interface NphDocumentViewerFieldActivateDetail {
  id: string;
}
export interface NphDocumentViewerFieldDropDetail {
  type: string;
  person: string;
  page: number;
  x: number;
  y: number;
}
export interface NphDocumentViewerPoint {
  page: number;
  x: number;
  y: number;
}

/* The default texts are Portuguese and Spanish on purpose (P127): the spelling proof reads English only. */
/* cspell:disable */
const NAMES: Record<'pt' | 'en' | 'es', NphDocumentViewerTexts> = {
  pt: {
    region: 'Documento: {file}',
    toolbar: 'Barra do documento',
    previous: 'Página anterior',
    next: 'Próxima página',
    zoomOut: 'Diminuir o zoom',
    zoomIn: 'Aumentar o zoom',
    zoom: 'Zoom',
    fitWidth: 'Ajustar à largura',
    fitPage: 'Ajustar à página',
    download: 'Baixar PDF',
    more: 'Mais',
    page: 'Página {page} de {total}',
    zoomStatus: 'Zoom {zoom}%',
    loading: 'Carregando o documento',
    errorHeading: 'Não foi possível abrir o documento',
    errorText: 'Tente de novo ou baixe o PDF.',
    retry: 'Tentar de novo',
    emptyHeading: 'Documento sem páginas',
    emptyText: 'O documento não tem páginas para mostrar.',
    noPermissionHeading: 'Sem permissão para ver o documento',
    noPermissionText: 'Peça acesso a quem enviou o documento.',
    required: 'Obrigatório',
  },
  en: {
    region: 'Document: {file}',
    toolbar: 'Document toolbar',
    previous: 'Previous page',
    next: 'Next page',
    zoomOut: 'Zoom out',
    zoomIn: 'Zoom in',
    zoom: 'Zoom',
    fitWidth: 'Fit width',
    fitPage: 'Fit page',
    download: 'Download PDF',
    more: 'More',
    page: 'Page {page} of {total}',
    zoomStatus: 'Zoom {zoom}%',
    loading: 'Loading the document',
    errorHeading: 'The document could not be opened',
    errorText: 'Try again or download the PDF.',
    retry: 'Try again',
    emptyHeading: 'Document with no pages',
    emptyText: 'The document has no pages to show.',
    noPermissionHeading: 'No permission to see the document',
    noPermissionText: 'Ask for access from whoever sent the document.',
    required: 'Required',
  },
  es: {
    region: 'Documento: {file}',
    toolbar: 'Barra del documento',
    previous: 'Página anterior',
    next: 'Página siguiente',
    zoomOut: 'Reducir el zoom',
    zoomIn: 'Aumentar el zoom',
    zoom: 'Zoom',
    fitWidth: 'Ajustar al ancho',
    fitPage: 'Ajustar a la página',
    download: 'Descargar PDF',
    more: 'Más',
    page: 'Página {page} de {total}',
    zoomStatus: 'Zoom {zoom}%',
    loading: 'Cargando el documento',
    errorHeading: 'No se pudo abrir el documento',
    errorText: 'Intente de nuevo o descargue el PDF.',
    retry: 'Intentar de nuevo',
    emptyHeading: 'Documento sin páginas',
    emptyText: 'El documento no tiene páginas para mostrar.',
    noPermissionHeading: 'Sin permiso para ver el documento',
    noPermissionText: 'Pida acceso a quien envió el documento.',
    required: 'Obligatorio',
  },
};
/* cspell:enable */

/** The smallest target of WCAG 2.5.8, in CSS pixels: a box below it grows its click area outside the drawing. */
const MIN_TARGET = 24;
/** The dash of the boxes to sign and missing: 4 on, 4 off, with no token in v1 (DP-DV2). */
const DASH = '4 4';
/** The drop preview of a field dragged from the palette, in percent of the page (DP-DV13). */
const DROP_PREVIEW = { width: 24, height: 8 } as const;
/** The scroll has to rest this long before the page counts as changed (milliseconds). */
const SCROLL_SETTLE_MS = 150;
/** The size of one page at 100%, in CSS pixels, when the page gives none: US Letter at 72 per inch. */
const DEFAULT_PAGE = { width: 612, height: 792 } as const;

/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devMessage(level: 'error' | 'warn', message: string): void {
  if (import.meta.env?.DEV) {
    console[level](`[${TAG}] ${message}`);
  }
}

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function oneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value);
}

function positive(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : fallback;
}

/** The ids of the bar buttons, in the order of the bar. */
type ButtonKey = 'previous' | 'next' | 'zoom-out' | 'zoom-value' | 'zoom-in' | 'download' | 'more';
/** The pair of a button: where the focus goes when a limit disables it (DP-DV8). */
const PAIR: Partial<Record<ButtonKey, ButtonKey>> = { previous: 'next', next: 'previous', 'zoom-out': 'zoom-in', 'zoom-in': 'zoom-out' };

export class NphDocumentViewer extends LitElement {
  static override styles = [unsafeCSS(viewerCss), unsafeCSS(LIGHT_SHEET_CSS)];

  static override properties = {
    mode: { type: String, reflect: true },
    navigation: { type: String, reflect: true },
    state: { type: String, reflect: true },
    loadingShape: { type: String, attribute: 'loading-shape' },
    fileName: { type: String, attribute: 'file-name' },
    total: { type: Number },
    current: { type: Number, reflect: true },
    zoom: { type: Number, reflect: true },
    fit: { type: String, reflect: true },
    pageWidth: { type: Number, attribute: 'page-width' },
    pageHeight: { type: Number, attribute: 'page-height' },
    fields: { attribute: false },
    texts: { attribute: false },
    /* Internal state, not API. */
    announcement: { state: true },
    areaSize: { state: true },
    dropPoint: { state: true },
  };

  declare mode: NphDocumentViewerMode;
  declare navigation: NphDocumentViewerNavigation;
  declare state: NphDocumentViewerState;
  declare loadingShape: NphDocumentViewerLoadingShape;
  declare fileName: string;
  declare total: number;
  declare current: number;
  declare zoom: number;
  declare fit: NphDocumentViewerFit | '';
  declare pageWidth: number;
  declare pageHeight: number;
  declare fields: readonly NphDocumentViewerField[];
  declare texts: Partial<NphDocumentViewerTexts> | null;
  /** What the status region says. Not API. */
  declare announcement: string;
  /** The size of the sheet area, to fit the page. Not API. */
  declare areaSize: { width: number; height: number };
  /** The place a palette field would land, while it is dragged over a sheet. Not API. */
  declare dropPoint: { page: number; x: number; y: number } | null;

  private reported = new Set<string>();
  private barStop: ButtonKey | null = null;
  private barFocus: ButtonKey | null = null;
  private resizeObserver: ResizeObserver | undefined;
  private scrollTimer: ReturnType<typeof setTimeout> | undefined;
  private lastScrolledPage = 0;
  private focusWasInState = false;

  constructor() {
    super();
    this.mode = 'sign';
    this.navigation = 'continuous';
    this.state = 'ready';
    this.loadingShape = 'known';
    this.fileName = '';
    this.total = 0;
    this.current = 1;
    this.zoom = 100;
    this.fit = '';
    this.pageWidth = DEFAULT_PAGE.width;
    this.pageHeight = DEFAULT_PAGE.height;
    this.fields = [];
    this.texts = null;
    this.announcement = '';
    this.areaSize = { width: 0, height: 0 };
    this.dropPoint = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this.observeArea();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    clearTimeout(this.scrollTimer);
  }

  private report(level: 'error' | 'warn', key: string, message: string): void {
    if (this.reported.has(key)) return;
    this.reported.add(key);
    devMessage(level, message);
  }

  /* ----- texts ---------------------------------------------------------------------------------- */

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

  private text(key: keyof NphDocumentViewerTexts): string {
    const own = trimmed(this.texts?.[key]);
    return own !== '' ? own : NAMES[this.language()][key];
  }

  private pageText(page: number): string {
    return this.text('page').replaceAll('{page}', String(page)).replaceAll('{total}', String(this.pages));
  }

  /* ----- validation ----------------------------------------------------------------------------- */

  private get pages(): number {
    return Number.isInteger(this.total) && this.total >= 0 ? this.total : 0;
  }

  private get page(): number {
    return Number.isInteger(this.current) && this.current >= 1 && this.current <= Math.max(this.pages, 1) ? this.current : 1;
  }

  private get reading(): boolean {
    return this.mode === 'reading';
  }

  private get ready(): boolean {
    return this.state === 'ready' && this.pages > 0;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    this.reported.clear();
    let valid = true;
    if (!oneOf(NPH_DOCUMENT_VIEWER_MODES, this.mode)) {
      this.report('error', 'mode', `"mode" must be one of ${NPH_DOCUMENT_VIEWER_MODES.join(', ')}; got "${String(this.mode)}". The block draws nothing.`);
      valid = false;
    }
    if (!oneOf(NPH_DOCUMENT_VIEWER_NAVIGATION, this.navigation)) {
      this.report('error', 'navigation', `"navigation" must be one of ${NPH_DOCUMENT_VIEWER_NAVIGATION.join(', ')}; got "${String(this.navigation)}". The block draws nothing.`);
      valid = false;
    }
    if (!oneOf(NPH_DOCUMENT_VIEWER_STATES, this.state)) {
      this.report('error', 'state', `"state" must be one of ${NPH_DOCUMENT_VIEWER_STATES.join(', ')}; got "${String(this.state)}". The block draws nothing.`);
      valid = false;
    }
    if (this.fit !== '' && !oneOf(NPH_DOCUMENT_VIEWER_FITS, this.fit)) {
      this.report('warn', 'fit', `"fit" must be width, page or empty; got "${String(this.fit)}". It is ignored.`);
    }
    if (!(Number.isInteger(this.total) && this.total >= 0)) {
      this.report('error', 'total', `"total" must be a whole number of pages from 0; got "${String(this.total)}". The block draws no sheet.`);
    }
    if (changed.has('state') || changed.has('mode')) {
      const active = this.shadowRoot?.activeElement ?? null;
      this.focusWasInState = active !== null && active.closest('.state-content') !== null;
    }
    if (!this.hasUpdated || changed.has('mode') || changed.has('navigation') || changed.has('state')) {
      this.toggleAttribute(RENDERED_ATTRIBUTE, valid);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (this.resizeObserver === undefined || changed.has('state')) this.observeArea();
    if (changed.has('current') && this.hasUpdated && this.navigation === 'continuous') {
      const external = changed.get('current') !== undefined && this.page !== this.lastScrolledPage;
      if (external) this.scrollToPage(this.page);
    }
    if (this.focusWasInState && (changed.has('state') || changed.has('mode'))) {
      this.focusWasInState = false;
      if (this.shadowRoot?.activeElement === null) this.area()?.focus({ preventScroll: true });
    }
    this.recoverBarFocus();
    this.syncStops();
  }

  /* ----- measures ------------------------------------------------------------------------------- */

  private area(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>('.area');
  }

  private observeArea(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    const area = this.area();
    if (area === null || typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => this.measureArea());
    this.resizeObserver.observe(area);
    this.measureArea();
  }

  private measureArea(): void {
    const area = this.area();
    if (area === null) return;
    const style = getComputedStyle(area);
    const padX = Number.parseFloat(style.paddingInlineStart) + Number.parseFloat(style.paddingInlineEnd);
    const padY = Number.parseFloat(style.paddingBlockStart) + Number.parseFloat(style.paddingBlockEnd);
    const width = Math.max(0, area.clientWidth - padX);
    const height = Math.max(0, area.clientHeight - padY);
    if (width !== this.areaSize.width || height !== this.areaSize.height) this.areaSize = { width, height };
    this.syncStops();
  }

  private get sheetWidth(): number {
    return positive(this.pageWidth, DEFAULT_PAGE.width);
  }

  private get sheetHeight(): number {
    return positive(this.pageHeight, DEFAULT_PAGE.height);
  }

  /** The scale of the sheet: the zoom, or the one that fits the width or the page of the area. */
  private get scale(): number {
    if (this.fit === 'width' && this.areaSize.width > 0) return this.areaSize.width / this.sheetWidth;
    if (this.fit === 'page' && this.areaSize.width > 0 && this.areaSize.height > 0) {
      return Math.min(this.areaSize.width / this.sheetWidth, this.areaSize.height / this.sheetHeight);
    }
    return positive(this.zoom, 100) / 100;
  }

  /** The percent the value button shows. */
  private get percent(): number {
    return Math.round(this.scale * 100);
  }

  /* ----- scroll and page ------------------------------------------------------------------------ */

  private sheetOf(page: number): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`.sheet[data-page="${page}"]`);
  }

  private scrollToPage(page: number): void {
    const area = this.area();
    const sheet = this.sheetOf(page);
    if (area === null || sheet === null) return;
    const offset = sheet.getBoundingClientRect().top - area.getBoundingClientRect().top;
    area.scrollTop += offset - Number.parseFloat(getComputedStyle(area).paddingBlockStart);
  }

  private readonly onScroll = (): void => {
    if (this.navigation !== 'continuous' || !this.ready) return;
    clearTimeout(this.scrollTimer);
    this.scrollTimer = setTimeout(() => {
      const area = this.area();
      if (area === null) return;
      const box = area.getBoundingClientRect();
      const line = box.top + box.height / 3;
      let found = 1;
      for (const sheet of area.querySelectorAll<HTMLElement>('.sheet')) {
        if (sheet.getBoundingClientRect().bottom > line) {
          found = Number(sheet.dataset['page']);
          break;
        }
        found = Number(sheet.dataset['page']);
      }
      if (found === this.page) return;
      this.lastScrolledPage = found;
      this.current = found;
      this.fire<NphDocumentViewerPageChangeDetail>('nph-viewer-page-change', { page: found, source: 'scroll' });
      this.announcement = this.pageText(found);
    }, SCROLL_SETTLE_MS);
  };

  private goToPage(page: number): void {
    const target = Math.min(Math.max(page, 1), this.pages);
    if (target === this.page) return;
    this.lastScrolledPage = target;
    this.current = target;
    this.fire<NphDocumentViewerPageChangeDetail>('nph-viewer-page-change', { page: target, source: 'button' });
    this.announcement = this.pageText(target);
    if (this.navigation === 'continuous') {
      void this.updateComplete.then(() => this.scrollToPage(target));
    }
  }

  private fire<T>(name: string, detail?: T): void {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, ...(detail === undefined ? {} : { detail }) }));
  }

  /* ----- zoom ----------------------------------------------------------------------------------- */

  private stepZoom(direction: 1 | -1): void {
    const now = this.percent;
    const list = NPH_DOCUMENT_VIEWER_ZOOMS;
    const next = direction === 1 ? list.find((value) => value > now) : [...list].reverse().find((value) => value < now);
    if (next === undefined) return;
    this.setZoom(next, '');
    this.announcement = this.text('zoomStatus').replaceAll('{zoom}', String(next));
  }

  private setZoom(zoom: number, fit: NphDocumentViewerFit | ''): void {
    this.zoom = zoom;
    this.fit = fit;
    this.fire<NphDocumentViewerZoomChangeDetail>('nph-viewer-zoom-change', { zoom: fit === '' ? zoom : Math.round(this.scale * 100), fit });
  }

  private get canZoomOut(): boolean {
    return this.percent > NPH_DOCUMENT_VIEWER_ZOOMS[0];
  }

  private get canZoomIn(): boolean {
    return this.percent < (NPH_DOCUMENT_VIEWER_ZOOMS[NPH_DOCUMENT_VIEWER_ZOOMS.length - 1] ?? 400);
  }

  private zoomEntries(): NphDropdownMenuEntry[] {
    return [
      ...NPH_DOCUMENT_VIEWER_ZOOMS.map((value) => ({
        value: `zoom:${value}`,
        text: `${value}%`,
        selection: 'single' as const,
        checked: this.fit === '' && this.percent === value,
      })),
      { type: 'separator' as const },
      { value: 'fit:width', text: this.text('fitWidth'), selection: 'single' as const, checked: this.fit === 'width' },
      { value: 'fit:page', text: this.text('fitPage'), selection: 'single' as const, checked: this.fit === 'page' },
    ];
  }

  private moreEntries(): NphDropdownMenuEntry[] {
    return [
      { value: 'download', text: this.text('download'), icon: 'download' },
      { type: 'separator' },
      { type: 'label', text: this.text('zoom') },
      ...this.zoomEntries(),
    ];
  }

  private readonly onMenuSelect = (event: Event): void => {
    const value = String((event as CustomEvent<{ value: string }>).detail.value);
    if (value === 'download') {
      this.fire('nph-viewer-download');
    } else if (value.startsWith('zoom:')) {
      this.setZoom(Number(value.slice(5)), '');
    } else if (value === 'fit:width' || value === 'fit:page') {
      this.setZoom(this.zoom, value === 'fit:width' ? 'width' : 'page');
    }
  };

  /* ----- the bar: one Tab stop, arrows, and the focus at a limit -------------------------------- */

  private buttonOf(key: ButtonKey): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(`.bar [data-key="${key}"]`);
  }

  /** The buttons the person can reach now, in the order of the bar: drawn and not disabled. */
  private reachable(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('.bar [data-key]')].filter(
      (button) => !button.hasAttribute('disabled') && button.checkVisibility(),
    );
  }

  private keyOf(target: EventTarget | null): ButtonKey | null {
    const button = target instanceof Element ? target.closest<HTMLElement>('[data-key]') : null;
    return (button?.dataset['key'] as ButtonKey | undefined) ?? null;
  }

  private readonly onBarFocusin = (event: FocusEvent): void => {
    const key = this.keyOf(event.target);
    if (key === null) return;
    this.barFocus = key;
    this.barStop = key;
    this.syncStops();
  };

  private readonly onBarFocusout = (event: FocusEvent): void => {
    const to = event.relatedTarget;
    if (to instanceof Node && this.renderRoot.contains(to) && this.keyOf(to) !== null) return;
    if (to instanceof Node) this.barFocus = null;
  };

  private readonly onBarKeydown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || hasCommandModifier(event)) return;
    const from = this.keyOf(event.target);
    if (from === null || this.reading) return;
    const list = this.reachable();
    const position = list.findIndex((button) => button.dataset['key'] === from);
    if (position === -1) return;
    const target = nextIndex(list.length, position, event, { rtl: isRTL(this) });
    if (target === undefined) return;
    event.preventDefault();
    const next = list[target];
    if (next === undefined) return;
    next.focus();
  };

  /**
   * A button at a limit became disabled while it held the focus: the focus goes to its pair, else to the next active
   * button of the bar, else to the previous one, and never falls to the body (DP-DV8).
   */
  private recoverBarFocus(): void {
    const key = this.barFocus;
    if (key === null || this.reading) return;
    const button = this.buttonOf(key);
    if (button !== null && !button.hasAttribute('disabled') && button.checkVisibility()) return;
    /* A focused button that becomes disabled may keep the focus, or lose it: both are recovered. */
    const active = this.shadowRoot?.activeElement ?? null;
    if (active !== null && active.closest('[data-key]') !== button) return;
    const pair = PAIR[key];
    const list = this.reachable();
    const paired = pair === undefined ? undefined : list.find((candidate) => candidate.dataset['key'] === pair);
    const all = [...this.renderRoot.querySelectorAll<HTMLElement>('.bar [data-key]')];
    const index = all.findIndex((candidate) => candidate.dataset['key'] === key);
    const after = all.slice(index + 1).find((candidate) => list.includes(candidate));
    const before = all.slice(0, Math.max(index, 0)).reverse().find((candidate) => list.includes(candidate));
    const target = paired ?? after ?? before;
    if (target === undefined) return;
    this.barFocus = (target.dataset['key'] as ButtonKey | undefined) ?? null;
    this.barStop = this.barFocus;
    void (target as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete?.then(() => target.focus());
    target.focus();
  }

  /** The one Tab stop of the bar: the last button used, else the first one the person can reach. The others take `-1`. */
  private syncStops(): void {
    if (this.reading || !this.ready) return;
    const list = this.reachable();
    const stop = list.find((button) => button.dataset['key'] === this.barStop) ?? list[0];
    for (const button of this.renderRoot.querySelectorAll<HTMLElement>('.bar [data-key]')) {
      if (button === stop) button.removeAttribute('tabindex');
      else button.setAttribute('tabindex', '-1');
    }
  }

  /* ----- boxes ---------------------------------------------------------------------------------- */

  private get drawnFields(): NphDocumentViewerField[] {
    const fields: unknown = this.fields;
    if (!Array.isArray(fields) || this.reading) return [];
    const seen = new Set<string>();
    const kept: NphDocumentViewerField[] = [];
    for (const raw of fields as unknown[]) {
      const field = raw as Partial<NphDocumentViewerField> | null;
      const id = trimmed(field?.id);
      if (field === null || typeof field !== 'object' || id === '') {
        this.report('warn', 'field-id', 'a field needs an "id". It is skipped.');
        continue;
      }
      if (seen.has(id)) {
        this.report('warn', `field-dup-${id}`, `the field id "${id}" is used twice. The first one is kept.`);
        continue;
      }
      if (!oneOf(NPH_DOCUMENT_VIEWER_FIELD_STATES, field.state)) {
        this.report('warn', `field-state-${id}`, `field "${id}" has the state "${String(field.state)}". It is skipped.`);
        continue;
      }
      const page = field.page;
      if (typeof page !== 'number' || !Number.isInteger(page) || page < 1 || page > this.pages) {
        this.report('warn', `field-page-${id}`, `field "${id}" is on page "${String(page)}", outside 1 to ${this.pages}. It is skipped.`);
        continue;
      }
      seen.add(id);
      kept.push(field as NphDocumentViewerField);
    }
    return kept;
  }

  private readonly onFieldClick = (event: MouseEvent): void => {
    const box = event.target instanceof Element ? event.target.closest<HTMLElement>('.box[data-id]') : null;
    const id = box?.dataset['id'];
    if (id !== undefined) this.fire<NphDocumentViewerFieldActivateDetail>('nph-viewer-field-activate', { id });
  };

  private renderField(field: NphDocumentViewerField): TemplateResult {
    const operates = field.state !== 'signed' && field.state !== 'read-only';
    const dashed = field.state === 'to-sign' || field.state === 'missing';
    const scale = this.scale;
    const boxWidth = (field.width / 100) * this.sheetWidth * scale;
    const boxHeight = (field.height / 100) * this.sheetHeight * scale;
    const growX = Math.max(0, (MIN_TARGET - boxWidth) / 2);
    const growY = Math.max(0, (MIN_TARGET - boxHeight) / 2);
    /* The name starts with the words the box shows, so it holds the visible text (WCAG 2.5.3, label in name). */
    const name = trimmed(field.label) !== '' ? trimmed(field.label) : `${trimmed(field.stateText)} ${trimmed(field.name)}`;
    const content = html`${dashed
        ? svg`<svg class="dash" aria-hidden="true"><rect class="dash-line" stroke-dasharray=${DASH}></rect></svg>`
        : nothing}
      ${field.state === 'signed' ? html`<nph-icon class="check" name="check" variant="solid" size="sm"></nph-icon>` : nothing}
      <span class="texts"><span class="box-state">${field.stateText}</span> <span class="box-name">${field.name}</span></span>`;
    const requiredId = `required-${field.id}`;
    const style = `inset-inline-start: ${field.x}%; inset-block-start: ${field.y}%; inline-size: ${field.width}%; block-size: ${field.height}%; --_grow-x: ${growX}px; --_grow-y: ${growY}px;`;
    return html`<div class="field" data-field-state=${field.state} style=${style}>
      ${field.avatar === undefined ? nothing : html`<nph-avatar class="avatar" size="md" src=${field.avatar}></nph-avatar>`}
      ${operates
        ? html`<button
            type="button"
            class="box"
            data-id=${field.id}
            data-state=${field.state}
            aria-label=${name}
            aria-describedby=${field.state === 'missing' ? requiredId : nothing}
            @click=${this.onFieldClick}
          >
            ${content}
          </button>`
        : html`<div class="box" data-id=${field.id} data-state=${field.state}>${content}</div>`}
      ${field.state === 'missing'
        ? html`<span class="required" id=${requiredId}
            ><nph-icon name="triangle-exclamation" variant="solid" size="sm"></nph-icon>${this.text('required')}</span
          >`
        : nothing}
    </div>`;
  }

  /* ----- drop of a palette field ---------------------------------------------------------------- */

  /** The page, and the position in percent of that page, under a point of the window. `null` outside every sheet. */
  pointToPage(clientX: number, clientY: number): NphDocumentViewerPoint | null {
    for (const sheet of this.renderRoot.querySelectorAll<HTMLElement>('.sheet')) {
      const box = sheet.getBoundingClientRect();
      if (clientX >= box.left && clientX <= box.right && clientY >= box.top && clientY <= box.bottom && box.width > 0 && box.height > 0) {
        return {
          page: Number(sheet.dataset['page']),
          x: ((clientX - box.left) / box.width) * 100,
          y: ((clientY - box.top) / box.height) * 100,
        };
      }
    }
    return null;
  }

  private readonly onDragover = (event: DragEvent): void => {
    if (!event.dataTransfer?.types.includes(FIELD_DRAG_TYPE) || this.reading || !this.ready) return;
    const point = this.pointToPage(event.clientX, event.clientY);
    if (point === null) {
      this.dropPoint = null;
      return;
    }
    event.preventDefault();
    if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'copy';
    this.dropPoint = point;
  };

  private readonly onDragleave = (event: DragEvent): void => {
    const to = event.relatedTarget;
    if (to instanceof Node && this.area()?.contains(to)) return;
    this.dropPoint = null;
  };

  private readonly onDrop = (event: DragEvent): void => {
    this.dropPoint = null;
    const raw = event.dataTransfer?.getData(FIELD_DRAG_TYPE) ?? '';
    if (raw === '' || this.reading || !this.ready) return;
    const point = this.pointToPage(event.clientX, event.clientY);
    if (point === null) return;
    event.preventDefault();
    let payload: { type?: unknown; person?: unknown };
    try {
      payload = JSON.parse(raw) as { type?: unknown; person?: unknown };
    } catch {
      return;
    }
    if (typeof payload.type !== 'string') return;
    this.fire<NphDocumentViewerFieldDropDetail>('nph-viewer-field-drop', {
      type: payload.type,
      person: typeof payload.person === 'string' ? payload.person : '',
      ...point,
    });
  };

  /* ----- render --------------------------------------------------------------------------------- */

  private renderIconButton(key: ButtonKey, icon: string, label: string, disabled: boolean, onClick: () => void): TemplateResult {
    return html`<nph-button
      data-key=${key}
      severity="secondary"
      emphasis="ghost"
      size="compact"
      icon-start=${icon}
      label=${label}
      ?disabled=${disabled}
      @click=${onClick}
    ></nph-button>`;
  }

  private renderDownload(withIcon: boolean): TemplateResult {
    return html`<nph-button
      data-key="download"
      severity="secondary"
      emphasis="ghost"
      size="compact"
      icon-start=${withIcon ? 'download' : nothing}
      @click=${() => this.fire('nph-viewer-download')}
      >${this.text('download')}</nph-button
    >`;
  }

  private renderBar(): TemplateResult {
    const name = trimmed(this.fileName);
    const showName = !this.reading;
    if (!this.ready) {
      /* Loading, empty and no permission: only the file name. The error keeps Download PDF, with no icon. */
      return html`<div class="bar">
        ${showName ? html`<span class="file-name">${name}</span>` : nothing}
        ${this.state === 'error' ? this.renderDownload(false) : nothing}
      </div>`;
    }
    const page = this.page;
    const counter = html`<span class="counter">${this.pageText(page)}</span>`;
    if (this.reading) {
      return html`<div class="bar">${counter}${this.renderDownload(true)}</div>`;
    }
    return html`<div
      class="bar"
      role="toolbar"
      aria-label=${this.text('toolbar')}
      @focusin=${this.onBarFocusin}
      @focusout=${this.onBarFocusout}
      @keydown=${this.onBarKeydown}
    >
      ${showName ? html`<span class="file-name">${name}</span>` : nothing}
      <span class="group pages">
        ${this.renderIconButton('previous', 'chevron-left', this.text('previous'), page <= 1, () => this.goToPage(page - 1))}
        <span class="wide-only">${counter}</span>
        ${this.renderIconButton('next', 'chevron-right', this.text('next'), page >= this.pages, () => this.goToPage(page + 1))}
      </span>
      <span class="group zoom wide-only">
        ${this.renderIconButton('zoom-out', 'minus', this.text('zoomOut'), !this.canZoomOut, () => this.stepZoom(-1))}
        <nph-button
          id="zoom-trigger"
          data-key="zoom-value"
          severity="secondary"
          emphasis="ghost"
          size="compact"
          icon-end="chevron-down"
          >${this.percent}%</nph-button
        >
        ${this.renderIconButton('zoom-in', 'plus', this.text('zoomIn'), !this.canZoomIn, () => this.stepZoom(1))}
      </span>
      <span class="wide-only">${this.renderDownload(true)}</span>
      <span class="narrow-only">
        <nph-button
          id="more-trigger"
          data-key="more"
          severity="secondary"
          emphasis="ghost"
          size="compact"
          icon-start="ellipsis"
          label=${this.text('more')}
        ></nph-button>
      </span>
      <nph-dropdown-menu for="zoom-trigger" label=${this.text('zoom')} size="compact" .items=${this.zoomEntries()} @nph-item-select=${this.onMenuSelect}></nph-dropdown-menu>
      <nph-dropdown-menu for="more-trigger" label=${this.text('more')} size="compact" align="end" .items=${this.moreEntries()} @nph-item-select=${this.onMenuSelect}></nph-dropdown-menu>
    </div>`;
  }

  private renderSheet(page: number): TemplateResult {
    const scale = this.scale;
    const fields = this.drawnFields.filter((field) => field.page === page);
    const drop = this.dropPoint !== null && this.dropPoint.page === page ? this.dropPoint : null;
    return html`<section
      class="sheet"
      role="region"
      data-page=${page}
      data-nph-color-scheme="light"
      aria-label=${this.pageText(page)}
      style="--_page-width: ${this.sheetWidth}px; --_page-height: ${this.sheetHeight}px; --_scale: ${scale};"
    >
      <div class="page" role="presentation"><slot name=${`page-${page}`}></slot></div>
      ${repeat(fields, (field) => field.id, (field) => this.renderField(field))}
      ${drop === null
        ? nothing
        : html`<div
            class="drop-preview"
            aria-hidden="true"
            style="inset-inline-start: ${drop.x}%; inset-block-start: ${drop.y}%; inline-size: ${DROP_PREVIEW.width}%; block-size: ${DROP_PREVIEW.height}%;"
          ></div>`}
    </section>`;
  }

  private renderLoading(): TemplateResult {
    if (this.loadingShape === 'unknown') {
      return html`<div class="state-content waiting">
        <nph-spinner size="md"></nph-spinner><span class="waiting-text">${this.text('loading')}</span>
      </div>`;
    }
    return html`<section
      class="sheet"
      data-nph-color-scheme="light"
      style="--_page-width: ${this.sheetWidth}px; --_page-height: ${this.sheetHeight}px; --_scale: ${this.scale};"
    >
      <nph-skeleton class="skeleton" shape="block"></nph-skeleton>
    </section>`;
  }

  private renderBody(): TemplateResult {
    switch (this.state) {
      case 'loading':
        return this.renderLoading();
      case 'error':
        return html`<div class="state-content">
          <nph-notification
            severity="error"
            heading=${this.text('errorHeading')}
            description=${this.text('errorText')}
            action=${this.text('retry')}
            secondary-action=${this.text('download')}
            hide-close
          ></nph-notification>
        </div>`;
      case 'no-permission':
        return html`<div class="state-content">
          <nph-empty heading=${this.text('noPermissionHeading')} description=${this.text('noPermissionText')}></nph-empty>
        </div>`;
      default:
        if (this.pages === 0) {
          return html`<div class="state-content">
            <nph-empty heading=${this.text('emptyHeading')} description=${this.text('emptyText')}></nph-empty>
          </div>`;
        }
        if (this.navigation === 'single') return this.renderSheet(this.page);
        return html`${repeat(Array.from({ length: this.pages }, (_unused, index) => index + 1), (page) => page, (page) => this.renderSheet(page))}`;
    }
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const region = this.text('region').replaceAll('{file}', trimmed(this.fileName));
    const status = this.state === 'loading' ? this.text('loading') : this.announcement;
    return html`<div class="frame" role="region" aria-label=${region}>
      ${this.renderBar()}
      <div
        class="area"
        tabindex="0"
        aria-busy=${this.state === 'loading' ? 'true' : nothing}
        @scroll=${this.onScroll}
        @dragover=${this.onDragover}
        @dragleave=${this.onDragleave}
        @drop=${this.onDrop}
      >
        ${this.renderBody()}
      </div>
      <div class="status" role="status" aria-live="polite">${status}</div>
    </div>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphDocumentViewer);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-document-viewer': NphDocumentViewer;
  }
  interface HTMLElementEventMap {
    'nph-viewer-page-change': CustomEvent<NphDocumentViewerPageChangeDetail>;
    'nph-viewer-zoom-change': CustomEvent<NphDocumentViewerZoomChangeDetail>;
    'nph-viewer-download': CustomEvent<undefined>;
    'nph-viewer-field-activate': CustomEvent<NphDocumentViewerFieldActivateDetail>;
    'nph-viewer-field-drop': CustomEvent<NphDocumentViewerFieldDropDetail>;
  }
}
