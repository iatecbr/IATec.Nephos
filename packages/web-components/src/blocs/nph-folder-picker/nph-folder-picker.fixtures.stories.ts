/**
 * Hidden FIXTURES of `nph-folder-picker`: one case of the block, open, in the window of a frame.
 *
 * The Validation page loads each case through `iframe.html`, which the Vitest run does not serve, and
 * the accessibility check does not read inside a frame. So the cases the pages frame are also composed
 * here directly, one story per case and mode, through the `colorScheme` global, for the gate of P72.
 * Hidden from the sidebar and from the docs.
 */
import type { Meta, StoryObj } from '@storybook/web-components-vite';
import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { CASES, USES, folderPicker } from './nph-folder-picker.demo';
import type { FolderPickerCase } from './nph-folder-picker.demo';
import type { NphFolderPickerUse } from './nph-folder-picker';

interface FixtureArgs {
  use: NphFolderPickerUse;
  content: FolderPickerCase;
}

const meta: Meta<FixtureArgs> = {
  title: 'Blocs/nph-folder-picker/Fixtures',
  tags: ['!dev', '!autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    use: { control: 'select', options: [...USES] },
    content: { control: 'select', options: [...CASES] },
  },
  args: { use: 'send', content: 'items' },
};
export default meta;

/** One case of the board, open, in the mode and the language of the frame. */
export const Example: StoryObj<FixtureArgs> = {
  name: 'Example',
  render: (args, context: GlobalsContext) =>
    folderPicker({ texts: translations(localeOf(context)).folderPickerValidation, use: args.use, content: args.content }),
};

type Mode = 'light' | 'dark';
function gate(use: NphFolderPickerUse, content: FolderPickerCase, mode: Mode): StoryObj<FixtureArgs> {
  return { ...Example, args: { use, content }, globals: { colorScheme: mode } };
}

export const SendItemsLight = gate('send', 'items', 'light');
export const SendItemsDark = gate('send', 'items', 'dark');
export const MoveItemsLight = gate('move', 'items', 'light');
export const MoveItemsDark = gate('move', 'items', 'dark');
export const SendSearchLight = gate('send', 'search', 'light');
export const SendNoResultLight = gate('send', 'no-result', 'light');
export const SendEmptyLight = gate('send', 'empty', 'light');
export const SendFirstLoadErrorLight = gate('send', 'first-load-error', 'light');
export const SendAccessChangesLight = gate('send', 'access-changes', 'light');
export const SendOneEntityLight = gate('send', 'one-entity', 'light');
export const MoveCreatingLight = gate('move', 'creating', 'light');
export const MoveCreatingDark = gate('move', 'creating', 'dark');
