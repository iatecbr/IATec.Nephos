import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { NphDialogController } from '../dialog/dialog-controller.js';
import type { NphDialogDefaults } from '../dialog/dialog-options.js';
import type { NphDialogOverlay } from '../dialog/dialog-overlay.js';
import type { NphLabels } from '../labels.js';
import { findLinkHost, linkNavigation } from '../router/link-navigation.js';
import { mountRegion, NphToastController, type NphToastDefaults } from '../toast/toast-controller.js';
import { readLabel } from '../labels.js';
import { NphContext, NphDialogContext, type NphContextValue } from './context.js';

export interface NphProviderProps {
  /** The texts the services write on the elements, already localized: `closeLabel` and `toastRegionLabel`. */
  readonly labels?: NphLabels;
  /**
   * Turns on the toasts: the region of the page is mounted after the first render and its code is loaded on demand. `true` takes the
   * defaults of the element; an object sets the `duration` and the `closeLabel` every toast starts with.
   */
  readonly toasts?: boolean | NphToastDefaults;
  /** The surface every dialog starts with. An option of `create` overrides it. */
  readonly dialogs?: NphDialogDefaults;
  /**
   * Makes a link that an element draws from data navigate through the router of the application: `nph-sidebar`, `nph-breadcrumb`,
   * `nph-navigation-menu` and any element with `data-nph-router-links`. The function receives the address inside `basePath`, with the
   * search and the hash, as `navigate` of React Router does. Without it, a click on such a link loads the page.
   */
  readonly navigate?: (to: string) => unknown;
  /** The base path of the application, as `<base href>` is: `'/app'`. Defaults to none. */
  readonly basePath?: string;
  /** Receives the error of a handler or a rule that failed inside a service. Defaults to `console.error`. */
  readonly onError?: (error: unknown) => void;
  readonly children?: ReactNode;
}

/** Renders the content of an open dialog into its element, and tells the overlay when it is there. */
function DialogPortal({ overlay }: { readonly overlay: NphDialogOverlay<never, never> }) {
  useLayoutEffect(() => {
    overlay.contentCommitted();
  }, [overlay]);
  return createPortal(<NphDialogContext.Provider value={overlay}>{overlay.renderContent()}</NphDialogContext.Provider>, overlay.element);
}

/**
 * The configuration of Nephos for the tree below it, the equivalent of `provideNephos` of the Angular package: the labels the
 * services write, the toast region, the defaults of the dialogs and the router. Put it once, near the root.
 *
 * ```tsx
 * <NphProvider labels={{ closeLabel: 'Close', toastRegionLabel: 'Notifications' }} toasts navigate={navigate}>
 *   <App />
 * </NphProvider>
 * ```
 */
export function NphProvider(props: NphProviderProps) {
  const latest = useRef(props);
  useLayoutEffect(() => {
    latest.current = props;
  });
  /* Lazy state, not a ref checked on each render: the controllers are built once (rerender-lazy-state-init). */
  const [{ toasts, dialogs }] = useState(() => {
    const onError = (error: unknown) => (latest.current.onError ?? ((value: unknown) => console.error(value)))(error);
    const labels = () => latest.current.labels;
    return {
      toasts: new NphToastController({
        defaults: () => (typeof latest.current.toasts === 'object' ? latest.current.toasts : undefined),
        labels,
        onError,
      }),
      dialogs: new NphDialogController({ defaults: () => latest.current.dialogs, labels, onError }),
    };
  });
  const open = useSyncExternalStore(dialogs.subscribe, () => dialogs.opened, () => dialogs.opened);
  const toastsOn = props.toasts !== undefined && props.toasts !== false;
  const toastRegionLabel = props.labels?.toastRegionLabel;

  /* The region of the toasts goes into the page once the first render is done, and its code is loaded then (P147 item 8). */
  useEffect(() => {
    if (!toastsOn) return;
    mountRegion(readLabel(latest.current.labels, 'toastRegionLabel', '<NphProvider toasts>')).catch((error: unknown) =>
      (latest.current.onError ?? ((value: unknown) => console.error(value)))(error),
    );
  }, [toastsOn, toastRegionLabel]);

  /* A link drawn from data navigates through the router: the one seam is the click, native, composed and cancelable. */
  const navigates = props.navigate !== undefined;
  useEffect(() => {
    if (!navigates) return;
    const onClick = (event: MouseEvent) => {
      const host = findLinkHost(event);
      const navigate = latest.current.navigate;
      if (host === undefined || navigate === undefined) return;
      const target = linkNavigation(event, host, { pageHref: location.href, baseHref: latest.current.basePath ?? '' });
      if (target === null) return;
      event.preventDefault();
      Promise.resolve()
        .then(() => navigate(target))
        .catch((error: unknown) => (latest.current.onError ?? ((value: unknown) => console.error(value)))(error));
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigates]);

  /* An open dialog does not outlive the provider that renders its content. */
  useEffect(() => () => dialogs.destroy(), [dialogs]);

  /* Narrow, primitive dependencies (rerender-dependencies): an inline `labels={{ ... }}` is a new object on each render of the parent, and
   * it would render again every component that reads the context. The value changes only when a text does. */
  const closeLabel = props.labels?.closeLabel;
  const hasLabels = props.labels !== undefined;
  const value = useMemo<NphContextValue>(
    () => ({
      labels: hasLabels ? { ...(closeLabel !== undefined && { closeLabel }), ...(toastRegionLabel !== undefined && { toastRegionLabel }) } : undefined,
      toasts,
      dialogs,
    }),
    [hasLabels, closeLabel, toastRegionLabel, toasts, dialogs],
  );
  return (
    <NphContext.Provider value={value}>
      {props.children}
      {open.map((overlay) => (
        <DialogPortal key={overlay.id} overlay={overlay as unknown as NphDialogOverlay<never, never>} />
      ))}
    </NphContext.Provider>
  );
}
