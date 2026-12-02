import { ApplicationRef, DestroyRef, EnvironmentInjector, ErrorHandler, Injectable, Injector, inject, isDevMode, signal, type Signal } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { NPH_LABELS, mergeDefaults } from '@iatec/nephos-angular';
import type { NphDialog } from '@iatec/nephos/nph-dialog';
import { NPH_DIALOG_DEFAULTS, type NphDialogOptions, type NphDialogSurface } from './dialog-options';
import { NphDialogOverlay, type NphDialogRole, type NphDialogRuntime } from './dialog-overlay';

let counter = 0;

/**
 * Opens `nph-dialog` from a component or a template, in the format of the modal controller of Ionic:
 *
 * ```ts
 * const dialog = await inject(NphDialogController).create({ component: EditUser, heading: 'Edit user', data: user });
 * await dialog.present();
 * const { data, role } = await dialog.onDidDismiss();
 * ```
 *
 * The window, the veil, the inert page and the focus rule belong to the component. The controller renders the content, passes the data,
 * returns the result and removes the dialog. It keeps no stack: a second dialog opens over the first, and the component warns in
 * development. Finish or close the first one.
 */
@Injectable({ providedIn: 'root' })
export class NphDialogController {
  private readonly defaults = inject(NPH_DIALOG_DEFAULTS, { optional: true });
  private readonly labels = inject(NPH_LABELS, { optional: true });
  private readonly injector = inject(Injector);
  private readonly errors = inject(ErrorHandler);
  private readonly overlays = signal<readonly NphDialogOverlay[]>([]);
  private readonly allClosed = new Subject<void>();

  /** The dialogs that are open now, in the order they were presented. */
  readonly opened: Signal<readonly NphDialogOverlay[]> = this.overlays.asReadonly();

  /** Emits each time the last open dialog has gone. */
  readonly afterAllClosed: Observable<void> = this.allClosed.asObservable();

  private readonly runtime: NphDialogRuntime = {
    appRef: inject(ApplicationRef),
    environment: inject(EnvironmentInjector),
    opened: (overlay) => this.overlays.update((list) => [...list, overlay]),
    closed: (overlay) => {
      const had = this.overlays().includes(overlay);
      this.overlays.update((list) => list.filter((candidate) => candidate !== overlay));
      if (had && this.overlays().length === 0) this.allClosed.next();
    },
    hasOpen: () => this.overlays().length > 0,
    error: (error) => this.errors.handleError(error),
  };

  /** Creates a dialog; `present()` opens it. The element of `nph-dialog` is loaded here, on demand. */
  async create<Data = unknown, Result = unknown>(options: NphDialogOptions<Data, Result>): Promise<NphDialogOverlay<Data, Result>> {
    if ((options.component === undefined) === (options.template === undefined)) {
      throw new Error('[@iatec/nephos-angular] NphDialogController.create needs a component or a template, and not both.');
    }
    await import('@iatec/nephos/nph-dialog');
    const surface = mergeDefaults<NphDialogSurface>(mergeDefaults<NphDialogSurface>({}, this.defaults ?? {}), options);
    const closeLabel = surface.closeLabel ?? (this.labels?.closeLabel?.trim() || undefined);
    if (closeLabel === undefined && surface.hideClose !== true && isDevMode()) {
      /* The component draws no close button without a name and says so; the application gives the name once, in its labels. */
      throw new Error(
        `[@iatec/nephos-angular] NphDialogController needs the label "closeLabel". Add provideNephos(withLabels({ closeLabel: '...' })) to the providers of the application, or give closeLabel to the dialog.`,
      );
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
    const parent = options.injector ?? this.injector;
    const overlay = new NphDialogOverlay<Data, Result>(id, element, options, surface.canDismiss, this.runtime, parent);
    /* The dialog depends on the injector it was given: when that one is destroyed, the dialog goes with it. */
    parent.get(DestroyRef).onDestroy(() => overlay.destroyNow());
    return overlay;
  }

  /** Closes a dialog: the one with the `id`, or the last one presented. It resolves `false` when there is none. */
  async dismiss(data?: unknown, role?: NphDialogRole, id?: string): Promise<boolean> {
    const list = this.overlays();
    const overlay = id === undefined ? list.at(-1) : list.find((candidate) => candidate.id === id);
    return overlay === undefined ? false : overlay.dismiss(data, role);
  }

  /** The last dialog presented that is still open. */
  async getTop(): Promise<NphDialogOverlay | undefined> {
    return this.overlays().at(-1);
  }

  /** Closes every open dialog, the last one first, and resolves when all have gone. */
  async closeAll(): Promise<void> {
    await Promise.all([...this.overlays()].reverse().map((overlay) => overlay.dismiss(undefined, 'close-all')));
  }
}
