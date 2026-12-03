/**
 * VALIDATION stories of `nph-app-launcher`, the App launcher block.
 *
 * They prove the contract accepted in Figma (documentation `903:5712`, COMPONENT_SET `887:20058`)
 * and the provisional decisions M-PD1 to M-PD18 of DSA-163: the two variants of the set (`default`,
 * with no app marked, and the current one, with the current app marked by surface, check and
 * `aria-current`), the states loading, empty, error and scroll, and the two required examples. Every
 * story shows light and dark mode, in the same story, through `data-nph-color-scheme` on the frame
 * (P20, P67). Each panel is drawn open from the apps button, which is the real trigger of the shell.
 *
 * The cell in hover and in focus, and the footer link in hover and in focus, show up by moving the
 * mouse over them and by entering the panel with Tab; the component test measures the colors, the
 * rings and the order. Each page opens with what it proves, from the dictionary
 * (`validationPages.claims`). The example text and the captions come from the language dictionary,
 * under the key `appLauncherValidation` (`docs/i18n.md`, "Storybook"); the labels of each row are the
 * technical attributes, the same in any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, caption, launcher, manyAreas } from './nph-app-launcher.demo';
import type { LauncherTexts } from './nph-app-launcher.demo';

const meta: Meta = {
  title: 'Blocs/nph-app-launcher/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).appLauncherValidation;
}

/** The dictionary carries the texts of the block and the captions of the page: the block takes the first. */
function textOf(context: GlobalsContext | undefined): LauncherTexts {
  return t(context);
}

function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-app-launcher', storyId: `blocs-nph-app-launcher-validation--${storyId}` }, content);
}

/** The two variants of the set: `default` with no app marked, and `atual` with the current app marked. */
export const Variants: Story = {
  name: 'Variants',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'variants',
      html`${caption('state=default')} ${bothModes(captions, () => launcher({ texts }))} ${caption('state=current')}
      ${bothModes(captions, () => launcher({ texts, current: texts.appContracts }))}`,
    );
  },
};

/** Loading, empty and error swap only the body; the footer stays. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'states',
      html`${caption('state=loading')} ${bothModes(captions, () => launcher({ texts, state: 'loading' }))} ${caption('state=ready areas=[]')}
      ${bothModes(captions, () => launcher({ texts, areas: [] }))} ${caption('state=error')}
      ${bothModes(captions, () => launcher({ texts, state: 'error' }))}`,
    );
  },
};

/** The body scrolls in its own container, and the footer link stays fixed outside it. */
export const Scroll: Story = {
  name: 'Scroll',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'scroll',
      html`${caption(v.scrollCaption)} ${bothModes(captions, () => launcher({ texts, current: texts.appContracts, areas: manyAreas(texts) }))}`,
    );
  },
};

/** The two required examples: the default panel from the top bar trigger, and its alternatives. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${caption(v.recommendedCaption)} ${bothModes(captions, () => launcher({ texts }))} ${caption(v.currentCaption)}
      ${bothModes(captions, () => launcher({ texts, current: texts.appSignature }))} ${caption(v.loadingCaption)}
      ${bothModes(captions, () => launcher({ texts, state: 'loading' }))}`,
    );
  },
};
