/**
 * `@iatec/nephos/a2ui/transports/mock` (P157, item 6): replays a recorded scenario, so a surface works with no server
 * (the Storybook theater of DSA-222, the proof apps, tests). A scenario is JSONL text, as an agent streams it, or a
 * list of messages.
 */
import type { A2uiRendererMessage } from '../core/types';
import { createJsonlDecoder } from './jsonl';
import { createEventQueue, type EventQueue } from './queue';
import { A2uiTransportError, type A2uiTransport, type A2uiTransportEvent, type A2uiTransportMetadata } from './types';

export interface A2uiMockOptions {
  /** The messages, as JSONL text or as a list. */
  readonly scenario: string | readonly unknown[];
  /** Milliseconds between two messages; `0`, the default, replays them at once, still one at a time. */
  readonly delayMs?: number;
  /** Called with each message the renderer sends, which the scenario does not answer. */
  readonly onSend?: (message: A2uiRendererMessage, metadata: A2uiTransportMetadata) => void;
}

function eventsOf(scenario: string | readonly unknown[]): A2uiTransportEvent[] {
  if (typeof scenario !== 'string') return scenario.map((message) => ({ type: 'message', message }));
  const decoder = createJsonlDecoder();
  return [...decoder.push(scenario), ...decoder.end()];
}

const pause = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => (clearTimeout(timer), resolve()), { once: true });
  });

export function createMockTransport(options: A2uiMockOptions): A2uiTransport {
  const events = eventsOf(options.scenario);
  const stop = new AbortController();
  let queue: EventQueue | undefined;

  /* One event after the other. The scenario ends, and the session does not: the renderer may still send actions until `close()`. */
  const replay = async (target: EventQueue, index = 0): Promise<void> => {
    const event = events[index];
    if (event === undefined || stop.signal.aborted) return;
    const delay = options.delayMs ?? 0;
    if (index > 0 && delay > 0) await pause(delay, stop.signal);
    if (stop.signal.aborted) return;
    await target.push(event);
    await replay(target, index + 1);
  };

  const transport: A2uiTransport = {
    connect(connectOptions) {
      if (queue !== undefined) throw new Error('[a2ui] A transport is connected once.');
      queue = createEventQueue();
      connectOptions.signal?.addEventListener('abort', () => transport.close(), { once: true });
      void replay(queue);
      return queue;
    },
    send(message, metadata = {}) {
      if (queue === undefined || queue.ended) {
        return Promise.reject(new A2uiTransportError('refused', 'The transport is not open.'));
      }
      options.onSend?.(structuredClone(message), structuredClone(metadata));
      return Promise.resolve();
    },
    close() {
      stop.abort();
      queue?.end();
    },
  };
  return transport;
}
