import type { ReactiveControllerHost } from 'lit';
import { createTabStops, type TabStops } from '../dom/tab-stops';

/**
 * The adapter of `createTabStops` to Lit (P145, item 3): the host owns one Tab stop over elements it
 * does not render, such as its slotted children, and when the host leaves the page every element
 * gets its own Tab order back. A plain object registered with `addController`, not a class; `lit`
 * is read for its types only.
 */
export function useTabStops<T extends Element>(host: ReactiveControllerHost): TabStops<T> {
  const stops = createTabStops<T>();
  host.addController({
    hostDisconnected: () => stops.release(),
  });
  return stops;
}
