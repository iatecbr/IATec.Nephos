/**
 * VALIDATION stories of `nph-document-viewer`, the Document viewer block.
 *
 * They prove the contract accepted in Figma (documentation `2551:3468`, annex `2551:3470`, component sets `1935:416`,
 * `1934:116` and `1936:785`) and the recommended decisions of DSA-174: the three modes in both ways to move; the box in
 * its six states; the five states of the block; the four required examples; the limits (one page in reading mode, a long
 * document at 400%, a long file name, many pages, a short window and the narrow bar with More); and the interaction, where
 * a field of the Draggable item palette is dropped on a sheet. Every story shows light and dark mode, in the same story,
 * through `data-nph-color-scheme` on the frame (P20, P67), and the sheet and the boxes stay light in both (DP-DV1).
 *
 * Hover and focus belong to the buttons and the boxes and need a real pointer or key, so the stories describe them and the
 * component test measures them. Each page opens with what it proves, from the dictionary (`validationPages.claims`). The
 * example text and the captions come from the language dictionary, under the key `documentViewerValidation`
 * (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { palette } from '../nph-draggable-item-palette/nph-draggable-item-palette.demo';
import { allFieldStates, bothModes, fieldsOf, inScheme, viewer } from './nph-document-viewer.demo';
import type { ViewerStoryTexts } from './nph-document-viewer.demo';

/*
 * ACCESSIBILITY EXCEPTION (docs/stories.md, section 2.3; opening it is a human decision, so this one is PENDING
 * CONFIRMATION in the pull request of DSA-174).
 *
 * Reason: the zoom value and More are `nph-button` triggers of an `nph-dropdown-menu`: the menu writes `aria-haspopup="menu"`
 * and `aria-expanded` on their host (P92, P111), and the bar writes the roving `tabindex` there, as `nph-toolbar` does
 * (P104). axe reads the host as a focusable element with no role and reports `aria-expanded` as not allowed
 * (`aria-allowed-attr`); the native button inside, which is the element with a role, carries the same attributes
 * correctly. It is the same limit that the Rich text editor stories record (DSA-105): a limit of how the three pieces
 * compose, not of the block. Discarded alternatives: leaving the menu out of the bar (the accepted drawing has it) and
 * changing `nph-button` or `nph-dropdown-menu` (outside this task). It leaves with the one of DSA-105.
 */
const meta: Meta = {
  title: 'Blocs/nph-document-viewer/Validation',
  parameters: {
    a11y: { options: { rules: { 'aria-allowed-attr': { enabled: false } } } },
  },
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).documentViewerValidation;
}
function textsOf(context: GlobalsContext | undefined): ViewerStoryTexts {
  return t(context);
}
function captionsOf(context: GlobalsContext | undefined): { light: string; dark: string } {
  const v = t(context);
  return { light: v.lightCaption, dark: v.darkCaption };
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-document-viewer', storyId: `blocs-nph-document-viewer-validation--${storyId}` }, content);
}
function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}

/** The three modes, each in continuous scroll and in single page, in light and dark mode with the sheet always light. */
export const Modes: Story = {
  name: 'Modes',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const one = (caption: string, mode: 'sign' | 'setup' | 'reading', navigation: 'continuous' | 'single') =>
      html`${label(caption)} ${bothModes(captions, () => viewer(text, { mode, navigation, current: 1 }))}`;
    return frame(
      context,
      'modes',
      html`${one(v.signContinuousCaption, 'sign', 'continuous')} ${one(v.signSingleCaption, 'sign', 'single')}
      ${one(v.setupContinuousCaption, 'setup', 'continuous')} ${one(v.setupSingleCaption, 'setup', 'single')}
      ${one(v.readingContinuousCaption, 'reading', 'continuous')} ${one(v.readingSingleCaption, 'reading', 'single')}`,
    );
  },
};

/** The box in its six states, over a sheet: to sign, placed, selected, signed, missing and read only. */
export const FieldBoxes: Story = {
  name: 'Field boxes',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'field-boxes',
      html`${label(v.boxesCaption)}
      ${bothModes(captions, () => viewer(text, { navigation: 'single', total: 1, zoom: 100, fields: allFieldStates(text), height: '44rem' }))}
      ${label(v.boxFocusCaption)}`,
    );
  },
};

/** The five states of the block: loading with a known and an unknown shape, error, empty and no permission. */
export const BlockStates: Story = {
  name: 'Block states',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const one = (caption: string, state: 'loading' | 'error' | 'empty' | 'no-permission', shape: 'known' | 'unknown' = 'known') =>
      html`${label(caption)}
      ${bothModes(captions, () => viewer(text, { state, shape, total: state === 'empty' ? 0 : 3, height: '22rem' }))}`;
    return frame(
      context,
      'block-states',
      html`${one(v.loadingKnownCaption, 'loading')} ${one(v.loadingUnknownCaption, 'loading', 'unknown')} ${one(v.errorCaption, 'error')}
      ${one(v.emptyCaption, 'empty')} ${one(v.noPermissionCaption, 'no-permission')}`,
    );
  },
};

/** The four required examples: sign, set up, open the document, and no access or no pages. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'required-examples',
      html`${label(v.exampleOneCaption)} ${bothModes(captions, () => viewer(text, { mode: 'sign' }))} ${label(v.exampleTwoCaption)}
      ${bothModes(captions, () => viewer(text, { mode: 'setup' }))} ${label(v.exampleThreeCaption)}
      ${bothModes(captions, () => viewer(text, { state: 'loading' }), '56rem')}
      ${bothModes(captions, () => viewer(text, { state: 'error' }))} ${label(v.exampleFourCaption)}
      ${bothModes(captions, () => viewer(text, { state: 'no-permission', height: '22rem' }))}
      ${bothModes(captions, () => viewer(text, { state: 'empty', total: 0, height: '22rem' }))}`,
    );
  },
};

/** The limits: one page, a long document at 400%, a long file name, many pages, a short window and the narrow bar. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'limits',
      html`${label(v.onePageCaption)} ${bothModes(captions, () => viewer(text, { mode: 'reading', total: 1, height: '24rem' }))}
      ${label(v.zoom400Caption)}
      ${bothModes(captions, () => viewer(text, { mode: 'reading', total: 40, zoom: 400, current: 12, height: '24rem' }))}
      ${label(v.longNameCaption)} ${bothModes(captions, () => viewer(text, { fileName: v.longFileName, height: '24rem' }))}
      ${label(v.manyPagesCaption)} ${bothModes(captions, () => viewer(text, { total: 500, current: 247, height: '24rem' }))}
      ${label(v.shortWindowCaption)} ${bothModes(captions, () => viewer(text, { height: '14rem' }))}
      ${label(v.narrowCaption)} ${bothModes(captions, () => viewer(text, { height: '24rem' }), '28rem')}`,
    );
  },
};

/** The interaction: the bar with the arrows, the zoom menu, and a field dragged from the palette and dropped on a sheet. */
export const Interaction: Story = {
  name: 'Interaction',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const log = createRef<HTMLElement>();
    const onDrop = (detail: { type: string; person: string; page: number; x: number; y: number }): void => {
      if (log.value !== undefined) {
        log.value.textContent = v.dropLog
          .replace('{type}', detail.type)
          .replace('{person}', detail.person)
          .replace('{page}', String(detail.page))
          .replace('{x}', detail.x.toFixed(0))
          .replace('{y}', detail.y.toFixed(0));
      }
    };
    return frame(
      context,
      'interaction',
      html`${label(v.interactionCaption)}
      ${inScheme(
        'light',
        captions.light,
        html`<div style="display: flex; flex-direction: row; gap: var(--nph-space-stack); block-size: 34rem;">
            <div style="flex: 1 1 auto; min-inline-size: 0;">${viewer(text, { fields: fieldsOf(text, 'sign'), height: '34rem', onDrop })}</div>
            <div style="flex: none; inline-size: 18rem; block-size: 34rem;">${palette(v, { person: v.person })}</div>
          </div>
          <p ${ref(log)} style="margin: 0; color: var(--nph-color-foreground);">${v.dropLogEmpty}</p>`,
        '72rem',
      )}`,
    );
  },
};
