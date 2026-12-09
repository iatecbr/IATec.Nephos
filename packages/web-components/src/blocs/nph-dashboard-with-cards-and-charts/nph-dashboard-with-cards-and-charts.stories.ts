/**
 * VALIDATION stories of `nph-dashboard-with-cards-and-charts`, the Dashboard with cards and charts layout.
 *
 * They prove the contract accepted in Figma (documentation `3172:5704`, COMPONENT_SET `2823:22061`) and
 * the decisions PC-PD1 to PC-PD11 of DSA-200: the wide, medium and phone screens; the cases of the matrix
 * (loading, empty in the period, no result, an error in one chart card and an error in one indicator, each
 * card on its own, with the header of the chart card in view); the limits (the minimum, six indicators, more
 * than six series and long titles); and the three required examples. Every story shows light and dark mode,
 * in the same story, through `data-nph-color-scheme` on the frame (P20, P67). The frame is the width of the
 * layout, and the layout measures it: the screen follows that width, never the window.
 *
 * Hover, focus and the open period list belong to the pieces: they show up by moving the mouse and by
 * entering the page with Tab; the component test measures them. Changing the period plays the consumer:
 * every card goes to loading and comes back with the new update time. The example text and the captions
 * come from the language dictionary, under the key `dashboardValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, caption, dashboard } from './nph-dashboard-with-cards-and-charts.demo';
import type { DashboardCase, DashboardScreen, DashboardTexts } from './nph-dashboard-with-cards-and-charts.demo';

const meta: Meta = {
  title: 'Blocs/nph-dashboard-with-cards-and-charts/Validation',
};
export default meta;
type Story = StoryObj;

/** The dictionary of these stories in the chosen language, with the table texts of the Paginated table block. */
function t(context: GlobalsContext | undefined): DashboardTexts {
  const locale = localeOf(context);
  const dictionary = translations(locale);
  return { ...dictionary.dashboardValidation, table: dictionary.paginatedTableValidation } as unknown as DashboardTexts;
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(
    context,
    { piece: 'nph-dashboard-with-cards-and-charts', storyId: `blocs-nph-dashboard-with-cards-and-charts-validation--${storyId}` },
    content,
  );
}

interface ExampleOptions {
  content?: DashboardCase;
  withTable?: boolean;
}

/** One example in both modes, with its caption above. */
function exampleOf(context: GlobalsContext | undefined, screen: DashboardScreen, text: string, options: ExampleOptions = {}): TemplateResult {
  const v = t(context);
  return html`${caption(text)}
  ${bothModes({ light: v.lightCaption, dark: v.darkCaption }, () => dashboard({ texts: v, ...options }), screen)}`;
}

/** The wide, medium and phone screens: the page ends after the charts on the phone (PC-PD3). */
export const Screens: Story = {
  name: 'Screens',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(context, 'screens', html`${exampleOf(context, 'wide', v.wideCaption)} ${exampleOf(context, 'medium', v.mediumCaption)} ${exampleOf(context, 'phone', v.phoneCaption)}`);
  },
};

/** The cases of the matrix: each card loads, stays empty and fails on its own. */
export const Cases: Story = {
  name: 'Cases',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'cases',
      html`${exampleOf(context, 'wide', v.loadingCaption, { content: 'loading' })} ${exampleOf(context, 'wide', v.emptyCaption, { content: 'empty' })}
      ${exampleOf(context, 'wide', v.noResultCaption, { content: 'no-result' })}
      ${exampleOf(context, 'wide', v.chartErrorCaption, { content: 'error-chart' })}
      ${exampleOf(context, 'medium', v.indicatorErrorCaption, { content: 'error-indicator' })}
      ${exampleOf(context, 'phone', v.phoneLoadingCaption, { content: 'loading' })}`,
    );
  },
};

/** The limits: the minimum, six indicators, more than six series and long titles. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'limits',
      html`${exampleOf(context, 'wide', v.minimumCaption, { content: 'minimum', withTable: false })}
      ${exampleOf(context, 'medium', v.minimumMediumCaption, { content: 'minimum', withTable: false })}
      ${exampleOf(context, 'wide', v.sixCaption, { content: 'six-indicators' })} ${exampleOf(context, 'wide', v.sevenCaption, { content: 'seven-series' })}
      ${exampleOf(context, 'wide', v.longCaption, { content: 'long-titles' })} ${exampleOf(context, 'phone', v.longPhoneCaption, { content: 'long-titles' })}`,
    );
  },
};

/** The three required examples: the consumption report on the wide screen, on the medium screen and on the phone. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'required-examples',
      html`${exampleOf(context, 'wide', v.example1)} ${exampleOf(context, 'medium', v.example2)} ${exampleOf(context, 'phone', v.example3)}`,
    );
  },
};
