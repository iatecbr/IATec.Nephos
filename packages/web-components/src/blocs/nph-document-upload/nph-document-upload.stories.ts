/**
 * VALIDATION stories of `nph-document-upload`, the Document upload block.
 *
 * They prove the contract accepted in Figma (documentation `2249:19556`, annex `2249:19584`, COMPONENT_SET
 * `2060:614`) and the decisions of DSA-178: the block inside the Form section, with `Nome` and `Tipo` stacked and side by
 * side by the width of the block (668 px); the states of the zone (rest, empty list, zone error, limit, disabled), of
 * the items (ready, uploading, sent, error and done) and of `Nome` and `Tipo` (filled, error and disabled); the three
 * required examples (document sent, limit reached, type error); and the limits (many items, a long file name, the 320 px
 * width, loading and disabled). Every story shows light and dark mode, in the same story, through
 * `data-nph-color-scheme` on the frame (P20, P67).
 *
 * Hover, focus and dragging come from the pieces: move the mouse over the zone button, press Tab, and drag a file over
 * the zone. The component test measures the composition. Each page opens with what it proves, from the dictionary
 * (`validationPages.claims`). The example text and the captions come from the language dictionary, under the key
 * `documentUploadValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, doneFiles, documentUpload, limitFiles, longFiles, manyFiles, statusFiles } from './nph-document-upload.demo';
import type { DocumentTexts } from './nph-document-upload.demo';

const meta: Meta = {
  title: 'Blocs/nph-document-upload/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).documentUploadValidation;
}

function texts(context: GlobalsContext | undefined): DocumentTexts {
  const v = t(context);
  return {
    heading: v.heading,
    fileLabel: v.fileLabel,
    prompt: v.prompt,
    buttonText: v.buttonText,
    buttonTextEmpty: v.buttonTextEmpty,
    draggingText: v.draggingText,
    rule: v.rule,
    limitText: v.limitText,
    limitRule: v.limitRule,
    uploadingText: v.uploadingText,
    sentText: v.sentText,
    doneText: v.doneText,
    retryText: v.retryText,
    removeLabel: v.removeLabel,
    cancelLabel: v.cancelLabel,
    addedText: v.addedText,
    sentAnnouncement: v.sentAnnouncement,
    errorAnnouncement: v.errorAnnouncement,
    removedAnnouncement: v.removedAnnouncement,
    typeReason: v.typeReason,
    countReason: v.countReason,
    sizeReason: v.sizeReason,
    networkReason: v.networkReason,
    fileContract: v.fileContract,
    fileMinutes: v.fileMinutes,
    fileAmendment: v.fileAmendment,
    fileLong: v.fileLong,
    nameLabel: v.nameLabel,
    namePlaceholder: v.namePlaceholder,
    nameValue: v.nameValue,
    nameError: v.nameError,
    typeLabel: v.typeLabel,
    typePlaceholder: v.typePlaceholder,
    typeError: v.typeError,
    types: [
      { value: 'contract', label: v.typeContract },
      { value: 'amendment', label: v.typeAmendment },
      { value: 'other', label: v.typeOther },
    ],
  };
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-document-upload', storyId: `blocs-nph-document-upload-validation--${storyId}` }, content);
}

function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}

/** The two layouts of `Nome` and `Tipo`: side by side from 668 px of the block, and stacked below it. */
export const Layout: Story = {
  name: 'Layout',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = texts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const files = doneFiles(text);
    return frame(
      context,
      'layout',
      html`${label(v.sideBySideCaption)} ${bothModes(captions, () => documentUpload(text, { files, filled: true }))} ${label(v.stackedCaption)}
      ${bothModes(captions, () => documentUpload(text, { files, filled: true }), 'reading')}`,
    );
  },
};

/** The states of the zone, of the items and of the fields `Nome` and `Tipo`. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = texts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'states',
      html`${label(v.interactionCaption)} ${bothModes(captions, () => documentUpload(text))} ${label(v.itemsCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: statusFiles(text), filled: true }))} ${label(v.fieldErrorCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: doneFiles(text), nameError: true, typeError: true }))} ${label(v.disabledCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: doneFiles(text), filled: true, disabled: true }))}`,
    );
  },
};

/** The three required examples: document sent, limit of files reached, and type error. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = texts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.exampleOneCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: doneFiles(text), filled: true }))} ${label(v.exampleTwoCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: limitFiles(text), filled: true }))} ${label(v.exampleThreeCaption)}
      ${bothModes(captions, () => documentUpload(text, { zoneError: text.typeReason, filled: true }))}`,
    );
  },
};

/** The limits: many items, a long file name, the narrow container down to 320 px, loading and disabled. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = texts(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const loading = statusFiles(text).filter((entry) => entry.status === 'uploading');
    return frame(
      context,
      'limits',
      html`${label(v.emptyCaption)} ${bothModes(captions, () => documentUpload(text))} ${label(v.manyCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: manyFiles(text), maxFiles: 8 }))} ${label(v.longNameCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: longFiles(text) }), 'reading')} ${label(v.narrowCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: doneFiles(text), filled: true, size: 'large' }), 'narrow')} ${label(v.loadingCaption)}
      ${bothModes(captions, () => documentUpload(text, { files: loading }))}`,
    );
  },
};
