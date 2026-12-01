import type { ReactiveControllerHost } from 'lit';
import { createTabStops } from '@iatec/nephos-behaviors/dom';

/**
 * One Tab stop over elements the host does not render, such as its slotted children. It is the Lit
 * adapter of `createTabStops` (P145, item 3): when the host leaves the page, every element gets its
 * own Tab order back. A plain object registered with `addController`, not a class.
 *
 * The return type is declared here, not taken from the behaviors package, so no type of it reaches
 * the published declarations.
 */
export interface TabStopsController<T extends Element> {
  /** Writes the stop on `stop` and `-1` on the other `items`, and gives back what left `items`. */
  apply(items: readonly T[], stop: T | undefined): void;
  /** Gives the Tab order back to every element written before that is not in `keep`. */
  release(keep?: ReadonlySet<T>): void;
}

export function useTabStops<T extends Element>(host: ReactiveControllerHost): TabStopsController<T> {
  const stops = createTabStops<T>();
  host.addController({
    hostDisconnected: () => stops.release(),
  });
  return stops;
}
