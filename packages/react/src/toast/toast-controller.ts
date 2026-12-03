import type { NphNotification } from '@iatec/nephos/nph-notification';
import type { NphToastRegion } from '@iatec/nephos/nph-toast-region';
import { readLabel, type NphLabels } from '../labels.js';
import { NphToastOverlay, type NphToastHost, type NphToastOptions, type NphToastRole } from './toast-overlay.js';

/** What the `toasts` prop of the provider gives the controller. */
export interface NphToastDefaults {
  /** The time, in milliseconds, a toast that closes by itself stays: `0`, or at least 6000. The element keeps its own default when it is left out. */
  readonly duration?: number;
  /** The accessible name of the close button, already localized. It defaults to the `closeLabel` of the labels. */
  readonly closeLabel?: string;
}

/**
 * The one region of the page. It is the first `nph-toast-region` of the document, so two controllers, and an application that already
 * placed its own region, share it. The element is loaded here, on demand, and the region goes at the start of the body, where the sheet
 * of the region asks for it.
 */
export async function mountRegion(label: string): Promise<NphToastRegion> {
  await import('@iatec/nephos/nph-toast-region');
  const existing = document.querySelector('nph-toast-region');
  if (existing !== null) return existing;
  const region = document.createElement('nph-toast-region');
  region.label = label;
  document.body.prepend(region);
  return region;
}

/** What the controller reads from the provider, at the time it needs it: the provider may render again with other values. */
export interface NphToastConfig {
  readonly defaults: () => NphToastDefaults | undefined;
  readonly labels: () => NphLabels | undefined;
  readonly onError: (error: unknown) => void;
}

let counter = 0;

/**
 * Shows toasts in the region of the page, in the format of the toast controller of Ionic:
 *
 * ```ts
 * const toast = useNphToast();
 * const overlay = await toast.create({ description: 'Saved', severity: 'success' });
 * await overlay.present();
 * ```
 *
 * It builds no queue, no position and no live region: `nph-toast-region` does. The rules of `nph-notification` hold: an error, a
 * loading toast and a toast with an action never close by themselves.
 */
export class NphToastController {
  private readonly overlays: NphToastOverlay<never>[] = [];
  private readonly host: NphToastHost = {
    region: () => mountRegion(readLabel(this.config.labels(), 'toastRegionLabel', 'useNphToast')),
    presented: (overlay) => this.overlays.push(overlay),
    gone: (overlay) => {
      const index = this.overlays.indexOf(overlay);
      if (index >= 0) this.overlays.splice(index, 1);
    },
    error: (error) => this.config.onError(error),
  };

  /** @internal */
  constructor(private readonly config: NphToastConfig) {}

  /** Loads the code of `nph-notification` ahead of `create`, for the button whose click ends in a toast. It is safe to call many times. */
  preload(): Promise<unknown> {
    return import('@iatec/nephos/nph-notification');
  }

  /** Creates a toast; `present()` shows it. */
  async create<Data = unknown>(options: NphToastOptions): Promise<NphToastOverlay<Data>> {
    await import('@iatec/nephos/nph-notification');
    const defaults = this.config.defaults();
    const labels = this.config.labels();
    /* A loading toast has no close, but it turns into a toast that has one: the name is there before `update` needs it. */
    const closeLabel = options.closeLabel ?? defaults?.closeLabel ?? (labels?.closeLabel?.trim() || undefined);
    const resolved: NphToastOptions = {
      ...options,
      ...(options.duration === undefined && defaults?.duration !== undefined && { duration: defaults.duration }),
      ...(closeLabel !== undefined && { closeLabel }),
    };
    if (closeLabel === undefined && options.hideClose !== true && options.severity !== 'loading') {
      /* The element reports a missing name and does not render. */
      readLabel(labels, 'closeLabel', 'useNphToast');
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
    return overlay === undefined ? false : overlay.dismiss(data as never, role);
  }

  /** The last toast presented that is still in the page. */
  async getTop(): Promise<NphToastOverlay | undefined> {
    return this.overlays.at(-1) as unknown as NphToastOverlay | undefined;
  }
}
