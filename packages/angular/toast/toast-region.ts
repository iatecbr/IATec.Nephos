import { ApplicationRef, ErrorHandler, inject, InjectionToken, provideEnvironmentInitializer } from '@angular/core';
import { injectLabel, makeNephosFeature, type NephosFeature } from '@iatec/nephos-angular';
import type { NphToastRegion } from '@iatec/nephos/nph-toast-region';

/** What `withToasts` gives the controller. */
export interface NphToastDefaults {
  /** The time, in milliseconds, a toast that closes by itself stays: `0`, or at least 6000. The element keeps its own default when it is left out. */
  readonly duration?: number;
  /** The accessible name of the close button, already localized. It defaults to the `closeLabel` of `withLabels`. */
  readonly closeLabel?: string;
}

/** Set by `withToasts`. The controller fails in development while it is absent. */
export const NPH_TOAST_DEFAULTS = new InjectionToken<NphToastDefaults>('NPH_TOAST_DEFAULTS');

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

/**
 * Mounts one `nph-toast-region` when the application starts (DSA-152): `provideNephos(withLabels({ toastRegionLabel: 'Notifications' }),
 * withToasts())`. The region is placed after the first render and its code is loaded on demand. The controller never builds a queue, a
 * position or a live region: the region does it.
 */
export function withToasts(defaults: NphToastDefaults = {}): NephosFeature<'toasts'> {
  return makeNephosFeature('toasts', [
    { provide: NPH_TOAST_DEFAULTS, useValue: { ...defaults } },
    provideEnvironmentInitializer(() => {
      const label = injectLabel('toastRegionLabel', 'withToasts');
      const errors = inject(ErrorHandler);
      if (typeof document === 'undefined') return;
      void inject(ApplicationRef)
        .whenStable()
        .then(() => mountRegion(label))
        .catch((error: unknown) => errors.handleError(error));
    }),
  ]);
}
