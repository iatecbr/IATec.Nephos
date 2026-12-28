/**
 * The transports of A2UI in Node (DSA-209). One contract runs against each transport that has an agent on the other
 * side (in memory, and JSONL over fetch against a fake server): ordered delivery, framing, metadata, the return
 * channel, cancellation and failure. What only one transport has (the replay of the mock, the timeout and the
 * refusal of fetch) follows the contract, and the last block puts a transport and the core together.
 */
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1';
import { afterEach, describe, expect, it } from 'vitest';
import { createA2uiCore } from '../core/core';
import { wrapCatalog } from '../core/internal';
import { createFetchJsonlTransport } from './fetch-jsonl';
import { createJsonlDecoder, encodeJsonl } from './jsonl';
import { createMemoryTransport } from './memory';
import { createMockTransport } from './mock';
import { A2uiTransportError, type A2uiTransport, type A2uiTransportEvent } from './types';

const CAPABILITIES = { '1.0': { supportedCatalogIds: ['urn:test'] } } as const;
const SECRET = 'Bearer s3cr3t';
const action = (name: string) =>
  ({ version: '1.0', action: { name, surfaceId: 's', sourceComponentId: 'b', timestamp: 't', context: {} } }) as const;

/** The agent side of a connection, the same for every transport. */
interface Harness {
  readonly transport: A2uiTransport;
  /** Sends one message as one frame. */
  emit(message: unknown): Promise<void>;
  /** Sends raw text; it may cut a frame. */
  emitText(text: string): Promise<void>;
  /** Fails the connection. */
  drop(): void;
  /** The capabilities the renderer connected with. */
  capabilities(): unknown;
  /** The messages the renderer sent, with their metadata. */
  received(): readonly { message: unknown; metadata: unknown }[];
  /** Every header and body that left the renderer, as text, to look for the credentials. */
  wire(): string;
}

function memoryHarness(): Harness {
  const { transport, agent } = createMemoryTransport();
  return {
    transport,
    emit: (message) => agent.send(message),
    emitText: (text) => agent.sendText(text),
    drop: () => agent.drop(),
    capabilities: () => agent.capabilities,
    received: () => agent.received,
    wire: () => JSON.stringify(agent.received),
  };
}

/** A fake HTTP server: the first POST is the connection, a stream the test writes to; each later POST answers 200. */
function fetchHarness(): Harness {
  const encoder = new TextEncoder();
  let stream: ReadableStreamDefaultController<Uint8Array> | undefined;
  let connectBody: unknown;
  const received: { message: unknown; metadata: unknown }[] = [];
  const wire: string[] = [];
  let markOpened: () => void = () => undefined;
  const opened = new Promise<void>((resolve) => (markOpened = resolve));
  const fakeFetch: typeof fetch = (_url, init) => {
    const text = typeof init?.body === 'string' ? init.body : '{}';
    wire.push(JSON.stringify(init?.headers ?? {}), text);
    const body: unknown = JSON.parse(text);
    if (connectBody === undefined) {
      connectBody = body;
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
  const transport = createFetchJsonlTransport({ url: 'https://agent.test/a2ui', headers: { authorization: SECRET }, fetch: fakeFetch });
  const write = async (text: string) => {
    await opened;
    stream?.enqueue(encoder.encode(text));
  };
  return {
    transport,
    emit: (message) => write(encodeJsonl(message)),
    emitText: write,
    drop: () => stream?.error(new Error('network gone')),
    capabilities: () => (connectBody as { a2uiRendererCapabilities?: unknown } | undefined)?.a2uiRendererCapabilities,
    received: () => received,
    wire: () => wire.join('\n'),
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

let open: A2uiTransport[] = [];
afterEach(() => {
  for (const transport of open) transport.close();
  open = [];
});

describe.each([
  ['in memory', memoryHarness],
  ['JSONL over fetch', fetchHarness],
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

  it('frames one message per line, even when a chunk cuts a line in two', async () => {
    const { harness, stream } = connect();
    void harness.emitText('{"a":1}\n{"b":');
    void harness.emitText('2}\n\n{"c":3}\n');
    expect(messages(await take(stream, 3))).toEqual([{ a: 1 }, { b: 2 }, { c: 3 }]);
  });

  it('reports a frame that is not JSON and goes on with the next one', async () => {
    const { harness, stream } = connect();
    void harness.emitText('{"a":1}\nnot json\n{"c":3}\n');
    const events = await take(stream, 3);
    expect(events[1]).toEqual({ type: 'invalid-frame', raw: 'not json', reason: 'not-json' });
    expect(messages([events[0]!, events[2]!])).toEqual([{ a: 1 }, { c: 3 }]);
  });

  it('reports the frame a dropped connection cut, and then the failure', async () => {
    const { harness, iterator } = connect();
    void harness.emitText('{"a":1}\n{"cut":');
    expect(await iterator.next()).toEqual({ value: { type: 'message', message: { a: 1 } }, done: false });
    harness.drop();
    expect(await iterator.next()).toEqual({ value: { type: 'invalid-frame', raw: '{"cut":', reason: 'truncated' }, done: false });
    const failure = await iterator.next().catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(A2uiTransportError);
    expect((failure as A2uiTransportError).reason).toBe('dropped');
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

  it('keeps its credentials: what it delivers carries none, and only the transport sends them', async () => {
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
    const transport = createFetchJsonlTransport({ url: 'https://agent.test', fetch: never, timeoutMs: 30 });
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
    const harness = fetchHarness();
    open.push(harness.transport);
    harness.transport.connect({ capabilities: CAPABILITIES });
    await harness.transport.send(action('go'));
    expect(harness.wire().match(/s3cr3t/g)).toHaveLength(2);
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
    expect(Object.keys(sources).sort()).toEqual(['./fetch-jsonl.ts', './jsonl.ts', './memory.ts', './mock.ts', './queue.ts', './types.ts']);
    for (const [file, text] of Object.entries(sources)) {
      for (const match of text.matchAll(/from\s+'([^']+)'/g)) {
        const specifier = match[1] ?? '';
        expect(specifier.startsWith('./') || specifier === '../core/types', `${file} imports ${specifier}`).toBe(true);
      }
    }
  });
});
