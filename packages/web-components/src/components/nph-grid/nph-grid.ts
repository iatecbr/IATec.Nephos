/**
 * `nph-grid` — places its `nph-grid-item` children on the 12 columns of `layout/columns`.
 *
 * PROVISIONAL contract of DSA-204: the Figma documentation is not accepted yet (gate `figma-docs-accepted`
 * pending), so this code follows the proposal and the answers of Indiane recorded in
 * `docs/operacao/tarefas/DSA-204.md`, and may change when the documentation is accepted:
 * - the grid always has 12 columns; each `nph-grid-item` says how many it occupies (GR1, GR2);
 * - `gap` `default` (`layout/gutter`, 24) or `panel` (16), for the columns and the rows (GR5);
 * - `align` `start`, `center`, `end` or `stretch` (default): the height of the items in a row;
 * - the default slot holds the items. No visual of its own, no role and no ARIA. The visual order is the DOM order;
 * - a value outside a list falls back to the default and warns in development (ST7).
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

  protected override render() {
    return html`<slot></slot>`;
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
