/*
 * Public API of @iatec/nephos-angular.
 *
 * The configuration (`provideNephos` and its features, DSA-150) and the viewport (`NphPlatform`). This primary entry
 * point registers no element (P146): the directives come with the entry point of each element (DSA-149).
 */
export { mergeDefaults } from './defaults';
export { injectLabel, NPH_LABELS, readLabel, withLabels, type NphLabels } from './labels';
export { NPH_BREAKPOINTS, type NphBreakpoint } from './platform/breakpoints';
export { NPH_COMPACT_QUERY, NphPlatform } from './platform/platform';
export { makeNephosFeature, provideNephos, type NephosFeature, type NephosFeatureKind } from './provide-nephos';
