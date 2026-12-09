/**
 * Setup file of the `unit` project (`vitest.config.ts`): the default timeout of `vi.waitFor`.
 *
 * Vitest waits 1 s by default and has no setting to change it. On the shared Azure agents, with the host
 * load at 30 to 36 on 8 cores, a click or a re-render that takes 50 ms at rest can take more than that,
 * and a `vi.waitFor` that is right fails with the last error of its callback (build of 08/12/2026,
 * `nph-sidebar.docs.test.ts`). The wait ends as soon as the callback passes, so a right test takes no
 * longer; only a wrong one fails later. A call that gives its own `timeout` keeps it. The value is
 * `WAIT_FOR_TIMEOUT` of `vitest.config.ts`.
 */
import { inject, vi } from 'vitest';

declare module 'vitest' {
  export interface ProvidedContext {
    waitForTimeout: number;
  }
}

const timeout = inject('waitForTimeout');
const original = vi.waitFor.bind(vi);
type Options = Parameters<typeof vi.waitFor>[1];

vi.waitFor = ((callback: Parameters<typeof vi.waitFor>[0], options?: Options) => {
  const given = typeof options === 'number' ? { timeout: options } : (options ?? {});
  return original(callback, { ...given, timeout: given.timeout ?? timeout });
}) as typeof vi.waitFor;
