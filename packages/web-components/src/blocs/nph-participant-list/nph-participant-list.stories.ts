/**
 * VALIDATION stories of `nph-participant-list`, the Participant list block.
 *
 * They prove the contract accepted in Figma (documentation `3119:10118`, COMPONENT_SET `2817:1417`) and
 * the decisions LP-PD1 to LP-PD19 of DSA-199: the send with order, the send without order and the
 * access on the wide, medium and phone screens; the cases of the set (loading, empty, list error,
 * the `Reordenar` mode, the row error and the read-only list); the limits (the minimum, the maximum,
 * many items and long text); and the three required examples. Every story shows light and dark mode,
 * in the same story, through `data-nph-color-scheme` on the frame (P20, P67). The frame is the width
 * of the block, and the block measures it: the screen follows that width, never the window.
 *
 * Hover, focus and the open row menu belong to the pieces: they show up by moving the mouse and by
 * entering the list with Tab; the component test measures them. The example text and the captions come
 * from the language dictionary, under the key `participantListValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, caption, participantList } from './nph-participant-list.demo';
import type { ParticipantListCase, ParticipantListScreen } from './nph-participant-list.demo';
import type { NphParticipantListType } from './nph-participant-list';
const meta: Meta = {
  title: 'Blocs/nph-participant-list/Validation',
};
export default meta;
type Story = StoryObj;
function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).participantListValidation;
}
function frame(context: GlobalsContext | undefined, storyId: string, content: ReturnType<typeof html>) {
  return validationPage(context, { piece: 'nph-participant-list', storyId: `blocs-nph-participant-list-validation--${storyId}` }, content);
}
interface ExampleOptions {
  type?: NphParticipantListType;
  ordered?: boolean;
  content?: ParticipantListCase;
}
/** One example in both modes, with its caption above. */
function exampleOf(context: GlobalsContext | undefined, screen: ParticipantListScreen, text: string, options: ExampleOptions = {}) {
  const v = t(context);
  return html`${caption(text)} ${bothModes({ light: v.lightCaption, dark: v.darkCaption }, () => participantList({ texts: v, ...options }), screen)}`;
}
/** The send with order, the send without order and the access on the three screens of the set. */
export const Screens: Story = {
  name: 'Screens',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    const unordered = { ordered: false } as const;
    const access = { type: 'access' } as const;
    return frame(
      context,
      'screens',
      html`${exampleOf(context, 'wide', v.sendWide)} ${exampleOf(context, 'medium', v.sendMedium)} ${exampleOf(context, 'phone', v.sendPhone)}
      ${exampleOf(context, 'wide', v.unorderedWide, unordered)} ${exampleOf(context, 'medium', v.unorderedMedium, unordered)}
      ${exampleOf(context, 'phone', v.unorderedPhone, unordered)} ${exampleOf(context, 'wide', v.accessWide, access)}
      ${exampleOf(context, 'medium', v.accessMedium, access)} ${exampleOf(context, 'phone', v.accessPhone, access)}`,
    );
  },
};
/** The cases of the set: loading, empty, list error, the `Reordenar` mode, the row error and the read-only list. */
export const Cases: Story = {
  name: 'Cases',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'cases',
      html`${exampleOf(context, 'wide', v.loadingCaption, { content: 'loading' })} ${exampleOf(context, 'wide', v.emptyCaption, { content: 'empty' })}
      ${exampleOf(context, 'wide', v.errorCaption, { content: 'error' })} ${exampleOf(context, 'wide', v.saveErrorCaption, { content: 'save-error' })}
      ${exampleOf(context, 'phone', v.reorderCaption, { content: 'reorder' })} ${exampleOf(context, 'wide', v.rowErrorCaption, { content: 'row-error' })}
      ${exampleOf(context, 'wide', v.readOnlyCaption, { content: 'read-only' })}`,
    );
  },
};
/** The limits: the minimum, the maximum, many items and long text. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'limits',
      html`${exampleOf(context, 'wide', v.minimumCaption, { content: 'minimum' })} ${exampleOf(context, 'wide', v.maximumCaption, { content: 'maximum' })}
      ${exampleOf(context, 'wide', v.manyCaption, { content: 'many' })} ${exampleOf(context, 'wide', v.longCaption, { content: 'long' })}
      ${exampleOf(context, 'phone', v.longPhoneCaption, { content: 'long', type: 'access' })}`,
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
      html`${exampleOf(context, 'wide', v.example1)} ${exampleOf(context, 'wide', v.example2, { type: 'access' })}
      ${exampleOf(context, 'phone', v.example3, { type: 'access' })} ${exampleOf(context, 'phone', '', { content: 'reorder' })}`,
    );
  },
};
