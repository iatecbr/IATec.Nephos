import type { NphDialog } from '@iatec/nephos/nph-dialog';
import { readLabel, type NphLabels } from '../labels.js';
import type { NphDialogDefaults, NphDialogOptions, NphDialogSurface } from './dialog-options.js';
import { NphDialogOverlay, type NphDialogRole, type NphDialogRuntime } from './dialog-overlay.js';

/** What the controller reads from the plugin, at the time it needs it: the labels and the defaults may be reactive. */
export interface NphDialogConfig {
  readonly defaults: () => NphDialogDefaults | undefined;
  readonly labels: () => NphLabels | undefined;
  readonly onError: (error: unknown) => void;
}

let counter = 0;

/** The surface given by the application over the defaults: a key left out, or `undefined`, keeps the one below. */
function merge(base: NphDialogSurface, over: NphDialogSurface): NphDialogSurface {
  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(over)) if (value !== undefined) merged[key] = value;
  return merged as NphDialogSurface;
}

/**
 * Opens `nph-dialog` from a render function, in the format of the modal controller of Ionic:
 *
 * ```ts
 * const dialogs = useNphDialog();
 * const dialog = await dialogs.create({ heading: 'Edit user', data: user, component: EditUser });
 * await dialog.present();
 * const { data, role } = await dialog.onDidDismiss();
 * ```
 *
 * The window, the veil, the inert page and the focus rule belong to the component. The controller renders the content, passes the data,
 * returns the result and removes the dialog. It keeps no stack: a second dialog opens over the first, and the console warns.
 */
export class NphDialogController {
  private overlays: readonly NphDialogOverlay<never, never>[] = [];
  private readonly listeners = new Set<() => void>();
  private readonly closedListeners = new Set<() => void>();
  private hosts = 0;
  private readonly runtime: NphDialogRuntime = {
    hasHost: () => this.hosts > 0,
    opened: (overlay) => this.set([...this.overlays, overlay]),
    closed: (overlay) => {
      const had = this.overlays.includes(overlay);
      this.set(this.overlays.filter((candidate) => candidate !== overlay));
      if (had && this.overlays.length === 0) for (const listener of [...this.closedListeners]) listener();
    },
    hasOpen: () => this.overlays.length > 0,
    error: (error) => this.config.onError(error),
  };

  /** @internal */
  constructor(private readonly config: NphDialogConfig) {}

  /** The dialogs that are open now, in the order they were presented. A new array on each change. */
  get opened(): readonly NphDialogOverlay[] {
    return this.overlays as unknown as readonly NphDialogOverlay[];
  }

  /** @internal Called by `<NphOverlayHost>` while it is mounted: the dialogs render nowhere else. */
  attachHost = (): (() => void) => {
    this.hosts += 1;
    return () => {
      this.hosts -= 1;
    };
  };
  /** @internal For the host and for the composables that follow the dialogs. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Calls the listener each time the last open dialog has gone. Returns the function that stops it. */
  afterAllClosed(listener: () => void): () => void {
    this.closedListeners.add(listener);
    return () => this.closedListeners.delete(listener);
  }

  /**
   * Loads the code of `nph-dialog` ahead of `create`: call it when the person shows intent, on `onPointerEnter` or `onFocus` of the button that
   * opens a dialog, so the dialog opens with no wait. It is safe to call many times.
   */
  preload(): Promise<unknown> {
    return import('@iatec/nephos/nph-dialog');
  }

  /** Creates a dialog; `present()` opens it. The element of `nph-dialog` is loaded here, on demand. */
  async create<Data = unknown, Result = unknown>(options: NphDialogOptions<Data, Result>): Promise<NphDialogOverlay<Data, Result>> {
    await import('@iatec/nephos/nph-dialog');
    const surface = merge(merge({}, this.config.defaults() ?? {}), options);
    const labels = this.config.labels();
    const closeLabel = surface.closeLabel ?? (labels?.closeLabel?.trim() || undefined);
    if (closeLabel === undefined && surface.hideClose !== true) {
      /* The component draws no close button without a name and says so; the application gives the name once, in its labels. */
      readLabel(labels, 'closeLabel', 'useNphDialog');
    }
    if (options.component === undefined && options.render === undefined) {
      throw new Error('[@iatec/nephos-vue] useNphDialog().create needs the content of the dialog: give `component` or `render`.');
    }
    const element = document.createElement('nph-dialog') as NphDialog;
    element.heading = options.heading;
    if (surface.description !== undefined) element.description = surface.description;
    if (surface.size !== undefined) element.size = surface.size;
    if (surface.status !== undefined) element.status = surface.status;
    if (closeLabel !== undefined) element.closeLabel = closeLabel;
    if (surface.hideClose !== undefined) element.hideClose = surface.hideClose;
    if (surface.headerSeparator !== undefined) element.headerSeparator = surface.headerSeparator;
    if (surface.footerSeparator !== undefined) element.footerSeparator = surface.footerSeparator;
    if (surface.closeOnBackdrop !== undefined) element.closeOnBackdrop = surface.closeOnBackdrop;
    const id = options.id ?? `nph-dialog-${++counter}`;
    element.id = id;
    return new NphDialogOverlay<Data, Result>(id, element, options, surface.canDismiss, this.runtime);
  }

  /** Closes a dialog: the one with the `id`, or the last one presented. It resolves `false` when there is none. */
  async dismiss(data?: unknown, role?: NphDialogRole, id?: string): Promise<boolean> {
    const overlay = id === undefined ? this.overlays.at(-1) : this.overlays.find((candidate) => candidate.id === id);
    return overlay === undefined ? false : overlay.dismiss(data as never, role);
  }

  /** The last dialog presented that is still open. */
  async getTop(): Promise<NphDialogOverlay | undefined> {
    return this.overlays.at(-1) as NphDialogOverlay | undefined;
  }

  /** Closes every open dialog, the last one first, and resolves when all have gone. */
  async closeAll(): Promise<void> {
    await Promise.all([...this.overlays].reverse().map((overlay) => overlay.dismiss(undefined, 'close-all')));
  }

  /** Closes at once every dialog that is left: the application was unmounted. @internal */
  destroy(): void {
    for (const overlay of [...this.overlays]) overlay.destroyNow();
  }

  private set(next: readonly NphDialogOverlay<never, never>[]): void {
    this.overlays = next;
    for (const listener of [...this.listeners]) listener();
  }
}
