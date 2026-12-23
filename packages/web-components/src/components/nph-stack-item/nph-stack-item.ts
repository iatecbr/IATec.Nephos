/**
 * `nph-stack-item` — a child of an `nph-stack` that takes a share of the leftover space.
 *
 * Contract accepted in Figma (companion component `9029:133` of the set `9029:132`), recorded as text in the evidence
 * of the `figma-docs-accepted` gate of DSA-203 (DP-ST8), sheet `fichas/nph-stack.md`:
 * - `weight`: a number from 0, decimals allowed, no ceiling, `0` by default. It works as the `flex-grow` of the item:
 *   a child with weight grows to take the leftover space, in proportion to its weight, starting from its natural
 *   size. It is the `weight` that the A2UI sends on the children of a Row and a Column; the renderer wraps a child
 *   in an `nph-stack-item` only when the weight comes. `0` keeps the natural size;
 * - the default slot holds the content. No visual of its own, no role and no ARIA. It does not change the order;
 * - a `weight` that is not a number from 0 falls back to `0` and warns in development.
 * It is delivered with the `nph-stack` and has no sheet of its own, as the `nph-accordion-item` has not.
 */
import { LitElement, html, unsafeCSS } from 'lit';
import type { PropertyValues } from 'lit';
import stackItemCss from './nph-stack-item.css?inline';

const TAG = 'nph-stack-item';

/** Development warning; outside a bundler with `import.meta.env`, it stays silent. */
function devWarn(message: string): void {
  if (import.meta.env?.DEV) {
    console.warn(`[${TAG}] ${message}`);
  }
}

export class NphStackItem extends LitElement {
  static override styles = unsafeCSS(stackItemCss);

  static override properties = {
    weight: { type: Number },
  };

  /** `0` by default: the natural size. */
  declare weight: number;

  constructor() {
    super();
    this.weight = 0;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has('weight')) return;
    const weight: number | null | undefined = this.weight;
    if (typeof weight === 'number' && Number.isFinite(weight) && weight >= 0) {
      this.style.setProperty('--_weight', String(weight));
      return;
    }
    devWarn(`weight "${String(weight)}" does not exist; 0 is used. Use a number from 0.`);
    this.style.removeProperty('--_weight');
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
