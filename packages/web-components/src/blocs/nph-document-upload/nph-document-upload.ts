/**
 * `nph-document-upload` — the Document upload block: the content of a form section whose subject is a document,
 * where the person attaches one or more files and gives the document a name and a type without leaving the step.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:10`, documentation `2249:19556`,
 * annex `2249:19584`, COMPONENT_SET `2060:614`), recorded as text in the evidence of the `figma-docs-accepted`
 * gate of DSA-178, and the spec `fichas/blocos/document-upload.md`. The block creates no token and adds no
 * property, event or ARIA to the pieces it places. The decisions DP-DU1 to DP-DU4 and DP-DU6 to DP-DU11 follow their
 * recommended and provisional behavior until the code owner decides; DP-DU5 (the card is the one of the Form
 * section) is decided by the design owner, and DP-DU7 does not block.
 * - the block is the content of the slot of `nph-form-section` (DP-DU8): it draws no card, no title and no outline of
 *   its own, and a card never holds a card. The section gives the card and the title `Documento`; the block places,
 *   in this order, the file field, `Nome` and `Tipo`;
 * - three named slots, each an `nph-field` the page writes, because `nph-field` takes its control as a light DOM
 *   child and cannot take a slot: `file` is the `nph-field` named `Arquivo` that holds an `nph-file-upload` (the page
 *   sets `format="compact"` on it; the zone draws its own list of `nph-file-upload-item` right below it and falls back
 *   to its default format below 668 px by its own rule); `name` is the `nph-field` `Nome do documento` with an
 *   `nph-input`; `type` is the `nph-field` `Tipo de documento` with an `nph-select`. The page owns the list, the texts,
 *   the values, the rules `accept`, `max-size` and `max-files`, the options of the type and the size of the form,
 *   `default` or `large`, never `compact`. An element with no slot is not drawn;
 * - layout: the three stack in a column with `space/stack` between them. When the block is 668 px wide or more,
 *   read from the block and not from the window, `Nome` and `Tipo` sit side by side, `space/inline` apart and the same
 *   width each; below that they stack (DP-DU2). The same width from which `nph-file-upload` uses the compact format; it
 *   is written as 41.75rem because a container query takes no custom property. The block creates no breakpoint of the
 *   window;
 * - the Tab order is the DOM order, which is the visual order: the zone button, each item, `Nome`, `Tipo`. The block
 *   takes no focus, no role and no landmark, traps nothing and intercepts no key;
 * - no event of its own: `nph-file-upload-add`, `nph-file-upload-remove` and `nph-file-upload-retry` already bubble and are
 *   composed, and the page answers them; it also asks before removing a saved file with `nph-popconfirm` (DP-DU1), and
 *   writes what is missing above the Footer action bar (DP-DU3). The block keeps no state, no live region and no
 *   animation;
 * - one `Nome` and `Tipo` pair per section, describing the document of the section (DP-DU11);
 * - a missing `file` field renders anyway and emits `console.warn` only in development, once while it lasts.
 */
import { LitElement, html, unsafeCSS } from 'lit';
import type { TemplateResult } from 'lit';
import documentCss from './nph-document-upload.css?inline';

const TAG = 'nph-document-upload';

/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

export class NphDocumentUpload extends LitElement {
  static override styles = unsafeCSS(documentCss);

  private warnedFile = false;

  /** The `file` field is the reason the block exists: without it the block is only two fields. */
  private readonly onSlotChange = (): void => {
    const file = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="file"]');
    const filled = (file?.assignedElements({ flatten: true }).length ?? 0) > 0;
    if (!filled && !this.warnedFile) {
      this.warnedFile = true;
      devWarn('the "file" slot is empty: the block places the file field first, an nph-field around an nph-file-upload.');
    }
    if (filled) this.warnedFile = false;
  };

  /** The first render has no `slotchange` for a slot that stays empty, so it is read once here. */
  protected override firstUpdated(): void {
    this.onSlotChange();
  }

  protected override render(): TemplateResult {
    return html`<div class="document">
      <slot name="file" @slotchange=${this.onSlotChange}></slot>
      <slot name="name"></slot>
      <slot name="type"></slot>
    </div>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphDocumentUpload);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-document-upload': NphDocumentUpload;
  }
}
