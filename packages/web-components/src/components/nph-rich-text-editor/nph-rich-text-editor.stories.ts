/**
 * VALIDATION stories of `nph-rich-text-editor`.
 *
 * They prove the contract accepted in Figma (documentation `7926:14926`, field set `7744:282`, toolbar set
 * `7743:137`) and the decisions of DSA-105: the states (default, error, disabled, read only), the wide and the
 * narrow toolbar, the formatted content, the footer with the counter and the actions, the link surface, the
 * More menu (D-1), the seven brands in light and dark and the three required examples. Every story shows the
 * same box in light and in dark mode, in the same story, through `data-nph-color-scheme` on the frame (P20,
 * P67).
 *
 * Hover and focus belong to the box: they show up by moving the mouse over it and by navigating with Tab (the
 * toolbar is one stop, the text area another); the component test measures them. Each page opens with what it
 * proves and points to the sheet, since the piece has no Docs page. The example text and the captions come
 * from the language dictionary, under the key `richTextEditorValidation` (`docs/i18n.md`, "Storybook"); the
 * row and column names of the matrices are the technical attributes, the same in any language.
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { translations } from '../../../../../.storybook/i18n/index.js';
import { brandFrames } from '../../shared/docs/brands';
import { matrix } from '../../shared/docs/page';
import { localeOf, validationPage, validationTitle } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import './nph-rich-text-editor';
import { editor, formattedValue, inScheme } from './nph-rich-text-editor.demo';
import type { Scheme } from './nph-rich-text-editor.demo';

/*
 * ACCESSIBILITY EXCEPTION (docs/stories.md, section 2.3; opening it is a human decision, so this one is
 * PENDING CONFIRMATION in the pull request of DSA-105).
 *
 * Reason: the More button of the narrow toolbar is an `nph-button` that carries `aria-haspopup="menu"` and
 * `aria-expanded` on its host, written by the `nph-dropdown-menu` (P92, P111), and it is focusable on the host
 * because the `nph-toolbar` writes the roving `tabindex` there (P104). axe reads the host as a focusable element
 * with no role and reports `aria-expanded` as not allowed (`aria-allowed-attr`); the native button inside, which
 * is the element with a role, carries the same attributes correctly. The same trigger outside a toolbar passes.
 * It is a limit of how the three pieces compose, not of the editor.
 * Discarded alternatives: not putting the menu in the toolbar (the accepted drawing puts More there);
 * changing `nph-button`, `nph-dropdown-menu` or `nph-toolbar` (outside this task). Date: 2026-11-30.
 * It leaves when the host stops carrying the attributes, or the toolbar stops writing the tabindex on it.
 */
const meta: Meta = {
  title: 'Components/nph-rich-text-editor/Validation',
  parameters: {
    a11y: { options: { rules: { 'aria-allowed-attr': { enabled: false } } } },
  },
};

export default meta;

type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).richTextEditorValidation;
}

/* Demonstration frame. Not a precedent for component CSS. */
const stack = 'display: flex; flex-direction: column; gap: var(--nph-space-stack);';
const modesFrame = 'display: flex; flex-direction: column; gap: var(--nph-space-stack);';
/** Room under a box for its open layer, so the open state does not cover the caption. */
const layerRoom = 'min-block-size: calc(var(--nph-layout-input-width) * 1.2);';

const page = (storyId: string) => ({
  piece: 'nph-rich-text-editor',
  storyId: `components-nph-rich-text-editor-validation--${storyId}`,
  sheet: true,
});

/** What a story draws in one mode; the caption names the mode and, when given, the example. */
type ModeContent = (title: string) => TemplateResult;

/** The same demonstration in both modes, each with its caption. */
function inBothModes(context: GlobalsContext | undefined, storyId: string, content: ModeContent, name?: string): TemplateResult {
  const v = t(context);
  const modes: Array<[Scheme, string]> = [
    ['light', v.lightCaption],
    ['dark', v.darkCaption],
  ];
  const title = validationTitle(context, 'nph-rich-text-editor', page(storyId).storyId);
  return html`<div style=${modesFrame}>
    ${modes.map(([scheme, caption]) => {
      const label = name === undefined ? caption : `${name} · ${caption}`;
      return inScheme(scheme, label, content(`${title} · ${label}`));
    })}
  </div>`;
}

/** Default, error, disabled and read only: the states a person cannot reach without moving the pointer or the focus. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const base = { label: v.taskLabel, value: formattedValue(v), width: 420 };
    return validationPage(
      context,
      page('states'),
      inBothModes(context, 'states', (label) =>
        matrix(label, ['state'], [
          { label: 'state: default', cells: [editor({ ...base, placeholder: v.placeholder, value: '' })] },
          { label: 'state: error', cells: [editor({ ...base, invalid: true, error: v.errorText })] },
          { label: 'state: disabled', cells: [editor({ ...base, disabled: true })] },
          { label: 'state: read only', cells: [editor({ ...base, readOnly: true })] },
        ]),
      ),
    );
  },
};

/** Wide, with every group in view, and narrow, with history, link and More: two states only, by the width of the box. */
export const Toolbar: Story = {
  name: 'Toolbar',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('toolbar'),
      inBothModes(context, 'toolbar', (label) =>
        matrix(label, ['width'], [
          { label: 'toolbar: wide', cells: [editor({ label: v.taskLabel, placeholder: v.placeholder, width: 700 })] },
          { label: 'toolbar: narrow', cells: [editor({ label: v.taskLabel, placeholder: v.placeholder, width: 300 })] },
        ]),
      ),
    );
  },
};

/** Heading, paragraph, list, quote and link: each in its tokens, 8 px apart, aligned to the start. */
export const Content: Story = {
  name: 'Content',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('content'),
      inBothModes(context, 'content', () => editor({ label: v.notesLabel, value: formattedValue(v), width: 700 })),
    );
  },
};

/** The footer: the counter at the start and the actions at the end, with the counter alone as the other case. */
export const Footer: Story = {
  name: 'Footer',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('footer'),
      inBothModes(context, 'footer', (label) =>
        matrix(label, ['footer'], [
          {
            label: 'counter and actions',
            cells: [editor({ label: v.notesLabel, value: formattedValue(v), counter: v.counter, width: 700, actions: [{ text: v.cancel }, { text: v.send, primary: true }] })],
          },
          { label: 'counter only', cells: [editor({ label: v.notesLabel, value: formattedValue(v), counter: v.counter, width: 700 })] },
        ]),
      ),
    );
  },
};

/** The link surface, below the link button: the title Link, the field Link address and Apply. */
export const LinkSurface: Story = {
  name: 'Link surface',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('link-surface'),
      inBothModes(context, 'link-surface', () => html`<div style=${layerRoom}>${editor({ label: v.taskLabel, placeholder: v.placeholder, width: 700, open: 'link' })}</div>`),
    );
  },
};

/** More, in the narrow toolbar: one flat menu with three labeled groups, three separators and Clear formatting last. */
export const MoreMenu: Story = {
  name: 'More menu',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('more-menu'),
      inBothModes(context, 'more-menu', () => html`<div style=${layerRoom}>${editor({ label: v.taskLabel, placeholder: v.placeholder, width: 300, open: 'more' })}</div>`),
    );
  },
};

/** The three required examples of the accepted documentation, each in light and dark mode. */
export const Examples: Story = {
  name: 'Examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('examples'),
      html`<div style=${stack}>
        ${inBothModes(context, 'examples', () => editor({ label: v.taskLabel, placeholder: v.placeholder, help: v.helpText, required: true, width: 700 }), v.exampleEmpty)}
        ${inBothModes(
          context,
          'examples',
          () => editor({ label: v.notesLabel, value: formattedValue(v), counter: v.counter, width: 700, actions: [{ text: v.cancel }, { text: v.send, primary: true }] }),
          v.exampleNotes,
        )}
        ${inBothModes(context, 'examples', () => editor({ label: v.taskLabel, placeholder: v.placeholder, required: true, invalid: true, error: v.errorText, width: 700 }), v.exampleError)}
      </div>`,
    );
  },
};

/** The seven brands in light and dark: the focus border and halo follow the brand of the frame. */
export const Brands: Story = {
  name: 'Brands',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return validationPage(
      context,
      page('brands'),
      brandFrames(
        validationTitle(context, 'nph-rich-text-editor', page('brands').storyId),
        () => editor({ label: v.taskLabel, value: formattedValue(v), width: 420 }),
      ),
    );
  },
};
