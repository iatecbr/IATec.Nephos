/**
 * `nph-collapsible-option-group` — the Collapsible option group block: a group that keeps the options few
 * people change in a form or a flow step, closed at first, with a title, the badge that says the options are
 * optional and a description of what is inside, and, open, the rows of those options.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:12`, documentation `2355:5929`,
 * annex `2355:5931`, COMPONENT_SET `2346:3069`), recorded as text in the evidence of the `figma-docs-accepted`
 * gate of DSA-169, and the spec `fichas/blocos/collapsible-option-group.md`. The block creates no token: it
 * takes the tokens of `nph-collapsible` and of the pieces it carries. The decisions G-PD3, G-PD4, G-PD5 and
 * G-PD8 of DSA-169 follow their recommended and provisional behavior until the code owner decides.
 * - the block is one `nph-collapsible` of the `line` type, `flush`, indicator at the end, and nothing else
 *   around it: no card, no outline;
 * - `label` (required): the title, the name of what opens. `description`: one text, the same closed and open,
 *   written by the consumer from the context of the screen. Both wrap and are never cut;
 * - `optional-label`: the text of the badge that says the person can go on without opening the group, already
 *   localized, such as `Opcional`. It goes in the `tag` slot of the trigger, as an `nph-badge` secondary light, and
 *   it is read in the name of the trigger after the title. With no text there is no badge and the block warns in
 *   development: the badge is part of the design;
 * - `open` (reflects): the state, closed by default; it is the `open` of `nph-collapsible`. The person changes it
 *   and `nph-toggle` says so; the block lets that event through unchanged and keeps its own `open` equal to it.
 *   When a row has an error the page sets `open` on the group (and on the row), which fires no event (G-PD5);
 * - `size` (G-PD4): `default` or `large`, passed to `nph-collapsible`. The consumer picks `large` on a touch screen
 *   and at a narrow width; the block does not measure its width. `disabled` is passed too: the group leaves the
 *   Tab order and does not open or close;
 * - the default slot is the rows, content of the default slot of `nph-collapsible`. The block never reaches into
 *   a row: each row opens and closes by itself, and several may be open together (G-PD3). `collapsible/content-gap`
 *   is the space between the rows;
 * - `loading` (G-PD8): the content carries `aria-busy` and shows three loading rows in place of the slotted rows,
 *   each an outlined box on the `card/*` tokens with two `nph-skeleton` lines, a short one for the title and a long
 *   one for the second line, no icon and no action. They are decorative and hidden from assistive technology.
 *   Closed, the group looks as at rest;
 * - the block has no event of its own, no `::part` and no color property. Hover, focus and disabled come from
 *   `nph-collapsible`; the block draws no focus of its own;
 * - invalid input: an empty `label`, or a `size` outside the two, draws nothing and emits `console.error` only in
 *   development (the rule of P21).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-collapsible/nph-collapsible';
import '../../components/nph-skeleton/nph-skeleton';
import groupCss from './nph-collapsible-option-group.css?inline';

const TAG = 'nph-collapsible-option-group';

/** The two sizes of the trigger the set draws; the large one is for touch and 320 px. */
export const NPH_COLLAPSIBLE_OPTION_GROUP_SIZES = ['default', 'large'] as const;
export type NphCollapsibleOptionGroupSize = (typeof NPH_COLLAPSIBLE_OPTION_GROUP_SIZES)[number];

/** How many loading rows the block draws (G-PD8). */
export const NPH_COLLAPSIBLE_OPTION_GROUP_LOADING_ROWS = 3;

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

export class NphCollapsibleOptionGroup extends LitElement {
  static override styles = unsafeCSS(groupCss);

  static override properties = {
    /* The reflected ones are read by the internal CSS and by the consumer's selectors. */
    open: { type: Boolean, reflect: true },
    size: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    loading: { type: Boolean, reflect: true },
    label: { type: String },
    description: { type: String },
    optionalLabel: { type: String, attribute: 'optional-label' },
  };

  /** The group is open. Closed by default. */
  declare open: boolean;
  /** `default` or `large`. */
  declare size: NphCollapsibleOptionGroupSize;
  /** The group does not open or close and leaves the Tab order. */
  declare disabled: boolean;
  /** The content is busy: three loading rows replace the slotted rows. */
  declare loading: boolean;
  /** The title, already localized. Required. */
  declare label: string;
  /** What is inside, already localized. */
  declare description: string;
  /** The text of the badge, already localized. */
  declare optionalLabel: string;

  private badgeWarned = false;

  constructor() {
    super();
    this.open = false;
    this.size = 'default';
    this.disabled = false;
    this.loading = false;
    this.label = '';
    this.description = '';
    this.optionalLabel = '';
  }

  protected override willUpdate(_changed: PropertyValues): void {
    const sizeValid = (NPH_COLLAPSIBLE_OPTION_GROUP_SIZES as readonly string[]).includes(this.size);
    const labelValid = typeof this.label === 'string' && this.label.trim() !== '';
    if (!sizeValid) {
      devError(`"size" must be one of ${NPH_COLLAPSIBLE_OPTION_GROUP_SIZES.join(', ')}; got "${String(this.size)}". The piece draws nothing.`);
    }
    if (!labelValid) {
      devError('"label" is required: it is the title and the name of the trigger. The piece draws nothing without it.');
    }
    this.toggleAttribute(RENDERED_ATTRIBUTE, sizeValid && labelValid);
    const noBadge = (this.optionalLabel ?? '').trim() === '';
    if (sizeValid && labelValid && noBadge && !this.badgeWarned) {
      this.badgeWarned = true;
      devWarn('"optional-label" is empty: the badge that says the options are optional is part of the design.');
    }
    if (!noBadge) this.badgeWarned = false;
  }

  /** The person opened or closed the group: the block follows and the event goes on as it is. */
  private readonly onToggle = (event: Event): void => {
    const detail = (event as CustomEvent<{ open: boolean }>).detail;
    this.open = detail.open;
  };

  private renderLoadingRows(): TemplateResult {
    return html`<div class="loading-rows" aria-hidden="true">
      ${Array.from(
        { length: NPH_COLLAPSIBLE_OPTION_GROUP_LOADING_ROWS },
        () => html`<div class="loading-row">
          <nph-skeleton class="title" shape="line"></nph-skeleton>
          <nph-skeleton class="second" shape="line"></nph-skeleton>
        </div>`,
      )}
    </div>`;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const badge = (this.optionalLabel ?? '').trim();
    return html`
      <nph-collapsible
        type="line"
        appearance="flush"
        indicator="end"
        size=${this.size}
        label=${this.label.trim()}
        description=${(this.description ?? '').trim()}
        ?open=${this.open}
        ?disabled=${this.disabled}
        @nph-toggle=${this.onToggle}
      >
        ${badge === '' ? nothing : html`<nph-badge slot="tag" severity="secondary" emphasis="light" text=${badge}></nph-badge>`}
        <div class="rows" aria-busy=${this.loading ? 'true' : nothing}>
          ${this.loading ? this.renderLoadingRows() : html`<slot></slot>`}
        </div>
      </nph-collapsible>
    `;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphCollapsibleOptionGroup);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-collapsible-option-group': NphCollapsibleOptionGroup;
  }
}
