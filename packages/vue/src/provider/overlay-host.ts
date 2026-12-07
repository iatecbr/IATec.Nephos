import { defineComponent, h, inject, onMounted, onScopeDispose, provide, shallowRef, Teleport, type PropType } from 'vue';
import type { NphDialogOverlay } from '../dialog/dialog-overlay.js';
import { dialogOverlayKey, nephosKey } from './keys.js';

/** Renders the content of one open dialog and tells the overlay when it is in the page, so the dialog opens with its fields there. */
const DialogContent = defineComponent({
  name: 'NphDialogContent',
  props: { overlay: { type: Object as PropType<NphDialogOverlay<never, never>>, required: true } },
  setup(props) {
    provide(dialogOverlayKey, props.overlay);
    onMounted(() => props.overlay.contentCommitted());
    return () => props.overlay.renderContent();
  },
});

/**
 * Where the content of the dialogs renders. Put it once, near the root of the application:
 *
 * ```vue
 * <template>
 *   <RouterView />
 *   <NphOverlayHost />
 * </template>
 * ```
 *
 * It teleports the content of each open dialog into its `nph-dialog`, from inside the application, so the content keeps what the
 * application provides: `provide`, the router, the i18n. It draws nothing of its own (P151 item 9).
 */
export const NphOverlayHost = defineComponent({
  name: 'NphOverlayHost',
  setup() {
    const nephos = inject(nephosKey, null);
    if (nephos === null) {
      throw new Error('[@iatec/nephos-vue] <NphOverlayHost> was used in an application without createNephos(). Install it with app.use(createNephos()).');
    }
    const open = shallowRef(nephos.dialogs.opened);
    const stop = nephos.dialogs.subscribe(() => {
      open.value = nephos.dialogs.opened;
    });
    const detach = nephos.dialogs.attachHost();
    onScopeDispose(() => {
      stop();
      detach();
    });
    return () =>
      open.value.map((overlay) =>
        h(Teleport, { to: overlay.element, key: overlay.id }, [h(DialogContent, { overlay: overlay as unknown as NphDialogOverlay<never, never> })]),
      );
  },
});
