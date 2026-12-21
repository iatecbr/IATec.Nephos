import { useNphToast } from '@iatec/nephos-react';
import { useCallback } from 'react';
import type { FinanceMessages } from '../../core/messages/messages';
/** Shows a toast of the page; an optional `undo` becomes its action. */
export type FinanceNotify = (description: string, severity: 'success' | 'error' | 'info', undo?: () => Promise<void>) => void;
/** The toast of the page, stable between renders so the hooks that call it keep their identity. */
export function useFinanceNotify(texts: FinanceMessages): FinanceNotify {
  const toasts = useNphToast();
  const show = useCallback(
    async (description: string, severity: 'success' | 'error' | 'info', undo?: () => Promise<void>): Promise<void> => {
      /* A toast that cannot be shown never undoes what was done. */
      try {
        const toast = await toasts.create({ description, severity, ...(undo && { action: { text: texts.toasts.undo, handler: undo } }) });
        await toast.present();
      } catch (error: unknown) {
        console.error(error);
      }
    },
    [toasts, texts],
  );
  return useCallback<FinanceNotify>(
    (description, severity, undo) => {
      void show(description, severity, undo);
    },
    [show],
  );
}
