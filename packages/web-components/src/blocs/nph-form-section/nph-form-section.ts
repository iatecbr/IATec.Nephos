/**
 * `nph-form-section` — the Form section block: a container that groups the fields of one subject of a form,
 * with a header that carries the section title and an open slot below it for fields, switches, a divider, a
 * notice or any other piece, in any number and order. One instance is one section; several subjects are
 * several instances, stacked by the parent with `space/section`.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:7`, documentation `2231:1373`,
 * annex `2231:2110`, single COMPONENT `1397:251`, no COMPONENT_SET), recorded as text in the evidence of the
 * `figma-docs-accepted` gate of DSA-175, and the spec `fichas/blocos/form-section.md`. The block creates no
 * token. The decisions DP-FS1, DP-FS4 and DP-FS5 of DSA-175 follow their recommended and provisional behavior
 * until the code owner decides; DP-FS2 is decided (the token `form-section/gap`, not in the repository yet).
 * - the container is a local piece of the block (DP-FS3): `color/card`, the outline `color/border-subtle` in
 *   `border/width`, `radius/surface`, the padding `space/surface-padding` and the shadow `elevation/raised`, in
 *   light and dark. It takes the width of the form column and the height of its content (DP-FS4);
 * - `heading` (required): the section title, already localized. It is a heading of the block itself, never
 *   `nph-page-header` and never a second h1 (DP-FS1): `role="heading"` with `aria-level`, as the title of
 *   `nph-card`, in `text/heading-md` and `color/foreground`. It wraps and is never cut;
 * - `heading-level`: 2 to 6, default 2, the level below the h1 of the page (DP-FS1);
 * - the default slot is the content, everything below the header: each item takes the width of the slot, in
 *   the order the author gives. Header to slot and between the items: 24 px, `--nph-core-space-600` until the
 *   token `form-section/gap` of DP-FS2 exists, a declared exception to A24 and A25 of design.md (debt);
 * - the block is not interactive (DP-FS5): no event, no state, no landmark, no role on the container and no
 *   focus of its own. Loading, error, disabled and focus belong to the pieces in the slot; an error of the
 *   whole area is an inline `nph-notification` that the product places (DP-FS6). It does not animate;
 * - invalid input: an empty `heading`, or a `heading-level` outside 2 to 6, draws nothing and emits
 *   `console.error` only in development (the rule of P21).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import sectionCss from './nph-form-section.css?inline';

const TAG = 'nph-form-section';

/** The levels of the section title: below the h1 of the page, never h1 (DP-FS1). */
export const NPH_FORM_SECTION_HEADING_LEVELS = [2, 3, 4, 5, 6] as const;
export type NphFormSectionHeadingLevel = (typeof NPH_FORM_SECTION_HEADING_LEVELS)[number];

/** Internal mark, not API: present only while the piece draws something. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV) {
    console.error(`[${TAG}] ${message}`);
  }
}

export class NphFormSection extends LitElement {
  static override styles = unsafeCSS(sectionCss);

  static override properties = {
    heading: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
  };

  /** The section title, already localized. Required. */
  declare heading: string;
  /** The level of the title, 2 to 6. */
  declare headingLevel: NphFormSectionHeadingLevel;

  constructor() {
    super();
    this.heading = '';
    this.headingLevel = 2;
  }

  protected override willUpdate(_changed: PropertyValues): void {
    const level: unknown = this.headingLevel;
    const levelValid = (NPH_FORM_SECTION_HEADING_LEVELS as readonly unknown[]).includes(level);
    const headingValid = typeof this.heading === 'string' && this.heading.trim() !== '';
    if (!levelValid) {
      devError(`"heading-level" must be one of ${NPH_FORM_SECTION_HEADING_LEVELS.join(', ')}; got "${String(level)}". The piece draws nothing.`);
    }
    if (!headingValid) {
      devError('"heading" is required: the section title marks where the section starts. The piece draws nothing without it.');
    }
    this.toggleAttribute(RENDERED_ATTRIBUTE, levelValid && headingValid);
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    return html`<div class="section">
      <div class="heading" role="heading" aria-level=${String(this.headingLevel)}>${this.heading.trim()}</div>
      <slot></slot>
    </div>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphFormSection);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-form-section': NphFormSection;
  }
}
