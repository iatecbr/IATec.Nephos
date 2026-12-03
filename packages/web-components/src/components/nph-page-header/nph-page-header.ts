/**
 * `nph-page-header` — the Page header block: the title of the page, as its one `h1`, and the
 * actions that apply to the whole page.
 *
 * It is the first block of the repository (DSA-133). A block is a Web Component like any
 * other, so it carries the `nph-` prefix of its element; only its spec and its task name it
 * without the prefix (`blocos/page-header`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, documentation frame
 * `350:5015`, COMPONENT_SET `285:1333`), recorded as text in the evidence of the
 * `figma-docs-accepted` gate of DSA-133, and the spec `fichas/blocos/page-header.md`:
 * - the title is the default slot, plain text, drawn inside one `h1` in `text/heading-lg`
 *   (`text/heading-md` in the compact size). It wraps: it is never truncated and has no line
 *   limit (C-PD2);
 * - `size` (the Figma `tamanho`): `default` (default) or `compact`. Only the title changes;
 *   the subtitle, the status, the actions and the gaps are the same (`1162:5987`). Reflects,
 *   because the internal CSS selects the title text role by it;
 * - the three optional regions are slots: `subtitle` (supporting text under the title),
 *   `status` (one `nph-badge`, at the end of the title column, C-PD4) and `actions` (the
 *   `nph-button` group, and the More actions trigger with its `nph-dropdown-menu`). The
 *   subtitle and the status make the item header; the block has no variant for it;
 * - the layout is not a property: side by side from 768 px, stacked below it, measured on the
 *   width of the container of the block and not of the window (C-PD9). When stacked, the
 *   actions go below the title, at the start;
 * - the DOM order is the title, the subtitle and the status. The status sits on the title row
 *   although it comes after the subtitle in the DOM (C-PD13). The actions come last. The
 *   breadcrumb belongs to the shell and is never part of the block;
 * - the block creates no landmark, no event, no `::part` and no color property. Hover, focus,
 *   disabled and loading belong to the pieces in the slots. The block does not move the focus
 *   and does not announce the route (C-PD1): the shell or the router decides both. The `h1`
 *   takes `tabindex="-1"` so it can be a focus target, and `focusTitle()` focuses it;
 * - on a touch screen (`pointer: coarse`) the `nph-button` in the actions slot is large
 *   (44 px), by the decision of 2026-11-24 (`330:4042`). The block writes the value the button
 *   reads, as `nph-card` does for its menu action;
 * - the space below the header, `space/section`, is a margin of the block (C-PD8, provisional);
 * - invalid input: a `size` outside the two draws nothing and emits `console.error` only in
 *   development (the rule of P21). A header with no title text renders anyway and emits
 *   `console.warn` only in development, once while it lasts: the `h1` would be empty.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import pageHeaderCss from './nph-page-header.css?inline';

const TAG = 'nph-page-header';

/** The two sizes of the Figma `tamanho`. */
export const NPH_PAGE_HEADER_SIZES = ['default', 'compact'] as const;
export type NphPageHeaderSize = (typeof NPH_PAGE_HEADER_SIZES)[number];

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

/** Whether a slot holds something: an element, or a text with more than spaces. */
function hasContent(slot: HTMLSlotElement | null): boolean {
  if (slot === null) return false;
  return slot
    .assignedNodes({ flatten: true })
    .some((node) => node.nodeType === Node.ELEMENT_NODE || (node.textContent ?? '').trim() !== '');
}

export class NphPageHeader extends LitElement {
  static override styles = unsafeCSS(pageHeaderCss);

  static override properties = {
    /* Reflects because the internal CSS selects the title text role by it. */
    size: { type: String, reflect: true },
    hasSubtitle: { state: true },
    hasStatus: { state: true },
    hasActions: { state: true },
  };

  /** The Figma `tamanho`: `default` or `compact`. Only the title changes. */
  declare size: NphPageHeaderSize;
  private declare hasSubtitle: boolean;
  private declare hasStatus: boolean;
  private declare hasActions: boolean;

  private titleMissingWarned = false;

  constructor() {
    super();
    this.size = 'default';
    this.hasSubtitle = false;
    this.hasStatus = false;
    this.hasActions = false;
  }

  /** Moves the focus to the `h1`, for a shell or a router that decides to do it (C-PD1). */
  focusTitle(): void {
    this.renderRoot.querySelector<HTMLElement>('h1')?.focus();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('size') || !this.hasUpdated) {
      const valid = (NPH_PAGE_HEADER_SIZES as readonly string[]).includes(this.size);
      if (!valid) {
        devError(`"size" must be one of ${NPH_PAGE_HEADER_SIZES.join(', ')}; got "${String(this.size)}". The piece draws nothing.`);
      }
      this.toggleAttribute(RENDERED_ATTRIBUTE, valid);
    }
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    return html`
      <div class="header">
        <div class="titles" ?data-status=${this.hasStatus}>
          <h1 class="title" tabindex="-1"><slot @slotchange=${this.onTitleChange}></slot></h1>
          <div class="subtitle" ?hidden=${!this.hasSubtitle}>
            <slot name="subtitle" @slotchange=${this.onRegionChange}></slot>
          </div>
          <div class="status" ?hidden=${!this.hasStatus}>
            <slot name="status" @slotchange=${this.onRegionChange}></slot>
          </div>
        </div>
        <div class="actions" ?hidden=${!this.hasActions}>
          <slot name="actions" @slotchange=${this.onRegionChange}></slot>
        </div>
      </div>
    `;
  }

  private onTitleChange = (event: Event): void => {
    const present = hasContent(event.target as HTMLSlotElement);
    if (!present && !this.titleMissingWarned) {
      this.titleMissingWarned = true;
      devWarn('the title is the default slot and it is empty: the page has an empty h1.');
    }
    if (present) this.titleMissingWarned = false;
  };

  private onRegionChange = (): void => {
    const slot = (name: string): HTMLSlotElement | null => this.renderRoot.querySelector<HTMLSlotElement>(`slot[name='${name}']`);
    this.hasSubtitle = hasContent(slot('subtitle'));
    this.hasStatus = hasContent(slot('status'));
    this.hasActions = hasContent(slot('actions'));
  };
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphPageHeader);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-page-header': NphPageHeader;
  }
}
