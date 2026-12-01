/** The work a component waits for in `updateComplete`, in Node (P145, item 6). */
import { describe, expect, it } from 'vitest';
import { createPending } from './pending';

/** A promise and the function that ends it. */
function deferred(): { promise: Promise<void>; resolve: () => void; reject: (error: Error) => void } {
  let resolve: () => void = () => undefined;
  let reject: (error: Error) => void = () => undefined;
  const promise = new Promise<void>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

describe('createPending', () => {
  it('settles at once with nothing tracked', async () => {
    await expect(createPending().settled()).resolves.toBeUndefined();
  });

  it('waits for every work tracked, not only the last one', async () => {
    const pending = createPending();
    const first = deferred();
    const second = deferred();
    pending.track(first.promise);
    pending.track(second.promise);
    let done = false;
    const waiting = pending.settled().then(() => {
      done = true;
    });
    second.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(done).toBe(false);
    first.resolve();
    await waiting;
    expect(done).toBe(true);
  });

  it('forgets a work once it ended', async () => {
    const pending = createPending();
    const work = deferred();
    pending.track(work.promise);
    work.resolve();
    await pending.settled();
    const later = deferred();
    pending.track(later.promise);
    later.resolve();
    await expect(pending.settled()).resolves.toBeUndefined();
  });

  it('rejects when a work tracked rejects, and forgets it after', async () => {
    const pending = createPending();
    const work = deferred();
    pending.track(work.promise);
    work.reject(new Error('placement failed'));
    await expect(pending.settled()).rejects.toThrow('placement failed');
    await expect(pending.settled()).resolves.toBeUndefined();
  });
});
