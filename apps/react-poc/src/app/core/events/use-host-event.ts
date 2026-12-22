import { useCallback, useRef, type RefCallback } from 'react';
/**
 * A ref callback that listens to an event of the element which the wrapper of its component does not declare as a prop, such as the
 * `nph-action` that `nph-empty-and-loading-states` takes from the notification inside it. The handler is read when the event fires, so it
 * may change on each render without the listener being added again.
 */
export function useHostEvent<Element extends HTMLElement>(name: string, handler: () => void): RefCallback<Element> {
  const latest = useRef(handler);
  latest.current = handler;
  return useCallback(
    (element: Element | null) => {
      if (element === null) return undefined;
      const listener = (): void => latest.current();
      element.addEventListener(name, listener);
      return () => element.removeEventListener(name, listener);
    },
    [name],
  );
}
