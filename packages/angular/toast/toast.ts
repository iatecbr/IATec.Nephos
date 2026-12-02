/*
 * The `@iatec/nephos-angular/toast` entry point (DSA-152): `withToasts` and `NphToastController`. It imports no element when it is
 * loaded: `nph-toast-region` and `nph-notification` are loaded on demand, when the application starts and when a toast is created.
 */
export { NphToastController } from './toast-controller';
export { NphToastOverlay, type NphToastAction, type NphToastDismissed, type NphToastOptions, type NphToastRole, type NphToastUpdate } from './toast-overlay';
export { withToasts, type NphToastDefaults } from './toast-region';
