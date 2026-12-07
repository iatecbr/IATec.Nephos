/**
 * VALIDATION stories of `nph-edit-panel`, the Edit panel block.
 *
 * They prove the contract accepted in Figma (documentation `2317:15120`, COMPONENT_SET `2306:9124`)
 * and the decisions EP-PD1 to EP-PD10 of DSA-170: the eight variants of the set (width default and
 * narrow, each at rest, loading, saving and save error); the header with Back, the badge and the
 * header divider on; the danger tertiary action in focus; required examples 1 and 3 (example 2, the discard confirmation, enters when
 * EP-PD2 is answered); the limits of the Matrix (one field, a long body, a long title, the load
 * failure, an open list inside the panel, a short window and 320 px); and the success toast. Every
 * story shows light and dark mode, in the same story, through `data-nph-color-scheme` on the frame
 * (P20, P67).
 *
 * The panel is a modal dialog that covers the window, so each one is shown in an `iframe` of the
 * `Edit panel frame` story, at the width and the height asked: the block chooses its width by the
 * width of the window, never by a property. Hover, focus, disabled and loading belong to the
 * pieces; the component test measures them, the danger focus border included. Each page opens with
 * what it proves, from the dictionary (`validationPages.claims`). The example text and the captions
 * come from the language dictionary, under the key `editPanelValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-toast-region/nph-toast-region';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { framePage, panelFrame } from './nph-edit-panel.demo';
import type { EditPanelTexts, FrameParameters, Scheme } from './nph-edit-panel.demo';

const meta: Meta = {
  title: 'Blocs/nph-edit-panel/Validation',
  argTypes: {
    scheme: { control: 'radio', options: ['light', 'dark'] },
    state: { control: 'radio', options: ['rest', 'loading', 'saving', 'save-error'] },
    parts: { control: 'radio', options: ['on', 'off'] },
    body: { control: 'select', options: ['form', 'one', 'long', 'list', 'failed'] },
    title: { control: 'radio', options: ['short', 'long'] },
    danger: { control: 'radio', options: ['on', 'off'] },
    focus: { control: 'radio', options: ['tertiary', 'none'] },
  },
  args: { scheme: 'light', state: 'rest', parts: 'off', body: 'form', title: 'short', danger: 'off', focus: 'none' },
};
export default meta;
type Story = StoryObj;

const FRAME_ID = 'blocs-nph-edit-panel-validation--edit-panel-frame';
const SCHEMES: readonly Scheme[] = ['light', 'dark'];
const STATES = ['rest', 'loading', 'saving', 'save-error'] as const;

/** A wide window (past the 768 px breakpoint), a narrow one (the 320 px window) and the heights of the frames. */
const WIDE = 1024;
const NARROW = 320;
const TALL = 640;
const SHORT = 480;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).editPanelValidation;
}
function textOf(context: GlobalsContext | undefined): EditPanelTexts {
  return t(context) as unknown as EditPanelTexts;
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-edit-panel', storyId: `blocs-nph-edit-panel-validation--${storyId}` }, content);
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

/** One framed panel in each scheme, side by side, under a label. */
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

/** The eight variants of the set: the width (default and narrow) by the state (rest, loading, saving, save error). */
export const Variants: Story = {
  name: 'Variants',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const widths = [
      ['default', WIDE],
      ['narrow', NARROW],
    ] as const;
    return frame(
      context,
      'variants',
      html`${widths.flatMap(([width, pixels]) =>
        STATES.map((state) => inBothSchemes(`width=${width} state=${state}`, pixels, TALL, { state }, captions)),
      )}`,
    );
  },
};

/** The header with Back, the badge and the header divider on, in the default and the narrow width. */
export const HeaderParts: Story = {
  name: 'Header parts',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'header-parts',
      html`${inBothSchemes('width=default back badge divider', WIDE, TALL, { parts: 'on' }, captions)}
      ${inBothSchemes('width=narrow back badge divider', NARROW, TALL, { parts: 'on' }, captions)}
      ${label(v.headerPartsCaption)}`,
    );
  },
};

/** Required examples 1 (the permissions of a folder, over the list) and 3 (the save error, default and narrow). */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.example1Caption)} ${inBothSchemes('1', WIDE, TALL, {}, captions)} ${label(v.example3Caption)}
      ${inBothSchemes('3 default', WIDE, TALL, { state: 'save-error' }, captions)}
      ${inBothSchemes('3 narrow', NARROW, TALL, { state: 'save-error' }, captions)}`,
    );
  },
};

/** The danger tertiary action in focus: its border is `focus/border` and the halo stays the danger one (EP-PD6). */
export const DangerFocus: Story = {
  name: 'Danger focus',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'danger-focus',
      html`${inBothSchemes('danger tertiary action, focus', WIDE, TALL, { danger: 'on', focus: 'tertiary' }, captions)}
      ${label(v.dangerFocusCaption)}`,
    );
  },
};

/** The limits of the Matrix: one field, a long body, a long title, the load failure, an open list, a short window and 320 px. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'limits',
      html`${inBothSchemes('one field', WIDE, TALL, { body: 'one' }, captions)}
      ${inBothSchemes('long body', WIDE, TALL, { body: 'long' }, captions)}
      ${inBothSchemes('long title', NARROW, TALL, { title: 'long', parts: 'on' }, captions)}
      ${inBothSchemes('load failure', WIDE, TALL, { body: 'failed' }, captions)}
      ${inBothSchemes('open list', WIDE, TALL, { body: 'list' }, captions)}
      ${inBothSchemes('short window', WIDE, SHORT, { body: 'long' }, captions)}
      ${inBothSchemes('320 px', NARROW, TALL, { body: 'long' }, captions)} ${label(v.limitsCaption)}`,
    );
  },
};

/** After the save the panel closes and the toast region of the page says it: the success toast. */
export const SuccessToast: Story = {
  name: 'Success toast',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    return frame(
      context,
      'success-toast',
      html`${label(v.successToastCaption)}
        <nph-toast-region label=${v.toastRegionLabel}>
          <nph-notification placement="toast" severity="success" description=${texts.successText} hide-close></nph-notification>
        </nph-toast-region>`,
    );
  },
};

/** What the `iframe` of the other stories loads: the list with the panel open, from the arguments. Not a page of its own. */
export const EditPanelFrame: Story = {
  name: 'Edit panel frame',
  render: (args, context: GlobalsContext) => framePage(textOf(context), args),
};
