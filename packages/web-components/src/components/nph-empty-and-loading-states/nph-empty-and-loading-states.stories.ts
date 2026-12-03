/**
 * VALIDATION stories of `nph-empty-and-loading-states`, the Empty and loading states block.
 *
 * They prove the contract accepted in Figma (documentation `1592:856`, COMPONENT_SET
 * `226:43388`) and the provisional decisions E-PD1 to E-PD14 of DSA-161: the six states of the set
 * (loading with a known shape, loading with an unknown shape, fully empty, no results, the error
 * on one line and the error stacked), and the two required examples. Every story shows light and
 * dark mode, in the same story, through `data-nph-color-scheme` on the frame (P20, P67). The frame
 * decides the layout: the block measures its container, so the narrow frame is 320 px, below the
 * 768 px breakpoint, and the wide one is past it.
 *
 * Hover, focus and disabled belong to the `nph-button` of Clear filters and to the Try again of
 * the `nph-notification`: they show up by moving the mouse over the action and by entering the
 * block with Tab; the component test measures the status region and the focus order. Each page
 * opens with what it proves, from the dictionary (`validationPages.claims`). The example text and
 * the captions come from the language dictionary, under the key `emptyAndLoadingStatesValidation`
 * (`docs/i18n.md`, "Storybook"); the labels of each row are the technical attributes, the same in
 * any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { block, bothModes, tableHeader } from './nph-empty-and-loading-states.demo';
import type { StatesTexts, StatesWidth, TableTexts } from './nph-empty-and-loading-states.demo';

const meta: Meta = {
  title: 'Components/nph-empty-and-loading-states/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).emptyAndLoadingStatesValidation;
}
function textOf(context: GlobalsContext | undefined): StatesTexts {
  const v = t(context);
  return {
    loadingLabel: v.loadingLabel,
    emptyHeading: v.emptyHeading,
    emptyDescription: v.emptyDescription,
    noResultsHeading: v.noResultsHeading,
    noResultsDescription: v.noResultsDescription,
    countText: v.countText,
    clearLabel: v.clearLabel,
    errorText: v.errorText,
    retryLabel: v.retryLabel,
  };
}
function tableTextOf(context: GlobalsContext | undefined): TableTexts {
  const v = t(context);
  return { name: v.columnName, unit: v.columnUnit };
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-empty-and-loading-states', storyId: `components-nph-empty-and-loading-states-validation--${storyId}` }, content);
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

/** Loading, known shape and unknown shape, each in light and dark. */
export const Loading: Story = {
  name: 'Loading',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'loading',
      html`${label('state=loading')} ${bothModes(captions, () => block({ texts, state: 'loading' }))} ${label('state=loading-unknown')}
      ${bothModes(captions, () => block({ texts, state: 'loading-unknown' }))}`,
    );
  },
};

/** Fully empty, and no results with Clear filters next to the empty piece as a sibling. */
export const EmptyStates: Story = {
  name: 'Empty states',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'empty-states',
      html`${label('state=empty')} ${bothModes(captions, () => block({ texts, state: 'empty' }))} ${label('state=no-results')}
      ${bothModes(captions, () => block({ texts, state: 'no-results' }))}`,
    );
  },
};

/** The error is one line from 768 px of container and stacked below it, never by the window. */
export const ErrorState: Story = {
  name: 'Error',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const at = (width: StatesWidth): TemplateResult =>
      html`${label(`state=error width=${width}`)} ${bothModes(captions, () => block({ texts, state: 'error' }), width)}`;
    return frame(context, 'error-state', html`<div style=${stack}>${at('wide')} ${at('narrow')}</div>`);
  },
};

/** The two required examples: a list that fails to load, with and without the table, and a list that finds nothing. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const tableTexts = tableTextOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.errorCaption)} ${bothModes(captions, () => block({ texts, state: 'error' }))} ${label(v.errorTableCaption)}
      ${bothModes(captions, () => html`${tableHeader(tableTexts)}${block({ texts, state: 'error' })}`)} ${label(v.noResultsCaption)}
      ${bothModes(captions, () => block({ texts, state: 'no-results' }))}`,
    );
  },
};
