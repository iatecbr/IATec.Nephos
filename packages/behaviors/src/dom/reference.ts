export interface ReferenceOptions<T extends Element> {
  /** The element that names the reference; the id is looked up in its root. */
  host: Element;
  /** The id to look up, already read from the host; empty: there is no reference. */
  id(): string;
  /** The element found is the reference. Default: an `HTMLElement` other than the host. */
  accept?(found: Element): found is T;
  /**
   * Watches the root for insertions, removals and `id` changes, so a node that takes the id, or an id
   * that moves to another node, is found again. Default false.
   */
  watch?: boolean;
  /** Writes `aria-haspopup` with this value on the reference when it has none, and removes only that one. */
  haspopup?: string;
  /** Wires the component to the element found. */
  onAttach(element: T): void;
  /** Takes the wiring off; the element is still the current reference while this runs. */
  onDetach(element: T): void;
  /** The reference was looked up: the component may need a new render. */
  onLookup(): void;
  /** A change of the watched root left the same element in place. */
  onUnchanged?(): void;
}

export interface Reference<T extends Element> {
  /** The element found, or `null`. */
  readonly current: T | null;
  /** There is no reference yet, and a second look is due on the next frame. */
  readonly waiting: boolean;
  /** Looks up the element, wires it and starts watching the root; for a host that connects. */
  connect(): void;
  /** Stops watching, releases the element and cancels a look that is due; for a host that leaves. */
  disconnect(): void;
  /** Looks up the element again, such as when the id changes. */
  refresh(): void;
}

const isOtherHTMLElement =
  (host: Element) =>
  (found: Element): found is HTMLElement =>
    found instanceof HTMLElement && found !== host;

/**
 * An element a component points to by id, as `<label for>` does: found in the root of the host, so in
 * the same document or shadow root. An element rendered right after the host is not there yet, so a
 * second look runs one frame later (P77 item 10); after it, an element that is still missing stays
 * missing until the id or, with `watch`, the root changes.
 */
export function createReference<T extends Element = HTMLElement>(options: ReferenceOptions<T>): Reference<T> {
  const accept = options.accept ?? (isOtherHTMLElement(options.host) as unknown as (found: Element) => found is T);
  let current: T | null = null;
  let frame: number | undefined;
  let wroteHaspopup = false;

  const lookUp = (): T | null => {
    const id = options.id();
    if (id === '') {
      return null;
    }
    const root = options.host.getRootNode() as Document | ShadowRoot;
    const found = root.getElementById?.(id) ?? null;
    return found !== null && accept(found) ? found : null;
  };
  const detach = (): void => {
    const element = current;
    if (element === null) {
      return;
    }
    options.onDetach(element);
    if (wroteHaspopup) {
      element.removeAttribute('aria-haspopup');
      wroteHaspopup = false;
    }
    current = null;
  };
  const attach = (retry: boolean): void => {
    if (!options.host.isConnected) {
      return;
    }
    const found = lookUp();
    if (found !== null && found === current) {
      options.onLookup();
      return;
    }
    detach();
    if (found === null) {
      if (retry && options.id() !== '') {
        if (frame !== undefined) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = undefined;
          attach(false);
        });
      }
      options.onLookup();
      return;
    }
    current = found;
    if (options.haspopup !== undefined && !found.hasAttribute('aria-haspopup')) {
      found.setAttribute('aria-haspopup', options.haspopup);
      wroteHaspopup = true;
    }
    options.onAttach(found);
    options.onLookup();
  };
  const rootWatch =
    options.watch === true
      ? new MutationObserver(() => {
          if (!options.host.isConnected) {
            return;
          }
          if (lookUp() !== current) {
            attach(true);
          } else {
            options.onUnchanged?.();
          }
        })
      : null;

  return {
    get current() {
      return current;
    },
    get waiting() {
      return current === null && frame !== undefined;
    },
    connect() {
      attach(true);
      if (rootWatch !== null) {
        rootWatch.disconnect();
        rootWatch.observe(options.host.getRootNode(), { childList: true, subtree: true, attributes: true, attributeFilter: ['id'] });
      }
    },
    disconnect() {
      rootWatch?.disconnect();
      detach();
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
        frame = undefined;
      }
    },
    refresh() {
      attach(true);
    },
  };
}
