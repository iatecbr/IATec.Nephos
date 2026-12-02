/*
 * The `@iatec/nephos-angular/dialog` entry point (DSA-153): `NphDialogController`, the overlay, `withDialogDefaults`, `NPH_DIALOG_DATA`,
 * `injectNphDialogOverlay()` and the directives `nphDialogFooter` and `nphDialogClose`. `nph-dialog` is loaded on demand, by `create()`.
 */
export { NphDialogController } from './dialog-controller';
export { injectNphDialogOverlay, NphDialogClose, NphDialogFooter } from './dialog-directives';
export {
  NPH_DIALOG_DATA,
  withDialogDefaults,
  type NphDialogCanDismiss,
  type NphDialogContext,
  type NphDialogDefaults,
  type NphDialogOptions,
  type NphDialogSurface,
} from './dialog-options';
export { NphDialogOverlay, type NphDialogDismissed, type NphDialogRole, type NphDialogState } from './dialog-overlay';
