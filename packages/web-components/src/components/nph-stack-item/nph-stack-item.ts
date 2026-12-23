/**
 * `nph-stack-item` — a child of an `nph-stack` that takes a share of the free space.
 *
 * PROVISIONAL contract of DSA-203 (ST8, adopted provisionally; the Figma documentation is not accepted yet):
 * - `weight`: an integer from 0 to 12, `0` by default. It works as the `flex-grow` of the item, the weight the A2UI
 *   sends on the children of a Row and a Column. `0` keeps the natural size;
 * - the default slot holds the content. No visual of its own, no role and no ARIA;
 * - a `weight` outside 0 to 12 or not an integer falls back to `0` and warns in development.
 * It is delivered with the `nph-stack` and has no sheet of its own, as the `nph-accordion-item` has not.
 */
import { LitElement, html, unsafeCSS } from 'lit';
import stackItemCss from './nph-stack-item.css?inline';

const TAG = 'nph-stack-item';

export const NPH_STACK_ITEM_MAX_WEIGHT = 12;

/** Development warning; outside a bundler with `import.meta.env`, it stays silent. */
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

export class NphStackItem extends LitElement {
  static override styles = unsafeCSS(stackItemCss);

  /* `weight` reflects because the internal CSS selects the grow by the attribute. */
  static override properties = {
    weight: { type: Number, reflect: true },
  };

  /** `0` by default. */
  declare weight: number;

  constructor() {
    super();
    this.weight = 0;
  }

  protected override willUpdate(): void {
    const weight = this.weight;
    if (!Number.isInteger(weight) || weight < 0 || weight > NPH_STACK_ITEM_MAX_WEIGHT) {
      devWarn(`weight "${String(weight)}" does not exist; 0 is used. Use an integer from 0 to ${NPH_STACK_ITEM_MAX_WEIGHT}.`);
    }
  }

  protected override render() {
    return html`<slot></slot>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphStackItem);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-stack-item': NphStackItem;
  }
}
