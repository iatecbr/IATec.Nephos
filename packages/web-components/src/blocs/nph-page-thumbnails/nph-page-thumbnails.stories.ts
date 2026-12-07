/**
 * VALIDATION stories of `nph-page-thumbnails`, the Page thumbnails block.
 *
 * They prove the contract accepted in Figma (documentation `2503:880`, annex `2503:882`, component sets `1910:88` and
 * `1910:29`) and the recommended decisions of DSA-172: the strip in both orientations, beside and below the viewer;
 * the photo of a page loaded, loading, in error and empty; the three required examples; the limits (one page, many
 * pages with the last thumbnail cut, a four-digit number, no pages and a short window); and the interaction, where
 * the arrows move the focus and Enter, Space or a click chooses the page. Every story shows light and dark mode, in
 * the same story, through `data-nph-color-scheme` on the frame (P20, P67).
 *
 * Hover and focus belong to the item and need a real pointer or key, so the stories describe them and the component
 * test measures them. Each page opens with what it proves, from the dictionary (`validationPages.claims`). The
 * example text and the captions come from the language dictionary, under the key `pageThumbnailsValidation`
 * (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { BROKEN_PAGE, bothModes, inScheme, pagePictures, strip, withViewer } from './nph-page-thumbnails.demo';
import type { ThumbnailTexts } from './nph-page-thumbnails.demo';
const meta: Meta = {
  title: 'Blocs/nph-page-thumbnails/Validation',
};
export default meta;
type Story = StoryObj;
/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).pageThumbnailsValidation;
}
function textsOf(context: GlobalsContext | undefined): ThumbnailTexts {
  const v = t(context);
  return { heading: v.heading, label: v.label, itemLabel: v.itemLabel };
}
function captionsOf(context: GlobalsContext | undefined): { light: string; dark: string } {
  const v = t(context);
  return { light: v.lightCaption, dark: v.darkCaption };
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-page-thumbnails', storyId: `blocs-nph-page-thumbnails-validation--${storyId}` }, content);
}
function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}
/** The vertical strip beside the viewer and the horizontal strip below it, in light and dark mode. */
export const Orientations: Story = {
  name: 'Orientations',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'orientations',
      html`${label(v.verticalCaption)}
      ${bothModes(captions, () => withViewer('vertical', v.viewer, strip(text, { orientation: 'vertical', total: 24, current: 3 })))}
      ${label(v.horizontalCaption)}
      ${bothModes(captions, () => withViewer('horizontal', v.viewer, strip(text, { orientation: 'horizontal', total: 24, current: 3 })), '24rem')}`,
    );
  },
};
/** The photo of a page: loaded, loading, in error and empty, in the same strip. */
export const PhotoStates: Story = {
  name: 'Photo states',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const images = pagePictures(8);
    images[2] = BROKEN_PAGE;
    images[3] = '';
    return frame(
      context,
      'photo-states',
      html`${label(v.photoCaption)}
      ${bothModes(captions, () => strip(text, { orientation: 'horizontal', total: 8, current: 1, images, loadingPage: 2 }), '36rem')}`,
    );
  },
};
/** The three required examples: the default, a long document with the last thumbnail cut, and the horizontal strip. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'required-examples',
      html`${label(v.exampleOneCaption)}
      ${bothModes(captions, () => withViewer('vertical', v.viewer, strip(text, { total: 5, current: 1 })))} ${label(v.exampleTwoCaption)}
      ${bothModes(captions, () => withViewer('vertical', v.viewer, strip(text, { total: 40, current: 12 })))} ${label(v.exampleThreeCaption)}
      ${bothModes(captions, () => withViewer('horizontal', v.viewer, strip(text, { orientation: 'horizontal', total: 12, current: 4 })), '24rem')}`,
    );
  },
};
/** The limits: one page, many pages, a four-digit number, no pages and a short window. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'limits',
      html`${label(v.onePageCaption)} ${bothModes(captions, () => withViewer('vertical', v.viewer, strip(text, { total: 1, current: 1 })))}
      ${label(v.manyCaption)} ${bothModes(captions, () => withViewer('vertical', v.viewer, strip(text, { total: 60, current: 1, images: pagePictures(12) })))}
      ${label(v.fourDigitCaption)}
      ${inScheme('light', captions.light, withViewer('vertical', v.viewer, strip(text, { total: 1000, current: 1000, images: pagePictures(12) })))}
      ${label(v.noPagesCaption)} ${bothModes(captions, () => withViewer('vertical', v.viewer, strip(text, { total: 0 })))}
      ${label(v.shortWindowCaption)} ${bothModes(captions, () => withViewer('vertical', v.viewer, strip(text, { total: 24, current: 24 }), '10rem'))}`,
    );
  },
};
/** The interaction: the viewer follows the page the person chooses, and the arrows only move the focus. */
export const Interaction: Story = {
  name: 'Interaction',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const show = (event: CustomEvent<{ page: number }>): void => {
      const host = (event.target as HTMLElement).parentElement?.querySelector('[data-viewer]');
      if (host !== null && host !== undefined) host.textContent = v.pageOfViewer.replace('{page}', String(event.detail.page));
    };
    return frame(
      context,
      'interaction',
      html`${label(v.interactionCaption)}
      ${bothModes(captions, () =>
        withViewer(
          'vertical',
          v.viewer,
          html`<nph-page-thumbnails
            total="24"
            current="3"
            heading=${text.heading}
            label=${text.label}
            item-label=${text.itemLabel}
            .images=${pagePictures(24)}
            @nph-thumbnail-change=${show}
          ></nph-page-thumbnails>`,
        ),
      )}`,
    );
  },
};
