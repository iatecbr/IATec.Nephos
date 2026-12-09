/**
 * VALIDATION stories of `nph-top-bar`, the Top bar block.
 *
 * They prove the contract accepted in Figma (documentation `2248:15374`, COMPONENT_SET `1046:1449`)
 * and the decisions DP-TB1 to DP-TB12 of DSA-194: the three screens of the set (wide, medium and
 * phone); the side menu open and closed (strip 1072 and 1252); the full, the short and the
 * collapsed breadcrumb; the account menu open from its trigger; and the five required examples. Every
 * story shows light and dark mode, in the same story, through `data-nph-color-scheme` on the frame
 * (P20, P67). The frame is the width of the strip; the phone frame also sets `phone`, as the Shell
 * does below 768 px of window.
 *
 * Hover, focus, open, disabled and loading belong to the pieces in the slots: they show up by
 * moving the mouse over a control and by entering the bar with Tab; the component test measures
 * them. The account menu is a demo `nph-dropdown-menu` of the story, until the User menu block
 * exists. Each page opens with what it proves, from the dictionary (`validationPages.claims`). The
 * example text and the captions come from the language dictionary, under the key
 * `topBarValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, caption, topBar } from './nph-top-bar.demo';
import type { TopBarScreen, TopBarTexts, TopBarTrail } from './nph-top-bar.demo';
const meta: Meta = {
  title: 'Blocs/nph-top-bar/Validation',
};
export default meta;
type Story = StoryObj;
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).topBarValidation;
}
function textOf(context: GlobalsContext | undefined): TopBarTexts {
  return t(context);
}
function frame(context: GlobalsContext | undefined, storyId: string, content: ReturnType<typeof html>) {
  return validationPage(context, { piece: 'nph-top-bar', storyId: `blocs-nph-top-bar-validation--${storyId}` }, content);
}
/** One screen, in both modes, with its caption above. */
function screenOf(context: GlobalsContext | undefined, screen: TopBarScreen, text: string, trail: TopBarTrail = 'full', open = false) {
  const v = t(context);
  const texts = textOf(context);
  return html`${caption(text)} ${bothModes({ light: v.lightCaption, dark: v.darkCaption }, () => topBar({ texts, screen, trail, open }), screen, open)}`;
}
/** The three screens of the set: wide, medium and phone. */
export const Screens: Story = {
  name: 'Screens',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'screens',
      html`${screenOf(context, 'wide', v.wideCaption)} ${screenOf(context, 'medium', v.mediumCaption, 'short')} ${screenOf(context, 'phone', v.phoneCaption)}`,
    );
  },
};
/** The side menu open (strip 1072) and closed (strip 1252): only the flexible space changes. */
export const SideMenu: Story = {
  name: 'Side menu',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(context, 'side-menu', html`${screenOf(context, 'wide', v.openMenuCaption)} ${screenOf(context, 'wide-closed', v.closedMenuCaption)}`);
  },
};
/** The full, the short and the collapsed breadcrumb on the wide screen. */
export const Breadcrumb: Story = {
  name: 'Breadcrumb',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'breadcrumb',
      html`${screenOf(context, 'wide', v.fullCaption, 'full')} ${screenOf(context, 'wide', v.shortCaption, 'short')}
      ${screenOf(context, 'wide', v.collapsedCaption, 'collapsed')}`,
    );
  },
};
/** The account menu open from its trigger, aligned to the end. */
export const AccountMenu: Story = {
  name: 'Account menu',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(context, 'account-menu', screenOf(context, 'wide', v.menuCaption, 'full', true));
  },
};
/** The five required examples. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'required-examples',
      html`${screenOf(context, 'wide', v.example1)} ${screenOf(context, 'wide', v.example2)} ${screenOf(context, 'wide', v.example3, 'collapsed')}
      ${screenOf(context, 'wide', v.example4, 'short')} ${screenOf(context, 'phone', v.example5)}`,
    );
  },
};
