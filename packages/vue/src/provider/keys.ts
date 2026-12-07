import type { InjectionKey } from 'vue';
import type { NphDialogOverlay } from '../dialog/dialog-overlay.js';
import type { Nephos } from './nephos.js';

/** What `createNephos` provides to the application. */
export const nephosKey: InjectionKey<Nephos> = Symbol('nephos');

/** What the host provides to the content of a dialog: the overlay it is in. */
export const dialogOverlayKey: InjectionKey<NphDialogOverlay<never, never>> = Symbol('nephos-dialog-overlay');
