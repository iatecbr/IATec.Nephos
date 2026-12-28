/**
 * `@iatec/nephos/a2ui/transports/websocket` (P157, item 6): A2UI over one WebSocket, both ways, one JSON message per
 * text frame (the WebSocket binding of the A2UI v1.0 specification).
 *
 * The wire format:
 * - once the socket is open, the first frame the renderer sends is `{ "a2uiRendererCapabilities": … }`;
 * - every later frame of the renderer is `{ "message": …, "metadata": … }`;
 * - every frame of the agent is one A2UI message.
 * A browser WebSocket sends no header: a credential goes in `protocols` or in the `url`, and stays in the transport.
 * A WebSocket cannot pause the agent, so the frames wait in order in the queue until the renderer takes them.
 * A close with the code 1000 ends the session; any other close after the socket opened is a drop, and nothing
 * reconnects (`retry.ts`); a socket that never opened is tried again.
 */
import { createEventQueue, type EventQueue } from './queue';
import { A2UI_RETRY_DELAYS_MS, firstConnection } from './retry';
import { A2uiTransportError, type A2uiTransport, type A2uiTransportEvent } from './types';

/** What the transport uses of a WebSocket: the browser one, or any with the same shape. */
export interface A2uiWebSocketLike {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  addEventListener(type: 'open' | 'message' | 'close' | 'error', listener: (event: Event) => void): void;
}

export type A2uiWebSocketConstructor = new (url: string, protocols?: string | string[]) => A2uiWebSocketLike;

export interface A2uiWebSocketOptions {
  readonly url: string;
  readonly protocols?: string | string[];
  /** How long the socket may take to open, in milliseconds. 30 000 by default. */
  readonly timeoutMs?: number;
  /** The waits before each new try of the first connection; 1, 2, 4 and 8 s by default. */
  readonly retryDelaysMs?: readonly number[];
  /** The WebSocket to use; the global one by default. */
  readonly webSocket?: A2uiWebSocketConstructor;
}

const OPEN = 1;
const NORMAL_CLOSURE = 1000;
const DEFAULT_TIMEOUT_MS = 30_000;

function frameOf(data: unknown): A2uiTransportEvent {
  const raw = typeof data === 'string' ? data : String(data);
  try {
    const message: unknown = JSON.parse(raw);
    return { type: 'message', message };
  } catch {
    return { type: 'invalid-frame', raw, reason: 'not-json' };
  }
}

const refused = (): A2uiTransportError => new A2uiTransportError('refused', 'The transport is not open.');

const closeCode = (event: Event): number | undefined => ('code' in event && typeof event.code === 'number' ? event.code : undefined);

/** Opens one socket; rejects with `dropped` when it closes before it opened, and with `timeout` when it takes too long. */
function openSocket(options: A2uiWebSocketOptions, stop: AbortSignal): Promise<A2uiWebSocketLike> {
  const Socket: A2uiWebSocketConstructor = options.webSocket ?? globalThis.WebSocket;
  return new Promise((resolve, reject) => {
    const socket = options.protocols === undefined ? new Socket(options.url) : new Socket(options.url, options.protocols);
    const timer = setTimeout(() => {
      /* Rejected before the close, whose own listener would report a drop. */
      reject(new A2uiTransportError('timeout', 'The socket of the agent did not open in time.'));
      socket.close();
    }, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
    stop.addEventListener('abort', () => (clearTimeout(timer), socket.close(NORMAL_CLOSURE)), { once: true });
    socket.addEventListener('open', () => (clearTimeout(timer), resolve(socket)));
    socket.addEventListener('close', () => {
      clearTimeout(timer);
      reject(new A2uiTransportError('dropped', 'The socket of the agent closed before it opened.'));
    });
  });
}

/** Delivers the frames of an open socket to the queue, until it closes. */
function attach(socket: A2uiWebSocketLike, queue: EventQueue, stop: AbortSignal): void {
  socket.addEventListener('message', (event) => {
    void queue.push(frameOf('data' in event ? event.data : undefined));
  });
  socket.addEventListener('close', (event) => {
    if (stop.aborted || closeCode(event) === NORMAL_CLOSURE) queue.end();
    else queue.fail(new A2uiTransportError('dropped', `The socket of the agent closed (${closeCode(event) ?? 'no code'}).`));
  });
}

export function createWebSocketTransport(options: A2uiWebSocketOptions): A2uiTransport {
  const stop = new AbortController();
  let queue: EventQueue | undefined;
  /* The socket once it is open and has sent the capabilities; `undefined` when it never opened. */
  let opening: Promise<A2uiWebSocketLike | undefined> = Promise.resolve(undefined);
  let socket: A2uiWebSocketLike | undefined;
  const connectTo = async (target: EventQueue, capabilities: unknown): Promise<A2uiWebSocketLike | undefined> => {
    try {
      const opened = await firstConnection(() => openSocket(options, stop.signal), options.retryDelaysMs ?? A2UI_RETRY_DELAYS_MS, stop.signal);
      if (stop.signal.aborted) return undefined;
      socket = opened;
      attach(opened, target, stop.signal);
      opened.send(JSON.stringify({ a2uiRendererCapabilities: capabilities }));
      return opened;
    } catch (error) {
      if (!stop.signal.aborted && error instanceof A2uiTransportError) target.fail(error);
      return undefined;
    }
  };
  const transport: A2uiTransport = {
    connect(connectOptions) {
      if (queue !== undefined) throw new Error('[a2ui] A transport is connected once.');
      queue = createEventQueue();
      connectOptions.signal?.addEventListener('abort', () => transport.close(), { once: true });
      opening = connectTo(queue, connectOptions.capabilities);
      return queue;
    },
    /* A message sent while the socket opens waits for it, and goes after the capabilities. */
    async send(message, metadata = {}) {
      if (queue === undefined || queue.ended) throw refused();
      const open = await opening;
      if (open === undefined || open.readyState !== OPEN || queue.ended) throw refused();
      open.send(JSON.stringify({ message, metadata }));
    },
    close() {
      stop.abort();
      socket?.close(NORMAL_CLOSURE);
      queue?.end();
    },
  };
  return transport;
}
