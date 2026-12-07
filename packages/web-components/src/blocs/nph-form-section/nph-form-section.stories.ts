/**
 * VALIDATION stories of `nph-form-section`, the Form section block.
 *
 * They prove the contract accepted in Figma (documentation `2231:1373`, annex `2231:2110`, single COMPONENT
 * `1397:251`) and the decisions DP-FS1, DP-FS4 and DP-FS5 of DSA-175: the component with the header on, in
 * the default state and with a long title that wraps; the two required examples (the default content, and
 * two sections of one form stacked with `space/section`); and the limits (an empty slot, many items, and a
 * narrow column of 256 px). Every story shows light and dark mode, in the same story, through
 * `data-nph-color-scheme` on the frame (P20, P67).
 *
 * The block is not interactive: hover, focus, error and disabled belong to the pieces of the slot, each by its
 * spec; the component test measures the block. Each page opens with what it proves, from the dictionary
 * (`validationPages.claims`). The example text and the captions come from the language dictionary, under the
 * key `formSectionValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, defaultContent, formSection, twoSections } from './nph-form-section.demo';
import type { DefaultTexts, TwoSectionsTexts } from './nph-form-section.demo';

const meta: Meta = {
  title: 'Blocs/nph-form-section/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).formSectionValidation;
}

function defaultTexts(context: GlobalsContext | undefined): DefaultTexts {
  const v = t(context);
  return {
    heading: v.heading,
    inputLabel: v.inputLabel,
    inputValue: v.inputValue,
    selectLabel: v.selectLabel,
    choices: [
      { value: 'o1', label: v.option },
      { value: 'o2', label: v.optionOther },
    ],
    textareaLabel: v.textareaLabel,
    textareaValue: v.inputValue,
    switchGroup: v.switchGroup,
    switchOn: v.switchOn,
    switchOff: v.switchOff,
  };
}

function twoSectionsTexts(context: GlobalsContext | undefined): TwoSectionsTexts {
  const v = t(context);
  return {
    personal: v.personal,
    name: v.name,
    nameValue: v.nameValue,
    email: v.email,
    emailValue: v.emailValue,
    department: v.department,
    departments: [
      { value: 'finance', label: v.finance },
      { value: 'people', label: v.people },
    ],
    contact: v.contact,
    channel: v.channel,
    channels: [
      { value: 'email', label: v.channelEmail },
      { value: 'phone', label: v.channelPhone },
    ],
    notes: v.notes,
    notesValue: v.notesValue,
    alerts: v.alerts,
    alertEmail: v.alertEmail,
    alertSummary: v.alertSummary,
  };
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-form-section', storyId: `blocs-nph-form-section-validation--${storyId}` }, content);
}

function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}

/** The component with the header on: the default state, then a long title that wraps and moves the slot down. */
export const Default: Story = {
  name: 'Default',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = defaultTexts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'default',
      html`${label(v.defaultCaption)} ${bothModes(captions, () => formSection(texts.heading, defaultContent(texts)))} ${label(v.longCaption)}
      ${bothModes(captions, () => formSection(v.longHeading, defaultContent(texts)))}`,
    );
  },
};

/** The two required examples: the default content, and two sections of one form stacked with space/section. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = defaultTexts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.exampleOneCaption)} ${bothModes(captions, () => formSection(texts.heading, defaultContent(texts)))} ${label(v.exampleTwoCaption)}
      ${bothModes(captions, () => twoSections(twoSectionsTexts(context)))}`,
    );
  },
};

/** The limits: an empty slot, many items, and the narrow column of 256 px. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = defaultTexts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const many = html`${Array.from(
      { length: 8 },
      (_unused, index) => html`<nph-field label=${`${v.inputLabel} ${index + 1}`}><nph-input type="text" value=${v.inputValue}></nph-input></nph-field>`,
    )}`;
    return frame(
      context,
      'limits',
      html`${label(v.emptyCaption)} ${bothModes(captions, () => formSection(texts.heading, html``))} ${label(v.manyCaption)}
      ${bothModes(captions, () => formSection(texts.heading, many))} ${label(v.narrowCaption)}
      ${bothModes(captions, () => formSection(v.longHeading, defaultContent(texts)), 'narrow')}`,
    );
  },
};
