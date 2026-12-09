/**
 * VALIDATION stories of `nph-folder-picker`, the Folder picker block.
 *
 * They prove the contract accepted in Figma (documentation `2131:5846`, COMPONENT_SET `2847:6475`) and
 * the decisions FP-PD1 to FP-PD17 of DSA-196: the send and move uses on the wide, medium and phone
 * screens; the cases of the set (items, search with result, no result, first load, empty, branch error,
 * first load error, access changes, one entity only and creating a folder); the limits; and the three
 * required examples. Every case shows light and dark mode, each in a window of its own, because the
 * block is a modal dialog in the top layer and covers the window it opens in (see the demo file). The
 * frames load the hidden `Fixtures` story. The example text and the captions come from the language
 * dictionary, under the key `folderPickerValidation` (`docs/i18n.md`, "Storybook").
 */
import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf, validationPage } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { bothModes, caption } from './nph-folder-picker.demo';
import type { FolderPickerCase, FolderPickerScreen } from './nph-folder-picker.demo';
import type { NphFolderPickerUse } from './nph-folder-picker';

const meta: Meta = {
  title: 'Blocs/nph-folder-picker/Validation',
};
export default meta;
type Story = StoryObj;

function t(context: GlobalsContext | undefined) {
  return translations(localeOf(context)).folderPickerValidation;
}

function frame(context: GlobalsContext | undefined, storyId: string, content: ReturnType<typeof html>) {
  return validationPage(context, { piece: 'nph-folder-picker', storyId: `blocs-nph-folder-picker-validation--${storyId}` }, content);
}

/** One case, in both modes, with its caption above. */
function caseOf(
  context: GlobalsContext | undefined,
  use: NphFolderPickerUse,
  content: FolderPickerCase,
  screen: FolderPickerScreen,
  text: string,
) {
  const v = t(context);
  return html`${caption(text)} ${bothModes(use, content, screen, localeOf(context), text, { light: v.lightCaption, dark: v.darkCaption })}`;
}

/** The send and move uses on the three screens. */
export const Screens: Story = {
  name: 'Screens',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'screens',
      html`${caseOf(context, 'send', 'items', 'wide', v.sendWide)} ${caseOf(context, 'move', 'items', 'wide', v.moveWide)}
      ${caseOf(context, 'send', 'items', 'medium', v.sendMedium)} ${caseOf(context, 'move', 'items', 'medium', v.moveMedium)}
      ${caseOf(context, 'send', 'items', 'phone', v.sendPhone)} ${caseOf(context, 'move', 'items', 'phone', v.movePhone)}`,
    );
  },
};

/** The cases of the set, on the wide screen. */
export const Cases: Story = {
  name: 'Cases',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'cases',
      html`${caseOf(context, 'send', 'search', 'wide', v.searchCaption)} ${caseOf(context, 'send', 'no-result', 'wide', v.noResultCaption)}
      ${caseOf(context, 'send', 'first-load', 'wide', v.firstLoadCaption)} ${caseOf(context, 'send', 'empty', 'wide', v.emptyCaption)}
      ${caseOf(context, 'send', 'branch-error', 'wide', v.branchErrorCaption)}
      ${caseOf(context, 'send', 'first-load-error', 'wide', v.firstLoadErrorCaption)}
      ${caseOf(context, 'send', 'access-changes', 'wide', v.accessCaption)} ${caseOf(context, 'send', 'one-entity', 'wide', v.oneEntityCaption)}
      ${caseOf(context, 'move', 'creating', 'wide', v.creatingCaption)} ${caseOf(context, 'send', 'search', 'phone', v.searchPhoneCaption)}`,
    );
  },
};

/** The limits: long labels, depth, many items. */
export const Limits: Story = {
  name: 'Limits',
  render: (_args, context: GlobalsContext) => {
    const v = t(context);
    return frame(
      context,
      'limits',
      html`${caseOf(context, 'send', 'long-labels', 'wide', v.longCaption)} ${caseOf(context, 'send', 'deep', 'wide', v.deepCaption)}
      ${caseOf(context, 'send', 'many', 'wide', v.manyCaption)} ${caseOf(context, 'send', 'many', 'phone', v.manyPhoneCaption)}`,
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
      html`${caseOf(context, 'send', 'items', 'wide', v.example1)} ${caseOf(context, 'move', 'creating', 'wide', v.example2)}
      ${caseOf(context, 'send', 'items', 'phone', v.example3)}`,
    );
  },
};
