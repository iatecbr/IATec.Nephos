/*
 * Public API of @iatec/nephos-react.
 *
 * The provider, the services (toast and dialog), the router integration and the hooks of the platform. This primary entry point
 * registers no element (P147): the component of each element comes with its own entry point, `@iatec/nephos-react/nph-<tag>`, and
 * the code of `nph-dialog`, `nph-notification` and `nph-toast-region` is loaded on demand, when a service first needs it.
 */
export { NphDialogController, type NphDialogConfig } from './dialog/dialog-controller.js';
export type { NphDialogCanDismiss, NphDialogDefaults, NphDialogOptions, NphDialogSurface } from './dialog/dialog-options.js';
export { NphDialogOverlay, type NphDialogDismissed, type NphDialogRole, type NphDialogState } from './dialog/dialog-overlay.js';
export { NphDialogFooter, useNphDialog, useNphDialogOverlay, useNphDialogState, useNphLabels, useNphOpenDialogs, useNphToast } from './hooks.js';
export type { NphLabels } from './labels.js';
export { NPH_BREAKPOINTS, type NphBreakpoint } from './platform/breakpoints.js';
export { NPH_COMPACT_QUERY, nphAtLeastQuery, useNphAtLeast, useNphCompact, useNphMediaQuery } from './platform/platform.js';
export { NphProvider, type NphProviderProps } from './provider/provider.js';
export { linkNavigation, type LinkNavigationContext } from './router/link-navigation.js';
export { NphToastController, type NphToastDefaults } from './toast/toast-controller.js';
export {
  NphToastOverlay,
  type NphToastAction,
  type NphToastDismissed,
  type NphToastOptions,
  type NphToastRole,
  type NphToastUpdate,
} from './toast/toast-overlay.js';
