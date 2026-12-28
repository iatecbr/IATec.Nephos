/**
 * The ordered stream a transport delivers: what the connection produced, taken one at a time by `for await`. A
 * producer that awaits `push` waits until the consumer took the event, which is the back pressure of P157, item 6.
 */
import type { A2uiTransportError, A2uiTransportEvent } from './types';

type Ended = { readonly kind: 'done' } | { readonly kind: 'failed'; readonly error: A2uiTransportError };

export interface EventQueue extends AsyncIterable<A2uiTransportEvent> {
  /** Adds an event; resolves once the consumer took it. Does nothing after the queue ended. */
  push(event: A2uiTransportEvent): Promise<void>;
  /** Adds the events one after the other, each once the one before was taken; resolves once the last was taken. */
  pushAll(events: readonly A2uiTransportEvent[]): Promise<void>;
  /** Ends the stream after the events already queued. */
  end(): void;
  /** Fails the stream: the events already queued are delivered, then the iteration throws. */
  fail(error: A2uiTransportError): void;
  readonly ended: boolean;
}

/** The state the queue and its iterator share. */
interface State {
  readonly queued: { event: A2uiTransportEvent; taken: () => void }[];
  waiter: { resolve: (result: IteratorResult<A2uiTransportEvent>) => void; reject: (error: unknown) => void } | undefined;
  ended: Ended | undefined;
}

/** Gives the waiting consumer the next event, or the end, when there is one. */
function settle(state: State): void {
  if (state.waiter === undefined) return;
  const { resolve, reject } = state.waiter;
  const next = state.queued.shift();
  if (next !== undefined) {
    state.waiter = undefined;
    next.taken();
    resolve({ value: next.event, done: false });
  } else if (state.ended !== undefined) {
    state.waiter = undefined;
    if (state.ended.kind === 'failed') reject(state.ended.error);
    else resolve({ value: undefined, done: true });
  }
}

function iteratorOf(state: State): AsyncIterator<A2uiTransportEvent> {
  return {
    next: () =>
      new Promise<IteratorResult<A2uiTransportEvent>>((resolve, reject) => {
        state.waiter = { resolve, reject };
        settle(state);
      }),
    /* A consumer that stops reading (`break`) ends the session. */
    return: () => {
      state.ended ??= { kind: 'done' };
      for (const item of state.queued.splice(0)) item.taken();
      return Promise.resolve({ value: undefined, done: true });
    },
  };
}

export function createEventQueue(): EventQueue {
  const state: State = { queued: [], waiter: undefined, ended: undefined };
  const queue: EventQueue = {
    get ended() {
      return state.ended !== undefined;
    },
    push(event) {
      if (state.ended !== undefined) return Promise.resolve();
      return new Promise<void>((taken) => {
        state.queued.push({ event, taken });
        settle(state);
      });
    },
    async pushAll(events) {
      const [first, ...rest] = events;
      if (first === undefined) return;
      await queue.push(first);
      await queue.pushAll(rest);
    },
    end() {
      state.ended ??= { kind: 'done' };
      settle(state);
    },
    fail(error) {
      state.ended ??= { kind: 'failed', error };
      settle(state);
    },
    [Symbol.asyncIterator]: () => iteratorOf(state),
  };
  return queue;
}
