/**
 * VALIDATION stories of `nph-collapsible-option-group`, the Collapsible option group block.
 *
 * They prove the contract accepted in Figma (documentation `2355:5929`, annex `2355:5931`,
 * COMPONENT_SET `2346:3069`) and the decisions G-PD3, G-PD4, G-PD5 and G-PD8 of DSA-169: the two variants of
 * the set (closed and open); the trigger at rest, disabled and large; loading with the loading rows; the long
 * title and description, one row and the 320 px width; and the three required examples (closed, two rows
 * open for editing, and a row with an error that the page opened). Every story shows light and dark mode, in
 * the same story, through `data-nph-color-scheme` on the frame (P20, P67).
 *
 * The rows are demo rows written in the demo file only, until the Summary row with action block exists in
 * code (G-PD3). Hover and focus belong to `nph-collapsible`: they show up by moving the mouse over the
 * trigger and by entering the group with Tab; the component test measures them. Each page opens with what
 * it proves, from the dictionary (`validationPages.claims`). The example text and the captions come from the
 * language dictionary, under the key `collapsibleOptionGroupValidation` (`docs/i18n.md`, "Storybook"); the
 * labels of each row are the technical attributes, the same in any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { DESCRIPTION_EXCEPTION, DISABLED_CONTENT_EXCEPTION } from '../../components/nph-collapsible/nph-collapsible.demo';
import { bothModes, optionGroup } from './nph-collapsible-option-group.demo';
import type { DemoEditor, OptionGroupTexts } from './nph-collapsible-option-group.demo';

/*
 * Every story shows a description, so the gate leaves out the axe rule `label-content-name-mismatch`, with the reason and
 * the decision of `nph-collapsible` (P72; DESCRIPTION_EXCEPTION): the name of the trigger is its title and the description
 * is its accessible description. The story with a disabled group that is open also leaves out `color-contrast`
 * (DISABLED_CONTENT_EXCEPTION): the text of an inactive component is exempt from WCAG 1.4.3.
 */
const meta: Meta = {
  title: 'Blocs/nph-collapsible-option-group/Validation',
  parameters: DESCRIPTION_EXCEPTION,
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).collapsibleOptionGroupValidation;
}

function textOf(context: GlobalsContext | undefined, error = false): OptionGroupTexts {
  const v = t(context);
  const scheduleEditor: DemoEditor = { fieldLabel: v.scheduleField, date: v.scheduleDate, cancel: v.cancel, save: v.save };
  const deadlineEditor: DemoEditor = error
    ? { fieldLabel: v.deadlineField, date: v.errorDate, error: v.errorMessage, cancel: v.cancel, save: v.saveDeadline }
    : { fieldLabel: v.deadlineField, date: v.deadlineDate, cancel: v.cancel, save: v.saveDeadline };
  return {
    label: v.label,
    description: v.description,
    optional: v.optional,
    rows: [
      { icon: 'calendar', title: v.scheduleTitle, second: v.scheduleSecond, action: v.change, close: v.close, editor: scheduleEditor },
      { icon: 'bell', title: v.deadlineTitle, second: v.deadlineSecond, action: v.set, close: v.close, editor: deadlineEditor },
      { icon: 'folder', title: v.finishTitle, second: v.finishSecond, action: v.view },
    ],
  };
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-collapsible-option-group', storyId: `blocs-nph-collapsible-option-group-validation--${storyId}` }, content);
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

/** The two variants of the set: state closed and state open. */
export const Variants: Story = {
  name: 'Variants',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'variants',
      html`${label('state=closed')} ${bothModes(captions, () => optionGroup({ texts }))} ${label('state=open')}
      ${bothModes(captions, () => optionGroup({ texts, open: true }))}`,
    );
  },
};

/** The trigger at rest, disabled (closed and open) and large. Hover and focus come from the collapsible: use the mouse and Tab. */
export const TriggerStates: Story = {
  name: 'Trigger states',
  parameters: DISABLED_CONTENT_EXCEPTION,
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'trigger-states',
      html`${label(v.restCaption)} ${bothModes(captions, () => optionGroup({ texts }))} ${label('disabled')}
      ${bothModes(captions, () => html`<div style=${stack}>${optionGroup({ texts, disabled: true })} ${optionGroup({ texts, disabled: true, open: true })}</div>`)}
      ${label('size=large')} ${bothModes(captions, () => optionGroup({ texts, size: 'large' }))}`,
    );
  },
};

/** Loading: three loading rows in place of the rows, with aria-busy; closed, the group looks as at rest. */
export const Loading: Story = {
  name: 'Loading',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'loading',
      html`${label('state=open loading')} ${bothModes(captions, () => optionGroup({ texts, open: true, loading: true }))} ${label('state=closed loading')}
      ${bothModes(captions, () => optionGroup({ texts, loading: true }))}`,
    );
  },
};

/** The limits: a long title and description, one row, and the 320 px width with the large trigger. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'limits',
      html`${label(v.longCaption)}
      ${bothModes(captions, () => optionGroup({ texts, open: true, label: v.longLabel, description: v.longDescription }))}
      ${label(v.singleCaption)} ${bothModes(captions, () => optionGroup({ texts, open: true, rows: [0] }))} ${label(v.narrowCaption)}
      ${bothModes(captions, () => optionGroup({ texts, open: true, size: 'large', label: v.longLabel, description: v.longDescription }), 'narrow')}`,
    );
  },
};

/** The three required examples, in light and dark mode. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.closedCaption)} ${bothModes(captions, () => optionGroup({ texts: textOf(context) }))} ${label(v.twoOpenCaption)}
      ${bothModes(captions, () => optionGroup({ texts: textOf(context), open: true, openRows: [0, 1] }))} ${label(v.errorCaption)}
      ${bothModes(captions, () => optionGroup({ texts: textOf(context, true), open: true, openRows: [1] }))}`,
    );
  },
};
