import { defineComponent, h, inject, onScopeDispose, readonly, shallowRef, Teleport, type Ref } from 'vue';
import type { NphDialogController } from './dialog/dialog-controller.js';
import type { NphDialogOverlay, NphDialogState } from './dialog/dialog-overlay.js';
import type { NphLabels } from './labels.js';
import { dialogOverlayKey, nephosKey } from './provider/keys.js';
import type { Nephos } from './provider/nephos.js';
import type { NphToastController } from './toast/toast-controller.js';

/** The plugin of the application, or an error that says what is missing: a composable called outside `createNephos` is a mistake of the application. */
function useNephos(composable: string): Nephos {
  const value = inject(nephosKey, null);
  if (value === null) {
    throw new Error(`[@iatec/nephos-vue] ${composable}() was called outside an application that uses createNephos(). Install it with app.use(createNephos()).`);
  }
  return value;
}

/** The labels of the plugin: an object, always, and it follows a ref or a getter given to `createNephos`. */
export function useNphLabels(): Readonly<Ref<NphLabels>> {
  return useNephos('useNphLabels').labels;
}

/** The toast controller of the plugin; the same object every time. Turn the toasts on with `createNephos({ toasts: true })`. */
export function useNphToast(): NphToastController {
  return useNephos('useNphToast').toasts;
}

/** The dialog controller of the plugin; the same object every time. Put `<NphOverlayHost />` in the application. */
export function useNphDialog(): NphDialogController {
  return useNephos('useNphDialog').dialogs;
}

/** The dialogs that are open now, as a ref: it changes when one opens or closes. */
export function useNphOpenDialogs(): Readonly<Ref<readonly NphDialogOverlay[]>> {
  const dialogs = useNphDialog();
  const open = shallowRef(dialogs.opened);
  onScopeDispose(
    dialogs.subscribe(() => {
      open.value = dialogs.opened;
    }),
  );
  return readonly(open) as Readonly<Ref<readonly NphDialogOverlay[]>>;
}

/**
 * The overlay of the dialog the content is in: `dismiss`, `data` and the state of the dialog. It throws outside a dialog opened with
 * `useNphDialog().create`.
 */
export function useNphDialogOverlay<Data = unknown, Result = unknown>(): NphDialogOverlay<Data, Result> {
  const overlay = inject(dialogOverlayKey, null);
  if (overlay === null) {
    throw new Error('[@iatec/nephos-vue] useNphDialogOverlay() was called outside a dialog opened with useNphDialog().create.');
  }
  return overlay as unknown as NphDialogOverlay<Data, Result>;
}

/** The state of the dialog the content is in, as a ref: `presented` while open, `dismissing` during the exit. */
export function useNphDialogState(): Readonly<Ref<NphDialogState>> {
  const overlay = useNphDialogOverlay();
  const state = shallowRef(overlay.state);
  onScopeDispose(
    overlay.subscribe(() => {
      state.value = overlay.state;
    }),
  );
  return readonly(state);
}

/**
 * The footer of the dialog: `<NphDialogFooter><NphButton>Save</NphButton></NphDialogFooter>`. The `footer` slot takes only direct
 * children of the dialog, so the content is teleported there, in a box that takes no space of its own. Write the secondary action first
 * and the primary one last. It belongs to the content of a dialog opened with `useNphDialog().create`.
 */
export const NphDialogFooter = defineComponent({
  name: 'NphDialogFooter',
  setup(_props, { slots }) {
    const overlay = useNphDialogOverlay();
    return () => h(Teleport, { to: overlay.element }, [h('div', { slot: 'footer', style: { display: 'contents' } }, slots.default?.())]);
  },
});
