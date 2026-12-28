/**
 * What the two HTTP transports share (`fetch-jsonl` and `sse`): one request that turns every failure into an
 * `A2uiTransportError`, and the reading of a streamed response through a framing decoder.
 */
import type { EventQueue } from './queue';
import { A2uiTransportError, type A2uiTransportEvent } from './types';

export interface A2uiHttpOptions {
  readonly url: string;
  /** Where `send` posts; `url` by default. */
  readonly sendUrl?: string;
  /** Headers of every request, such as `Authorization`. They stay in the transport. */
  readonly headers?: Readonly<Record<string, string>>;
  readonly credentials?: RequestCredentials;
  /** How long a request waits for its response to start, in milliseconds. 30 000 by default. */
  readonly timeoutMs?: number;
  /** The waits before each new try of the first connection (P157, item 6); 1, 2, 4 and 8 s by default. */
  readonly retryDelaysMs?: readonly number[];
  /** The `fetch` to use; the global one by default. */
  readonly fetch?: typeof fetch;
}

/** A framing: the text as it arrives, in chunks, turned into whole frames. */
export interface FrameDecoder {
  push(chunk: string): A2uiTransportEvent[];
  end(): A2uiTransportEvent[];
}

const DEFAULT_TIMEOUT_MS = 30_000;

/** Posts one request, and turns every way it can fail into an `A2uiTransportError`. */
export async function post(options: A2uiHttpOptions, stop: AbortSignal, url: string, body: unknown, accept: string): Promise<Response> {
  const request = options.fetch ?? globalThis.fetch.bind(globalThis);
  const timeout = AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  try {
    const response = await request(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept, ...options.headers },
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
export async function read(target: EventQueue, response: Response, stop: AbortSignal, decoder: FrameDecoder): Promise<void> {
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
