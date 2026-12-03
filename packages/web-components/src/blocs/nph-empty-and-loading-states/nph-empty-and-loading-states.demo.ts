/**
 * Demonstration frame of the `nph-empty-and-loading-states` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index
 * it. The scenery here — the framed figure and the width of the frame — is NOT a precedent for
 * component CSS: the block takes its measures from its own tokens and measures the width of its
 * container.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible
 * text comes from the language dictionary of the page that calls it.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import '../../components/nph-data-table/nph-data-table';
import './nph-empty-and-loading-states';
import type { NphEmptyAndLoadingState } from './nph-empty-and-loading-states';

export type Scheme = 'light' | 'dark';

/** Where the container is: from 768 px the error is one line, below it stacked. */
export type StatesWidth = 'wide' | 'narrow';

export interface StatesTexts {
  loadingLabel: string;
  emptyHeading: string;
  emptyDescription: string;
  noResultsHeading: string;
  noResultsDescription: string;
  countText: string;
  clearLabel: string;
  errorText: string;
  retryLabel: string;
}

export interface TableTexts {
  name: string;
  unit: string;
}

export interface StatesOptions {
  texts: StatesTexts;
  state: NphEmptyAndLoadingState;
  /** The number of skeleton lines of `loading`. */
  lines?: number;
}

/** One block in the given state. The width of the frame is the container the block measures. */
export function block({ texts, state, lines }: StatesOptions): TemplateResult {
  const showsEmptyPiece = state === 'empty' || state === 'no-results';
  return html`<nph-empty-and-loading-states
    state=${state}
    loading-label=${texts.loadingLabel}
    heading=${state === 'no-results' ? texts.noResultsHeading : texts.emptyHeading}
    description=${showsEmptyPiece ? (state === 'no-results' ? texts.noResultsDescription : texts.emptyDescription) : ''}
    count-text=${texts.countText}
    clear-label=${texts.clearLabel}
    error-text=${texts.errorText}
    retry-label=${texts.retryLabel}
    lines=${lines ?? 3}
  ></nph-empty-and-loading-states>`;
}

/** The header row of a table of the consumer, with no row: the block stands in place of the data (E-PD2). */
export function tableHeader(texts: TableTexts): TemplateResult {
  return html`<nph-data-table
    .columns=${[
      { key: 'name', header: texts.name },
      { key: 'unit', header: texts.unit },
    ]}
    .rows=${[]}
  ></nph-data-table>`;
}

/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens
 * (P67). A story is never duplicated per mode. The `width` is the frame of the container:
 * `narrow` is the smallest window the product supports, 320 px, below the 768 px breakpoint.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, width: StatesWidth = 'wide'): TemplateResult {
  const inline = width === 'narrow' ? 'var(--nph-layout-dialog-min-width)' : 'var(--nph-layout-max-app)';
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: ${inline}; max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, width: StatesWidth = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), width)} ${inScheme('dark', captions.dark, content(), width)}
  </div>`;
}
