/**
 * `nph-validation-checklist` — the Validation checklist block: a list that shows the result of each requirement of a
 * step or of a review, in one of two roles that never mix, chosen by `kind`.
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `7:14`, documentation `2248:12711`, annex
 * `2248:12717`, component sets `715:1140`, `716:1230` and `716:1162`), recorded as text in the evidence of the
 * `figma-docs-accepted` gate of DSA-176, and the spec `fichas/blocos/validation-checklist.md`. The block creates no
 * token and changes no piece. The decisions DP-VC1, DP-VC2, DP-VC4, DP-VC6 to DP-VC8 and DP-VC10 to DP-VC16 follow
 * their recommended and provisional behavior until the code owner decides.
 * - `kind="status"` (default), the informative status list, read only. `heading` names the list, `subtitle` is its
 *   optional description (the document name), and `items` are the rows, in the order given and never reordered:
 *   `{ state, text, badge? }`. `state` is `met` (`circle-check`), `not-met` (`circle-xmark`), `not-applicable`
 *   (`minus`) or `pending` (`clock`, no badge; Figma draws it as the met row with the clock icon, DP-VC16). The
 *   row icon is a decorative `nph-icon`, light, size `sm`; the text states the result, wraps and is never cut; an
 *   `nph-badge` closes the row only in `not-met` (danger, light) and `not-applicable` (secondary, light), with the
 *   `badge` text the page gives already localized (DP-VC7). With no item the list is not drawn and `empty-text`
 *   takes its place under the title and the subtitle. The list is a `ul` named by the title and described by the
 *   subtitle (DP-VC10), has no focus stop, no live region and no event (DP-VC8);
 * - `kind="attestation"`, the group the person checks. The default slot takes one `nph-field` the page writes, with
 *   its `label` (the group title), `required`, `help` and `error`, around the `nph-checkbox` options. The block
 *   cannot build it in its own root: `nph-field` reads its options as light DOM children and the `change` of a box
 *   does not leave a shadow root, and the block fires no event of its own (DP-VC16). `nph-field` names the group,
 *   describes it with the help or the error phrase, and writes `invalid`, so `aria-invalid`, on each box and on the
 *   group (fichas/nph-field.md). Only the width is the block's (DP-VC4);
 * - the block has no counter, no action per item, no card and no loading state, enables or disables no button
 *   (DP-VC1), animates nothing and takes no focus. The width is that of the container (DP-VC4);
 * - invalid input: a `kind` outside the two draws nothing; an item with an unknown `state` is skipped; a missing
 *   `heading`, a `not-met` or `not-applicable` item with no `badge`, and an attestation with no `nph-field` render
 *   anyway. Each emits `console.error` or `console.warn` only in development, once while it lasts (rule of P21).
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-badge/nph-badge';
import '../../components/nph-icon/nph-icon';
import checklistCss from './nph-validation-checklist.css?inline';
const TAG = 'nph-validation-checklist';
/** The two roles of the block; one list is one role (Annex C). */
export const NPH_VALIDATION_CHECKLIST_KINDS = ['status', 'attestation'] as const;
export type NphValidationChecklistKind = (typeof NPH_VALIDATION_CHECKLIST_KINDS)[number];
/** The result of a requirement. `pending` is the met row with the clock icon and no badge (DP-VC16). */
export const NPH_VALIDATION_CHECKLIST_STATES = ['met', 'not-met', 'not-applicable', 'pending'] as const;
export type NphValidationChecklistState = (typeof NPH_VALIDATION_CHECKLIST_STATES)[number];
/** One row of the informative list: the state, the result text and, where action is needed, the badge text. */
export interface NphValidationChecklistItem {
  state: NphValidationChecklistState;
  /** The result, already localized. It wraps and is never cut. */
  text: string;
  /** The badge word, already localized. Drawn only in `not-met` and `not-applicable`. */
  badge?: string;
}
/** The icon of each state: it follows the state and is never the only signal. */
const ICONS: Readonly<Record<NphValidationChecklistState, string>> = {
  met: 'circle-check',
  'not-met': 'circle-xmark',
  'not-applicable': 'minus',
  pending: 'clock',
};
/** The badge of each state that asks for action: its type, by meaning. Light emphasis, always. */
const BADGE_SEVERITY: Readonly<Partial<Record<NphValidationChecklistState, 'danger' | 'secondary'>>> = {
  'not-met': 'danger',
  'not-applicable': 'secondary',
};
const TITLE_ID = 'title';
const SUBTITLE_ID = 'subtitle';
/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devMessage(level: 'error' | 'warn', message: string): void {
  if (import.meta.env?.DEV) {
    console[level](`[${TAG}] ${message}`);
  }
}
function isState(value: unknown): value is NphValidationChecklistState {
  return (NPH_VALIDATION_CHECKLIST_STATES as readonly unknown[]).includes(value);
}
function hasText(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== '';
}
export class NphValidationChecklist extends LitElement {
  static override styles = unsafeCSS(checklistCss);
  static override properties = {
    kind: { type: String, reflect: true },
    heading: { type: String },
    subtitle: { type: String },
    items: { attribute: false },
    emptyText: { type: String, attribute: 'empty-text' },
  };
  /** The role: `status` (default), the informative list, or `attestation`, the group of boxes. */
  declare kind: NphValidationChecklistKind;
  /** The group title, already localized. It names the list. */
  declare heading: string;
  /** The optional subtitle of the list, with the document name. It describes the list. */
  declare subtitle: string;
  /** The rows, in a fixed order. */
  declare items: readonly NphValidationChecklistItem[];
  /** The short phrase that takes the place of the list when it has no item. */
  declare emptyText: string;
  /** The causes already reported, so each message shows once while it lasts. */
  private reported = new Set<string>();
  constructor() {
    super();
    this.kind = 'status';
    this.heading = '';
    this.subtitle = '';
    this.items = [];
    this.emptyText = '';
  }
  private report(level: 'error' | 'warn', key: string, message: string): void {
    if (this.reported.has(key)) return;
    this.reported.add(key);
    devMessage(level, message);
  }
  private get kindValid(): boolean {
    return (NPH_VALIDATION_CHECKLIST_KINDS as readonly unknown[]).includes(this.kind);
  }
  /** The rows that can be drawn: a known state and a text. Anything else is skipped. */
  private get rows(): readonly NphValidationChecklistItem[] {
    const items: unknown = this.items;
    if (!Array.isArray(items)) return [];
    return items.filter((item: unknown): item is NphValidationChecklistItem => {
      if (typeof item !== 'object' || item === null) return false;
      const { state, text } = item as Partial<NphValidationChecklistItem>;
      return isState(state) && hasText(text);
    });
  }
  protected override willUpdate(_changed: PropertyValues): void {
    this.reported.clear();
    if (!this.kindValid) {
      this.report('error', 'kind', `"kind" must be one of ${NPH_VALIDATION_CHECKLIST_KINDS.join(', ')}; got "${String(this.kind)}". The block draws nothing.`);
      return;
    }
    if (this.kind !== 'status') return;
    if (!hasText(this.heading)) {
      this.report('warn', 'heading', '"heading" is empty: the title names the list for assistive technology.');
    }
    const items: unknown = this.items;
    const given = Array.isArray(items) ? items.length : 0;
    if (given !== this.rows.length) {
      this.report('error', 'item', 'an item needs a "state" of met, not-met, not-applicable or pending, and a "text". The block skips it.');
    }
    for (const item of this.rows) {
      if (BADGE_SEVERITY[item.state] !== undefined && !hasText(item.badge)) {
        this.report('warn', `badge-${item.state}`, `an item in "${item.state}" asks for action and needs a "badge" text; the row shows no badge without it.`);
      }
    }
  }
  /** The attestation needs the `nph-field` that names the group; without it the boxes have no group name. */
  private readonly onSlotChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    const fields = slot.assignedElements({ flatten: true }).filter((element) => element.localName === 'nph-field');
    if (fields.length === 0) {
      this.report('warn', 'field', 'the attestation takes one nph-field in the default slot, around the nph-checkbox options.');
    }
  };
  private renderRow(item: NphValidationChecklistItem): TemplateResult {
    const severity = BADGE_SEVERITY[item.state];
    const badge = severity !== undefined && hasText(item.badge) ? item.badge.trim() : '';
    return html`<li class="row row--${item.state}">
      <span class="row__icon"><nph-icon name=${ICONS[item.state]} size="sm" aria-hidden="true"></nph-icon></span>
      <span class="row__text">${item.text.trim()}</span>
      ${badge === '' ? nothing : html`<span class="row__badge"><nph-badge severity=${severity ?? 'secondary'} emphasis="light" text=${badge}></nph-badge></span>`}
    </li>`;
  }
  private renderStatus(): TemplateResult {
    const rows = this.rows;
    const titled = hasText(this.heading);
    const subtitled = hasText(this.subtitle);
    return html`<div class="group">
      ${titled || subtitled
        ? html`<div class="header">
            ${titled ? html`<div class="title" id=${TITLE_ID}>${this.heading.trim()}</div>` : nothing}
            ${subtitled ? html`<div class="subtitle" id=${SUBTITLE_ID}>${this.subtitle.trim()}</div>` : nothing}
          </div>`
        : nothing}
      ${rows.length === 0
        ? hasText(this.emptyText)
          ? html`<p class="empty">${this.emptyText.trim()}</p>`
          : nothing
        : html`<ul
            class="list"
            role="list"
            aria-labelledby=${titled ? TITLE_ID : nothing}
            aria-describedby=${subtitled ? SUBTITLE_ID : nothing}
          >
            ${rows.map((item) => this.renderRow(item))}
          </ul>`}
    </div>`;
  }
  protected override render(): TemplateResult | typeof nothing {
    if (!this.kindValid) return nothing;
    if (this.kind === 'attestation') {
      return html`<div class="group"><slot @slotchange=${this.onSlotChange}></slot></div>`;
    }
    return this.renderStatus();
  }
}
if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphValidationChecklist);
}
declare global {
  interface HTMLElementTagNameMap {
    'nph-validation-checklist': NphValidationChecklist;
  }
}
