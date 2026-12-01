/**
 * The one Tab stop of a set of elements a component does not render itself, such as slotted
 * children. The element that holds the stop loses its `tabindex`, so it keeps the Tab order it
 * would have alone; the others take `-1`. An element that leaves the set, or a set that stops
 * roving, gets its own Tab order back.
 */
export interface TabStops<T extends Element> {
  /** Writes the stop on `stop` and `-1` on the other `items`, and gives back what is no longer in `items`. */
  apply(items: readonly T[], stop: T | undefined): void;
  /** Gives the Tab order back to every element written before that is not in `keep`. */
  release(keep?: ReadonlySet<T>): void;
}

export function createTabStops<T extends Element>(): TabStops<T> {
  const managed = new Set<T>();
  const release = (keep: ReadonlySet<T> = new Set()): void => {
    for (const item of managed) {
      if (!keep.has(item)) {
        item.removeAttribute('tabindex');
        managed.delete(item);
      }
    }
  };
  return {
    apply(items, stop) {
      for (const item of items) {
        if (item === stop) {
          item.removeAttribute('tabindex');
        } else {
          item.setAttribute('tabindex', '-1');
        }
        managed.add(item);
      }
      release(new Set(items));
    },
    release,
  };
}
