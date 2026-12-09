/**
 * VALIDATION stories of `nph-app-grid`, the App grid block.
 *
 * They prove the contract accepted in Figma (documentation `2215:7054`, COMPONENT_SET `2818:25026`)
 * and the decisions GC-PD1 to GC-PD12 of DSA-195: the grouped and the flat content on the wide,
 * medium and phone screens; the four states of the Empty and loading states block in place of the
 * grid; the limits (the phone width, four columns, long text, many apps and the icon at the start);
 * and the four required examples. Every story shows light and dark mode, in the same story, through
 * `data-nph-color-scheme` on the frame (P20, P67). The frame is the width of the block, and the block
 * measures it: the columns and the phone screen follow that width, never the window.
 *
 * Hover and focus belong to the cards: they show up by moving the mouse over a card and by entering
 * the grid with Tab; the component test measures them. Each page opens with what it proves, from the
 * dictionary (`validationPages.claims`). The example text and the captions come from the language
 * dictionary, under the key `appGridValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { appGrid, bothModes, caption } from './nph-app-grid.demo';
import type { AppGridOptions, AppGridScreen, AppGridTexts } from './nph-app-grid.demo';
const meta: Meta = {
  title: 'Blocs/nph-app-grid/Validation',
};
export default meta;
type Story = StoryObj;
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).appGridValidation;
}
function textOf(context: GlobalsContext | undefined): AppGridTexts {
  return t(context);
}
function frame(context: GlobalsContext | undefined, storyId: string, content: ReturnType<typeof html>) {
  return validationPage(context, { piece: 'nph-app-grid', storyId: `blocs-nph-app-grid-validation--${storyId}` }, content);
}
/** One example in both modes, with its caption above. */
function exampleOf(context: GlobalsContext | undefined, screen: AppGridScreen, text: string, options: Omit<AppGridOptions, 'texts'> = {}) {
  const v = t(context);
  const texts = textOf(context);
  return html`${caption(text)} ${bothModes({ light: v.lightCaption, dark: v.darkCaption }, () => appGrid({ texts, ...options }), screen)}`;
}
/** The grouped content on the three screens of the set. */
export const Grouped: Story = {
  name: 'Grouped',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'grouped',
      html`${exampleOf(context, 'wide', v.groupedWideCaption)} ${exampleOf(context, 'medium', v.groupedMediumCaption)}
      ${exampleOf(context, 'phone', v.groupedPhoneCaption)}`,
    );
  },
};
/** The flat content on the three screens of the set. */
export const Flat: Story = {
  name: 'Flat',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const flat = { content: 'flat', body: false } as const;
    return frame(
      context,
      'flat',
      html`${exampleOf(context, 'wide', v.flatWideCaption, flat)} ${exampleOf(context, 'medium', v.flatMediumCaption, flat)}
      ${exampleOf(context, 'phone', v.flatPhoneCaption, flat)}`,
    );
  },
};
/** The four states of the Empty and loading states block, in place of the grid. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'states',
      html`${exampleOf(context, 'wide', v.loadingCaption, { state: 'loading' })} ${exampleOf(context, 'wide', v.emptyCaption, { state: 'empty' })}
      ${exampleOf(context, 'wide', v.noResultsCaption, { state: 'no-results' })} ${exampleOf(context, 'wide', v.errorCaption, { state: 'error' })}
      ${exampleOf(context, 'phone', v.errorPhoneCaption, { state: 'error' })}`,
    );
  },
};
/** The limits: the phone width, four columns, long text, many apps and the icon at the start. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'limits',
      html`${exampleOf(context, 'phone', v.limitMinimumCaption, { content: 'flat', flatCount: 1 })}
      ${exampleOf(context, 'wider', v.limitMaximumCaption, { content: 'flat', flatCount: 4, body: false })}
      ${exampleOf(context, 'phone', v.limitLongCaption, { content: 'flat', long: true })}
      ${exampleOf(context, 'wide', v.limitManyCaption, { content: 'flat', flatCount: 12 })}
      ${exampleOf(context, 'wide', v.limitIconCaption, { start: 'icon', areaCount: 2 })}`,
    );
  },
};
/** The four required examples. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'required-examples',
      html`${exampleOf(context, 'wide', v.example1)} ${exampleOf(context, 'wide', v.example2, { content: 'flat', body: false })}
      ${exampleOf(context, 'phone', v.example3)}
      ${(['loading', 'empty', 'no-results', 'error'] as const).map((state, index) => exampleOf(context, 'wide', index === 0 ? v.example4 : '', { state }))}`,
    );
  },
};
