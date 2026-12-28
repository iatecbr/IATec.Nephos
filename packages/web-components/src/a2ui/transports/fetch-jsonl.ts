/**
 * `@iatec/nephos/a2ui/transports/fetch-jsonl` (P157, item 6): A2UI over HTTP, request and response, each response a
 * JSONL stream (the request-response pattern of the A2UI v1.0 specification, "Transport Interaction Patterns").
 *
 * The wire format, which the specification leaves to the transport:
 * - `connect` posts `{ "a2uiRendererCapabilities": … }` to `url`;
 * - `send` posts `{ "message": …, "metadata": … }` to `sendUrl` (by default `url`);
 * - every response is `application/jsonl` (or any text), one message per line, read as it arrives.
 * The responses are delivered in the order of their requests, each one whole before the next: a server that keeps
 * the first response open streams its later messages on it.
 */
import { createJsonlDecoder } from './jsonl';
import { createEventQueue, type EventQueue } from './queue';
import { A2uiTransportError, type A2uiTransport } from './types';

export interface A2uiFetchJsonlOptions {
  readonly url: string;
  readonly sendUrl?: string;
  /** Headers of every request, such as `Authorization`. They stay in the transport. */
  readonly headers?: Readonly<Record<string, string>>;
  readonly credentials?: RequestCredentials;
  /** How long a request waits for its response to start, in milliseconds. 30 000 by default. */
  readonly timeoutMs?: number;
  /** The `fetch` to use; the global one by default. */
  readonly fetch?: typeof fetch;
}

const DEFAULT_TIMEOUT_MS = 30_000;

/** Posts one request, and turns every way it can fail into an `A2uiTransportError`. */
async function post(options: A2uiFetchJsonlOptions, stop: AbortSignal, url: string, body: unknown): Promise<Response> {
  const request = options.fetch ?? globalThis.fetch.bind(globalThis);
  const timeout = AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    const response = await request(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/jsonl', ...options.headers },
      ...(options.credentials === undefined ? {} : { credentials: options.credentials }),
      body: JSON.stringify(body),
      signal: AbortSignal.any([stop, timeout]),
    });
    if (!response.ok) throw new A2uiTransportError('refused', `The agent answered ${response.status}.`);
    return response;
  } catch (error) {
    if (error instanceof A2uiTransportError) throw error;
    if (timeout.aborted) throw new A2uiTransportError('timeout', 'The agent did not answer in time.', { cause: error });
    throw new A2uiTransportError('dropped', 'The request to the agent failed.', { cause: error });
  }
}

/** Reads a response chunk by chunk, each frame taken before the next chunk is read (back pressure). */
async function read(target: EventQueue, response: Response, stop: AbortSignal): Promise<void> {
  const decoder = createJsonlDecoder();
  const text = new TextDecoder();
  const reader = response.body?.getReader();
  const pump = async (): Promise<void> => {
    if (reader === undefined) return;
    const { value, done } = await reader.read();
    if (done) return;
    await target.pushAll(decoder.push(text.decode(value, { stream: true })));
    await pump();
  };
  try {
    await pump();
    await target.pushAll([...decoder.push(text.decode()), ...decoder.end()]);
  } catch (error) {
    if (stop.aborted) return;
    await target.pushAll(decoder.end());
    target.fail(new A2uiTransportError('dropped', 'The response of the agent was cut.', { cause: error }));
  }
}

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
        await read(queue, await response, stop);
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
      session.follow(post(options, stop.signal, options.url, { a2uiRendererCapabilities: connectOptions.capabilities }), true);
      return session.queue;
    },
    async send(message, metadata = {}) {
      if (session === undefined || session.queue.ended) throw new A2uiTransportError('refused', 'The transport is not open.');
      const response = post(options, stop.signal, options.sendUrl ?? options.url, { message, metadata });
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
