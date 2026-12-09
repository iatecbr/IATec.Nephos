/**
 * VALIDATION stories of `nph-shell`, the Shell block.
 *
 * They prove the contract accepted in Figma (documentation `2823:14049`, COMPONENT_SET `2819:10121`)
 * and the decisions DP-SH8 to DP-SH18 of DSA-201: the four menu modes (open, collapsed, mobile
 * drawer, top only); the two states (ready and loading); the three screens (wide, medium and
 * phone); the action bar on and off; the limits of the Figma matrix; and the three required
 * examples. Every case shows light and dark mode, in the same story, through
 * `data-nph-color-scheme` on the frame (P20, P67). Each frame has the size of its screen, because
 * the Shell fills the height its parent gives it.
 *
 * The mobile drawer is a modal dialog in the top layer, so the stories draw it closed, with the
 * menu button of the narrow top that opens it, and never hold two open at once. The example text
 * and the captions come from the language dictionary, under the key `shellValidation`
 * (`docs/i18n.md`, "Storybook"); the pieces in the slots bring the text of their own dictionaries.
 */
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, caption, shell } from './nph-shell.demo';
import type { ShellOptions, ShellTexts } from './nph-shell.demo';
const meta: Meta = {
  title: 'Blocs/nph-shell/Validation',
};
export default meta;
type Story = StoryObj;
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).shellValidation;
}
/** The text of the Shell and of the pieces it frames, each from its own dictionary. */
function textsOf(context: GlobalsContext | undefined): ShellTexts {
  const dictionary = translations(localeOf(context));
  const v = dictionary.shellValidation;
  const f = dictionary.formSectionValidation;
  return {
    skipLabel: v.skipLabel,
    description: v.description,
    longTitle: v.longTitle,
    longEntity: v.longEntity,
    sidebar: dictionary.sidebarValidation,
    topBar: dictionary.topBarValidation,
    footer: dictionary.footerActionBarValidation,
    form: {
      heading: f.heading,
      inputLabel: f.inputLabel,
      inputValue: f.inputValue,
      selectLabel: f.selectLabel,
      choices: [
        { value: 'o1', label: f.option },
        { value: 'o2', label: f.optionOther },
      ],
      textareaLabel: f.textareaLabel,
      textareaValue: f.inputValue,
      switchGroup: f.switchGroup,
      switchOn: f.switchOn,
      switchOff: f.switchOff,
    },
  };
}
function frame(context: GlobalsContext | undefined, storyId: string, content: ReturnType<typeof html>) {
  return validationPage(context, { piece: 'nph-shell', storyId: `blocs-nph-shell-validation--${storyId}` }, content);
}
/** One Shell, in both modes, with its caption above. */
function caseOf(context: GlobalsContext | undefined, text: string, options: Omit<ShellOptions, 'texts'>) {
  const v = t(context);
  const texts = textsOf(context);
  return html`${caption(text)} ${bothModes({ light: v.lightCaption, dark: v.darkCaption }, () => shell({ texts, ...options }))}`;
}
/** The four menu modes: open, collapsed, mobile drawer and top only. */
export const MenuModes: Story = {
  name: 'Menu modes',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'menu-modes',
      html`${caseOf(context, v.openCaption, { menu: 'open' })} ${caseOf(context, v.collapsedCaption, { menu: 'collapsed' })}
      ${caseOf(context, v.drawerCaption, { screen: 'phone', menu: 'collapsed' })} ${caseOf(context, v.topOnlyCaption, { menu: 'top-only' })}`,
    );
  },
};
/** The two states: ready and loading. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'states',
      html`${caseOf(context, v.readyCaption, {})} ${caseOf(context, v.loadingCaption, { loading: true })}
      ${caseOf(context, v.loadingPhoneCaption, { screen: 'phone', loading: true })}`,
    );
  },
};
/** The three screens: wide, medium and phone. */
export const Screens: Story = {
  name: 'Screens',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'screens',
      html`${caseOf(context, v.wideCaption, { screen: 'wide' })} ${caseOf(context, v.mediumCaption, { screen: 'medium' })}
      ${caseOf(context, v.phoneCaption, { screen: 'phone' })}`,
    );
  },
};
/** The action bar on and off, and the short description under the title. */
export const ActionBar: Story = {
  name: 'Action bar',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'action-bar',
      html`${caseOf(context, v.withActionsCaption, { actions: true })} ${caseOf(context, v.withoutActionsCaption, { actions: false, menu: 'collapsed' })}
      ${caseOf(context, v.descriptionCaption, { description: true })}`,
    );
  },
};
/** The limits of the Figma matrix. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'limits',
      html`${caseOf(context, v.minCaption, { screen: 'phone', width: '375px' })}
      ${caseOf(context, v.maxCaption, { screen: 'wide', width: '1920px' })}
      ${caseOf(context, v.longCaption, { long: true, description: true })} ${caseOf(context, v.manyCaption, { many: true })}
      ${caseOf(context, v.shortWindowCaption, { height: '560px', tall: true })}`,
    );
  },
};
/** The three required examples. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'required-examples',
      html`${caseOf(context, v.example1, { menu: 'open', actions: true })} ${caseOf(context, v.example2, { menu: 'collapsed', actions: false })}
      ${caseOf(context, v.example3, { screen: 'phone', menu: 'collapsed' })}`,
    );
  },
};
