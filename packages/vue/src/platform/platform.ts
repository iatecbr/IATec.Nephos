import { readonly, shallowRef, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue';
import { NPH_BREAKPOINTS, type NphBreakpoint } from './breakpoints.js';

/**
 * The compact screen, below `md`: the same query `nph-dialog` and `nph-toast-region` write in their CSS to stack the
 * buttons and to take the base of the screen.
 */
export const NPH_COMPACT_QUERY = `(width < ${NPH_BREAKPOINTS.md})`;

/** The query of "from the breakpoint up": `nphAtLeastQuery('lg')` is `(width >= 64rem)`. */
export function nphAtLeastQuery(breakpoint: NphBreakpoint): string {
  return `(width >= ${NPH_BREAKPOINTS[breakpoint]})`;
}

/**
 * One `MediaQueryList` and one `change` listener per query, shared by every component that reads it: ten components on `useNphCompact()`
 * add one listener, not ten. The listener goes away with the last subscriber.
 */
interface QueryStore {
  readonly list: MediaQueryList;
  readonly subscribers: Set<() => void>;
  readonly onChange: () => void;
}

const stores = new Map<string, QueryStore>();

function storeFor(query: string): QueryStore | undefined {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
  let store = stores.get(query);
  if (store === undefined) {
    const list = window.matchMedia(query);
    const subscribers = new Set<() => void>();
    store = { list, subscribers, onChange: () => subscribers.forEach((subscriber) => subscriber()) };
    stores.set(query, store);
  }
  return store;
}

function subscribeTo(query: string, subscriber: () => void): () => void {
  const store = storeFor(query);
  if (store === undefined) return () => undefined;
  if (store.subscribers.size === 0) store.list.addEventListener('change', store.onChange);
  store.subscribers.add(subscriber);
  return () => {
    store.subscribers.delete(subscriber);
    if (store.subscribers.size === 0) {
      store.list.removeEventListener('change', store.onChange);
      stores.delete(query);
    }
  };
}

/**
 * Whether a media query matches, and follows it while the scope that called it is alive: a component, an effect scope, or `app.runWithContext`
 * for the one of the application. The query may be a ref or a getter. Where there is no `window` it is `false`: the page renders the
 * wide layout first, as the components do (P151 item 8).
 */
export function useNphMediaQuery(query: MaybeRefOrGetter<string>): Readonly<Ref<boolean>> {
  const matches = shallowRef(storeFor(toValue(query))?.list.matches ?? false);
  watch(
    () => toValue(query),
    (current, _previous, onCleanup) => {
      const update = () => {
        matches.value = storeFor(current)?.list.matches ?? false;
      };
      update();
      onCleanup(subscribeTo(current, update));
    },
    { immediate: true, flush: 'sync' },
  );
  return readonly(matches);
}

/** True below `md`, where the components switch to their compact layout. */
export function useNphCompact(): Readonly<Ref<boolean>> {
  return useNphMediaQuery(NPH_COMPACT_QUERY);
}

/** True from the breakpoint up. The breakpoint may be a ref or a getter. */
export function useNphAtLeast(breakpoint: MaybeRefOrGetter<NphBreakpoint>): Readonly<Ref<boolean>> {
  return useNphMediaQuery(() => nphAtLeastQuery(toValue(breakpoint)));
}
