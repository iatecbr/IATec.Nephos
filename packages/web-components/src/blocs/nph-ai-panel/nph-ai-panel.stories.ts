/**
 * VALIDATION stories of `nph-ai-panel`, the AI panel block.
 *
 * They prove the contract accepted in Figma (documentation `2267:3833`, annex `2267:3835`,
 * COMPONENT_SET `2255:955`) and the decisions AI-PD1 to AI-PD10 of DSA-171: the six variants of the
 * set (the inline and the modal form, each in result, generating and error); the detection line on
 * and off; the error of a document with no text, with no `Tentar de novo`; the three required
 * examples; the limits of the Matrix (a long value in a pair, a long list in the modal, a short
 * window, a screen below 768 px and a send with several files); the toast of the copy; and the screen
 * without the block. Every story shows light and dark mode, in the same story, through
 * `data-nph-color-scheme` on the frame (P20, P67).
 *
 * The inline form is a card in the page. The modal covers the window, so each one is shown in an
 * `iframe` of the `AI panel frame` story, at the width and the height asked: the block chooses the
 * footer by the width of the window, never by a property. In the inline generating state the card
 * waits one second before it shows (AI-PD9), so it appears after that second. Hover and focus belong
 * to the pieces. Each page opens with what it proves, from the dictionary (`validationPages.claims`).
 * The example text and the captions come from the language dictionary, under the key
 * `aiPanelValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import '../../components/nph-button/nph-button';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-toast-region/nph-toast-region';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { aiPanel, bothModes, framePage, panelFrame } from './nph-ai-panel.demo';
import type { AiPanelTexts, FrameParameters, Scheme } from './nph-ai-panel.demo';

const meta: Meta = {
  title: 'Blocs/nph-ai-panel/Validation',
  argTypes: {
    scheme: { control: 'radio', options: ['light', 'dark'] },
    form: { control: 'radio', options: ['inline', 'modal'] },
    state: { control: 'radio', options: ['result', 'generating', 'error'] },
    detection: { control: 'radio', options: ['on', 'off'] },
    notext: { control: 'radio', options: ['on', 'off'] },
    data: { control: 'select', options: ['default', 'long-value', 'long-list'] },
    scenario: { control: 'select', options: ['none', 'send', 'menu'] },
  },
  args: { scheme: 'light', form: 'inline', state: 'result', detection: 'on', notext: 'off', data: 'default', scenario: 'none' },
};
export default meta;
type Story = StoryObj;

const FRAME_ID = 'blocs-nph-ai-panel-validation--ai-panel-frame';
const SCHEMES: readonly Scheme[] = ['light', 'dark'];
const STATES = ['result', 'generating', 'error'] as const;

/** A wide window (past the 768 px breakpoint), a narrow one (375 px), and the heights of the frames. */
const WIDE = 1024;
const NARROW = 375;
const TALL = 640;
const SHORT = 220;
const CARD_WIDTH = '560px';
const CARD_NARROW = '320px';

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).aiPanelValidation;
}
function textOf(context: GlobalsContext | undefined): AiPanelTexts {
  return t(context) as unknown as AiPanelTexts;
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-ai-panel', storyId: `blocs-nph-ai-panel-validation--${storyId}` }, content);
}

/* Demonstration frame. Not a precedent for component CSS. */
const stack = 'display: flex; flex-direction: column; gap: var(--nph-space-stack);';
const wrap = 'display: flex; flex-wrap: wrap; gap: var(--nph-space-stack);';
function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}

/** One framed modal in each scheme, side by side, under a label. */
function inBothSchemes(
  heading: string,
  width: number,
  height: number,
  parameters: Partial<FrameParameters>,
  captions: { light: string; dark: string },
): TemplateResult {
  return html`<div style=${stack}>
    ${label(heading)}
    <div style=${wrap}>
      ${SCHEMES.map((scheme) =>
        panelFrame(width, height, { ...parameters, scheme }, `${heading}, ${scheme === 'light' ? captions.light : captions.dark}`, FRAME_ID),
      )}
    </div>
  </div>`;
}

/** The six variants of the set: the form by the state, in light and dark mode. */
export const Variants: Story = {
  name: 'Variants',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'variants',
      html`${STATES.map(
        (state) =>
          html`<div style=${stack}>
            ${label(`form=inline state=${state}`)} ${bothModes(captions, () => aiPanel({ texts, form: 'inline', state }), CARD_WIDTH)}
          </div>`,
      )}
      ${STATES.map((state) => inBothSchemes(`form=modal state=${state}`, WIDE, TALL, { form: 'modal', state }, captions))}
      ${label(v.variantsCaption)}`,
    );
  },
};

/** The detection line on and off in the inline result: on it sits above the pairs, off the card shows only the pairs. */
export const DetectionLine: Story = {
  name: 'Detection line',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'detection-line',
      html`${label('detection on')} ${bothModes(captions, () => aiPanel({ texts, detection: true }), CARD_WIDTH)} ${label('detection off')}
      ${bothModes(captions, () => aiPanel({ texts, detection: false }), CARD_WIDTH)} ${label(v.detectionCaption)}`,
    );
  },
};

/** The error of a document with no text has no action; the passing failure has `Tentar de novo`. */
export const NoText: Story = {
  name: 'No text',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'no-text',
      html`${label('inline, passing failure')} ${bothModes(captions, () => aiPanel({ texts, state: 'error' }), CARD_WIDTH)}
      ${label('inline, document with no text')} ${bothModes(captions, () => aiPanel({ texts, state: 'error', noText: true }), CARD_WIDTH)}
      ${inBothSchemes('modal, document with no text', WIDE, TALL, { form: 'modal', state: 'error', notext: 'on' }, captions)} ${label(v.noTextCaption)}`,
    );
  },
};

/** The three required examples: check before sending, the summary from the list, and the error to generate. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const without = (): TemplateResult => html`<div style=${stack}>
      <p style="margin: 0; color: var(--nph-color-foreground);">${texts.sendField}</p>
      <div style="display: flex; flex-wrap: wrap; gap: var(--nph-space-inline);">
        <nph-button severity="secondary" emphasis="outline">${texts.toolOne}</nph-button>
        <nph-button severity="secondary" emphasis="outline">${texts.toolTwo}</nph-button>
      </div>
      <div style="display: flex; justify-content: flex-end;"><nph-button>${texts.sendLabel}</nph-button></div>
    </div>`;
    return frame(
      context,
      'required-examples',
      html`${label(v.example1Caption)} ${inBothSchemes('1 send', WIDE, TALL, { scenario: 'send' }, captions)}
      ${label(v.withoutAiCaption)} ${bothModes(captions, without, CARD_WIDTH)} ${label(v.example2Caption)}
      ${inBothSchemes('2 list', WIDE, TALL, { scenario: 'menu' }, captions)} ${label(v.example3Caption)}
      ${bothModes(captions, () => aiPanel({ texts, state: 'error' }), CARD_WIDTH)}
      ${bothModes(captions, () => aiPanel({ texts, state: 'error', noText: true }), CARD_WIDTH)}`,
    );
  },
};

/** The limits of the Matrix: a long value, a long list, a short window, below 768 px and several files. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const files = (): TemplateResult => html`<div style=${stack}>
      <ul style="margin: 0; padding-inline-start: var(--nph-space-stack); color: var(--nph-color-foreground);">
        ${texts.files.map((file) => html`<li style=${file === texts.selectedFile ? 'font-weight: 600;' : ''}>${file}</li>`)}
      </ul>
      ${aiPanel({ texts })}
    </div>`;
    return frame(
      context,
      'limits',
      html`${label('long value in a pair')} ${bothModes(captions, () => aiPanel({ texts, data: 'long-value' }), CARD_WIDTH)}
      ${label('320 px')} ${bothModes(captions, () => aiPanel({ texts, data: 'long-value' }), CARD_NARROW)}
      ${inBothSchemes('long list in the modal', WIDE, TALL, { form: 'modal', data: 'long-list' }, captions)}
      ${inBothSchemes('short window', NARROW, SHORT, { form: 'modal' }, captions)}
      ${inBothSchemes('below 768 px', NARROW, TALL, { form: 'modal' }, captions)} ${label(v.severalFilesCaption)}
      ${bothModes(captions, files, CARD_WIDTH)} ${label(v.limitsCaption)}`,
    );
  },
};

/** After `Copiar resumo` the page writes the clipboard and its toast region says `Resumo copiado`. */
export const CopyToast: Story = {
  name: 'Copy toast',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    return frame(
      context,
      'copy-toast',
      html`${label(v.copyToastCaption)}
        <div style=${stack}>
          ${aiPanel({ texts })}
          <nph-toast-region label=${texts.toastRegionLabel}>
            <nph-notification placement="toast" severity="success" description=${texts.copiedText} hide-close></nph-notification>
          </nph-toast-region>
        </div>`,
    );
  },
};

/** What the `iframe` of the other stories loads: the page and the block, from the arguments. Not a page of its own. */
export const AiPanelFrame: Story = {
  name: 'AI panel frame',
  render: (args, context: GlobalsContext) => framePage(textOf(context), args),
};
