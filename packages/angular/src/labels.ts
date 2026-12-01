import { InjectionToken, inject, isDevMode } from '@angular/core';
import { makeNephosFeature, type NephosFeature } from './provide-nephos';

/**
 * The texts the services of the package write on the elements. The components write no word of their own, so the
 * application gives them, already localized.
 */
export interface NphLabels {
  /** The accessible name of the close button of a dialog. */
  readonly closeLabel?: string;
  /** The accessible name of the region of the toasts. */
  readonly toastRegionLabel?: string;
}

/** The labels given by `withLabels`. */
export const NPH_LABELS = new InjectionToken<NphLabels>('NPH_LABELS');

/** The feature of `provideNephos` that gives the labels of the services. */
export function withLabels(labels: NphLabels): NephosFeature<'labels'> {
  return makeNephosFeature('labels', [{ provide: NPH_LABELS, useValue: { ...labels } }]);
}

/**
 * The label a service needs, read in an injection context. In development, a missing or empty label throws with a
 * message that names the text and the service; in production it is an empty string, as the components take it.
 */
export function injectLabel(name: keyof NphLabels, service: string): string {
  const value = inject(NPH_LABELS, { optional: true })?.[name]?.trim() ?? '';
  if (value === '' && isDevMode()) {
    throw new Error(
      `[@iatec/nephos-angular] ${service} needs the label "${name}". Add provideNephos(withLabels({ ${name}: '...' })) to the providers of the application.`,
    );
  }
  return value;
}
