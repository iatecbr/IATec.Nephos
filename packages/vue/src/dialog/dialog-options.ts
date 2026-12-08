import type { Component, VNodeChild } from 'vue';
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

/** What the `dialogs` option of `createNephos` sets for every dialog. An option of `create` overrides it. */
export type NphDialogDefaults = NphDialogSurface;

/** The options of a dialog. */
export interface NphDialogOptions<Data = unknown, Result = unknown> extends NphDialogSurface {
  /** The title, already localized: the name of the dialog. Required. */
  readonly heading: string;
  /**
   * The content, as a component: the format of the modal controller of Ionic Vue. `props` are its props. It renders in
   * `<NphOverlayHost>`, teleported into the dialog, so it keeps the context of the application: `provide`, the router, the i18n. Put the
   * actions in `<NphDialogFooter>`, and close with `useNphDialogOverlay().dismiss(result)`. Give `component` or `render`, not both.
   */
  readonly component?: Component;
  /** The props of `component`. */
  readonly props?: Readonly<Record<string, unknown>>;
  /** The content, as a function that returns vnodes, for what is not worth a component. It renders where `component` does. */
  readonly render?: (dialog: NphDialogOverlay<Data, Result>) => VNodeChild;
  /** Given to the content: `overlay.data`. */
  readonly data?: Data;
  /** Names the dialog for `dismiss`. */
  readonly id?: string;
}
