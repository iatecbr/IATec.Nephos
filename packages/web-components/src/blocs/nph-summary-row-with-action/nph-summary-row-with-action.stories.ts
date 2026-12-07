/**
 * VALIDATION stories of `nph-summary-row-with-action`, the Summary row with action block.
 *
 * They prove the contract accepted in Figma (documentation `2065:12846`, annex `2065:12609`, COMPONENT_SET
 * `663:4669`) and the decisions of DSA-177: the row closed and open, with and without icon and action, stacked and
 * side by side; the states (hover and focus of the action, loading of the action, loading on save, loading of the
 * value, no permission, pending or error in the value, empty value, long value); the three required examples (closed
 * with icon and action, open with editor, the row without action); and the limits (a long label and value below
 * 600 px, a long word, the 320 px width with the large buttons, and several rows stacked). Every story shows
 * light and dark mode, in the same story, through `data-nph-color-scheme` on the frame (P20, P67).
 *
 * Hover and focus come from nph-button: move the mouse over the action and press Tab; the component test
 * measures the rest. Each page opens with what it proves, from the dictionary (`validationPages.claims`). The
 * example text and the captions come from the language dictionary, under the key `summaryRowValidation`
 * (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, row, rows } from './nph-summary-row-with-action.demo';
import type { RowTexts } from './nph-summary-row-with-action.demo';

const meta: Meta = {
  title: 'Blocs/nph-summary-row-with-action/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).summaryRowValidation;
}

function rowTexts(context: GlobalsContext | undefined): RowTexts {
  const v = t(context);
  return {
    label: v.label,
    value: v.value,
    action: v.action,
    collapse: v.collapse,
    cancel: v.cancel,
    save: v.save,
    fieldLabel: v.fieldLabel,
    fieldValue: v.fieldValue,
    emptyValue: v.emptyValue,
    pendingValue: v.pendingValue,
    longLabel: v.longLabel,
    longValue: v.longValue,
    longWord: v.longWord,
    secondLabel: v.secondLabel,
    secondValue: v.secondValue,
    thirdLabel: v.thirdLabel,
    thirdValue: v.thirdValue,
  };
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-summary-row-with-action', storyId: `blocs-nph-summary-row-with-action-validation--${storyId}` }, content);
}

function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}

/** The set: closed and open, with and without icon and action, stacked and side by side. */
export const Variants: Story = {
  name: 'Variants',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = rowTexts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'variants',
      html`${label(v.closedCaption)} ${bothModes(captions, () => row(texts))} ${label(v.noIconCaption)}
      ${bothModes(captions, () => row(texts, { icon: '' }))} ${label(v.noActionCaption)}
      ${bothModes(captions, () => row(texts, { action: false }))} ${label(v.sideBySideCaption)}
      ${bothModes(captions, () => row(texts, { layout: 'side-by-side' }))} ${label(v.openCaption)}
      ${bothModes(captions, () => row(texts, { open: true }))} ${label(v.openSideBySideCaption)}
      ${bothModes(captions, () => row(texts, { open: true, layout: 'side-by-side' }))}`,
    );
  },
};

/** The states: loading of the action, on save and of the value, no permission, pending, empty and long value. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = rowTexts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'states',
      html`${label(v.interactionCaption)} ${bothModes(captions, () => row(texts))} ${label(v.actionLoadingCaption)}
      ${bothModes(captions, () => row(texts, { actionLoading: true }))} ${label(v.saveLoadingCaption)}
      ${bothModes(captions, () => row(texts, { open: true, saveLoading: true }))} ${label(v.valueLoadingCaption)}
      ${bothModes(captions, () => row(texts, { valueLoading: true }))} ${label(v.noPermissionCaption)}
      ${bothModes(captions, () => row(texts, { action: false }))} ${label(v.pendingCaption)}
      ${bothModes(captions, () => row(texts, { value: texts.pendingValue, valueError: true }))} ${label(v.emptyCaption)}
      ${bothModes(captions, () => row(texts, { value: texts.emptyValue }))} ${label(v.longValueCaption)}
      ${bothModes(captions, () => row(texts, { value: texts.longValue }), 'reading')}`,
    );
  },
};

/** The three required examples: closed with icon and action, open with editor, and the row without action. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = rowTexts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.exampleOneCaption)} ${bothModes(captions, () => row(texts))} ${label(v.exampleTwoCaption)}
      ${bothModes(captions, () => row(texts, { open: true }))} ${label(v.exampleThreeCaption)}
      ${bothModes(captions, () => row(texts, { action: false }))}`,
    );
  },
};

/** The limits: a long label and value, a long word, the 320 px width with the large buttons, and several rows stacked. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = rowTexts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'limits',
      html`${label(v.longCaption)}
      ${bothModes(captions, () => row(texts, { label: texts.longLabel, value: texts.longValue }), 'reading')} ${label(v.longWordCaption)}
      ${bothModes(captions, () => row(texts, { value: texts.longWord }), 'reading')} ${label(v.narrowCaption)}
      ${bothModes(captions, () => row(texts, { label: texts.longLabel, value: texts.longValue, size: 'large' }), 'narrow')} ${label(v.narrowOpenCaption)}
      ${bothModes(captions, () => row(texts, { open: true, size: 'large' }), 'narrow')} ${label(v.stackedCaption)}
      ${bothModes(captions, () => rows(texts))}`,
    );
  },
};
