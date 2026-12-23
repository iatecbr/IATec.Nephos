/**
 * `nph-grid-item` — a child of an `nph-grid` that says how many of the 12 columns it occupies.
 *
 * Contract accepted in Figma (companion component `9033:35` of the set `9033:387`), recorded as text in the evidence
 * of the `figma-docs-accepted` gate of DSA-204, sheet `fichas/nph-grid.md`:
 * - `span`: an integer from 1 to 12, every column by default, so below 768 px each item takes the full width;
 * - `span-md`, `span-lg`, `span-xl` and `span-xxl`: the span from that breakpoint up, each an integer from 1 to 12.
 *   Mobile first: a span that is not set inherits the one of the smaller breakpoint (GR3);
 * - the default slot holds the content. No visual of its own, no role and no ARIA. It has no property that moves
 *   the item: the visual order is the DOM order;
 * - a span outside 1 to 12 or not an integer is ignored and warns in development (ST7).
 * It is delivered with the `nph-grid` and has no sheet of its own, as the `nph-accordion-item` has not.
 */
import { LitElement, html, unsafeCSS } from 'lit';
import type { PropertyValues } from 'lit';
import gridItemCss from './nph-grid-item.css?inline';

const TAG = 'nph-grid-item';

export const NPH_GRID_ITEM_MIN_SPAN = 1;
export const NPH_GRID_ITEM_MAX_SPAN = 12;

/** The property, the attribute and the custom property that carries it to the CSS. */
const SPANS = [
  { property: 'span', attribute: 'span', variable: '--_span' },
  { property: 'spanMd', attribute: 'span-md', variable: '--_span-md' },
  { property: 'spanLg', attribute: 'span-lg', variable: '--_span-lg' },
  { property: 'spanXl', attribute: 'span-xl', variable: '--_span-xl' },
  { property: 'spanXxl', attribute: 'span-xxl', variable: '--_span-xxl' },
] as const;

/** Development warning; outside a bundler with `import.meta.env`, it stays silent. */
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

function isSpan(value: number): boolean {
  return Number.isInteger(value) && value >= NPH_GRID_ITEM_MIN_SPAN && value <= NPH_GRID_ITEM_MAX_SPAN;
}

export class NphGridItem extends LitElement {
  static override styles = unsafeCSS(gridItemCss);

  static override properties = {
    span: { type: Number },
    spanMd: { type: Number, attribute: 'span-md' },
    spanLg: { type: Number, attribute: 'span-lg' },
    spanXl: { type: Number, attribute: 'span-xl' },
    spanXxl: { type: Number, attribute: 'span-xxl' },
  };

  /** From 1 to 12; every column by default (below 768 px). */
  declare span: number | undefined;
  /** From 768 px up; inherits `span`. */
  declare spanMd: number | undefined;
  /** From 1024 px up; inherits `span-md`. */
  declare spanLg: number | undefined;
  /** From 1280 px up; inherits `span-lg`. */
  declare spanXl: number | undefined;
  /** From 1600 px up; inherits `span-xl`. */
  declare spanXxl: number | undefined;

  protected override willUpdate(changed: PropertyValues<this>): void {
    for (const { property, attribute, variable } of SPANS) {
      if (!changed.has(property)) continue;
      const value: number | null | undefined = this[property];
      if (value === undefined || value === null) {
        this.style.removeProperty(variable);
      } else if (isSpan(value)) {
        this.style.setProperty(variable, String(value));
      } else {
        devWarn(`${attribute} "${String(value)}" does not exist and is ignored. Use an integer from ${NPH_GRID_ITEM_MIN_SPAN} to ${NPH_GRID_ITEM_MAX_SPAN}.`);
        this.style.removeProperty(variable);
      }
    }
  }

  protected override render() {
    return html`<slot></slot>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphGridItem);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-grid-item': NphGridItem;
  }
}
