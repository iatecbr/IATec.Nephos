/**
 * VALIDATION stories of `nph-footer-action-bar`, the Footer action bar block.
 *
 * They prove the contract accepted in Figma (documentation `371:3164`, COMPONENT_SET `351:1991`)
 * and the decisions F-PD1 to F-PD10 of DSA-165: the sixteen variants of the set (Back isolated or
 * grouped, main action as button or split button, divider or card background, in a row and
 * stacked); the states default, loading, always enabled with the validation on click, send error,
 * three-action ceiling with a long label and stacked below the minimum width; the three required
 * examples; and the fixed bar over a scrolling content. Every story shows light and dark mode, in
 * the same story, through `data-nph-color-scheme` on the frame (P20, P67). The frame decides the
 * layout: the block measures its own width, so the narrow frame is 320 px and the wide one holds
 * the row.
 *
 * Hover, focus, disabled and loading belong to the pieces in the slots: they show up by moving the
 * mouse over an action and by entering the bar with Tab; the component test measures them. Each
 * page opens with what it proves, from the dictionary (`validationPages.claims`). The example text
 * and the captions come from the language dictionary, under the key `footerActionBarValidation`
 * (`docs/i18n.md`, "Storybook"); the labels of each row are the technical attributes, the same in
 * any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, errorAbove, footerActionBar, scrollBox } from './nph-footer-action-bar.demo';
import type { FooterBarMain, FooterBarOptions, FooterBarTexts, FooterBarWidth } from './nph-footer-action-bar.demo';
import type { NphFooterActionBarBackground, NphFooterActionBarBackPosition } from './nph-footer-action-bar';

const meta: Meta = {
  title: 'Blocs/nph-footer-action-bar/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).footerActionBarValidation;
}

function textOf(context: GlobalsContext | undefined): FooterBarTexts {
  const v = t(context);
  return {
    back: v.back,
    secondary: v.secondary,
    main: v.main,
    mainGrouped: v.mainGrouped,
    cancel: v.cancel,
    draft: v.draft,
    more: v.more,
    menuLabel: v.menuLabel,
    menuItems: [v.menuFirst, v.menuSecond],
    label: v.label,
  };
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-footer-action-bar', storyId: `blocs-nph-footer-action-bar-validation--${storyId}` }, content);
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

const POSITIONS: readonly NphFooterActionBarBackPosition[] = ['isolated', 'grouped'];
const MAINS: readonly FooterBarMain[] = ['button', 'split'];
const BACKGROUNDS: readonly NphFooterActionBarBackground[] = ['divider', 'card'];

/** The eight variants of the set at one width: position of Back, main action and background. */
function matrixAt(context: GlobalsContext | undefined, width: FooterBarWidth): TemplateResult {
  const v = t(context);
  const texts = textOf(context);
  return bothModes(
    { light: v.lightCaption, dark: v.darkCaption },
    () =>
      html`<div style=${stack}>
        ${BACKGROUNDS.flatMap((background) =>
          POSITIONS.flatMap((backPosition) =>
            MAINS.map(
              (main) =>
                html`<div style=${stack}>
                  ${label(`back-position=${backPosition} main=${main} background=${background}`)}
                  ${footerActionBar({ texts, backPosition, background, main })}
                </div>`,
            ),
          ),
        )}
      </div>`,
    width,
  );
}

/** The eight variants of the set in a row: Back isolated or grouped, button or split, divider or card. */
export const Row: Story = {
  name: 'Row',
  render: (_args, context: GlobalsContext) => frame(context, 'row', matrixAt(context, 'wide')),
};

/** The same eight variants below the minimum width: every button at full width, the main action on top. */
export const Stacked: Story = {
  name: 'Stacked',
  render: (_args, context: GlobalsContext) => frame(context, 'stacked', matrixAt(context, 'narrow')),
};

/** The states of the bar, each in light and dark mode. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const notice = (heading: string, description: string, retry: string): TemplateResult =>
      errorAbove({ heading, description, retry, close: v.closeLabel });
    const state = (caption: string, content: () => TemplateResult, width: FooterBarWidth = 'wide'): TemplateResult =>
      html`${label(caption)} ${bothModes(captions, content, width)}`;
    const options: FooterBarOptions = { texts };
    return frame(
      context,
      'states',
      html`<div style=${stack}>
        ${state(v.defaultCaption, () => footerActionBar(options))}
        ${state(v.loadingCaption, () => footerActionBar({ ...options, loading: true, status: v.loadingStatus }))}
        ${state(
          v.validationCaption,
          () => html`<div style=${stack}>
            ${notice(v.validationHeading, v.validationDescription, '')} ${footerActionBar(options)}
          </div>`,
        )}
        ${state(
          v.errorCaption,
          () => html`<div style=${stack}>${notice(v.errorHeading, v.errorDescription, v.retry)} ${footerActionBar(options)}</div>`,
        )}
        ${state(
          v.ceilingCaption,
          () => footerActionBar({ ...options, actions: { back: true, cancel: true, draft: true, secondary: true }, mainText: v.longMain }),
        )}
        ${state(v.stackedCaption, () => footerActionBar({ ...options, actions: { cancel: true } }), 'narrow')}
      </div>`,
    );
  },
};

/** The three required examples: a step of a flow, a form, and a first step. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.stepCaption)} ${bothModes(captions, () => footerActionBar({ texts }))} ${label(v.formCaption)}
      ${bothModes(captions, () => footerActionBar({ texts, backPosition: 'grouped', actions: { cancel: true, secondary: false }, mainText: v.formMain }))}
      ${label(v.firstStepCaption)}
      ${bothModes(captions, () =>
        footerActionBar({
          texts,
          backPosition: 'grouped',
          actions: { back: false, cancel: true, draft: true, secondary: false },
          mainText: v.firstMain,
        }),
      )}`,
    );
  },
};

/** The fixed bar: sticky at the bottom of its scroll container, with the bottom scroll padding of its height. */
export const FixedBar: Story = {
  name: 'Fixed bar',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    return frame(
      context,
      'fixed-bar',
      html`${label(v.fixedCaption)}
      ${scrollBox(
        html`<p style="margin: 0;">${v.fixedContent}</p>`,
        footerActionBar({ texts }),
        v.fieldLabel,
      )}`,
    );
  },
};
