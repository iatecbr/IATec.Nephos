export interface Presence {
  /** The surface is running its exit transition. */
  readonly leaving: boolean;
  /** The surface comes in. Returns true when it was still leaving: the exit stops and this is a reopening. */
  enter(surface: HTMLElement): boolean;
  /**
   * Starts the exit; `done` runs when the transition ends, or now when the surface has none. The
   * surface is inert meanwhile unless `inert` is false, for a surface the pointer may still enter.
   */
  leave(surface: HTMLElement, done: () => void, inert?: boolean): void;
  /** Stops a running exit without calling `done`. */
  cancel(): void;
}

/**
 * The exit transition of a floating surface: while it runs the surface is inert, so nothing in
 * it takes focus or a click, and it leaves the top layer when the caller's `done` runs. The
 * duration is read from the computed style, so it stays in the CSS.
 */
export function createPresence(): Presence {
  let timer: number | undefined;
  const cancel = (): void => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
  return {
    get leaving() {
      return timer !== undefined;
    },
    enter(surface) {
      const reopening = timer !== undefined;
      surface.inert = false;
      cancel();
      return reopening;
    },
    leave(surface, done, inert = true) {
      surface.inert = inert;
      const duration = parseFloat(getComputedStyle(surface).transitionDuration) * 1000;
      if (!(duration > 0)) {
        done();
        return;
      }
      timer = window.setTimeout(() => {
        timer = undefined;
        done();
      }, duration);
    },
    cancel,
  };
}
