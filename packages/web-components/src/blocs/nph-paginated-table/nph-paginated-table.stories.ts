/**
 * VALIDATION stories of `nph-paginated-table`, the Paginated table block.
 *
 * They prove the contract accepted in Figma (documentation `783:28569`, COMPONENT_SET `35:1131`)
 * and the provisional decisions T-PD1 to T-PD13 of DSA-164: the four structures of the set
 * (complete, without bar, without pagination, with bulk selection), the states of the
 * documentation (default, loading, fully empty, no results and the load error), the footer chosen by
 * the width of the table area, and the required examples. Every story shows light and dark mode, in
 * the same story, through `data-nph-color-scheme` on the frame (P20, P67). The frame decides the
 * width: the block measures its own container, so the wide frame is the app width, the middle one
 * the reading width and the narrow one 320 px, which is also below the 768 px breakpoint.
 *
 * Hover, focus, sort and selection belong to the `nph-data-table` and to the pieces it carries:
 * they show up by moving the mouse over the table and by entering the block with Tab; the
 * component test measures the focus order, `aria-sort`, the status region and `aria-busy`. Each page
 * opens with what it proves, from the dictionary (`validationPages.claims`). The example text and
 * the captions come from the language dictionary, under the key `paginatedTableValidation`
 * (`docs/i18n.md`, "Storybook"); the labels of each row are the technical attributes, the same in
 * any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, paginatedTable } from './nph-paginated-table.demo';
import type { PaginatedTableText, Structure, TableState, TableWidth } from './nph-paginated-table.demo';

const meta: Meta = {
  title: 'Blocs/nph-paginated-table/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).paginatedTableValidation;
}
function textOf(context: GlobalsContext | undefined): PaginatedTableText {
  return t(context) as PaginatedTableText;
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-paginated-table', storyId: `blocs-nph-paginated-table-validation--${storyId}` }, content);
}

/* Demonstration frame. Not a precedent for component CSS. */
const stack = 'display: flex; flex-direction: column; gap: var(--nph-space-stack);';
function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}

/** The four structures of the set, each in light and dark. The structure is what the consumer gives. */
export const Structures: Story = {
  name: 'Structures',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textOf(context);
    const one = (structure: Structure, caption: string): TemplateResult =>
      html`${label(`structure=${structure}`)} ${bothModes({ light: caption, dark: caption }, () => paginatedTable(text, { structure }))}`;
    return frame(
      context,
      'structures',
      html`<div style=${stack}>
        ${one('complete', v.completeCaption)} ${one('without-bar', v.withoutBarCaption)} ${one('without-pagination', v.withoutPaginationCaption)}
        ${one('bulk-selection', v.bulkSelectionCaption)}
      </div>`,
    );
  },
};

/** The states of the documentation: default, loading, fully empty, no results and the load error. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const one = (state: TableState, width: TableWidth = 'wide'): TemplateResult =>
      html`${label(width === 'wide' ? `state=${state}` : `state=${state} width=${width}`)}
      ${bothModes(captions, () => paginatedTable(text, state === 'default' ? { state, sort: { key: 'deadline', direction: 'ascending' } } : { state }), width)}`;
    return frame(
      context,
      'states',
      html`<div style=${stack}>${one('default')} ${one('loading')} ${one('empty')} ${one('no-results')} ${one('error')} ${one('error', 'narrow')}</div>`,
    );
  },
};

/** The footer follows the width of the table area, never the window: wide, middle and narrow. */
export const FooterByWidth: Story = {
  name: 'Footer by width',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textOf(context);
    const one = (width: TableWidth, caption: string): TemplateResult =>
      html`${label(`footer=${width}`)} ${bothModes({ light: caption, dark: caption }, () => paginatedTable(text), width)}`;
    return frame(
      context,
      'footer-by-width',
      html`<div style=${stack}>${one('wide', v.footerWideCaption)} ${one('middle', v.footerMiddleCaption)} ${one('narrow', v.footerNarrowCaption)}</div>`,
    );
  },
};

/** The three required examples: the complete list, the short list without pagination, and no results. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`<div style=${stack}>
        ${label(v.exampleList)} ${bothModes(captions, () => paginatedTable(text))} ${label(v.exampleShort)}
        ${bothModes(captions, () => paginatedTable(text, { structure: 'without-pagination' }))} ${label(v.exampleNoResults)}
        ${bothModes(captions, () => paginatedTable(text, { state: 'no-results' }))}
      </div>`,
    );
  },
};
