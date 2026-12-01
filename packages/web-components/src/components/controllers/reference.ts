import type { ReactiveControllerHost } from 'lit';
import { createReference } from '@iatec/nephos-behaviors/dom';

/**
 * What the host gives to find the element it points to by id. The types are declared here, not taken
 * from the behaviors package, so no type of it reaches the published declarations (P145, item 3).
 */
export interface ReferenceControllerOptions<T extends Element> {
  /** The id to look up, already read from the host; empty: there is no reference. */
  id(): string;
  /** The element found is the reference. Default: an `HTMLElement` other than the host. */
  accept?(found: Element): found is T;
  /** Watches the root, so a node that takes the id is found again. Default false. */
  watch?: boolean;
  /** Writes `aria-haspopup` with this value when the element has none, and removes only that one. */
  haspopup?: string;
  onAttach(element: T): void;
  /** The element is still the current reference while this runs. */
  onDetach(element: T): void;
  /** Default: the host asks for a new render. */
  onLookup?(): void;
  onUnchanged?(): void;
}

export interface ReferenceController<T extends Element> {
  readonly current: T | null;
  /** There is no reference yet, and a second look is due on the next frame. */
  readonly waiting: boolean;
  /** Looks up the element again, such as when the id changes. */
  refresh(): void;
}

/**
 * The element the host points to by id, such as the trigger named by `for`. It is the Lit adapter of
 * `createReference` (P145, item 3): the element is looked up when the host connects and released when it
 * leaves. A plain object registered with `addController`, not a class.
 */
export function useReference<T extends Element = HTMLElement>(
  host: ReactiveControllerHost & HTMLElement,
  options: ReferenceControllerOptions<T>,
): ReferenceController<T> {
  const reference = createReference<T>({
    host,
    id: options.id,
    ...(options.accept === undefined ? {} : { accept: options.accept }),
    ...(options.watch === undefined ? {} : { watch: options.watch }),
    ...(options.haspopup === undefined ? {} : { haspopup: options.haspopup }),
    onAttach: options.onAttach,
    onDetach: options.onDetach,
    onLookup: options.onLookup ?? (() => host.requestUpdate()),
    ...(options.onUnchanged === undefined ? {} : { onUnchanged: options.onUnchanged }),
  });
  host.addController({
    hostConnected: () => reference.connect(),
    hostDisconnected: () => reference.disconnect(),
  });
  return {
    get current() {
      return reference.current;
    },
    get waiting() {
      return reference.waiting;
    },
    refresh: () => reference.refresh(),
  };
}
