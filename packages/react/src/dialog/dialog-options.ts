import type { ReactNode } from 'react';
import type { NphDialogCloseSource, NphDialogSize, NphDialogStatus } from '@iatec/nephos/nph-dialog';
import type { NphDialogOverlay } from './dialog-overlay.js';

/**
 * Whether the person may close the dialog. A function answers for each attempt, with what asked for it (`escape`, `close-button` or
 * `backdrop`), and may answer later. `false` keeps the dialog until the application calls `dismiss`, which never asks.
 */
export type NphDialogCanDismiss = boolean | ((source: NphDialogCloseSource) => boolean | Promise<boolean>);

/** The surface of `nph-dialog`, with the names of its properties. */
export interface NphDialogSurface {
  readonly description?: string;
  readonly size?: NphDialogSize;
  readonly status?: NphDialogStatus;
  /** The accessible name of the close button, already localized. It defaults to the `closeLabel` of the labels. */
  readonly closeLabel?: string;
  readonly hideClose?: boolean;
  readonly headerSeparator?: boolean;
  readonly footerSeparator?: boolean;
  /** A click on the veil asks to close. Off by default, as in the component. */
  readonly closeOnBackdrop?: boolean;
  readonly canDismiss?: NphDialogCanDismiss;
}

/** What the `dialogs` prop of the provider sets for every dialog. An option of `create` overrides it. */
export type NphDialogDefaults = NphDialogSurface;

/** The options of a dialog. */
export interface NphDialogOptions<Data = unknown, Result = unknown> extends NphDialogSurface {
  /** The title, already localized: the name of the dialog. Required. */
  readonly heading: string;
  /**
   * The content. It renders inside the provider, in a portal into the dialog, so it keeps the context of the application and uses hooks.
   * Put the actions in `<NphDialogFooter>`, and close with `useNphDialogOverlay().dismiss(result)`.
   */
  readonly render: (dialog: NphDialogOverlay<Data, Result>) => ReactNode;
  /** Given to the content: `overlay.data`. */
  readonly data?: Data;
  /** Names the dialog for `dismiss`. */
  readonly id?: string;
}
