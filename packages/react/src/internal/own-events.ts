import { createElement, forwardRef, useLayoutEffect, useMemo, useRef, type ForwardRefExoticComponent } from 'react';

type Handler = (event: Event) => void;

/**
 * Makes the `nph-` event props of a wrapper answer only to the event of the element itself (P147 item 5).
 *
 * `nph-item-select`, `nph-toggle` and `nph-close` exist in more than one piece, and an event bubbles: the handler of the outer
 * element would also run for the same event of one inside it. An event that crosses a shadow root is retargeted to its host, so
 * `event.target` is the element when the element fired it, or when its own shadow DOM did.
 *
 * The listener `@lit/react` binds is one function per prop for the life of the component, so a handler that changes on each
 * render does not unbind and bind the listener again.
 */
export function ownEvents<Component extends ForwardRefExoticComponent<never>>(
  Wrapped: Component,
  names: readonly string[],
): Component {
  const Own = forwardRef<unknown, Record<string, unknown>>((props, ref) => {
    const latest = useRef(props);
    useLayoutEffect(() => {
      latest.current = props;
    });
    const stable = useMemo(
      () =>
        Object.fromEntries(
          names.map((name): [string, Handler] => [
            name,
            (event) => {
              if (event.target !== event.currentTarget) return;
              const handler = latest.current[name];
              if (typeof handler === 'function') (handler as Handler)(event);
            },
          ]),
        ),
      [],
    );
    const next: Record<string, unknown> = { ...props };
    for (const name of names) {
      if (typeof props[name] === 'function') next[name] = stable[name];
    }
    return createElement(Wrapped as unknown as ForwardRefExoticComponent<Record<string, unknown>>, { ...next, ref });
  });
  Own.displayName = `OwnEvents(${(Wrapped as { displayName?: string }).displayName ?? 'Component'})`;
  return Own as unknown as Component;
}
