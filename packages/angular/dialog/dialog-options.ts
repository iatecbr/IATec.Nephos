import { InjectionToken, type Binding, type Injector, type TemplateRef, type Type } from '@angular/core';
import { makeNephosFeature, type NephosFeature } from '@iatec/nephos-angular';
import type { NphDialogCloseSource, NphDialogSize, NphDialogStatus } from '@iatec/nephos/nph-dialog';
import type { NphDialogOverlay } from './dialog-overlay';

/** What a template gets: `let-data` is the `data` of the options, and `dialog` is the overlay. */
export interface NphDialogContext<Data = unknown, Result = unknown> {
  readonly $implicit: Data | undefined;
  readonly dialog: NphDialogOverlay<Data, Result>;
}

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
  /** The accessible name of the close button, already localized. It defaults to the one of `withDialogDefaults` and then of `withLabels`. */
  readonly closeLabel?: string;
  readonly hideClose?: boolean;
  readonly headerSeparator?: boolean;
  readonly footerSeparator?: boolean;
  /** A click on the veil asks to close. Off by default, as in the component: it is not Ionic's `backdropDismiss`. */
  readonly closeOnBackdrop?: boolean;
  readonly canDismiss?: NphDialogCanDismiss;
}

/** What `withDialogDefaults` sets for every dialog. An option of `create` overrides it. */
export type NphDialogDefaults = NphDialogSurface;

/** The options of a dialog. Give a `component` or a `template`. */
export interface NphDialogOptions<Data = unknown, Result = unknown> extends NphDialogSurface {
  /** The title, already localized: the name of the dialog. Required. */
  readonly heading: string;
  /** The content, a component of the application. It is created when the dialog is presented. */
  readonly component?: Type<unknown>;
  /** The inputs of the component, written with `setInput`. A name that is not an `input()` fails in development. */
  readonly componentProps?: Readonly<Record<string, unknown>>;
  /** Bindings of the component, made with `inputBinding()`, `outputBinding()` and `twoWayBinding()`. */
  readonly bindings?: readonly Binding[];
  /** The content, a template. `let-data` is `data`; the `dialog` of the context is the overlay. */
  readonly template?: TemplateRef<NphDialogContext<Data, Result>>;
  /** Given to the content through `NPH_DIALOG_DATA`. */
  readonly data?: Data;
  /** Names the dialog for `NphDialogController.dismiss`. */
  readonly id?: string;
  /** The parent of the injector of the content. When it is destroyed, the dialog closes. It defaults to the application. */
  readonly injector?: Injector;
}

/** The defaults given by `withDialogDefaults`. */
export const NPH_DIALOG_DEFAULTS = new InjectionToken<NphDialogDefaults>('NPH_DIALOG_DEFAULTS');

/** What the dialog content receives as `data`. */
export const NPH_DIALOG_DATA = new InjectionToken<unknown>('NPH_DIALOG_DATA');

/** Sets the surface every dialog starts with: `provideNephos(withDialogDefaults({ size: 'sm', closeOnBackdrop: true }))`. */
export function withDialogDefaults(defaults: NphDialogDefaults = {}): NephosFeature<'dialog-defaults'> {
  return makeNephosFeature('dialog-defaults', [{ provide: NPH_DIALOG_DEFAULTS, useValue: { ...defaults } }]);
}
