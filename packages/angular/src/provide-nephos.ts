import { makeEnvironmentProviders, type EnvironmentProviders, type Provider } from '@angular/core';
/** What a feature gives: providers, and environment providers such as `provideEnvironmentInitializer`. */
export type NephosFeatureProvider = Provider | EnvironmentProviders;

/**
 * The kinds of feature of `provideNephos`. Each later feature lives in the entry point of its service, so an
 * application that does not use the service does not load its code: `withDialogDefaults` (DSA-153), `withToasts`
 * (DSA-152) and `withRouterIntegration` (DSA-151).
 */
export type NephosFeatureKind = 'labels' | 'dialog-defaults' | 'toasts' | 'router-integration';

/** One feature of `provideNephos`, built with `makeNephosFeature`. */
export interface NephosFeature<Kind extends NephosFeatureKind = NephosFeatureKind> {
  readonly kind: Kind;
  readonly providers: readonly NephosFeatureProvider[];
}

/** Builds a feature. Used by the `with...` functions of this package; an application calls those instead. */
export function makeNephosFeature<Kind extends NephosFeatureKind>(
  kind: Kind,
  providers: readonly NephosFeatureProvider[],
): NephosFeature<Kind> {
  return { kind, providers };
}

/**
 * Configures `@iatec/nephos-angular` for the application, the way `provideRouter` and `provideHttpClient` take
 * their features: `provideNephos(withLabels({ closeLabel: 'Close' }))`. The features apply in the order they are
 * given. A feature given twice throws.
 */
export function provideNephos(...features: readonly NephosFeature[]): EnvironmentProviders {
  const kinds = new Set<NephosFeatureKind>();
  for (const feature of features) {
    if (kinds.has(feature.kind)) {
      throw new Error(
        `[@iatec/nephos-angular] provideNephos received the feature "${feature.kind}" twice. Give each feature once.`,
      );
    }
    kinds.add(feature.kind);
  }
  return makeEnvironmentProviders(features.flatMap((feature) => [...feature.providers]));
}
