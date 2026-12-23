/**
 * `nph-grid` — places its `nph-grid-item` children on the 12 columns of `layout/columns`.
 *
 * Contract accepted in Figma (documentation frame `9035:26`, set `9033:387`), recorded as text in the evidence of
 * the `figma-docs-accepted` gate of DSA-204, sheet `fichas/nph-grid.md`:
 * - the grid always has 12 columns; each `nph-grid-item` says how many it occupies (GR1, GR2);
 * - `gap` `default` (`grid/gap-default`, 24) or `panel` (`grid/gap-panel`, 16), for the columns and the rows (GR5);
 * - `align` `start`, `center`, `end` or `stretch` (default): the height of the items in a row;
 * - the default slot holds the items. No visual of its own, no role and no ARIA. The visual order is the DOM order;
 * - a value outside a list falls back to the default and warns in development (ST7). A child that is not an
 *   `nph-grid-item` is not placed by the grid and warns in development.
 */
import { LitElement, html, unsafeCSS } from 'lit';
import gridCss from './nph-grid.css?inline';

const TAG = 'nph-grid';

export const NPH_GRID_GAPS = ['default', 'panel'] as const;
export const NPH_GRID_ALIGNS = ['start', 'center', 'end', 'stretch'] as const;
export type NphGridGap = (typeof NPH_GRID_GAPS)[number];
export type NphGridAlign = (typeof NPH_GRID_ALIGNS)[number];

/** Development warning; outside a bundler with `import.meta.env`, it stays silent. */
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

function check(name: string, value: string, allowed: readonly string[]): void {
  if (!allowed.includes(value)) {
    devWarn(`${name} "${value}" does not exist; the default is used. Use ${allowed.map((item) => `"${item}"`).join(', ')}.`);
  }
}

export class NphGrid extends LitElement {
  static override styles = unsafeCSS(gridCss);

  /* Both properties reflect because the internal CSS selects the layout by the attribute. */
  static override properties = {
    gap: { type: String, reflect: true },
    align: { type: String, reflect: true },
  };

  /** `default` (`layout/gutter`) by default. */
  declare gap: NphGridGap;
  /** `stretch` by default. */
  declare align: NphGridAlign;

  constructor() {
    super();
    this.gap = 'default';
    this.align = 'stretch';
  }

  protected override willUpdate(): void {
    check('gap', this.gap ?? '', NPH_GRID_GAPS);
    check('align', this.align ?? '', NPH_GRID_ALIGNS);
  }

  /** A child that is not an `nph-grid-item` is outside the contract: the CSS hides it and this warns. */
  private onSlotChange(event: Event): void {
    const slot = event.target;
    if (!(slot instanceof HTMLSlotElement)) return;
    for (const child of slot.assignedElements()) {
      if (child.localName !== 'nph-grid-item') {
        devWarn(`<${child.localName}> is not an nph-grid-item and is not placed. Wrap it in an nph-grid-item.`);
      }
    }
  }

  protected override render() {
    return html`<slot @slotchange=${this.onSlotChange}></slot>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphGrid);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-grid': NphGrid;
  }
}
