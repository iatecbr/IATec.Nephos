/**
 * `nph-filter-bar` — the Filter bar block: above a list, a search and a Filter button on one
 * line, a strip of removable chips for the applied filters, and a filter panel that opens on
 * demand, as a megamenu from 768 px up and as a side panel below it.
 *
 * It is the third block of the repository (DSA-162). A block is a Web Component like any other,
 * so the element carries the `nph-` prefix; only its spec and its task name it without it
 * (`blocos/filter-bar`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame `114:2`,
 * delivery `131:2`, COMPONENT_SET `103:758`, narrow screen `1667:7512`), recorded as text in the
 * evidence of the `figma-docs-accepted` gate of DSA-162, and the spec `fichas/blocos/filter-bar.md`.
 * The pending decisions B-PD1 to B-PD26 follow the provisional behavior of the task:
 * - the block is built from `nph-toolbar` (type `page`, and type `applied-filters`), `nph-input`,
 *   `nph-button`, `nph-chip` and `nph-icon`, and from two local pieces: the megamenu and the side
 *   panel, one native `<dialog>` that is opened non-modal as the megamenu and modal as the side
 *   panel. Neither is a component of the Nephos (5.1 sections 2 and 11);
 * - the panel shape follows the width of the WINDOW, not a property: megamenu from 768 px, side
 *   panel below it (the side panel covers the window, so the window is what it measures). The
 *   Figma `painel` is the `open` property and that width; the `chips` is `filters` having items;
 * - the search and Filter share one line and Filter moves to a new line when there is no room
 *   (B-PD18). `nph-toolbar` does not wrap, so each of the two sits in a toolbar of its own, and
 *   the line of the block wraps. The toolbar is not changed. Role `search` goes on the container
 *   of the whole bar (B-PD8);
 * - the texts are consumer content, already localized: `label` (the name of the area), `search-label`
 *   (the accessible name of the search, beyond the placeholder), `placeholder`, `filter-label`
 *   (the text of Filter), `panel-title`, `panel-description`, `close-label`, `clear-label`,
 *   `cancel-label`, `apply-label`, `applied-label` (the name of the strip), `remove-label`,
 *   `removed-text`, `cleared-text` and `result-text`. The count of active filters, `count`,
 *   goes in the Filter label as `Filter (n)` at every width (B-PD1), never in an `nph-badge`;
 * - the filter groups go in the `filters` slot, as the consumer's own controls (`nph-checkbox`,
 *   `nph-radio`, `nph-select`, ...), the same in the megamenu and in the side panel (B-PD20). The
 *   applied filters are the `filters` property, one `{ key, text }` per chip, `Field: value`;
 * - filters apply only on Apply (B-PD15). Apply fires `nph-filter-apply` and closes; Cancel, Esc, a
 *   press outside and the close button fire `nph-filter-cancel` and close; the consumer discards
 *   the pending choice. Clear filters, in the panel and in the strip, fires `nph-filter-clear`.
 *   A chip X fires `nph-filter-remove` and the consumer takes it out of `filters`. Enter in the
 *   search fires `nph-filter-search`; the native `input` of the search reaches the host, so the
 *   consumer may search while typing (B-PD16). The search is never a chip;
 * - the strip is kept in the page while it is empty: `nph-toolbar` hides it itself and still
 *   announces the removal and moves the focus to Filter, its `trigger`;
 * - on a touch screen (`pointer: coarse`) the search, the buttons and the controls of the panel
 *   are large, 44 px (B-PD7). The block writes the value the controls read, as `nph-page-header`;
 * - one `role="status"` region, always mounted and visually hidden, holds `result-text` (B-PD4);
 * - the block writes no token and no color property, and has no `::part`. Hover, focus, disabled
 *   and loading belong to each piece;
 * - invalid input: a missing `label`, `search-label` or `filter-label` draws nothing and emits
 *   `console.error` only in development (the rule of P21). A `count` that is not a whole number
 *   from 0 up counts as 0 and emits `console.error` in development.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import '../../components/nph-button/nph-button';
import '../../components/nph-chip/nph-chip';
import '../../components/nph-icon/nph-icon';
import '../../components/nph-input/nph-input';
import '../../components/nph-toolbar/nph-toolbar';
import filterBarCss from './nph-filter-bar.css?inline';

const TAG = 'nph-filter-bar';

/** The 768 px breakpoint of `design.md` (`breakpoint/md`): from it up, the megamenu. A media query takes no custom property. */
const WIDE_QUERY = '(min-width: 48rem)';
const COARSE_QUERY = '(pointer: coarse)';

/** The `id` of Filter inside the root of the block: the `trigger` of the strip. */
const TRIGGER_ID = 'filter-trigger';

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

/** One applied filter: the chip shows `text`, such as `Status: Signed`; `key` tells the consumer which one. */
export interface NphFilterBarFilter {
  readonly key: string;
  readonly text: string;
}

/** What closed the panel. */
export type NphFilterBarCloseSource = 'apply' | 'cancel' | 'escape' | 'outside' | 'close-button' | 'trigger';

/** Detail of `nph-filter-open-change`. */
export interface NphFilterBarOpenChangeDetail {
  readonly open: boolean;
  readonly source: NphFilterBarCloseSource | 'trigger';
}
/** Detail of `nph-filter-cancel`. */
export interface NphFilterBarCancelDetail {
  readonly source: NphFilterBarCloseSource;
}
/** Detail of `nph-filter-remove`. */
export interface NphFilterBarRemoveDetail {
  readonly key: string;
  readonly text: string;
}
/** Detail of `nph-filter-clear`: where Clear filters was pressed. */
export interface NphFilterBarClearDetail {
  readonly source: 'panel' | 'strip';
}
/** Detail of `nph-filter-search`. */
export interface NphFilterBarSearchDetail {
  readonly value: string;
}

/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}

function trimmed(value: string | null | undefined): string {
  return (value ?? '').trim();
}

export class NphFilterBar extends LitElement {
  static override styles = unsafeCSS(filterBarCss);

  static override properties = {
    label: { type: String },
    searchLabel: { type: String, attribute: 'search-label' },
    placeholder: { type: String },
    value: { type: String },
    filterLabel: { type: String, attribute: 'filter-label' },
    count: { type: Number },
    /* Reflects because the internal CSS and the consumer's selectors read it. */
    open: { type: Boolean, reflect: true },
    panelTitle: { type: String, attribute: 'panel-title' },
    panelDescription: { type: String, attribute: 'panel-description' },
    closeLabel: { type: String, attribute: 'close-label' },
    clearLabel: { type: String, attribute: 'clear-label' },
    cancelLabel: { type: String, attribute: 'cancel-label' },
    applyLabel: { type: String, attribute: 'apply-label' },
    appliedLabel: { type: String, attribute: 'applied-label' },
    removeLabel: { type: String, attribute: 'remove-label' },
    removedText: { type: String, attribute: 'removed-text' },
    clearedText: { type: String, attribute: 'cleared-text' },
    resultText: { type: String, attribute: 'result-text' },
    filters: { attribute: false },
    wide: { state: true },
    coarse: { state: true },
  };

  /** The name of the area the bar controls, such as `Filter documents`. Required. */
  declare label: string;
  /** The accessible name of the search, beyond the placeholder. Required. */
  declare searchLabel: string;
  declare placeholder: string;
  /** The text of the search. */
  declare value: string;
  /** The text of Filter, without the count. Required. */
  declare filterLabel: string;
  /** The number of active filters; shown in the label of Filter when above 0. */
  declare count: number;
  /** The panel is open. The block sets it when the person opens or closes it. */
  declare open: boolean;
  declare panelTitle: string;
  declare panelDescription: string;
  declare closeLabel: string;
  declare clearLabel: string;
  declare cancelLabel: string;
  declare applyLabel: string;
  /** The name of the strip of applied filters. */
  declare appliedLabel: string;
  /** The word the X of a chip says before its text, such as `Remove filter`. */
  declare removeLabel: string;
  /** The announcement after a chip leaves, with `{text}`. */
  declare removedText: string;
  /** The announcement after Clear filters empties the strip. */
  declare clearedText: string;
  /** The result of the last filtering, such as `12 documents`; announced by the status region. */
  declare resultText: string;
  /** The applied filters, one chip each. */
  declare filters: readonly NphFilterBarFilter[];

  private declare wide: boolean;
  private declare coarse: boolean;

  private readonly wideQuery = typeof matchMedia === 'function' ? matchMedia(WIDE_QUERY) : undefined;
  private readonly coarseQuery = typeof matchMedia === 'function' ? matchMedia(COARSE_QUERY) : undefined;
  /** How the panel is shown right now: `show()` (megamenu) or `showModal()` (side panel). */
  private shown: 'none' | 'megamenu' | 'side-panel' = 'none';
  private countReported = false;
  private returnFocus = true;

  constructor() {
    super();
    this.label = '';
    this.searchLabel = '';
    this.placeholder = '';
    this.value = '';
    this.filterLabel = '';
    this.count = 0;
    this.open = false;
    this.panelTitle = '';
    this.panelDescription = '';
    this.closeLabel = '';
    this.clearLabel = '';
    this.cancelLabel = '';
    this.applyLabel = '';
    this.appliedLabel = '';
    this.removeLabel = '';
    this.removedText = '';
    this.clearedText = '';
    this.resultText = '';
    this.filters = [];
    this.wide = this.wideQuery?.matches ?? true;
    this.coarse = this.coarseQuery?.matches ?? false;
    this.addEventListener('keydown', this.onKeydown);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.wideQuery?.addEventListener('change', this.onWideChange);
    this.coarseQuery?.addEventListener('change', this.onCoarseChange);
    document.addEventListener('pointerdown', this.onDocumentPointerdown, true);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.wideQuery?.removeEventListener('change', this.onWideChange);
    this.coarseQuery?.removeEventListener('change', this.onCoarseChange);
    document.removeEventListener('pointerdown', this.onDocumentPointerdown, true);
    this.panel?.close();
    this.shown = 'none';
  }

  /** Moves the focus to Filter, where it goes when the panel closes. */
  focusFilter(): void {
    this.renderRoot.querySelector<HTMLElement>(`#${TRIGGER_ID}`)?.focus();
  }

  private get panel(): HTMLDialogElement | null {
    return this.renderRoot?.querySelector<HTMLDialogElement>('dialog.panel') ?? null;
  }

  private get activeCount(): number {
    const count = this.count;
    return Number.isInteger(count) && count > 0 ? count : 0;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('count') || !this.hasUpdated) {
      const count = this.count;
      const valid = count === undefined || count === null || (Number.isInteger(count) && count >= 0);
      if (!valid && !this.countReported) {
        this.countReported = true;
        devError(`"count" must be a whole number from 0 up; got "${String(count)}". It counts as 0.`);
      }
      if (valid) this.countReported = false;
    }
    if (!this.hasUpdated || changed.has('label') || changed.has('searchLabel') || changed.has('filterLabel')) {
      const missing = [
        ['label', this.label],
        ['search-label', this.searchLabel],
        ['filter-label', this.filterLabel],
      ]
        .filter(([, text]) => trimmed(text) === '')
        .map(([name]) => name);
      if (missing.length > 0) {
        devError(`${missing.join(', ')} ${missing.length > 1 ? 'are' : 'is'} required: the piece draws nothing.`);
      }
      this.toggleAttribute(RENDERED_ATTRIBUTE, missing.length === 0);
    }
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has('open') || changed.has('wide')) {
      this.syncPanel();
    }
  }

  /** Opens or closes the native dialog to match `open`, and the way it is shown to match the width. */
  private syncPanel(): void {
    const panel = this.panel;
    if (panel === null) return;
    const wanted = this.open && this.hasAttribute(RENDERED_ATTRIBUTE) ? (this.wide ? 'megamenu' : 'side-panel') : 'none';
    if (wanted === this.shown) return;
    const wasOpen = this.shown !== 'none';
    if (panel.open) panel.close();
    this.shown = wanted;
    if (wanted === 'megamenu') panel.show();
    if (wanted === 'side-panel') panel.showModal();
    if (wanted !== 'none') {
      this.focusIntoPanel(panel);
    } else if (wasOpen && this.returnFocus) {
      this.focusFilter();
    }
    this.returnFocus = true;
  }

  /** The dialog focuses its first control; when it finds none to focus, the panel itself takes it. */
  private focusIntoPanel(panel: HTMLDialogElement): void {
    const root = this.renderRoot as ShadowRoot;
    const inside = (): boolean => {
      const active = root.activeElement;
      return active !== null && panel.contains(active);
    };
    if (!inside() && !this.contains(document.activeElement)) {
      panel.querySelector<HTMLElement>('.surface')?.focus();
    }
  }

  private readonly onWideChange = (): void => {
    this.wide = this.wideQuery?.matches ?? true;
  };
  private readonly onCoarseChange = (): void => {
    this.coarse = this.coarseQuery?.matches ?? false;
  };

  /** Esc closes the megamenu; the side panel is modal and the dialog reports its own Esc. */
  private readonly onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape' && this.open && this.shown === 'megamenu' && !event.defaultPrevented) {
      event.preventDefault();
      this.closePanel('escape');
    }
  };

  /** A press outside the block closes the megamenu. The side panel has the scrim for that. */
  private readonly onDocumentPointerdown = (event: PointerEvent): void => {
    if (this.open && this.shown === 'megamenu' && !event.composedPath().includes(this)) {
      this.closePanel('outside');
    }
  };

  /** The native Esc of the modal side panel: the block closes it itself, so the focus goes to Filter. */
  private readonly onPanelCancel = (event: Event): void => {
    event.preventDefault();
    this.closePanel('escape');
  };

  /** A press on the scrim, which is the dialog itself, outside its surface. */
  private readonly onPanelClick = (event: MouseEvent): void => {
    if (this.shown === 'side-panel' && event.target === event.currentTarget) {
      this.closePanel('outside');
    }
  };

  private closePanel(source: NphFilterBarCloseSource): void {
    if (!this.open) return;
    this.returnFocus = source !== 'outside';
    this.open = false;
    this.fire<NphFilterBarOpenChangeDetail>('nph-filter-open-change', { open: false, source });
    if (source !== 'apply') {
      this.fire<NphFilterBarCancelDetail>('nph-filter-cancel', { source });
    }
  }

  private readonly onTriggerClick = (): void => {
    if (this.open) {
      this.closePanel('trigger');
      return;
    }
    this.open = true;
    this.fire<NphFilterBarOpenChangeDetail>('nph-filter-open-change', { open: true, source: 'trigger' });
  };

  private readonly onApply = (): void => {
    this.dispatchEvent(new CustomEvent('nph-filter-apply', { bubbles: true, composed: true }));
    this.closePanel('apply');
  };

  private fire<T>(name: string, detail: T): void {
    this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true, composed: true }));
  }

  private readonly onSearchInput = (event: Event): void => {
    this.value = (event.target as HTMLInputElement).value ?? '';
  };

  private readonly onSearchKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter' && !event.isComposing) {
      this.fire<NphFilterBarSearchDetail>('nph-filter-search', { value: (event.currentTarget as HTMLInputElement).value ?? '' });
    }
  };

  private readonly onChipRemove = (filter: NphFilterBarFilter): void => {
    this.fire<NphFilterBarRemoveDetail>('nph-filter-remove', { key: filter.key, text: filter.text });
  };

  private filterText(): string {
    const label = trimmed(this.filterLabel);
    return this.activeCount > 0 ? `${label} (${this.activeCount})` : label;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const size = this.coarse ? 'large' : 'default';
    const applied = this.filters ?? [];
    return html`
      <div class="block" role="search" aria-label=${trimmed(this.label)}>
        <div class="anchor">
          <div class="line">
            <nph-toolbar class="search" type="page" size=${size} label=${trimmed(this.label)}>
              <nph-input
                type="search"
                size=${size}
                icon-start="magnifying-glass"
                label=${trimmed(this.searchLabel)}
                placeholder=${this.placeholder}
                .value=${this.value}
                @input=${this.onSearchInput}
                @keydown=${this.onSearchKeydown}
              ></nph-input>
            </nph-toolbar>
            <nph-toolbar class="trigger" type="page" size=${size} label=${trimmed(this.panelTitle) || trimmed(this.filterLabel)}>
              <nph-button
                id=${TRIGGER_ID}
                severity="secondary"
                emphasis="ghost"
                size=${size}
                icon-start="filter"
                aria-haspopup="dialog"
                aria-expanded=${this.open ? 'true' : 'false'}
                @click=${this.onTriggerClick}
                >${this.filterText()}</nph-button
              >
            </nph-toolbar>
          </div>
          ${this.renderPanel(size)}
        </div>
        <nph-toolbar
          class="applied"
          type="applied-filters"
          size=${size}
          label=${trimmed(this.appliedLabel)}
          trigger=${TRIGGER_ID}
          removed-text=${this.removedText}
          cleared-text=${this.clearedText}
        >
          ${repeat(
            applied,
            (filter) => filter.key,
            (filter) =>
              html`<nph-chip
                type="removable"
                text=${filter.text}
                remove-label=${this.removeLabel}
                @nph-remove=${() => this.onChipRemove(filter)}
              ></nph-chip>`,
          )}
          ${applied.length > 0
            ? html`<nph-button
                severity="secondary"
                emphasis="ghost"
                size=${size}
                @click=${() => this.fire<NphFilterBarClearDetail>('nph-filter-clear', { source: 'strip' })}
                >${this.clearLabel}</nph-button
              >`
            : nothing}
        </nph-toolbar>
        <div class="result" role="status">${this.resultText}</div>
      </div>
    `;
  }

  /** The local piece: the megamenu from 768 px, the side panel below it. One dialog, shown two ways. */
  private renderPanel(size: string): TemplateResult {
    const sidePanel = !this.wide;
    return html`
      <dialog
        class="panel"
        data-shape=${sidePanel ? 'side-panel' : 'megamenu'}
        aria-label=${trimmed(this.panelTitle) || trimmed(this.filterLabel)}
        @cancel=${this.onPanelCancel}
        @click=${this.onPanelClick}
      >
        <div class="surface" tabindex="-1">
          ${sidePanel
            ? html`<header class="header">
                <div class="heading">
                  <h2 class="title">${this.panelTitle}</h2>
                  ${trimmed(this.panelDescription) !== '' ? html`<p class="description">${this.panelDescription}</p>` : nothing}
                </div>
                <nph-button
                  severity="secondary"
                  emphasis="ghost"
                  size=${size}
                  icon-start="xmark"
                  label=${trimmed(this.closeLabel)}
                  @click=${() => this.closePanel('close-button')}
                ></nph-button>
              </header>`
            : nothing}
          <div class="body"><slot name="filters"></slot></div>
          <footer class="footer">
            <nph-button
              class="clear"
              severity="secondary"
              emphasis="ghost"
              size=${size}
              @click=${() => this.fire<NphFilterBarClearDetail>('nph-filter-clear', { source: 'panel' })}
              >${this.clearLabel}</nph-button
            >
            <nph-button
              severity="secondary"
              emphasis=${sidePanel ? 'outline' : 'solid'}
              size=${size}
              @click=${() => this.closePanel('cancel')}
              >${this.cancelLabel}</nph-button
            >
            <nph-button severity="primary" emphasis="solid" size=${size} @click=${this.onApply}>${this.applyLabel}</nph-button>
          </footer>
        </div>
      </dialog>
    `;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphFilterBar);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-filter-bar': NphFilterBar;
  }
}
