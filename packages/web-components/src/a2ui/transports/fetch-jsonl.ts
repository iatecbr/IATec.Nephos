/**
 * `@iatec/nephos/a2ui/transports/fetch-jsonl` (P157, item 6): A2UI over HTTP, request and response, each response a
 * JSONL stream (the request-response pattern of the A2UI v1.0 specification, "Transport Interaction Patterns").
 *
 * The wire format, which the specification leaves to the transport:
 * - `connect` posts `{ "a2uiRendererCapabilities": … }` to `url`;
 * - `send` posts `{ "message": …, "metadata": … }` to `sendUrl` (by default `url`);
 * - every response is `application/jsonl` (or any text), one message per line, read as it arrives.
 * The responses are delivered in the order of their requests, each one whole before the next: a server that keeps
 * the first response open streams its later messages on it. Only the first request is tried again (`retry.ts`).
 */
import { post, read, type A2uiHttpOptions } from './http';
import { createJsonlDecoder } from './jsonl';
import { createEventQueue } from './queue';
import { A2UI_RETRY_DELAYS_MS, firstConnection } from './retry';
import { A2uiTransportError, type A2uiTransport } from './types';

export type A2uiFetchJsonlOptions = A2uiHttpOptions;

const ACCEPT = 'application/jsonl';

/** One session: its queue and the responses it reads, in the order of their requests. */
function createSession(stop: AbortSignal) {
  const queue = createEventQueue();
  let reading: Promise<void> = Promise.resolve();
  /**
   * Reads a response after the one before it. A connection that fails fails the session; a `send` that fails is
   * reported to its caller, and the session goes on.
   */
  const follow = (response: Promise<Response>, failsSession: boolean): void => {
    const before = reading;
    reading = (async () => {
      await before;
      if (queue.ended) return;
      try {
        await read(queue, await response, stop, createJsonlDecoder());
      } catch (error) {
        if (failsSession && !stop.aborted && error instanceof A2uiTransportError) queue.fail(error);
      }
    })();
  };
  return { queue, follow };
}

export function createFetchJsonlTransport(options: A2uiFetchJsonlOptions): A2uiTransport {
  const stop = new AbortController();
  let session: ReturnType<typeof createSession> | undefined;
  const transport: A2uiTransport = {
    connect(connectOptions) {
      if (session !== undefined) throw new Error('[a2ui] A transport is connected once.');
      session = createSession(stop.signal);
      connectOptions.signal?.addEventListener('abort', () => transport.close(), { once: true });
      const body = { a2uiRendererCapabilities: connectOptions.capabilities };
      const opening = firstConnection(() => post(options, stop.signal, options.url, body, ACCEPT), options.retryDelaysMs ?? A2UI_RETRY_DELAYS_MS, stop.signal);
      session.follow(opening, true);
      return session.queue;
    },
    async send(message, metadata = {}) {
      if (session === undefined || session.queue.ended) throw new A2uiTransportError('refused', 'The transport is not open.');
      const response = post(options, stop.signal, options.sendUrl ?? options.url, { message, metadata }, ACCEPT);
      /* The request itself is what `send` reports; its answer goes to the stream. */
      session.follow(response, false);
      await response;
    },
    close() {
      stop.abort();
      session?.queue.end();
    },
  };
  return transport;
}
