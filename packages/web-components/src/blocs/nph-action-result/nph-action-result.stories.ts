/**
 * VALIDATION stories of `nph-action-result`, the Action result block.
 *
 * They prove the contract accepted in Figma (documentation `1848:2731`, annex `1852:4753`,
 * COMPONENT_SET `1735:1475`) and the decisions R-PD11 to R-PD28 of DSA-167: the five variants of the
 * set (success, warning and error, with or without the order, never in an error), the result title that
 * wraps with no cut and the actions stacked in a 320 px container, the three containers (a region of the
 * page, the whole page and the modal for an error or a warning), and the three required examples. Every
 * story shows light and dark mode, in the same story, through `data-nph-color-scheme` on the frame
 * (P20, P67).
 *
 * Hover and focus belong to the buttons in the actions: they show up by moving the mouse over an action
 * and by entering the block with Tab. Each page opens with what it proves, from the dictionary
 * (`validationPages.claims`). The example text and the captions come from the language dictionary,
 * under the key `actionResultValidation` (`docs/i18n.md`, "Storybook"); the labels of each row are the
 * technical attributes, the same in any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { actionResult, bothModes } from './nph-action-result.demo';
import type { ActionResultTexts, ActionResultWidth } from './nph-action-result.demo';
import type { NphActionResult, NphActionResultType } from './nph-action-result';
import '../../components/nph-button/nph-button';

const meta: Meta = {
  title: 'Blocs/nph-action-result/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).actionResultValidation;
}

function textOf(context: GlobalsContext | undefined): ActionResultTexts {
  const v = t(context);
  return {
    success: { heading: v.successHeading, description: v.description, text: v.successText, secondary: v.backToList, main: v.successMain },
    warning: { heading: v.warningHeading, description: v.description, text: v.warningText, secondary: v.backToList, main: v.warningMain },
    error: { heading: v.errorHeading, description: v.description, text: v.errorText, secondary: v.errorSecondary, main: v.errorMain },
    orderLabel: v.orderLabel,
    closeLabel: v.closeLabel,
    order: [v.personOne, v.personTwo, v.personThree],
    orderWhoSuffix: '',
    currentLabel: v.currentLabel,
    completedLabel: v.completedLabel,
    pendingLabel: v.pendingLabel,
    warningLabel: v.attentionLabel,
    timelineLabel: v.timelineLabel,
  };
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-action-result', storyId: `blocs-nph-action-result-validation--${storyId}` }, content);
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

/** The five variants of the set: type by support, with no order in an error. */
const VARIANTS: readonly { type: NphActionResultType; order: boolean }[] = [
  { type: 'success', order: false },
  { type: 'success', order: true },
  { type: 'warning', order: false },
  { type: 'warning', order: true },
  { type: 'error', order: false },
];

function variantsAt(context: GlobalsContext | undefined, width: ActionResultWidth, longHeading?: string): TemplateResult {
  const v = t(context);
  const texts = textOf(context);
  return bothModes(
    { light: v.lightCaption, dark: v.darkCaption },
    () =>
      html`<div style=${stack}>
        ${VARIANTS.map(
          ({ type, order }) =>
            html`<div style=${stack}>
              ${label(`type=${type} order=${order ? 'yes' : 'none'}`)}
              ${actionResult({ texts, type, order, ...(longHeading !== undefined && type === 'success' ? { heading: longHeading } : {}) })}
            </div>`,
        )}
      </div>`,
    width,
  );
}

/** The five variants of the set in a wide container, in light and dark mode. */
export const Variants: Story = {
  name: 'Variants',
  render: (_args, context: GlobalsContext) => frame(context, 'variants', variantsAt(context, 'wide')),
};

/** In a 320 px container the title wraps with no cut, and the two actions stack at full width, the main on top. */
export const Narrow: Story = {
  name: 'Narrow',
  render: (_args, context: GlobalsContext) => frame(context, 'narrow', variantsAt(context, 'narrow', t(context).longHeading)),
};

/** The three containers: a region of the page, the whole page, and the modal for an error or a warning. */
export const Containers: Story = {
  name: 'Containers',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const opener = (type: NphActionResultType, text: string): TemplateResult =>
      html`<div style=${stack}>
        <nph-button
          severity="secondary"
          @click=${(event: Event) => {
            const host = (event.target as HTMLElement).parentElement?.querySelector<NphActionResult>('nph-action-result');
            if (host) host.open = true;
          }}
          >${text}</nph-button
        >
        ${actionResult({ texts, type, container: 'modal' })}
      </div>`;
    return frame(
      context,
      'containers',
      html`${label(v.regionCaption)} ${bothModes(captions, () => actionResult({ texts, type: 'warning', order: true }))}
      ${label(v.pageCaption)} ${bothModes(captions, () => actionResult({ texts, type: 'error', container: 'page' }))}
      ${label(v.modalCaption)}
      <div style="display: flex; gap: var(--nph-space-inline); flex-wrap: wrap;">
        ${opener('error', v.openError)} ${opener('warning', v.openWarning)}
      </div>`,
    );
  },
};

/** The three required examples, in light and dark mode. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.sentCaption)} ${bothModes(captions, () => actionResult({ texts, type: 'success', order: true }))}
      ${label(v.pendingCaption)} ${bothModes(captions, () => actionResult({ texts, type: 'warning', order: true }))}
      ${label(v.notSentCaption)} ${bothModes(captions, () => actionResult({ texts, type: 'error' }))}`,
    );
  },
};
