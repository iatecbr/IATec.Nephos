/**
 * `nph-stack` — places its children in one column or one row, with a gap from a closed scale.
 *
 * PROVISIONAL contract of DSA-203: the Figma documentation is not accepted yet (gate `figma-docs-accepted`
 * pending), so this code follows the proposal and the answers of Indiane recorded in
 * `docs/operacao/tarefas/DSA-203.md`, and may change when the documentation is accepted:
 * - `direction` `vertical` (default) or `horizontal`;
 * - `gap` `none`, `tight` (4), `snug` (8), `default` (16) or `section` (32), read from the semantic space tokens,
 *   which serve both axes (ST3, option A);
 * - `align` (cross axis) `start`, `center`, `end`, `stretch` (default) or `baseline`;
 * - `justify` (main axis) `start` (default), `center`, `end`, `between`, `around` or `evenly` (ST4);
 * - `wrap`: wraps the children onto more lines, meaningful only in the horizontal direction;
 * - the default slot holds the children. The piece has no visual of its own: no padding, background, border or
 *   elevation (ST6), no role and no ARIA. The visual order is the DOM order;
 * - a value outside a list falls back to the default and warns in development (ST7).
 */
import { LitElement, html, unsafeCSS } from 'lit';
import stackCss from './nph-stack.css?inline';

const TAG = 'nph-stack';

export const NPH_STACK_DIRECTIONS = ['vertical', 'horizontal'] as const;
export const NPH_STACK_GAPS = ['none', 'tight', 'snug', 'default', 'section'] as const;
export const NPH_STACK_ALIGNS = ['start', 'center', 'end', 'stretch', 'baseline'] as const;
export const NPH_STACK_JUSTIFIES = ['start', 'center', 'end', 'between', 'around', 'evenly'] as const;
export type NphStackDirection = (typeof NPH_STACK_DIRECTIONS)[number];
export type NphStackGap = (typeof NPH_STACK_GAPS)[number];
export type NphStackAlign = (typeof NPH_STACK_ALIGNS)[number];
export type NphStackJustify = (typeof NPH_STACK_JUSTIFIES)[number];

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

export class NphStack extends LitElement {
  static override styles = unsafeCSS(stackCss);

  /* Every property reflects because the internal CSS selects the layout by the attribute. An invalid value
   * matches no rule, so the CSS default applies on its own. */
  static override properties = {
    direction: { type: String, reflect: true },
    gap: { type: String, reflect: true },
    align: { type: String, reflect: true },
    justify: { type: String, reflect: true },
    wrap: { type: Boolean, reflect: true },
  };

  /** `vertical` by default. */
  declare direction: NphStackDirection;
  /** `default` (16) by default. */
  declare gap: NphStackGap;
  /** `stretch` by default. */
  declare align: NphStackAlign;
  /** `start` by default. */
  declare justify: NphStackJustify;
  /** `false` by default. Only the horizontal direction wraps. */
  declare wrap: boolean;

  constructor() {
    super();
    this.direction = 'vertical';
    this.gap = 'default';
    this.align = 'stretch';
    this.justify = 'start';
    this.wrap = false;
  }

  protected override willUpdate(): void {
    check('direction', this.direction ?? '', NPH_STACK_DIRECTIONS);
    check('gap', this.gap ?? '', NPH_STACK_GAPS);
    check('align', this.align ?? '', NPH_STACK_ALIGNS);
    check('justify', this.justify ?? '', NPH_STACK_JUSTIFIES);
  }

  protected override render() {
    return html`<slot></slot>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphStack);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-stack': NphStack;
  }
}
