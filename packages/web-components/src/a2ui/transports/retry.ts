/**
 * The reconnection rule of A2UI in Nephos (P157, item 6; DP-T1 of DSA-209). A2UI v1.0 has no way to resume a
 * session: an agent that reconnects sends its `createSurface` again, which the core refuses. So a transport never
 * reconnects or replays on its own once a message was delivered: a dropped connection ends the stream with the
 * reason, the host keeps the surfaces and shows them as stale, and the application connects again when it wants.
 * Only the first connection, before anything was delivered, is tried again, with an exponential backoff.
 */
import { A2uiTransportError } from './types';

/** The waits before each new try of the first connection: four tries, 1, 2, 4 and 8 seconds. */
export const A2UI_RETRY_DELAYS_MS: readonly number[] = Object.freeze([1000, 2000, 4000, 8000]);

/** A failure the first connection tries again: the network, or no answer in time. A refusal is not tried again. */
function worthRetrying(error: unknown): boolean {
  return error instanceof A2uiTransportError && (error.reason === 'dropped' || error.reason === 'timeout');
}

const wait = (ms: number, stop: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    stop.addEventListener('abort', () => (clearTimeout(timer), resolve()), { once: true });
  });

/**
 * Runs `attempt` until it succeeds, waiting `delays[n]` before the try `n + 1`. A refusal, an abort of `stop` or the
 * last try that fails ends it with that error.
 */
export async function firstConnection<T>(attempt: () => Promise<T>, delays: readonly number[], stop: AbortSignal, tried = 0): Promise<T> {
  try {
    return await attempt();
  } catch (error) {
    const delay = delays[tried];
    if (delay === undefined || stop.aborted || !worthRetrying(error)) throw error;
    await wait(delay, stop);
    if (stop.aborted) throw error;
    return firstConnection(attempt, delays, stop, tried + 1);
  }
}
