/**
 * Demonstration frame of the `nph-filter-bar` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it.
 * The scenery here (the framed figure, the width of the frame and the fieldsets of the example
 * groups) is NOT a precedent for component CSS: the block takes its measures from its own tokens.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-checkbox/nph-checkbox';
import '../../components/nph-option/nph-option';
import '../../components/nph-radio/nph-radio';
import '../../components/nph-select/nph-select';
import './nph-filter-bar';
import type { NphFilterBarFilter } from './nph-filter-bar';

export type Scheme = 'light' | 'dark';

/** Where the frame is: wide is past the 768 px breakpoint, narrow is the smallest window, 320 px. */
export type FilterBarWidth = 'wide' | 'narrow';

export interface FilterBarTexts {
  label: string;
  searchLabel: string;
  placeholder: string;
  filterLabel: string;
  panelTitle: string;
  panelDescription: string;
  closeLabel: string;
  clearLabel: string;
  cancelLabel: string;
  applyLabel: string;
  appliedLabel: string;
  removeLabel: string;
  removedText: string;
  clearedText: string;
  resultText: string;
  groupStatus: string;
  statusSigned: string;
  statusRefused: string;
  statusPending: string;
  groupSigner: string;
  signerPlaceholder: string;
  signers: readonly string[];
  groupDeadline: string;
  deadlines: readonly string[];
  onlyWaiting: string;
  applied: readonly [string, string];
}

/** The groups of the panel: Status (checkboxes), Signer (select) and Deadline (radios). */
export function groups(texts: FilterBarTexts, withDeadline: boolean): TemplateResult {
  const fieldset = 'border: 0; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--nph-space-stack-snug); min-inline-size: 0;';
  const legend = 'padding: 0; margin-block-end: var(--nph-space-stack-tight); font-family: var(--nph-text-label-md-strong-font-family); font-size: var(--nph-text-label-md-strong-font-size); font-weight: var(--nph-text-label-md-strong-font-weight); line-height: var(--nph-text-label-md-strong-line-height); color: var(--nph-color-foreground);';
  return html`
    <fieldset slot="filters" style=${fieldset}>
      <legend style=${legend}>${texts.groupStatus}</legend>
      <nph-checkbox text=${texts.statusSigned} name="status" value="signed" checked></nph-checkbox>
      <nph-checkbox text=${texts.statusRefused} name="status" value="refused" checked></nph-checkbox>
      <nph-checkbox text=${texts.statusPending} name="status" value="pending"></nph-checkbox>
    </fieldset>
    <fieldset slot="filters" style=${fieldset}>
      <legend style=${legend}>${texts.groupSigner}</legend>
      <nph-select label=${texts.groupSigner} placeholder=${texts.signerPlaceholder} name="signer">
        ${texts.signers.map((name, position) => html`<nph-option value=${String(position)}>${name}</nph-option>`)}
      </nph-select>
    </fieldset>
    ${withDeadline
      ? html`<fieldset slot="filters" style=${fieldset}>
          <legend style=${legend}>${texts.groupDeadline}</legend>
          ${texts.deadlines.map(
            (name, position) => html`<nph-radio text=${name} name="deadline" value=${String(position)} ?checked=${position === 0}></nph-radio>`,
          )}
        </fieldset>`
      : html`<nph-checkbox slot="filters" text=${texts.onlyWaiting} name="waiting"></nph-checkbox>`}
  `;
}

export interface FilterBarOptions {
  texts: FilterBarTexts;
  /** The panel is open. */
  open?: boolean;
  /** Whether the strip shows the two applied filters (the Figma `chips`). */
  chips?: boolean;
  /** The groups of the megamenu (with Deadline) or of the side panel (with the switch option), B-PD20 allows both. */
  deadline?: boolean;
}

/** One filter bar. The window decides the panel shape; the frame decides how the line wraps. */
export function filterBar({ texts, open = false, chips = true, deadline = true }: FilterBarOptions): TemplateResult {
  const filters: NphFilterBarFilter[] = chips
    ? [
        { key: 'signed', text: texts.applied[0] },
        { key: 'refused', text: texts.applied[1] },
      ]
    : [];
  return html`<nph-filter-bar
    label=${texts.label}
    search-label=${texts.searchLabel}
    placeholder=${texts.placeholder}
    filter-label=${texts.filterLabel}
    count=${filters.length}
    panel-title=${texts.panelTitle}
    panel-description=${texts.panelDescription}
    close-label=${texts.closeLabel}
    clear-label=${texts.clearLabel}
    cancel-label=${texts.cancelLabel}
    apply-label=${texts.applyLabel}
    applied-label=${texts.appliedLabel}
    remove-label=${texts.removeLabel}
    removed-text=${texts.removedText}
    cleared-text=${texts.clearedText}
    result-text=${texts.resultText}
    .filters=${filters}
    ?open=${open}
  >
    ${groups(texts, deadline)}
  </nph-filter-bar>`;
}

/** The measures of the frame: a wide frame is the width of the app, a narrow one is the 320 px window. */
export const FRAME_WIDTHS = {
  wide: 'var(--nph-layout-max-app)',
  narrow: 'var(--nph-layout-dialog-min-width)',
} as const;

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens
 * (P67). A story is never duplicated per mode. `room` leaves space under the bar for the open megamenu.
 */
export function inScheme(
  scheme: Scheme,
  caption: string,
  content: TemplateResult,
  inline: string = FRAME_WIDTHS.wide,
  room = false,
): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: ${inline}; max-inline-size: 100%; box-sizing: border-box; min-block-size: ${room ? 'calc(var(--nph-space-section) * 19)' : 'auto'};"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(
  captions: { light: string; dark: string },
  content: () => TemplateResult,
  inline: string = FRAME_WIDTHS.wide,
  room = false,
): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), inline, room)} ${inScheme('dark', captions.dark, content(), inline, room)}
  </div>`;
}

/**
 * The side panel covers the window, so it can only be shown at a narrow window: an `iframe` of the
 * `side-panel-frame` story, at the width asked, in the scheme asked. The path is relative to the
 * `iframe.html` of Storybook, which holds the story.
 */
export function sidePanelFrame(width: number, scheme: Scheme, title: string, storyId: string): TemplateResult {
  const source = `iframe.html?id=${storyId}&viewMode=story&args=scheme:${scheme}`;
  return html`<iframe
    title=${title}
    src=${source}
    loading="lazy"
    style="inline-size: ${width}px; max-inline-size: 100%; block-size: calc(var(--nph-space-section) * 22); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); background: var(--nph-color-background);"
  ></iframe>`;
}
