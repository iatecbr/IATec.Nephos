/**
 * VALIDATION stories of `nph-page-header`, the Page header block.
 *
 * They prove the contract accepted in Figma (documentation `350:5015`, COMPONENT_SET
 * `285:1333`) and the decisions C-PD1 to C-PD18 of DSA-133: the twelve variants of the set (two
 * sizes, three kinds of actions, side by side and stacked); the item header, with the subtitle
 * and the status; a long title that wraps next to the status; and the three required examples,
 * one of them with the More actions menu open. Every story shows light and dark mode, in the
 * same story, through `data-nph-color-scheme` on the frame (P20, P67). The frame decides the
 * layout: the block measures its container, so the narrow frame is 320 px and the wide one is
 * past the 768 px breakpoint.
 *
 * Hover, focus, disabled and loading belong to the `nph-button` in the actions slot: they show
 * up by moving the mouse over an action and by entering the header with Tab; the component test
 * measures them. Each page opens with what it proves, from the dictionary
 * (`validationPages.claims`). The example text and the captions come from the language
 * dictionary, under the key `pageHeaderValidation` (`docs/i18n.md`, "Storybook"); the labels of
 * each row are the technical attributes, the same in any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, pageHeader } from './nph-page-header.demo';
import type { PageHeaderActions, PageHeaderTexts, PageHeaderWidth } from './nph-page-header.demo';
import type { NphPageHeaderSize } from './nph-page-header';

const meta: Meta = {
  title: 'Components/nph-page-header/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).pageHeaderValidation;
}
function textOf(context: GlobalsContext | undefined): PageHeaderTexts {
  const v = t(context);
  return {
    title: v.title,
    subtitle: v.subtitle,
    status: v.status,
    secondary: v.secondary,
    primary: v.primary,
    more: v.more,
    menuItems: [v.menuFirst, v.menuSecond],
  };
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-page-header', storyId: `components-nph-page-header-validation--${storyId}` }, content);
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

const SIZES: readonly NphPageHeaderSize[] = ['default', 'compact'];
const KINDS: readonly PageHeaderActions[] = ['none', 'two', 'menu'];

/** The six headers of the set at one width: two sizes by three kinds of actions. */
function matrixAt(context: GlobalsContext | undefined, width: PageHeaderWidth): TemplateResult {
  const v = t(context);
  const texts = textOf(context);
  return bothModes(
    { light: v.lightCaption, dark: v.darkCaption },
    () =>
      html`<div style=${stack}>
        ${SIZES.flatMap((size) =>
          KINDS.map(
            (actions) =>
              html`<div style=${stack}>
                ${label(`size=${size} actions=${actions}`)} ${pageHeader({ texts, size, actions })}
              </div>`,
          ),
        )}
      </div>`,
    width,
  );
}

/** The twelve variants of the set, side by side: two sizes, three kinds of actions. */
export const SideBySide: Story = {
  name: 'Side by side',
  render: (_args, context: GlobalsContext) => frame(context, 'side-by-side', matrixAt(context, 'wide')),
};

/** Below 768 px of container the actions go under the title, at the start; nothing leaves 320 px. */
export const Stacked: Story = {
  name: 'Stacked',
  render: (_args, context: GlobalsContext) => frame(context, 'stacked', matrixAt(context, 'narrow')),
};

/** The item header: the subtitle under the title and the status at the end of the title column. */
export const ItemHeader: Story = {
  name: 'Item header',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const at = (width: PageHeaderWidth): TemplateResult =>
      bothModes(
        captions,
        () =>
          html`<div style=${stack}>
            ${SIZES.map(
              (size) =>
                html`<div style=${stack}>
                  ${label(`size=${size}`)} ${pageHeader({ texts, size, actions: 'two', item: true })}
                </div>`,
            )}
          </div>`,
        width,
      );
    return frame(context, 'item-header', html`${at('wide')} ${at('narrow')}`);
  },
};

/** A long title wraps and is never cut; the status stays on its first line, at the end of the column. */
export const LongTitle: Story = {
  name: 'Long title',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const at = (width: PageHeaderWidth): TemplateResult =>
      bothModes(captions, () => pageHeader({ texts, actions: 'menu', item: true, title: v.longTitle }), width);
    return frame(context, 'long-title', html`${at('wide')} ${at('narrow')}`);
  },
};

/** The three required examples: title only, title with two actions, and More actions with the menu open. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.homeCaption)} ${bothModes(captions, () => pageHeader({ texts, title: v.homeTitle }))} ${label(v.sendCaption)}
      ${bothModes(captions, () => pageHeader({ texts, title: v.sendTitle, actions: 'two' }))} ${label(v.menuCaption)}
      ${bothModes(captions, () => pageHeader({ texts, actions: 'menu', open: true }), 'wide', true)}`,
    );
  },
};
