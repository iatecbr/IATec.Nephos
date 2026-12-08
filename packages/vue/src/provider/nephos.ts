import { computed, toValue, type App, type MaybeRefOrGetter, type Ref } from 'vue';
import { NphDialogController } from '../dialog/dialog-controller.js';
import type { NphDialogDefaults } from '../dialog/dialog-options.js';
import { readLabel, type NphLabels } from '../labels.js';
import { findLinkHost, linkNavigation } from '../router/link-navigation.js';
import { mountRegion, NphToastController, type NphToastDefaults } from '../toast/toast-controller.js';
import { nephosKey } from './keys.js';

/** What `createNephos` takes. Every option that is a value may be a ref or a getter: the labels follow the language of the application. */
export interface NphOptions {
  /** The texts the services write on the elements, already localized: `closeLabel` and `toastRegionLabel`. */
  readonly labels?: MaybeRefOrGetter<NphLabels | undefined>;
  /**
   * Turns on the toasts: the region of the page is mounted with the application and its code is loaded on demand. `true` takes the
   * defaults of the element; an object sets the `duration` and the `closeLabel` every toast starts with.
   */
  readonly toasts?: MaybeRefOrGetter<boolean | NphToastDefaults | undefined>;
  /** The surface every dialog starts with. An option of `create` overrides it. */
  readonly dialogs?: MaybeRefOrGetter<NphDialogDefaults | undefined>;
  /**
   * Makes a link that an element draws from data navigate through the router of the application: `nph-sidebar`, `nph-breadcrumb`,
   * `nph-navigation-menu` and any element with `data-nph-router-links`. The function receives the address inside `basePath`, with the
   * search and the hash, as `router.push` of Vue Router does. Without it, a click on such a link loads the page.
   */
  readonly navigate?: (to: string) => unknown;
  /** The base path of the application, as `<base href>` is: `'/app'`. Defaults to none. */
  readonly basePath?: MaybeRefOrGetter<string | undefined>;
  /** Receives the error of a handler or a rule that failed inside a service. Defaults to `console.error`. */
  readonly onError?: (error: unknown) => void;
}

/**
 * The plugin and the services of Nephos for one application, the equivalent of `provideNephos` of the Angular package and of
 * `<NphProvider>` of the React one. It is a Vue plugin, as `createRouter` and `createPinia` are, and it holds the controllers, so code
 * outside a component can use them too: `nephos.toasts.create(...)`.
 */
export interface Nephos {
  readonly toasts: NphToastController;
  readonly dialogs: NphDialogController;
  /** The labels of the options, always an object. */
  readonly labels: Readonly<Ref<NphLabels>>;
  install(app: App): void;
}

const NO_LABELS: NphLabels = {};

/**
 * ```ts
 * const nephos = createNephos({ labels: { closeLabel: 'Close', toastRegionLabel: 'Notifications' }, toasts: true, navigate: (to) => router.push(to) });
 * createApp(App).use(router).use(nephos).mount('#app');
 * ```
 * Put `<NphOverlayHost />` once in `App.vue`: the content of the dialogs renders there.
 */
export function createNephos(options: NphOptions = {}): Nephos {
  const onError = (error: unknown): void => (options.onError ?? ((value: unknown) => console.error(value)))(error);
  const labels = (): NphLabels | undefined => toValue(options.labels);
  const toasts = new NphToastController({
    defaults: () => {
      const value = toValue(options.toasts);
      return typeof value === 'object' ? value : undefined;
    },
    labels,
    onError,
  });
  const dialogs = new NphDialogController({ defaults: () => toValue(options.dialogs), labels, onError });
  const reactiveLabels = computed(() => toValue(options.labels) ?? NO_LABELS);

  const nephos: Nephos = {
    toasts,
    dialogs,
    labels: reactiveLabels,
    install(app: App): void {
      app.provide(nephosKey, nephos);
      if (typeof document === 'undefined') return;
      /* A link drawn from data navigates through the router: the one seam is the click, native, composed and cancelable. */
      const onClick = (event: MouseEvent): void => {
        const navigate = options.navigate;
        const host = findLinkHost(event);
        if (host === undefined || navigate === undefined) return;
        const target = linkNavigation(event, host, { pageHref: location.href, baseHref: toValue(options.basePath) ?? '' });
        if (target === null) return;
        event.preventDefault();
        Promise.resolve()
          .then(() => navigate(target))
          .catch(onError);
      };
      document.addEventListener('click', onClick);
      /* The region of the toasts goes into the page with the application, and its code is loaded then (P151 item 8). */
      const mount = app.mount;
      app.mount = (...args: Parameters<App['mount']>) => {
        const mounted = mount(...args);
        const on = toValue(options.toasts);
        if (on !== undefined && on !== false) {
          mountRegion(readLabel(labels(), 'toastRegionLabel', 'createNephos({ toasts })')).catch(onError);
        }
        return mounted;
      };
      /* An open dialog does not outlive the application that renders its content. */
      const unmount = app.unmount;
      app.unmount = () => {
        document.removeEventListener('click', onClick);
        dialogs.destroy();
        unmount();
      };
    },
  };
  return nephos;
}
