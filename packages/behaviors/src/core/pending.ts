export interface Pending {
  /** Keeps the work until it ends. */
  track(work: PromiseLike<unknown>): void;
  /** Ends when every work tracked so far has ended; rejects when one of them did. */
  settled(): Promise<void>;
}

/**
 * The asynchronous work a component waits for before it reports it is up to date, such as the
 * placement of a floating surface: `updateComplete` awaits `settled()`, so a measure after it sees the
 * surface where it belongs. Work tracked while `settled()` waits is not part of that wait.
 */
export function createPending(): Pending {
  const running = new Set<Promise<unknown>>();
  return {
    track(work) {
      const promise = Promise.resolve(work);
      running.add(promise);
      const drop = (): void => {
        running.delete(promise);
      };
      promise.then(drop, drop);
    },
    async settled() {
      await Promise.all([...running]);
    },
  };
}
