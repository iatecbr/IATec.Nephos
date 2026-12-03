import { createPortal } from 'react-dom';
import { useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { NphDialogController } from './dialog/dialog-controller.js';
import type { NphDialogOverlay, NphDialogState } from './dialog/dialog-overlay.js';
import type { NphLabels } from './labels.js';
import { NphDialogContext, useNphContext } from './provider/context.js';
import type { NphToastController } from './toast/toast-controller.js';

const NO_LABELS: NphLabels = {};

/** The labels of the provider. An empty object, always the same one, when it gave none. */
export function useNphLabels(): NphLabels {
  return useNphContext('useNphLabels').labels ?? NO_LABELS;
}

/** The toast controller of the provider; the same object on every render. Turn the toasts on with `<NphProvider toasts>`. */
export function useNphToast(): NphToastController {
  return useNphContext('useNphToast').toasts;
}

/** The dialog controller of the provider; the same object on every render. */
export function useNphDialog(): NphDialogController {
  return useNphContext('useNphDialog').dialogs;
}

/** The dialogs that are open now, as state: the component renders again when one opens or closes. */
export function useNphOpenDialogs(): readonly NphDialogOverlay[] {
  const dialogs = useNphDialog();
  return useSyncExternalStore(dialogs.subscribe, () => dialogs.opened, () => dialogs.opened);
}

/**
 * The overlay of the dialog the content is in: `dismiss`, `data` and the state of the dialog. It throws outside a dialog opened with
 * `useNphDialog().create`.
 */
export function useNphDialogOverlay<Data = unknown, Result = unknown>(): NphDialogOverlay<Data, Result> {
  const overlay = useContext(NphDialogContext);
  if (overlay === null) {
    throw new Error('[@iatec/nephos-react] useNphDialogOverlay() was called outside a dialog opened with useNphDialog().create.');
  }
  return overlay as unknown as NphDialogOverlay<Data, Result>;
}

/** The state of the dialog the content is in, as React state: `presented` while open, `dismissing` during the exit. */
export function useNphDialogState(): NphDialogState {
  const overlay = useNphDialogOverlay();
  return useSyncExternalStore(overlay.subscribe, () => overlay.state, () => overlay.state);
}

/**
 * The footer of the dialog: `<NphDialogFooter><NphButton .../></NphDialogFooter>`. The `footer` slot takes only direct children of the
 * dialog, so the content is rendered there with a portal, in a box that takes no space of its own. Write the secondary action first
 * and the primary one last. It belongs to the content of a dialog opened with `useNphDialog().create`.
 */
export function NphDialogFooter({ children }: { readonly children?: ReactNode }) {
  const overlay = useNphDialogOverlay();
  return createPortal(
    <div slot="footer" style={{ display: 'contents' }}>
      {children}
    </div>,
    overlay.element,
  );
}
