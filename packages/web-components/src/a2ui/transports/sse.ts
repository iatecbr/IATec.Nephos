/**
 * `@iatec/nephos/a2ui/transports/sse` (P157, item 6): the agent streams its messages as server-sent events, one JSON
 * message in the `data` of each event, and the renderer posts its messages back (the "SSE with JSON RPC" binding of
 * the A2UI v1.0 specification).
 *
 * The stream is read with `fetch`, not with `EventSource`: `EventSource` sends no header, so no `Authorization`, cannot
 * post the capabilities, and reconnects on its own, which the rule of `retry.ts` forbids.
 *
 * The wire format:
 * - `connect` posts `{ "a2uiRendererCapabilities": … }` to `url` and reads the `text/event-stream` answer for the whole
 *   session; the end of that stream ends the session;
 * - `send` posts `{ "message": …, "metadata": … }` to `sendUrl` (by default `url`); its answer is not read: the agent
 *   answers on the stream.
 */
import { createEventStreamDecoder } from './event-stream';
import { post, read, type A2uiHttpOptions } from './http';
import { createEventQueue, type EventQueue } from './queue';
import { A2UI_RETRY_DELAYS_MS, firstConnection } from './retry';
import { A2uiTransportError, type A2uiTransport } from './types';

export type A2uiSseOptions = A2uiHttpOptions;

export function createSseTransport(options: A2uiSseOptions): A2uiTransport {
  const stop = new AbortController();
  let queue: EventQueue | undefined;
  const open = async (target: EventQueue, capabilities: unknown): Promise<void> => {
    const body = { a2uiRendererCapabilities: capabilities };
    try {
      const response = await firstConnection(
        () => post(options, stop.signal, options.url, body, 'text/event-stream'),
        options.retryDelaysMs ?? A2UI_RETRY_DELAYS_MS,
        stop.signal,
      );
      await read(target, response, stop.signal, createEventStreamDecoder());
      target.end();
    } catch (error) {
      if (!stop.signal.aborted && error instanceof A2uiTransportError) target.fail(error);
    }
  };
  const transport: A2uiTransport = {
    connect(connectOptions) {
      if (queue !== undefined) throw new Error('[a2ui] A transport is connected once.');
      queue = createEventQueue();
      connectOptions.signal?.addEventListener('abort', () => transport.close(), { once: true });
      void open(queue, connectOptions.capabilities);
      return queue;
    },
    async send(message, metadata = {}) {
      if (queue === undefined || queue.ended) throw new A2uiTransportError('refused', 'The transport is not open.');
      const response = await post(options, stop.signal, options.sendUrl ?? options.url, { message, metadata }, 'application/json');
      await response.body?.cancel();
    },
    close() {
      stop.abort();
      queue?.end();
    },
  };
  return transport;
}
