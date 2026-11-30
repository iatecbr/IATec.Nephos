/**
 * FIXTURES of `nph-dialog`: one example of the board, open, alone in the window.
 *
 * It proves nothing by itself and is hidden from the sidebar (no `dev` tag). The Validation
 * and Docs pages embed it in an `<iframe>`, one per mode, because a modal dialog covers the
 * window it opens in (`nph-dialog.demo.ts` and P87). The example comes from the `example`
 * arg, the mode and the language from the globals of the frame's address. Every visible
 * text comes from the language dictionary, under the `dialogValidation` key.
 */
import type { Meta, StoryObj } from '@storybook/web-components-vite';

import { translations } from '../../../../../.storybook/i18n/index.js';
import { localeOf } from '../../shared/docs/validation';
import type { GlobalsContext } from '../../shared/docs/validation';
import { NPH_DIALOG_SIZES, NPH_DIALOG_STATUSES } from './nph-dialog';
import type { NphDialogSize, NphDialogStatus } from './nph-dialog';
import { ARRANGEMENTS, EXAMPLES, example } from './nph-dialog.demo';
import type { Arrangement, Example as ExampleName } from './nph-dialog.demo';

interface FixtureArgs {
  example: ExampleName;
  size?: NphDialogSize;
  arrangement?: Arrangement;
  status?: NphDialogStatus;
}

const meta: Meta<FixtureArgs> = {
  title: 'Components/nph-dialog/Fixtures',
  tags: ['!dev', '!autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  argTypes: {
    example: { control: 'select', options: [...EXAMPLES] },
    size: { control: 'select', options: [...NPH_DIALOG_SIZES] },
    arrangement: { control: 'select', options: [...ARRANGEMENTS] },
    status: { control: 'select', options: [...NPH_DIALOG_STATUSES] },
  },
  args: {
    example: 'edit-profile',
  },
};

export default meta;

/** One example of the board, open, in the mode and the language of the frame. */
export const Example: StoryObj<FixtureArgs> = {
  name: 'Example',
  render: (args, context: GlobalsContext) => {
    const variant = {
      ...(args.size ? { size: args.size } : {}),
      ...(args.arrangement ? { arrangement: args.arrangement } : {}),
      ...(args.status ? { status: args.status } : {}),
    };
    return example(args.example, translations(localeOf(context)).dialogValidation, variant);
  },
};

/*
 * The examples the frames show, composed directly for the accessibility gate (P72). The
 * Validation and Docs pages load each example through `iframe.html`, which the Vitest run
 * does not serve, and axe does not read inside a frame: without these stories, the gate
 * would not check the dialogs of the frames. One story per example and variant the pages
 * frame, in each mode, through the `colorScheme` global of the story. Hidden, as the rest of
 * this page.
 */
type Mode = 'light' | 'dark';

function gate(name: ExampleName, mode: Mode, variant: Omit<FixtureArgs, 'example'> = {}): StoryObj<FixtureArgs> {
  return { ...Example, args: { example: name, ...variant }, globals: { colorScheme: mode } };
}

export const EditProfileSmRowLight = gate('edit-profile', 'light', { size: 'sm', arrangement: 'row' });
export const EditProfileSmRowDark = gate('edit-profile', 'dark', { size: 'sm', arrangement: 'row' });
export const EditProfileSmStackedLight = gate('edit-profile', 'light', { size: 'sm', arrangement: 'stacked' });
export const EditProfileSmStackedDark = gate('edit-profile', 'dark', { size: 'sm', arrangement: 'stacked' });
export const EditProfileMdRowLight = gate('edit-profile', 'light', { size: 'md', arrangement: 'row' });
export const EditProfileMdRowDark = gate('edit-profile', 'dark', { size: 'md', arrangement: 'row' });
export const EditProfileMdStackedLight = gate('edit-profile', 'light', { size: 'md', arrangement: 'stacked' });
export const EditProfileMdStackedDark = gate('edit-profile', 'dark', { size: 'md', arrangement: 'stacked' });
export const EditProfileLgRowLight = gate('edit-profile', 'light', { size: 'lg', arrangement: 'row' });
export const EditProfileLgRowDark = gate('edit-profile', 'dark', { size: 'lg', arrangement: 'row' });
export const EditProfileLgStackedLight = gate('edit-profile', 'light', { size: 'lg', arrangement: 'stacked' });
export const EditProfileLgStackedDark = gate('edit-profile', 'dark', { size: 'lg', arrangement: 'stacked' });
export const HighlightInfoLight = gate('send-for-approval', 'light', { status: 'info' });
export const HighlightInfoDark = gate('send-for-approval', 'dark', { status: 'info' });
export const HighlightSuccessLight = gate('send-for-approval', 'light', { status: 'success' });
export const HighlightSuccessDark = gate('send-for-approval', 'dark', { status: 'success' });
export const HighlightWarningLight = gate('send-for-approval', 'light', { status: 'warning' });
export const HighlightWarningDark = gate('send-for-approval', 'dark', { status: 'warning' });
export const HighlightErrorLight = gate('send-for-approval', 'light', { status: 'error' });
export const HighlightErrorDark = gate('send-for-approval', 'dark', { status: 'error' });
export const SendForApprovalLight = gate('send-for-approval', 'light');
export const SendForApprovalDark = gate('send-for-approval', 'dark');
export const ImportContactsSmLight = gate('import-contacts', 'light', { size: 'sm' });
export const ImportContactsSmDark = gate('import-contacts', 'dark', { size: 'sm' });
export const ImportContactsMdLight = gate('import-contacts', 'light', { size: 'md' });
export const ImportContactsMdDark = gate('import-contacts', 'dark', { size: 'md' });
export const ImportContactsLgLight = gate('import-contacts', 'light', { size: 'lg' });
export const ImportContactsLgDark = gate('import-contacts', 'dark', { size: 'lg' });
export const StackedLight = gate('stacked', 'light');
export const StackedDark = gate('stacked', 'dark');
export const PublishingLight = gate('publishing', 'light');
export const PublishingDark = gate('publishing', 'dark');
