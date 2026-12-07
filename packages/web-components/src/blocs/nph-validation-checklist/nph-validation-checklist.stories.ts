/**
 * VALIDATION stories of `nph-validation-checklist`, the Validation checklist block.
 *
 * They prove the contract accepted in Figma (documentation `2248:12711`, annex `2248:12717`, component sets
 * `715:1140`, `716:1230` and `716:1162`) and the recommended decisions of DSA-176: the four states of the row
 * (met, not met, not applicable and pending); the informative list with and without subtitle and empty; the
 * attestation in default and in group error, with and without the required mark and the help text; the three
 * required examples; and the limits (long texts that wrap, many items and the 288 px of a 320 px window). Every
 * story shows light and dark mode, in the same story, through `data-nph-color-scheme` on the frame (P20, P67).
 *
 * The block is read only in the list and has no behavior of its own in the attestation: hover and focus of a box
 * belong to `nph-checkbox`; the component test measures the block. Each page opens with what it proves, from the
 * dictionary (`validationPages.claims`). The example text and the captions come from the language dictionary,
 * under the key `validationChecklistValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { attestation, bothModes, statusList } from './nph-validation-checklist.demo';
import type { AttestationTexts, StatusTexts } from './nph-validation-checklist.demo';
import type { NphValidationChecklistItem } from './nph-validation-checklist';
const meta: Meta = {
  title: 'Blocs/nph-validation-checklist/Validation',
};
export default meta;
type Story = StoryObj;
/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).validationChecklistValidation;
}
function statusTexts(context: GlobalsContext | undefined, subtitle = true): StatusTexts {
  const v = t(context);
  return { heading: v.heading, subtitle: subtitle ? v.subtitle : '', emptyText: v.emptyText };
}
function attestationTexts(context: GlobalsContext | undefined): AttestationTexts {
  const v = t(context);
  return {
    label: v.attestationLabel,
    help: v.help,
    error: v.error,
    boxes: [
      { text: v.boxOne, checked: true },
      { text: v.boxTwo, checked: true },
      { text: v.boxThree, checked: false },
    ],
  };
}
function metItems(context: GlobalsContext | undefined): NphValidationChecklistItem[] {
  const v = t(context);
  return [
    { state: 'met', text: v.metOne },
    { state: 'met', text: v.metTwo },
    { state: 'met', text: v.metThree },
  ];
}
function allStates(context: GlobalsContext | undefined): NphValidationChecklistItem[] {
  const v = t(context);
  return [
    { state: 'met', text: v.metOne },
    { state: 'not-met', text: v.notMet, badge: v.badgeNotMet },
    { state: 'not-applicable', text: v.notApplicable, badge: v.badgeNotApplicable },
    { state: 'pending', text: v.pending },
  ];
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-validation-checklist', storyId: `blocs-nph-validation-checklist-validation--${storyId}` }, content);
}
function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}
function captionsOf(context: GlobalsContext | undefined): { light: string; dark: string } {
  const v = t(context);
  return { light: v.lightCaption, dark: v.darkCaption };
}
/** The informative list with its four row states, with and without subtitle, and the empty list. */
export const StatusList: Story = {
  name: 'Status list',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'status-list',
      html`${label(v.statesCaption)} ${bothModes(captions, () => statusList(statusTexts(context), allStates(context)))} ${label(v.noSubtitleCaption)}
      ${bothModes(captions, () => statusList(statusTexts(context, false), allStates(context)))} ${label(v.emptyCaption)}
      ${bothModes(captions, () => statusList(statusTexts(context), []))}`,
    );
  },
};
/** The attestation: default, with the required mark and the help text, and in group error. */
export const Attestation: Story = {
  name: 'Attestation',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = captionsOf(context);
    const texts = attestationTexts(context);
    return frame(
      context,
      'attestation',
      html`${label(v.attestationDefaultCaption)} ${bothModes(captions, () => attestation(texts))} ${label(v.attestationRequiredCaption)}
      ${bothModes(captions, () => attestation(texts, { required: true, showHelp: true }))} ${label(v.attestationErrorCaption)}
      ${bothModes(captions, () => attestation(texts, { required: true, showError: true }))}`,
    );
  },
};
/** The three required examples: default, a not-met row with its badge, and the group error. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = captionsOf(context);
    const texts = attestationTexts(context);
    const notMet: NphValidationChecklistItem[] = [
      { state: 'met', text: v.metOne },
      { state: 'not-met', text: v.notMet, badge: v.badgeNotMet },
      { state: 'met', text: v.metTwo },
    ];
    return frame(
      context,
      'required-examples',
      html`${label(v.exampleOneCaption)}
      ${bothModes(captions, () => html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-section);">${statusList(statusTexts(context), metItems(context))}${attestation(texts)}</div>`)}
      ${label(v.exampleTwoCaption)} ${bothModes(captions, () => statusList(statusTexts(context), notMet))} ${label(v.exampleThreeCaption)}
      ${bothModes(captions, () => attestation(texts, { required: true, showError: true }))}`,
    );
  },
};
/** The limits: long texts that wrap in both roles, seven items, and the 288 px usable at 320 px. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = captionsOf(context);
    const long: NphValidationChecklistItem[] = [
      { state: 'not-met', text: v.longText, badge: v.badgeNotMet },
      { state: 'met', text: v.longText },
    ];
    const seven: NphValidationChecklistItem[] = Array.from({ length: 7 }, (_unused, index) => ({
      state: index % 3 === 1 ? ('not-met' as const) : ('met' as const),
      text: `${v.metOne} ${index + 1}`,
      ...(index % 3 === 1 ? { badge: v.badgeNotMet } : {}),
    }));
    const texts = attestationTexts(context);
    const longAttestation: AttestationTexts = {
      ...texts,
      label: v.longText,
      boxes: texts.boxes.map((box) => ({ ...box, text: v.longText })),
    };
    return frame(
      context,
      'limits',
      html`${label(v.longCaption)} ${bothModes(captions, () => statusList(statusTexts(context), long))} ${label(v.longAttestationCaption)}
      ${bothModes(captions, () => attestation(longAttestation, { required: true }))} ${label(v.manyCaption)}
      ${bothModes(captions, () => statusList(statusTexts(context), seven))} ${label(v.narrowCaption)}
      ${bothModes(captions, () => statusList(statusTexts(context), long), 'narrow')}
      ${bothModes(captions, () => attestation(longAttestation, { required: true, showError: true }), 'narrow')}`,
    );
  },
};
