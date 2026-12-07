/**
 * VALIDATION stories of `nph-draggable-item-palette`, the Draggable item palette block.
 *
 * They prove the contract accepted in Figma (documentation `2526:6459`, annex `2526:6461`, component set `1993:862`)
 * and the recommended decisions of DSA-173: the two states, with a person and without a person; the states of the
 * item and the preview that follows the pointer; the three required examples; the limits (one group with one item,
 * every type in the three groups, long labels at 262 px, a long name of the person, no person, many items that scroll
 * inside the card, widths of 262 and 340 px); and the interaction, where the arrows move the focus, a click, Enter or
 * Space inserts the field and a drag carries the type to the sheet. Every story shows light and dark mode, in the same
 * story, through `data-nph-color-scheme` on the frame (P20, P67).
 *
 * Hover and focus belong to the button and need a real pointer or key, so the stories describe them and the component
 * test measures them. Each page opens with what it proves, from the dictionary (`validationPages.claims`). The
 * example text and the captions come from the language dictionary, under the key `draggableItemPaletteValidation`
 * (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { createRef, ref } from 'lit/directives/ref.js';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { allGroups, bothModes, inScheme, labelOf, palette, previewMock, withSheet } from './nph-draggable-item-palette.demo';
import type { PaletteTexts } from './nph-draggable-item-palette.demo';

/**
 * Accessibility exception (P72, `docs/stories.md` §2.3), for the story that shows the source of a drag: the gate leaves out
 * the axe rule `color-contrast`. Reason: the accepted contract keeps the source in place at 0.4 opacity while its copy
 * follows the pointer (DP-PD9), and axe measures the faded label like any text. The fade lasts only while the pointer holds
 * the drag and the active item stays out of it. Alternative discarded: leaving the source out of the demonstration, which
 * would hide a state the contract asks to show. Proposed here, as for the other faded states, for Elvys to confirm in the
 * pull request.
 */
const DRAG_SOURCE_EXCEPTION = {
  a11y: { options: { rules: { 'color-contrast': { enabled: false } } } },
};

const meta: Meta = {
  title: 'Blocs/nph-draggable-item-palette/Validation',
};
export default meta;
type Story = StoryObj;

/** Shortcut: the dictionary of these stories in the chosen language. */
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).draggableItemPaletteValidation;
}
function textsOf(context: GlobalsContext | undefined): PaletteTexts {
  return t(context);
}
function captionsOf(context: GlobalsContext | undefined): { light: string; dark: string } {
  const v = t(context);
  return { light: v.lightCaption, dark: v.darkCaption };
}
function frame(context: GlobalsContext | undefined, storyId: string, content: TemplateResult): TemplateResult {
  return validationPage(context, { piece: 'nph-draggable-item-palette', storyId: `blocs-nph-draggable-item-palette-validation--${storyId}` }, content);
}
function label(text: string): TemplateResult {
  return html`<p
    style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
  >
    ${text}
  </p>`;
}
/** A panel of the given width and height, as the screen gives it to the palette. */
function panel(content: TemplateResult, width = '18rem', height = '34rem'): TemplateResult {
  return html`<div style="inline-size: ${width}; max-inline-size: 100%; block-size: ${height};">${content}</div>`;
}

/** The two states: with a person, the items active; without a person, the notice and every item disabled. */
export const States: Story = {
  name: 'States',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    return frame(
      context,
      'states',
      html`${label(v.withPersonCaption)} ${bothModes(captions, () => panel(palette(text, { person: v.person })))}
      ${label(v.noPersonCaption)} ${bothModes(captions, () => panel(palette(text, { person: '' })))}`,
    );
  },
};

/** The states of the item: at rest, the source while it is dragged, disabled, and the preview that follows the pointer. */
export const ItemStates: Story = {
  name: 'Item states',
  parameters: DRAG_SOURCE_EXCEPTION,
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const one = () => allGroups(text).slice(0, 1);
    return frame(
      context,
      'item-states',
      html`${label(v.itemRestCaption)}
      ${bothModes(captions, () => panel(palette(text, { person: v.person, groups: one() }), '18rem', 'auto'))}
      ${label(v.itemDraggingCaption)}
      ${bothModes(captions, () => panel(palette(text, { person: v.person, groups: one(), dragging: 'initials' }), '18rem', 'auto'))}
      ${label(v.itemDisabledCaption)}
      ${bothModes(captions, () => panel(palette(text, { person: '', groups: one() }), '18rem', 'auto'))}
      ${label(v.itemPreviewCaption)}
      ${bothModes(captions, () => previewMock(text.initials, v.person, 'pen-to-square'))}
      ${label(v.itemHoverFocusCaption)}`,
    );
  },
};

/** The three required examples: place the signature of a person, no person chosen, and a narrow and short panel. */
export const RequiredExamples: Story = {
  name: 'Required examples',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const announce = (detail: { type: string }) => v.announcement.replace('{type}', labelOf(text, detail.type)).replace('{person}', v.person);
    return frame(
      context,
      'required-examples',
      html`${label(v.exampleOneCaption)}
      ${bothModes(
        captions,
        () => withSheet(v.sheet, v.landed, palette(text, { person: v.person, announce })),
        '44rem',
      )}
      ${label(v.exampleTwoCaption)} ${bothModes(captions, () => panel(palette(text, { person: '' }), '18rem', '24rem'))}
      ${label(v.exampleThreeCaption)}
      ${bothModes(captions, () => panel(palette(text, { person: v.person }), '16.375rem', '14rem'), '18rem')}`,
    );
  },
};

/** The limits: one item, every type, a long name, long labels, no person, many items that scroll, two widths. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const everything = allGroups(text);
    const first = everything[0];
    const oneItem = first === undefined ? [] : [{ title: first.title, items: first.items.slice(0, 1) }];
    return frame(
      context,
      'limits',
      html`${label(v.oneItemCaption)} ${bothModes(captions, () => panel(palette(text, { person: v.person, groups: oneItem }), '18rem', 'auto'))}
      ${label(v.allTypesCaption)} ${bothModes(captions, () => panel(palette(text, { person: v.person }), '18rem', '40rem'))}
      ${label(v.longPersonCaption)}
      ${bothModes(captions, () => panel(palette(text, { person: v.longPerson }), '16.375rem', '40rem'), '18rem')}
      ${label(v.narrowCaption)} ${bothModes(captions, () => panel(palette(text, { person: v.person }), '16.375rem', '40rem'), '18rem')}
      ${label(v.widthCaption)} ${bothModes(captions, () => panel(palette(text, { person: v.person }), '21.25rem', '40rem'), '22rem')}
      ${label(v.manyCaption)} ${bothModes(captions, () => panel(palette(text, { person: v.person }), '18rem', '16rem'))}`,
    );
  },
};

/** The interaction: the arrows move the focus, a click, Enter or Space inserts, and a drag carries the type to the sheet. */
export const Interaction: Story = {
  name: 'Interaction',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const text = textsOf(context);
    const captions = captionsOf(context);
    const log = createRef<HTMLElement>();
    const announce = (detail: { type: string }): string => {
      const said = v.announcement.replace('{type}', labelOf(text, detail.type)).replace('{person}', v.person);
      if (log.value !== undefined) log.value.textContent = said;
      return said;
    };
    return frame(
      context,
      'interaction',
      html`${label(v.interactionCaption)}
      ${inScheme(
        'light',
        captions.light,
        html`${withSheet(v.sheet, v.landed, palette(text, { person: v.person, announce }))}
          <p ${ref(log)} style="margin: 0; color: var(--nph-color-foreground);">${v.logEmpty}</p>`,
        '44rem',
      )}`,
    );
  },
};
