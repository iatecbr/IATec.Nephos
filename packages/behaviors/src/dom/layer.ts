export type DismissReason = 'escape' | 'outside';

export interface LayerOptions {
  /** The surface; it is observed, so a surface that grows is placed again. */
  surface: HTMLElement;
  /** The surface itself is observed, so one that grows is placed again. Default true. */
  observeSurface?: boolean;
  /** More elements whose size moves the surface, asked each time the observation starts. */
  observe?(): Iterable<Element>;
  /** The element the surface is anchored to; observed too. */
  anchor: Element | null;
  /** Where the walk over the scrolling ancestors starts when there is no anchor. */
  host: Element;
  /** The layer is open now: during the exit it is not, and Escape belongs to the one below. */
  isOpen(): boolean;
  /** A press whose path holds none of these is outside. Not asked when `outside` is false. */
  inside?(): readonly (Node | null)[];
  /**
   * `stacked` (the default): Escape in the bubbling phase, for the last layer open, after the controls
   * inside. `capture`: Escape alone, in the capture phase, for this layer whatever the others do.
   */
  escape?: 'stacked' | 'capture';
  /** The keys that dismiss. Default: `Escape` and `Esc` when stacked, `Escape` alone when captured. */
  escapeKeys?: readonly string[];
  /** A scroll that does not move the anchor, such as the surface scrolling its own items. */
  ignoreScroll?(event: Event): boolean;
  /** A press outside dismisses; false for a layer that only the pointer leaving closes. Default true. */
  outside?: boolean;
  onDismiss(reason: DismissReason): void;
  /** The window, an ancestor or the surface changed: the surface is to be placed again. */
  onReposition(): void;
}

export interface Layer {
  /** Places again on the next frame; many calls in a frame make one. */
  reposition(): void;
  /** The anchor changed while the layer is open. */
  retarget(anchor: Element | null): void;
  release(): void;
}

/** The layers bound right now, in the order they were bound: Escape belongs to the last one that is open. */
const stack: LayerOptions[] = [];

/**
 * What an open floating surface listens to while it is shown: Escape, a press outside, and the
 * scroll and resize that move its anchor. Escape closes the last layer opened and stops there,
 * so a dialog or a layer below does not take the same key. It runs in the bubbling phase, after
 * the controls inside: one that used the key prevents its default and the layer stays open.
 */
export function bindLayer(options: LayerOptions): Layer {
  const targets: EventTarget[] = [];
  let frame: number | undefined;
  let anchor = options.anchor;

  const onScroll = (event: Event): void => {
    if (options.ignoreScroll?.(event)) return;
    reposition();
  };
  const reposition = (): void => {
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      options.onReposition();
    });
  };
  const capture = options.escape === 'capture';
  const keys = options.escapeKeys ?? (capture ? ['Escape'] : ['Escape', 'Esc']);
  const onKeydown = (event: KeyboardEvent): void => {
    if (capture) {
      if (!keys.includes(event.key) || !options.isOpen()) return;
      options.onDismiss('escape');
      event.stopPropagation();
      event.preventDefault();
      return;
    }
    if (!keys.includes(event.key) || !options.isOpen() || event.defaultPrevented) {
      return;
    }
    if (stack.filter((layer) => layer.isOpen()).at(-1) !== options) {
      return;
    }
    event.stopPropagation();
    event.preventDefault();
    options.onDismiss('escape');
  };
  const onPointerdown = (event: PointerEvent): void => {
    const path = event.composedPath();
    if (!(options.inside?.() ?? []).some((node) => node !== null && path.includes(node))) {
      options.onDismiss('outside');
    }
  };
  const resize = new ResizeObserver(reposition);
  const watch = (): void => {
    resize.disconnect();
    if (anchor) resize.observe(anchor);
    /* The surface too: inner pieces that render after the first measure make it grow. */
    if (options.observeSurface !== false) resize.observe(options.surface);
    for (const element of options.observe?.() ?? []) resize.observe(element);
  };
  /*
   * Every ancestor of the anchor in the flat tree: the scroll of an element inside a shadow root
   * does not reach `window`, so each ancestor and each root listens.
   */
  const collect = (): void => {
    clear();
    let node: Node | null = anchor ?? options.host;
    while (node !== null) {
      if (node instanceof Element || node instanceof ShadowRoot) {
        node.addEventListener('scroll', onScroll, true);
        targets.push(node);
      }
      node = node instanceof ShadowRoot ? node.host : ((node as Element).assignedSlot ?? node.parentNode);
    }
  };
  const clear = (): void => {
    for (const target of targets) target.removeEventListener('scroll', onScroll, true);
    targets.length = 0;
  };

  stack.push(options);
  document.addEventListener('keydown', onKeydown, capture);
  if (options.outside !== false) document.addEventListener('pointerdown', onPointerdown, true);
  window.addEventListener('scroll', onScroll, true);
  window.addEventListener('resize', reposition);
  watch();
  collect();

  return {
    reposition,
    retarget(next) {
      anchor = next;
      watch();
      collect();
      reposition();
    },
    release() {
      document.removeEventListener('keydown', onKeydown, capture);
      document.removeEventListener('pointerdown', onPointerdown, true);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', reposition);
      clear();
      resize.disconnect();
      if (frame !== undefined) {
        cancelAnimationFrame(frame);
        frame = undefined;
      }
      const at = stack.indexOf(options);
      if (at >= 0) stack.splice(at, 1);
    },
  };
}
