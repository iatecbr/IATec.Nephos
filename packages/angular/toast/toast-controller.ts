import { ErrorHandler, inject, Injectable, isDevMode } from '@angular/core';
import { NPH_LABELS, readLabel } from '@iatec/nephos-angular';
import type { NphNotification } from '@iatec/nephos/nph-notification';
import { NPH_TOAST_DEFAULTS, mountRegion } from './toast-region';
import { NphToastOverlay, type NphToastHost, type NphToastOptions, type NphToastRole } from './toast-overlay';

let counter = 0;

/**
 * Shows toasts in the region that `withToasts` mounts, in the format of the toast controller of Ionic:
 *
 * ```ts
 * const toast = await inject(NphToastController).create({ description: 'Saved', severity: 'success' });
 * await toast.present();
 * ```
 *
 * It builds no queue, no position and no live region: `nph-toast-region` does. The rules of `nph-notification` hold: an error, a
 * loading toast and a toast with an action never close by themselves.
 */
@Injectable({ providedIn: 'root' })
export class NphToastController {
  private readonly defaults = inject(NPH_TOAST_DEFAULTS, { optional: true });
  private readonly labels = inject(NPH_LABELS, { optional: true });
  private readonly errors = inject(ErrorHandler);
  private readonly overlays: NphToastOverlay[] = [];
  private readonly host: NphToastHost = {
    region: () => mountRegion(readLabel(this.labels, 'toastRegionLabel', 'NphToastController')),
    presented: (overlay) => this.overlays.push(overlay),
    gone: (overlay) => {
      const index = this.overlays.indexOf(overlay);
      if (index >= 0) this.overlays.splice(index, 1);
    },
    error: (error) => this.errors.handleError(error),
  };

  /** Creates a toast; `present()` shows it. */
  async create<Data = unknown>(options: NphToastOptions): Promise<NphToastOverlay<Data>> {
    if (this.defaults === null && isDevMode()) {
      throw new Error('[@iatec/nephos-angular] NphToastController needs withToasts(). Add provideNephos(withToasts()) to the providers of the application.');
    }
    await import('@iatec/nephos/nph-notification');
    /* A loading toast has no close, but it turns into a toast that has one: the name is there before `update` needs it. */
    const closeLabel = options.closeLabel ?? this.defaults?.closeLabel ?? (this.labels?.closeLabel?.trim() || undefined);
    const resolved: NphToastOptions = {
      ...options,
      ...(options.duration === undefined && this.defaults?.duration !== undefined && { duration: this.defaults.duration }),
      ...(closeLabel !== undefined && { closeLabel }),
    };
    if (closeLabel === undefined && options.hideClose !== true && options.severity !== 'loading') {
      /* The element reports a missing name in development and does not render. */
      readLabel(this.labels, 'closeLabel', 'NphToastController');
    }
    const element = document.createElement('nph-notification') as NphNotification;
    element.placement = 'toast';
    const id = options.id ?? `nph-toast-${++counter}`;
    element.id = id;
    const overlay = new NphToastOverlay<Data>(id, element, resolved, this.host);
    overlay.update(resolved);
    return overlay;
  }

  /** Closes a toast: the one with the `id`, or the last one presented. It resolves `false` when there is none. */
  async dismiss(data?: unknown, role?: NphToastRole, id?: string): Promise<boolean> {
    const overlay = id === undefined ? this.overlays.at(-1) : this.overlays.find((candidate) => candidate.id === id);
    return overlay === undefined ? false : overlay.dismiss(data, role);
  }

  /** The last toast presented that is still in the page. */
  async getTop(): Promise<NphToastOverlay | undefined> {
    return this.overlays.at(-1);
  }
}
