/**
 * `@iatec/nephos/a2ui/transports/memory` (P157, item 6): the agent and the renderer in the same page, with no
 * network. The application holds the agent side; tests, stories and an agent that runs in the browser use it.
 */
import type { A2uiRendererMessage } from '../core/types';
import { createJsonlDecoder } from './jsonl';
import { createEventQueue, type EventQueue } from './queue';
import { A2uiTransportError, type A2uiTransport, type A2uiTransportMetadata } from './types';

/** A message the renderer sent, as the agent receives it. */
export interface A2uiReceivedMessage {
  readonly message: A2uiRendererMessage;
  readonly metadata: A2uiTransportMetadata;
}

/** The agent side of an in-memory connection. */
export interface A2uiMemoryAgent {
  /** Sends a message to the renderer; resolves once the renderer took it. */
  send(message: unknown): Promise<void>;
  /** Sends raw text, framed as JSONL, as a network would: a line may be cut, and a cut line ends as `truncated`. */
  sendText(text: string): Promise<void>;
  /** Ends the stream, as an agent that finished. */
  end(): void;
  /** Fails the connection, as a network that dropped. */
  drop(message?: string): void;
  /** The capabilities the renderer connected with; `undefined` before `connect`. */
  readonly capabilities: unknown;
  /** Every message the renderer sent, in order. */
  readonly received: readonly A2uiReceivedMessage[];
  /** Called with each message the renderer sends. */
  onReceive?: (received: A2uiReceivedMessage) => void;
}

export interface A2uiMemoryConnection {
  readonly transport: A2uiTransport;
  readonly agent: A2uiMemoryAgent;
}

/** The side of the agent, over the queue of the current connection. */
function createAgent(state: { queue: EventQueue | undefined; capabilities: unknown }, received: readonly A2uiReceivedMessage[]): A2uiMemoryAgent {
  const decoder = createJsonlDecoder();
  const open = (): EventQueue => {
    if (state.queue === undefined || state.queue.ended) throw new A2uiTransportError('refused', 'The renderer is not connected.');
    return state.queue;
  };
  return {
    get capabilities() {
      return state.capabilities;
    },
    received,
    send: (message) => open().push({ type: 'message', message }),
    sendText: (text) => open().pushAll(decoder.push(text)),
    end() {
      const target = open();
      /* The last frames enter the queue now, before it ends; the renderer still takes them. */
      for (const event of decoder.end()) void target.push(event);
      target.end();
    },
    drop(message = 'The connection dropped.') {
      const target = open();
      for (const event of decoder.end()) void target.push(event);
      target.fail(new A2uiTransportError('dropped', message));
    },
  };
}

export function createMemoryTransport(): A2uiMemoryConnection {
  const state: { queue: EventQueue | undefined; capabilities: unknown } = { queue: undefined, capabilities: undefined };
  const received: A2uiReceivedMessage[] = [];
  const agent = createAgent(state, received);
  let closed = false;
  const transport: A2uiTransport = {
    connect(options) {
      if (state.queue !== undefined || closed) throw new Error('[a2ui] A transport is connected once.');
      state.queue = createEventQueue();
      state.capabilities = structuredClone(options.capabilities);
      options.signal?.addEventListener('abort', () => transport.close(), { once: true });
      return state.queue;
    },
    send(message, metadata = {}) {
      if (state.queue === undefined || state.queue.ended) {
        return Promise.reject(new A2uiTransportError('refused', 'The transport is not open.'));
      }
      /* A copy, as a network would give: the agent cannot change what the renderer holds. */
      const item = structuredClone({ message, metadata });
      received.push(item);
      agent.onReceive?.(item);
      return Promise.resolve();
    },
    close() {
      closed = true;
      state.queue?.end();
    },
  };
  return { transport, agent };
}
