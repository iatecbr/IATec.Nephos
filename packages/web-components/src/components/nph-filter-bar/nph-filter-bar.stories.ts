/**
 * VALIDATION stories of `nph-filter-bar`, the Filter bar block.
 *
 * They prove the contract accepted in Figma (documentation `114:2`, COMPONENT_SET `103:758`,
 * narrow screen `1667:7512`) and the decisions B-PD1 to B-PD26 of DSA-162: the variants of the
 * set (panel closed, megamenu; chips yes or no); the narrow screen at 320, 375, 640 and 768 px,
 * with the search and Filter on one line and Filter moving down when there is no room; the side
 * panel below 768 px, with its scrim; and the two required examples. Every story shows light and
 * dark mode, in the same story, through `data-nph-color-scheme` on the frame (P20, P67).
 *
 * The side panel is a modal dialog that covers the window, so it is shown in an `iframe` of the
 * `Side panel frame` story at the width asked: the block chooses its panel by the width of the
 * window, never by a property. Hover, focus, disabled and loading belong to the pieces; the
 * component test measures them. Each page opens with what it proves, from the dictionary
 * (`validationPages.claims`). The example text and the captions come from the language
 * dictionary, under the key `filterBarValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { FRAME_WIDTHS, bothModes, filterBar, sidePanelFrame } from './nph-filter-bar.demo';
import type { FilterBarTexts, Scheme } from './nph-filter-bar.demo';

const meta: Meta = {
  title: 'Components/nph-filter-bar/Validation',
  argTypes: { scheme: { control: 'radio', options: ['light', 'dark'] } },
  args: { scheme: 'light' },
};
export default meta;
type Story = StoryObj;

const FRAME_ID = 'components-nph-filter-bar-validation--side-panel-frame';

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).filterBarValidation;
}
function textOf(context: GlobalsContext | undefined): FilterBarTexts {
  return t(context) as unknown as FilterBarTexts;
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-filter-bar', storyId: `components-nph-filter-bar-validation--${storyId}` }, content);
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

/** The variants of the set at a wide window: panel closed or megamenu, chips yes or no. */
export const Variants: Story = {
  name: 'Variants',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const one = (open: boolean, chips: boolean): TemplateResult =>
      html`<div style=${stack}>
        ${label(`panel=${open ? 'megamenu' : 'closed'} chips=${chips ? 'yes' : 'no'}`)}
        ${bothModes(captions, () => filterBar({ texts, open, chips }), FRAME_WIDTHS.wide, open)}
      </div>`;
    return frame(context, 'variants', html`${one(false, true)} ${one(false, false)} ${one(true, true)} ${one(true, false)}`);
  },
};

/** The narrow screen: the search and Filter share one line at 320, 375, 640 and 768 px; Filter moves down when there is no room. */
export const NarrowScreen: Story = {
  name: 'Narrow screen',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    const widths: readonly [number, string][] = [
      [320, 'var(--nph-layout-dialog-min-width)'],
      [375, '375px'],
      [640, '640px'],
      [768, '768px'],
    ];
    return frame(
      context,
      'narrow-screen',
      html`${widths.map(
        ([width, inline]) =>
          html`<div style=${stack}>${label(`${width} px`)} ${bothModes(captions, () => filterBar({ texts }), inline)}</div>`,
      )}`,
    );
  },
};

/** The side panel below 768 px: full screen at 320 and 375 px, `layout/dialog-sm` at 640 px, on the right with the scrim. */
export const SidePanel: Story = {
  name: 'Side panel',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const schemes: readonly Scheme[] = ['light', 'dark'];
    return frame(
      context,
      'side-panel',
      html`${[320, 375, 640].map(
        (width) =>
          html`<div style=${stack}>
            ${label(`${width} px`)}
            <div style="display: flex; flex-wrap: wrap; gap: var(--nph-space-stack);">
              ${schemes.map((scheme) => sidePanelFrame(width, scheme, `${width} px, ${scheme}`, FRAME_ID))}
            </div>
            ${label(v.sidePanelCaption)}
          </div>`,
      )}`,
    );
  },
};

/** What the `iframe` of `Side panel` loads: the bar with the panel open, in the scheme of the `scheme` argument. Not a page of its own. */
export const SidePanelFrame: Story = {
  name: 'Side panel frame',
  render: (args, context: GlobalsContext) => {
    const texts = textOf(context);
    const scheme: Scheme = args['scheme'] === 'dark' ? 'dark' : 'light';
    return html`<div data-nph-color-scheme=${scheme} style="background: var(--nph-color-background); min-block-size: 100vh; padding: var(--nph-layout-margin-compact); box-sizing: border-box;">
      ${filterBar({ texts, open: true, deadline: false })}
    </div>`;
  },
};

/** The two required examples: the recommended one, the bar at rest with the strip; and the alternative, the megamenu open. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const texts = textOf(context);
    const captions = { light: v.lightCaption, dark: v.darkCaption };
    return frame(
      context,
      'required-examples',
      html`${label(v.recommendedCaption)} ${bothModes(captions, () => filterBar({ texts }))} ${label(v.alternativeCaption)}
      ${bothModes(captions, () => filterBar({ texts, open: true }), FRAME_WIDTHS.wide, true)}`,
    );
  },
};
