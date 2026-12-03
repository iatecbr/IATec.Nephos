import { createContext, useContext } from 'react';
import type { NphDialogController } from '../dialog/dialog-controller.js';
import type { NphDialogOverlay } from '../dialog/dialog-overlay.js';
import type { NphLabels } from '../labels.js';
import type { NphToastController } from '../toast/toast-controller.js';

/** What the provider gives its descendants. The controllers are the same objects for the life of the provider. */
export interface NphContextValue {
  readonly labels: NphLabels | undefined;
  readonly toasts: NphToastController;
  readonly dialogs: NphDialogController;
}

export const NphContext = createContext<NphContextValue | null>(null);
export const NphDialogContext = createContext<NphDialogOverlay<never, never> | null>(null);

/** The context of the provider, or an error that says what is missing: a hook called outside `<NphProvider>` is a mistake of the application. */
export function useNphContext(hook: string): NphContextValue {
  const value = useContext(NphContext);
  if (value === null) {
    throw new Error(`[@iatec/nephos-react] ${hook}() was called outside <NphProvider>. Wrap the application in <NphProvider>.`);
  }
  return value;
}
