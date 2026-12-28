/**
 * The transports of A2UI in Node (DSA-209). One contract runs against each transport that has an agent on the other
 * side (in memory; JSONL over fetch, SSE and WebSocket against fake servers): ordered delivery, framing, metadata,
 * the return channel, cancellation and failure. Then what only one transport has, the reconnection rule (DP-T1,
 * P157 item 6), and a block that puts a transport and the core together.
 */
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1';
import { afterEach, describe, expect, it } from 'vitest';
import { createA2uiCore } from '../core/core';
import { wrapCatalog } from '../core/internal';
import { createEventStreamDecoder } from './event-stream';
import { createFetchJsonlTransport } from './fetch-jsonl';
import { createJsonlDecoder, encodeJsonl } from './jsonl';
import { createMemoryTransport } from './memory';
import { createMockTransport } from './mock';
import { A2UI_RETRY_DELAYS_MS } from './retry';
import { createSseTransport } from './sse';
import { A2uiTransportError, type A2uiTransport, type A2uiTransportEvent } from './types';
import { createWebSocketTransport, type A2uiWebSocketLike } from './websocket';

const CAPABILITIES = { '1.0': { supportedCatalogIds: ['urn:test'] } } as const;
const SECRET = 'Bearer s3cr3t';
const action = (name: string) =>
  ({ version: '1.0', action: { name, surfaceId: 's', sourceComponentId: 'b', timestamp: 't', context: {} } }) as const;
const tick = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

/** The agent side of a connection, the same for every transport. */
interface Harness {
  readonly transport: A2uiTransport;
  /** Sends one message as one frame. */
  emit(message: unknown): Promise<void>;
  /** Sends one frame whose content is `raw`, JSON or not. */
  emitRaw(raw: string): Promise<void>;
  /** Fails the connection. */
  drop(): void;
  /** The capabilities the renderer connected with. */
  capabilities(): unknown;
  /** The messages the renderer sent, with their metadata. */
  received(): readonly { message: unknown; metadata: unknown }[];
  /** For a stream (not a WebSocket): writes raw text, which may cut a frame, and frames a text in the wire format. */
  readonly stream?: { write(text: string): Promise<void>; frame(raw: string): string; cut(raw: string): string };
}

function memoryHarness(): Harness {
  const { transport, agent } = createMemoryTransport();
  return {
    transport,
    emit: (message) => agent.send(message),
    emitRaw: (raw) => agent.sendText(`${raw}\n`),
    drop: () => agent.drop(),
    capabilities: () => agent.capabilities,
    received: () => agent.received,
    stream: { write: (text) => agent.sendText(text), frame: (raw) => `${raw}\n`, cut: (raw) => raw },
  };
}

/**
 * A fake HTTP server: the first POST is the connection, a stream the test writes to; each later POST is a message of
 * the renderer, answered 200. `frame` is the framing of the stream (JSONL or server-sent events).
 */
function httpHarness(make: (fetch: typeof globalThis.fetch) => A2uiTransport, frame: (raw: string) => string, cut: (raw: string) => string): Harness {
  const encoder = new TextEncoder();
  let stream: ReadableStreamDefaultController<Uint8Array> | undefined;
  let connectBody: { a2uiRendererCapabilities?: unknown } | undefined;
  const received: { message: unknown; metadata: unknown }[] = [];
  let markOpened: () => void = () => undefined;
  const opened = new Promise<void>((resolve) => (markOpened = resolve));
  const fakeFetch: typeof fetch = (_url, init) => {
    const body: unknown = JSON.parse(typeof init?.body === 'string' ? init.body : '{}');
    if (connectBody === undefined) {
      connectBody = body as { a2uiRendererCapabilities?: unknown };
      const readable = new ReadableStream<Uint8Array>({
        start(controller) {
          stream = controller;
          markOpened();
        },
      });
      return Promise.resolve(new Response(readable, { status: 200 }));
    }
    received.push(body as { message: unknown; metadata: unknown });
    return Promise.resolve(new Response('', { status: 200 }));
  };
  const write = async (text: string) => {
    await opened;
    stream?.enqueue(encoder.encode(text));
  };
  return {
    transport: make(fakeFetch),
    emit: (message) => write(frame(JSON.stringify(message))),
    emitRaw: (raw) => write(frame(raw)),
    drop: () => stream?.error(new Error('network gone')),
    capabilities: () => connectBody?.a2uiRendererCapabilities,
    received: () => received,
    stream: { write, frame, cut },
  };
}

const fetchHarness = () =>
  httpHarness(
    (fetch) => createFetchJsonlTransport({ url: 'https://agent.test/a2ui', headers: { authorization: SECRET }, fetch }),
    (raw) => `${raw}\n`,
    (raw) => raw,
  );
const sseHarness = () =>
  httpHarness(
    (fetch) => createSseTransport({ url: 'https://agent.test/a2ui', headers: { authorization: SECRET }, fetch }),
    (raw) => `data: ${raw}\n\n`,
    (raw) => `data: ${raw}`,
  );

/** A fake WebSocket. `plan` says what each new socket does: open, close before it opens, or never answer. */
function fakeSockets(plan: ('open' | 'fail' | 'hang')[] = []) {
  const sockets: FakeSocket[] = [];
  class FakeSocket extends EventTarget implements A2uiWebSocketLike {
    readyState = 0;
    readonly sent: string[] = [];
    constructor(
      readonly url: string,
      readonly protocols?: string | string[],
    ) {
      super();
      sockets.push(this);
      const how = plan.shift() ?? 'open';
      if (how === 'open') queueMicrotask(() => ((this.readyState = 1), this.dispatchEvent(new Event('open'))));
      if (how === 'fail') queueMicrotask(() => this.serverClose(1006));
    }
    send(data: string): void {
      this.sent.push(data);
    }
    close(code = 1000): void {
      this.serverClose(code);
    }
    serverClose(code: number): void {
      if (this.readyState === 3) return;
      this.readyState = 3;
      this.dispatchEvent(Object.assign(new Event('close'), { code }));
    }
    receive(data: string): void {
      this.dispatchEvent(Object.assign(new Event('message'), { data }));
    }
  }
  return { FakeSocket, sockets };
}

function webSocketHarness(): Harness {
  const { FakeSocket, sockets } = fakeSockets();
  const transport = createWebSocketTransport({ url: 'wss://agent.test/a2ui', protocols: ['a2ui', SECRET], webSocket: FakeSocket });
  /* The socket is ready once the transport sent the capabilities, its first frame. */
  const ready = async (): Promise<InstanceType<typeof FakeSocket>> => {
    for (;;) {
      const socket = sockets.at(-1);
      if (socket !== undefined && socket.sent.length > 0) return socket;
      await tick();
    }
  };
  const parsed = (): { message: unknown; metadata: unknown; a2uiRendererCapabilities?: unknown }[] =>
    (sockets.at(-1)?.sent ?? []).map((text) => JSON.parse(text) as { message: unknown; metadata: unknown });
  return {
    transport,
    emit: async (message) => (await ready()).receive(JSON.stringify(message)),
    emitRaw: async (raw) => (await ready()).receive(raw),
    drop: () => sockets.at(-1)?.serverClose(1006),
    capabilities: () => parsed()[0]?.a2uiRendererCapabilities,
    received: () => parsed().slice(1),
  };
}

/**
 * Takes the next `count` events of a stream, in order, without ending it: a `break` out of `for await` calls
 * `return()`, which ends the session, as a consumer that stops reading means.
 */
const iterators = new WeakMap<AsyncIterable<A2uiTransportEvent>, AsyncIterator<A2uiTransportEvent>>();
async function take(stream: AsyncIterable<A2uiTransportEvent>, count: number): Promise<A2uiTransportEvent[]> {
  const iterator = iterators.get(stream) ?? stream[Symbol.asyncIterator]();
  iterators.set(stream, iterator);
  const events: A2uiTransportEvent[] = [];
  while (events.length < count) {
    const next = await iterator.next();
    if (next.done === true) break;
    events.push(next.value);
  }
  return events;
}

const messages = (events: readonly A2uiTransportEvent[]) => events.map((event) => (event.type === 'message' ? event.message : event));
async function failureOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
    return undefined;
  } catch (error) {
    return error;
  }
}

let open: A2uiTransport[] = [];
afterEach(() => {
  for (const transport of open) transport.close();
  open = [];
});

describe.each([
  ['in memory', memoryHarness],
  ['JSONL over fetch', fetchHarness],
  ['server-sent events', sseHarness],
  ['WebSocket', webSocketHarness],
])('the contract of a transport: %s', (_name, makeHarness) => {
  const connect = () => {
    const harness = makeHarness();
    open.push(harness.transport);
    const stream = harness.transport.connect({ capabilities: CAPABILITIES });
    return { harness, iterator: stream[Symbol.asyncIterator](), stream };
  };

  it('connects with the capabilities of the renderer', async () => {
    const { harness, iterator } = connect();
    const next = iterator.next();
    void harness.emit({ n: 1 });
    await next;
    expect(harness.capabilities()).toEqual(CAPABILITIES);
  });

  it('delivers the messages in the order the agent produced them', async () => {
    const { harness, stream } = connect();
    const sending = (async () => {
      for (let n = 1; n <= 20; n += 1) await harness.emit({ n });
    })();
    const events = await take(stream, 20);
    await sending;
    expect(messages(events)).toEqual(Array.from({ length: 20 }, (_, index) => ({ n: index + 1 })));
  });

  it('frames one message per frame, even when the chunks of a stream cut the frames anywhere', async () => {
    const { harness, stream } = connect();
    const wire = harness.stream;
    if (wire === undefined) {
      /* A WebSocket frame is whole by construction: one frame, one message. */
      for (const raw of ['{"a":1}', '{"b":2}', '{"c":3}']) void harness.emitRaw(raw);
    } else {
      const text = ['{"a":1}', '{"b":2}', '{"c":3}'].map(wire.frame).join('');
      for (let at = 0; at < text.length; at += 3) void wire.write(text.slice(at, at + 3));
    }
    expect(messages(await take(stream, 3))).toEqual([{ a: 1 }, { b: 2 }, { c: 3 }]);
  });

  it('reports a frame that is not JSON and goes on with the next one', async () => {
    const { harness, stream } = connect();
    for (const raw of ['{"a":1}', 'not json', '{"c":3}']) void harness.emitRaw(raw);
    const events = await take(stream, 3);
    expect(events[1]).toEqual({ type: 'invalid-frame', raw: 'not json', reason: 'not-json' });
    expect(messages([events[0]!, events[2]!])).toEqual([{ a: 1 }, { c: 3 }]);
  });

  it('reports the frame a dropped connection cut, and then the failure', async () => {
    const { harness, iterator } = connect();
    void harness.emit({ a: 1 });
    expect(await iterator.next()).toEqual({ value: { type: 'message', message: { a: 1 } }, done: false });
    if (harness.stream !== undefined) {
      await harness.stream.write(harness.stream.cut('{"cut":'));
      await tick();
    }
    harness.drop();
    if (harness.stream !== undefined) {
      expect(await iterator.next()).toEqual({ value: { type: 'invalid-frame', raw: '{"cut":', reason: 'truncated' }, done: false });
    }
    const failure = await failureOf(iterator.next());
    expect(failure).toBeInstanceOf(A2uiTransportError);
    expect(failure).toMatchObject({ reason: 'dropped' });
  });

  it('sends the messages of the renderer with their metadata, in order (the return channel)', async () => {
    const { harness } = connect();
    await harness.transport.send(action('first'), { a2uiRendererDataModel: { s: { name: 'Ada' } } });
    await harness.transport.send(action('second'));
    expect(harness.received()).toEqual([
      { message: action('first'), metadata: { a2uiRendererDataModel: { s: { name: 'Ada' } } } },
      { message: action('second'), metadata: {} },
    ]);
  });

  it('ends the session when the renderer stops reading (a break out of for await)', async () => {
    const { harness, stream } = connect();
    void harness.emit({ n: 1 });
    for await (const event of stream) {
      expect(event.type).toBe('message');
      break;
    }
    await expect(harness.transport.send(action('late'))).rejects.toMatchObject({ reason: 'refused' });
  });

  it('ends the iteration on close, and refuses to send after it', async () => {
    const { harness, iterator } = connect();
    const next = iterator.next();
    harness.transport.close();
    expect(await next).toEqual({ value: undefined, done: true });
    await expect(harness.transport.send(action('late'))).rejects.toMatchObject({ name: 'A2uiTransportError', reason: 'refused' });
  });

  it('ends the iteration when the signal of the connection is aborted', async () => {
    const harness = makeHarness();
    open.push(harness.transport);
    const abort = new AbortController();
    const iterator = harness.transport.connect({ capabilities: CAPABILITIES, signal: abort.signal })[Symbol.asyncIterator]();
    const next = iterator.next();
    abort.abort();
    expect(await next).toEqual({ value: undefined, done: true });
  });

  it('is connected once', () => {
    const { harness } = connect();
    expect(() => harness.transport.connect({ capabilities: CAPABILITIES })).toThrow('connected once');
  });

  it('keeps its credentials: what it delivers and what the agent receives as messages carry none', async () => {
    const { harness, stream } = connect();
    await harness.transport.send(action('go'));
    void harness.emit({ ok: true });
    const events = await take(stream, 1);
    expect(JSON.stringify(events)).not.toContain(SECRET);
    expect(JSON.stringify(harness.received())).not.toContain(SECRET);
  });
});

describe('the in-memory transport', () => {
  it('ends the iteration when the agent ends the session, and refuses to send after it', async () => {
    const { transport, agent } = createMemoryTransport();
    const iterator = transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    void agent.send({ n: 1 });
    expect((await iterator.next()).done).toBe(false);
    agent.end();
    expect(await iterator.next()).toEqual({ value: undefined, done: true });
    await expect(transport.send(action('late'))).rejects.toThrow('not open');
  });

  it('holds the agent until the renderer took the message (back pressure)', async () => {
    const { transport, agent } = createMemoryTransport();
    const iterator = transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    let taken = false;
    const sending = (async () => {
      await agent.send({ n: 1 });
      taken = true;
    })();
    await Promise.resolve();
    expect(taken).toBe(false);
    await iterator.next();
    await sending;
    expect(taken).toBe(true);
    transport.close();
  });

  it('gives the agent a copy, so it cannot change what the renderer holds', async () => {
    const { transport, agent } = createMemoryTransport();
    transport.connect({ capabilities: CAPABILITIES });
    const message = action('copy');
    await transport.send(message);
    expect(agent.received[0]?.message).toEqual(message);
    expect(agent.received[0]?.message).not.toBe(message);
    transport.close();
  });
});

describe('the mock transport', () => {
  const scenario = [encodeJsonl({ n: 1 }), encodeJsonl({ n: 2 }), '{"n":3}'].join('');

  it('replays a JSONL scenario in order, and the session stays open for the actions', async () => {
    const sent: unknown[] = [];
    const transport = createMockTransport({ scenario, onSend: (message) => sent.push(message) });
    open.push(transport);
    const stream = transport.connect({ capabilities: CAPABILITIES });
    expect(messages(await take(stream, 3))).toEqual([{ n: 1 }, { n: 2 }, { n: 3 }]);
    await transport.send(action('after'));
    expect(sent).toEqual([action('after')]);
  });

  it('replays a list of messages, with a delay between two of them', async () => {
    const transport = createMockTransport({ scenario: [{ n: 1 }, { n: 2 }], delayMs: 20 });
    open.push(transport);
    const started = performance.now();
    expect(messages(await take(transport.connect({ capabilities: CAPABILITIES }), 2))).toEqual([{ n: 1 }, { n: 2 }]);
    expect(performance.now() - started).toBeGreaterThanOrEqual(15);
  });

  it('marks the last line of a scenario that is cut as truncated', async () => {
    const transport = createMockTransport({ scenario: '{"n":1}\n{"n":' });
    open.push(transport);
    const events = await take(transport.connect({ capabilities: CAPABILITIES }), 2);
    expect(events[1]).toEqual({ type: 'invalid-frame', raw: '{"n":', reason: 'truncated' });
  });

  it('stops the replay on close', async () => {
    const transport = createMockTransport({ scenario: [{ n: 1 }, { n: 2 }, { n: 3 }], delayMs: 50 });
    const iterator = transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    await iterator.next();
    transport.close();
    expect(await iterator.next()).toEqual({ value: undefined, done: true });
  });
});

describe('JSONL over fetch', () => {
  const failing = (response: () => Promise<Response>): typeof fetch => () => response();

  it('fails the session with timeout when the agent does not answer in time', async () => {
    const never: typeof fetch = (_url, init) =>
      new Promise((_resolve, reject) => init?.signal?.addEventListener('abort', () => reject(init.signal?.reason)));
    const transport = createFetchJsonlTransport({ url: 'https://agent.test', fetch: never, timeoutMs: 30, retryDelaysMs: [] });
    const failure = await transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]().next().catch((error: unknown) => error);
    expect(failure).toMatchObject({ name: 'A2uiTransportError', reason: 'timeout' });
  });

  it('fails the session with refused when the agent answers an error status', async () => {
    const transport = createFetchJsonlTransport({
      url: 'https://agent.test',
      fetch: failing(() => Promise.resolve(new Response('no', { status: 401 }))),
    });
    const failure = await transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]().next().catch((error: unknown) => error);
    expect(failure).toMatchObject({ reason: 'refused', message: 'The agent answered 401.' });
  });

  it('sends the credentials to the agent in the headers of every request', async () => {
    const headers: string[] = [];
    const recording: typeof fetch = (_url, init) => {
      headers.push(JSON.stringify(init?.headers ?? {}));
      return Promise.resolve(new Response('', { status: 200 }));
    };
    const transport = createFetchJsonlTransport({ url: 'https://agent.test', headers: { authorization: SECRET }, fetch: recording });
    open.push(transport);
    transport.connect({ capabilities: CAPABILITIES });
    await transport.send(action('go'));
    expect(headers).toHaveLength(2);
    for (const sent of headers) expect(sent).toContain(SECRET);
  });

  it('delivers the messages of the answer to a send after the ones already in the stream', async () => {
    let calls = 0;
    const answering: typeof fetch = () => {
      calls += 1;
      return Promise.resolve(new Response(calls === 1 ? encodeJsonl({ from: 'connect' }) : encodeJsonl({ from: 'send' }), { status: 200 }));
    };
    const transport = createFetchJsonlTransport({ url: 'https://agent.test', fetch: answering });
    open.push(transport);
    const stream = transport.connect({ capabilities: CAPABILITIES });
    await transport.send(action('go'));
    expect(messages(await take(stream, 2))).toEqual([{ from: 'connect' }, { from: 'send' }]);
  });

  it('rejects a send the agent refused, and the session goes on', async () => {
    let calls = 0;
    const answering: typeof fetch = () => {
      calls += 1;
      if (calls === 2) return Promise.resolve(new Response('', { status: 500 }));
      return Promise.resolve(new Response(encodeJsonl({ call: calls }), { status: 200 }));
    };
    const transport = createFetchJsonlTransport({ url: 'https://agent.test', fetch: answering });
    open.push(transport);
    const stream = transport.connect({ capabilities: CAPABILITIES });
    await expect(transport.send(action('refused'))).rejects.toMatchObject({ reason: 'refused' });
    await transport.send(action('accepted'));
    expect(messages(await take(stream, 2))).toEqual([{ call: 1 }, { call: 3 }]);
  });
});

describe('server-sent events', () => {
  it('reads the stream of the connection as the session and ends it when the agent ends the stream', async () => {
    const answering: typeof fetch = () => Promise.resolve(new Response('data: {"n":1}\n\n', { status: 200 }));
    const transport = createSseTransport({ url: 'https://agent.test', fetch: answering });
    const iterator = transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    expect(await iterator.next()).toEqual({ value: { type: 'message', message: { n: 1 } }, done: false });
    expect(await iterator.next()).toEqual({ value: undefined, done: true });
  });

  it('posts the messages of the renderer to sendUrl, with the credentials, and asks for a stream on connect', async () => {
    const requests: { url: string; accept: string; authorization: string }[] = [];
    const recording: typeof fetch = (url, init) => {
      const headers = new Headers(init?.headers);
      requests.push({ url: typeof url === 'string' ? url : url instanceof URL ? url.href : url.url, accept: headers.get('accept') ?? '', authorization: headers.get('authorization') ?? '' });
      return Promise.resolve(new Response(new ReadableStream(), { status: 200 }));
    };
    const transport = createSseTransport({ url: 'https://agent.test/stream', sendUrl: 'https://agent.test/send', headers: { authorization: SECRET }, fetch: recording });
    open.push(transport);
    transport.connect({ capabilities: CAPABILITIES });
    await transport.send(action('go'));
    expect(requests).toEqual([
      { url: 'https://agent.test/stream', accept: 'text/event-stream', authorization: SECRET },
      { url: 'https://agent.test/send', accept: 'application/json', authorization: SECRET },
    ]);
  });
});

describe('the event-stream decoder', () => {
  it('joins the data lines of an event and ignores comments, other fields and events with no data', () => {
    const decoder = createEventStreamDecoder();
    const text = ': keep-alive\nevent: a2ui\nid: 7\nretry: 100\ndata: {"a":\ndata: 1}\n\nevent: ping\n\ndata:{"b":2}\n\n';
    expect(messages(decoder.push(text))).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it('reads CRLF and CR line ends, even when a chunk ends between the CR and the LF', () => {
    const decoder = createEventStreamDecoder();
    expect(decoder.push('data: {"a":1}\r')).toEqual([]);
    expect(messages(decoder.push('\n\r\ndata: {"b":2}\r\r\n'))).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it('reports an event the end of the stream cut', () => {
    const decoder = createEventStreamDecoder();
    decoder.push('data: {"a":1}\n\ndata: {"cut":');
    expect(decoder.end()).toEqual([{ type: 'invalid-frame', raw: '{"cut":', reason: 'truncated' }]);
    expect(decoder.end()).toEqual([]);
  });
});

describe('WebSocket', () => {
  it('sends the capabilities as the first frame, and a send made while the socket opens after them', async () => {
    const { FakeSocket, sockets } = fakeSockets();
    const transport = createWebSocketTransport({ url: 'wss://agent.test', webSocket: FakeSocket });
    open.push(transport);
    transport.connect({ capabilities: CAPABILITIES });
    await transport.send(action('early'));
    expect(sockets[0]?.sent.map((text) => Object.keys(JSON.parse(text) as object))).toEqual([['a2uiRendererCapabilities'], ['message', 'metadata']]);
  });

  it('ends the session when the agent closes the socket normally (1000)', async () => {
    const { FakeSocket, sockets } = fakeSockets();
    const transport = createWebSocketTransport({ url: 'wss://agent.test', webSocket: FakeSocket });
    const iterator = transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    while (sockets[0]?.sent.length !== 1) await tick();
    sockets[0].serverClose(1000);
    expect(await iterator.next()).toEqual({ value: undefined, done: true });
  });

  it('fails with timeout when the socket does not open in time', async () => {
    const { FakeSocket } = fakeSockets(['hang']);
    const transport = createWebSocketTransport({ url: 'wss://agent.test', webSocket: FakeSocket, timeoutMs: 20, retryDelaysMs: [] });
    const failure = await failureOf(transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]().next());
    expect(failure).toMatchObject({ reason: 'timeout' });
  });
});

describe('the reconnection rule (DP-T1, P157 item 6)', () => {
  const QUICK = [1, 1, 1, 1];
  const networkDown = (): Promise<Response> => Promise.reject(new TypeError('fetch failed'));

  it('tries the first connection four more times, after 1, 2, 4 and 8 seconds by default', () => {
    expect(A2UI_RETRY_DELAYS_MS).toEqual([1000, 2000, 4000, 8000]);
  });

  it.each([
    ['JSONL over fetch', createFetchJsonlTransport, encodeJsonl({ n: 1 })],
    ['server-sent events', createSseTransport, 'data: {"n":1}\n\n'],
  ] as const)('%s: a first connection that fails is tried again, and delivers once it opens', async (_name, create, body) => {
    let attempts = 0;
    const flaky: typeof fetch = () => {
      attempts += 1;
      return attempts < 3 ? networkDown() : Promise.resolve(new Response(body, { status: 200 }));
    };
    const transport = create({ url: 'https://agent.test', fetch: flaky, retryDelaysMs: QUICK });
    open.push(transport);
    expect(messages(await take(transport.connect({ capabilities: CAPABILITIES }), 1))).toEqual([{ n: 1 }]);
    expect(attempts).toBe(3);
  });

  it.each([
    ['JSONL over fetch', createFetchJsonlTransport],
    ['server-sent events', createSseTransport],
  ] as const)('%s: gives up after the last try, and does not try again a refusal', async (_name, create) => {
    let attempts = 0;
    const down = create({ url: 'https://agent.test', retryDelaysMs: QUICK, fetch: () => ((attempts += 1), networkDown()) });
    expect(await failureOf(down.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]().next())).toMatchObject({ reason: 'dropped' });
    expect(attempts).toBe(5);
    attempts = 0;
    const refusing = create({
      url: 'https://agent.test',
      retryDelaysMs: QUICK,
      fetch: () => ((attempts += 1), Promise.resolve(new Response('', { status: 401 }))),
    });
    expect(await failureOf(refusing.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]().next())).toMatchObject({ reason: 'refused' });
    expect(attempts).toBe(1);
  });

  it.each([
    ['JSONL over fetch', fetchHarness],
    ['server-sent events', sseHarness],
  ] as const)('%s: a connection that drops after a message was delivered is not opened again', async (_name, makeHarness) => {
    let requests = 0;
    const harness = makeHarness();
    const original = harness.transport;
    open.push(original);
    const iterator = original.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    void harness.emit({ n: 1 });
    await iterator.next();
    requests = harness.received().length;
    harness.drop();
    expect(await failureOf(iterator.next())).toMatchObject({ reason: 'dropped' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(harness.received()).toHaveLength(requests);
    expect(harness.capabilities()).toEqual(CAPABILITIES);
  });

  it('WebSocket: a socket that closes before it opens is tried again; one that drops after it opened is not', async () => {
    const { FakeSocket, sockets } = fakeSockets(['fail', 'fail', 'open']);
    const transport = createWebSocketTransport({ url: 'wss://agent.test', webSocket: FakeSocket, retryDelaysMs: QUICK });
    const iterator = transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    while (sockets.at(-1)?.sent.length !== 1) await tick();
    expect(sockets).toHaveLength(3);
    sockets[2]?.receive('{"n":1}');
    expect(await iterator.next()).toEqual({ value: { type: 'message', message: { n: 1 } }, done: false });
    sockets[2]?.serverClose(1006);
    expect(await failureOf(iterator.next())).toMatchObject({ reason: 'dropped', message: 'The socket of the agent closed (1006).' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(sockets).toHaveLength(3);
  });

  it('close stops the tries of a first connection', async () => {
    let attempts = 0;
    const transport = createFetchJsonlTransport({ url: 'https://agent.test', retryDelaysMs: [50, 50, 50, 50], fetch: () => ((attempts += 1), networkDown()) });
    const iterator = transport.connect({ capabilities: CAPABILITIES })[Symbol.asyncIterator]();
    await tick();
    transport.close();
    expect(await iterator.next()).toEqual({ value: undefined, done: true });
    await new Promise((resolve) => setTimeout(resolve, 120));
    expect(attempts).toBe(1);
  });
});

describe('the JSONL decoder', () => {
  it('reads whole frames across chunks and keeps a last line with no newline', () => {
    const decoder = createJsonlDecoder();
    expect(decoder.push('{"a"')).toEqual([]);
    expect(messages(decoder.push(':1}\n{"b":2}'))).toEqual([{ a: 1 }]);
    expect(messages(decoder.end())).toEqual([{ b: 2 }]);
    expect(decoder.end()).toEqual([]);
  });
});

describe('a transport and the core', () => {
  const catalog = wrapCatalog(basicCatalog);
  const surface = (id: string) => ({
    version: '1.0',
    createSurface: { surfaceId: id, catalogId: catalog.id, components: [{ id: 'root', component: 'Text', text: 'Hi' }] },
  });

  it('keeps the surfaces whole when a frame arrives cut or a message arrives out of order', async () => {
    const { transport, agent } = createMemoryTransport();
    const a2ui = createA2uiCore({ catalogs: [catalog], onMessage: (message) => void transport.send(message) });
    const stream = transport.connect({ capabilities: a2ui.capabilities() });
    void (async () => {
      await agent.send(surface('a'));
      /* Out of order: an update to a surface the agent creates only later. */
      await agent.send({ version: '1.0', updateComponents: { surfaceId: 'b', components: [{ id: 'root', component: 'Text', text: 'early' }] } });
      await agent.sendText('{"version":"1.0","updateComponents":{"surfaceId":"a","comp');
      agent.drop();
    })();
    const invalid: A2uiTransportEvent[] = [];
    await expect(
      (async () => {
        for await (const event of stream) {
          if (event.type === 'message') a2ui.apply(event.message);
          else invalid.push(event);
        }
      })(),
    ).rejects.toMatchObject({ reason: 'dropped' });
    expect(a2ui.surfaceIds()).toEqual(['a']);
    expect(a2ui.snapshot('a')).toMatchObject({ id: 'root', text: 'Hi' });
    expect(invalid).toMatchObject([{ reason: 'truncated' }]);
    expect(agent.received.map((item) => item.message)).toMatchObject([{ error: { code: 'INTEGRITY_ERROR', surfaceId: 'b' } }]);
    a2ui.dispose();
  });

  it('sends an action from the core to the agent through the transport', async () => {
    const { transport, agent } = createMemoryTransport();
    const a2ui = createA2uiCore({ catalogs: [catalog], onMessage: (message) => void transport.send(message) });
    const stream = transport.connect({ capabilities: a2ui.capabilities() });
    void agent.send({
      version: '1.0',
      createSurface: {
        surfaceId: 's',
        catalogId: catalog.id,
        components: [
          { id: 'root', component: 'Button', child: 'label', action: { event: { name: 'go' } } },
          { id: 'label', component: 'Text', text: 'Go' },
        ],
      },
    });
    for (const event of await take(stream, 1)) if (event.type === 'message') a2ui.apply(event.message);
    await a2ui.triggerAction('s', 'root');
    expect(agent.received.map((item) => item.message)).toMatchObject([{ version: '1.0', action: { name: 'go', surfaceId: 's' } }]);
    expect(agent.capabilities).toEqual({ '1.0': { supportedCatalogIds: [catalog.id] } });
    transport.close();
    a2ui.dispose();
  });
});

describe('the boundary of the transports', () => {
  it('import only each other and the public types of the core: not the library, not the internals of the core', () => {
    const sources = import.meta.glob<string>(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true });
    expect(Object.keys(sources).sort()).toEqual([
      './event-stream.ts',
      './fetch-jsonl.ts',
      './http.ts',
      './jsonl.ts',
      './memory.ts',
      './mock.ts',
      './queue.ts',
      './retry.ts',
      './sse.ts',
      './types.ts',
      './websocket.ts',
    ]);
    for (const [file, text] of Object.entries(sources)) {
      for (const match of text.matchAll(/from\s+'([^']+)'/g)) {
        const specifier = match[1] ?? '';
        expect(specifier.startsWith('./') || specifier === '../core/types', `${file} imports ${specifier}`).toBe(true);
      }
    }
  });
});
