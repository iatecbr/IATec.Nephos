import { createNephos } from '@iatec/nephos-vue';
import { useMessages } from './core/messages/use-messages';
import { router } from './router';
const messages = useMessages();
/**
 * The plugin gives the labels the services write on the elements, mounts the toast region, and sends the click on a link of the sidebar
 * through the router, so the page does not reload.
 */
export const nephos = createNephos({
  labels: { closeLabel: messages.labels.close, toastRegionLabel: messages.labels.toastRegion },
  toasts: true,
  navigate: (to) => router.push(to),
});
