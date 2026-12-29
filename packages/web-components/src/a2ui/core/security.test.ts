/**
 * The security of the core (DSA-216): the trust profiles of DP-S1, their limits, the blocked components and
 * actions, `openUrl` under the navigation policy, the sensitive data of DP-S2, and a fuzz suite. Each limit and
 * each rule has a test that fails without it.
 */
import { basicCatalog } from '@a2ui/web_core/catalogs/basic/v1';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createA2uiCore } from './core';
import { wrapCatalog } from './internal';
import { A2UI_TRUST_PROFILES, trustProfile, type A2uiTrustLevel } from './profiles';
import type { A2uiCore, A2uiCoreOptions, A2uiLocalWarning, A2uiRendererMessage } from './types';
import { createAllowlistUrlPolicy } from './url-policy';

const BASIC = wrapCatalog(basicCatalog);
const V = '1.0';
let cores: A2uiCore[] = [];
let sent: A2uiRendererMessage[] = [];
let warnings: A2uiLocalWarning[] = [];

function makeCore(options: Partial<A2uiCoreOptions> = {}): A2uiCore {
  sent = [];
  warnings = [];
  const core = createA2uiCore({ catalogs: [BASIC], onMessage: (message) => sent.push(message), onWarning: (warning) => warnings.push(warning), ...options });
  cores.push(core);
  return core;
}
afterEach(() => {
  for (const core of cores) core.dispose();
  cores = [];
  vi.restoreAllMocks();
});

const create = (surfaceId: string, components: unknown[], extra: Record<string, unknown> = {}) => ({
  version: V,
  createSurface: { surfaceId, catalogId: BASIC.id, ...(components.length > 0 ? { components } : {}), ...extra },
});
const text = (id: string, value = 'x') => ({ id, component: 'Text', text: value });
/** A chain root → c1 → … of `depth` components in all, each a Column with one child. */
const chain = (depth: number) =>
  Array.from({ length: depth }, (_, index) =>
    index === depth - 1 ? text(index === 0 ? 'root' : `c${index}`) : { id: index === 0 ? 'root' : `c${index}`, component: 'Column', children: [`c${index + 1}`] },
  );
const codes = (errors: readonly { error: { code: string; message: string } }[]) => errors.map((item) => item.error.message);

describe('the profiles (DP-S1)', () => {
  it('applies restricted when none is given: no remote URL, openUrl asks first, sendDataModel allowed', () => {
    const core = makeCore();
    expect(core.profile).toBe(A2UI_TRUST_PROFILES.restricted);
    expect(core.profile.openUrl).toBe('confirm');
    expect(core.urlPolicy.check('https://cdn.example.com/a.png', 'media')).toBeUndefined();
    expect(core.urlPolicy.check('https://example.com/', 'navigation')).toBeUndefined();
  });

  it('keeps the values of DP-S1, and untrusted is at most what restricted is', () => {
    expect(A2UI_TRUST_PROFILES.restricted.limits).toEqual({ maxMessageBytes: 262144, maxComponentsPerSurface: 500, maxDepth: 32, maxSurfaces: 20, maxMessagesPerSecond: 50 });
    expect(A2UI_TRUST_PROFILES.untrusted.limits).toEqual({ maxMessageBytes: 65536, maxComponentsPerSurface: 200, maxDepth: 16, maxSurfaces: 5, maxMessagesPerSecond: 10 });
    for (const [key, value] of Object.entries(A2UI_TRUST_PROFILES.untrusted.limits)) {
      expect(value).toBeLessThanOrEqual(A2UI_TRUST_PROFILES.restricted.limits[key as keyof typeof A2UI_TRUST_PROFILES.restricted.limits]);
    }
    expect(A2UI_TRUST_PROFILES.untrusted).toMatchObject({ blockedComponents: ['Modal'], actions: [], openUrl: 'never', sendDataModel: false });
    expect(A2UI_TRUST_PROFILES.trusted).toMatchObject({ actions: 'all', openUrl: 'allow', urlPolicy: 'permissive' });
  });

  it('lets an application change a profile and keeps the level', () => {
    const profile = trustProfile('untrusted', { actions: ['save'], limits: { maxSurfaces: 2 } as never });
    expect(profile).toMatchObject({ level: 'untrusted', actions: ['save'], openUrl: 'never' });
    expect(profile.limits).toMatchObject({ maxSurfaces: 2, maxDepth: 16 });
  });
});

describe('the limits', () => {
  it('refuses a message larger than the limit, and accepts one under it', () => {
    const core = makeCore({ profile: 'untrusted' });
    const big = 'x'.repeat(70 * 1024);
    expect(codes(core.apply(create('big', [text('root', big)])))).toEqual(['The message is larger than 65536 bytes.']);
    expect(core.surfaceIds()).toEqual([]);
    expect(core.apply(create('small', [text('root', 'x'.repeat(1000))]))).toEqual([]);
  });

  it('refuses the messages beyond the rate of one second, and accepts again in the next second', () => {
    let now = 0;
    const core = makeCore({ profile: 'untrusted', clock: () => now });
    const updates = Array.from({ length: 12 }, (_, index) => create(`s${index}`, []));
    const errors = core.apply(updates.slice(0, 5)).concat(core.apply(updates.slice(5, 11)));
    expect(codes(errors).filter((message) => message.startsWith('More than 10'))).toHaveLength(1);
    now = 1000;
    expect(codes(core.apply({ version: V, deleteSurface: { surfaceId: 's0' } }))).toEqual([]);
  });

  it('refuses a surface beyond the limit of surfaces', () => {
    const core = makeCore({ profile: 'untrusted' });
    for (let index = 0; index < 5; index += 1) expect(core.apply(create(`s${index}`, []))).toEqual([]);
    expect(codes(core.apply(create('s5', [])))).toEqual(['At most 5 surfaces at once.']);
    core.apply({ version: V, deleteSurface: { surfaceId: 's0' } });
    expect(core.apply(create('s5', []))).toEqual([]);
  });

  it('refuses components beyond the limit of a surface, counting the ones it already holds', () => {
    const core = makeCore({ profile: 'untrusted' });
    const many = (from: number, count: number) => Array.from({ length: count }, (_, index) => text(`t${from + index}`));
    expect(core.apply(create('s', [{ id: 'root', component: 'Column', children: ['t0'] }, ...many(0, 150)]))).toEqual([]);
    const errors = core.apply({ version: V, updateComponents: { surfaceId: 's', components: many(150, 60) } });
    expect(codes(errors)).toEqual(['A surface holds at most 200 components.']);
    expect(core.apply({ version: V, updateComponents: { surfaceId: 's', components: many(150, 40) } })).toEqual([]);
  });

  it('stops a tree deeper than the limit, and accepts one at the limit', () => {
    const core = makeCore();
    expect(core.apply(create('at', chain(32)))).toEqual([]);
    expect(codes(core.apply(create('deep', chain(33))))).toEqual(['The tree of the surface is deeper than 32.']);
    expect(core.surfaceIds()).toEqual(['at']);
  });

  it('checks the depth of a very long chain without overflowing the stack', () => {
    const core = makeCore({ profile: trustProfile('restricted', { limits: { maxComponentsPerSurface: 200_000, maxMessageBytes: 1e9 } as never }) });
    expect(codes(core.apply(create('long', chain(100_000))))).toEqual(['The tree of the surface is deeper than 32.']);
  });

  it('refuses a reference cycle, and the check of the depth ends', () => {
    const core = makeCore();
    const cycle = [
      { id: 'root', component: 'Column', children: ['a'] },
      { id: 'a', component: 'Column', children: ['root'] },
    ];
    const message = 'The components of the surface refer to each other in a cycle.';
    expect(codes(core.apply(create('cycle', cycle)))).toEqual([message]);
    expect(core.surfaceIds()).toEqual([]);
    /* Under trusted too, whose depth has no limit; and a cycle an update closes is refused the same way. */
    const trusted = makeCore({ profile: 'trusted' });
    expect(codes(trusted.apply(create('cycle', cycle)))).toEqual([message]);
    expect(trusted.apply(create('open', [cycle[0], { id: 'a', component: 'Column', children: ['b'] }, text('b')]))).toEqual([]);
    expect(codes(trusted.apply({ version: V, updateComponents: { surfaceId: 'open', components: [{ id: 'b', component: 'Column', children: ['root'] }] } }))).toEqual([message]);
    expect(trusted.snapshot('open')).toMatchObject({ children: [{ id: 'a', children: [{ id: 'b', type: 'Text' }] }] });
  });
});

describe('the blocked components and actions', () => {
  const modal = [
    { id: 'root', component: 'Modal', trigger: 'open', content: 'body' },
    { id: 'open', component: 'Button', child: 'label', action: { event: { name: 'open' } } },
    text('label'),
    text('body'),
  ];

  it('refuses a message that uses a blocked component, whole', () => {
    const core = makeCore({ profile: 'untrusted' });
    const [error] = core.apply(create('s', modal));
    expect(error?.error).toMatchObject({ code: 'VALIDATION_FAILED', path: '/createSurface/components/0/component', message: 'The component "Modal" is not allowed.' });
    expect(core.surfaceIds()).toEqual([]);
    expect(makeCore().apply(create('s', modal))).toEqual([]);
  });

  const button = (name: string) => create('s', [{ id: 'root', component: 'Button', child: 'label', action: { event: { name } } }, text('label')]);

  it('keeps in the renderer an action the profile does not list, and tells the application', async () => {
    const core = makeCore({ profile: 'untrusted' });
    core.apply(button('delete'));
    await core.triggerAction('s', 'root');
    expect(sent).toEqual([]);
    expect(warnings).toEqual([{ code: 'ACTION_BLOCKED', surfaceId: 's', message: 'The action "delete" stays in the renderer under the profile untrusted.' }]);
  });

  it('sends an action the profile lists', async () => {
    const core = makeCore({ profile: trustProfile('untrusted', { actions: ['save'] }) });
    core.apply(button('save'));
    await core.triggerAction('s', 'root');
    expect(sent).toMatchObject([{ action: { name: 'save' } }]);
  });
});

describe('openUrl under the navigation policy', () => {
  const link = (url: string) =>
    create('s', [{ id: 'root', component: 'Button', child: 'label', action: { functionCall: { call: 'openUrl', args: { url } } } }, text('label')]);
  const docs = createAllowlistUrlPolicy({ navigation: ['docs.example.com'] });

  it('asks the application under restricted, and opens only what it confirms', async () => {
    const opened: string[] = [];
    const answers = [true, false];
    const core = makeCore({ urlPolicy: docs, openUrl: (url) => opened.push(url), confirmNavigation: () => answers.shift() ?? false });
    core.apply(link('https://docs.example.com/a'));
    await core.triggerAction('s', 'root');
    await core.triggerAction('s', 'root');
    expect(opened).toEqual(['https://docs.example.com/a']);
    expect(warnings).toEqual([{ code: 'URL_BLOCKED', message: 'openUrl: https://docs.example.com was not confirmed.' }]);
  });

  it('opens nothing under restricted when the application gives no confirmation', async () => {
    const opened: string[] = [];
    const core = makeCore({ urlPolicy: docs, openUrl: (url) => opened.push(url) });
    core.apply(link('https://docs.example.com/a'));
    await core.triggerAction('s', 'root');
    expect(opened).toEqual([]);
  });

  it.each([
    ['javascript:', 'javascript:alert(document.cookie)', 'javascript:'],
    ['a host off the list', 'https://evil.example/steal?token=SECRET', 'https://evil.example'],
    ['a relative URL', '/admin', 'relative'],
  ])('blocks %s before any confirmation, and reports it redacted', async (_label, url, redacted) => {
    const opened: string[] = [];
    const confirm = vi.fn(() => true);
    const core = makeCore({ profile: 'trusted', urlPolicy: docs, openUrl: (value) => opened.push(value), confirmNavigation: confirm });
    core.apply(link(url));
    await core.triggerAction('s', 'root');
    expect(opened).toEqual([]);
    expect(confirm).not.toHaveBeenCalled();
    expect(warnings).toEqual([{ code: 'URL_BLOCKED', message: `openUrl: the URL ${redacted} is not allowed.` }]);
    expect(JSON.stringify(warnings)).not.toContain('SECRET');
  });

  it('never opens under untrusted, and opens at once under trusted', async () => {
    const opened: string[] = [];
    const untrusted = makeCore({ profile: 'untrusted', urlPolicy: docs, openUrl: (url) => opened.push(url), confirmNavigation: () => true });
    untrusted.apply(link('https://docs.example.com/a'));
    await untrusted.triggerAction('s', 'root');
    expect(opened).toEqual([]);
    const trusted = makeCore({ profile: 'trusted', urlPolicy: docs, openUrl: (url) => opened.push(url) });
    trusted.apply(link('https://docs.example.com/b'));
    await trusted.triggerAction('s', 'root');
    expect(opened).toEqual(['https://docs.example.com/b']);
  });
});

describe('sensitive data never reaches the agent (DP-S2)', () => {
  const SECRET = 'hunter2-pass';
  const login = (extra: Record<string, unknown> = {}) =>
    create(
      's',
      [
        { id: 'root', component: 'Column', children: ['user', 'password', 'send'] },
        { id: 'user', component: 'TextField', label: 'User', value: { '@path': '/form/user' } },
        { id: 'password', component: 'TextField', label: 'Password', variant: 'obscured', value: { '@path': '/form/password' } },
        {
          id: 'send',
          component: 'Button',
          child: 'label',
          action: { event: { name: 'login', context: { user: { '@path': '/form/user' }, password: { '@path': '/form/password' }, note: { '@call': 'formatString', args: { value: 'pw=${/form/password}' } } } } },
        },
        text('label'),
      ],
      { dataModel: { form: { user: 'ada', password: SECRET, pin: 4321 } }, sendDataModel: true, ...extra },
    );

  it('redacts the value of an obscured field in the context of an action, inside a text too', async () => {
    const core = makeCore();
    core.apply(login());
    await core.triggerAction('s', 'send');
    expect(sent).toMatchObject([{ action: { name: 'login', context: { user: 'ada', password: '[redacted]', note: 'pw=[redacted]' } } }]);
    expect(JSON.stringify(sent)).not.toContain(SECRET);
    expect(core.dataModel('s', '/form/password')).toBe(SECRET);
  });

  it('redacts the listed paths and the obscured fields in the data model sent with sendDataModel', () => {
    const core = makeCore({ sensitivePaths: ['/form/pin'] });
    core.apply(login());
    expect(core.rendererDataModel()).toEqual({ version: V, surfaces: { s: { form: { user: 'ada', password: '[redacted]', pin: '[redacted]' } } } });
  });

  it('redacts a short secret only where a value equals it, so the rest of a message stays readable', async () => {
    const core = makeCore({ sensitivePaths: ['/pin'] });
    core.apply(
      create('s', [{ id: 'root', component: 'Button', child: 'label', action: { event: { name: 'go', context: { pin: { '@path': '/pin' }, room: 'room 07b' } } } }, text('label')], {
        dataModel: { pin: '07' },
      }),
    );
    await core.triggerAction('s', 'root');
    expect(sent).toMatchObject([{ action: { context: { pin: '[redacted]', room: 'room 07b' } } }]);
  });

  it('sends no data model under untrusted, which ignores sendDataModel', () => {
    const core = makeCore({ profile: 'untrusted' });
    core.apply(login());
    expect(core.rendererDataModel()).toBeUndefined();
  });

  it('redacts a secret an error would echo, and the logs hold no value of a sensitive field', async () => {
    const logs: string[] = [];
    for (const level of ['log', 'info', 'warn', 'error', 'debug'] as const) {
      vi.spyOn(console, level).mockImplementation((...args: unknown[]) => void logs.push(args.map(String).join(' ')));
    }
    const core = makeCore();
    core.apply(login());
    core.apply({ version: V, updateComponents: { surfaceId: 's', components: [{ id: SECRET, component: 'Nope' }] } });
    core.apply({ version: V, updateDataModel: { surfaceId: 's', path: `/${SECRET}/x`, value: SECRET } });
    await core.triggerAction('s', 'send');
    expect(JSON.stringify(sent)).not.toContain(SECRET);
    expect(logs.join('\n')).not.toContain(SECRET);
  });
});

/** A seeded generator, so a failing run can be replayed: mulberry32. */
function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function fuzzMessage(next: () => number): unknown {
  const pick = <T,>(items: readonly T[]): T => items[Math.floor(next() * items.length)] as T;
  const surfaceId = pick(['a', 'b', 'c', '', 'x'.repeat(300)]);
  const ids = ['root', 'a', 'b', 'c', 'd'];
  const value = (depth: number): unknown =>
    depth > 3
      ? pick([1, 'x', null, true])
      : pick<() => unknown>([
          () => pick(['', 'text', 'javascript:alert(1)', '<img onerror=alert(1)>', '${/a}', 'x'.repeat(2000)]),
          () => Math.floor(next() * 1e6) - 5e5,
          () => ({ '@path': pick(['/a', '/a/b', '', 'a', '/../x', '/0/1/2']) }),
          () => ({ '@call': pick(['formatString', 'openUrl', 'nope', '@index']), args: { value: value(depth + 1) } }),
          () => Array.from({ length: Math.floor(next() * 4) }, () => value(depth + 1)),
          () => ({ [pick(['k', '__proto__', 'constructor', '@path'])]: value(depth + 1) }),
        ])();
  const component = () => ({
    id: pick(ids),
    component: pick(['Column', 'Row', 'Text', 'Button', 'TextField', 'List', 'Modal', 'Card', 'Unknown', 42]),
    children: pick([[pick(ids)], [pick(ids), pick(ids)], { path: '/a', componentId: pick(ids) }, 'root', undefined]),
    child: pick([pick(ids), undefined]),
    text: value(0),
    value: value(0),
    action: pick([undefined, { event: { name: 'go', context: { v: value(0) } } }, { functionCall: { call: 'openUrl', args: { url: value(0) } } }]),
  });
  return pick<() => unknown>([
    () => ({ version: V, createSurface: { surfaceId, catalogId: pick([BASIC.id, 'other']), components: Array.from({ length: Math.floor(next() * 6) }, component), dataModel: value(0), sendDataModel: next() < 0.5 } }),
    () => ({ version: V, updateComponents: { surfaceId, components: Array.from({ length: Math.floor(next() * 6) }, component) } }),
    () => ({ version: V, updateDataModel: { surfaceId, path: pick(['/a', '/a/b', '/', '', 'nope', '/x/0']), value: value(0) } }),
    () => ({ version: V, deleteSurface: { surfaceId } }),
    () => ({ version: pick(['0.9', '2.0', 1, undefined]), createSurface: { surfaceId } }),
    () => pick([null, 42, 'text', [], {}, { version: V }, { version: V, createSurface: null }]),
  ])();
}

describe('fuzz', () => {
  it.each<[A2uiTrustLevel, number]>([
    ['restricted', 1],
    ['restricted', 2],
    ['untrusted', 3],
    ['trusted', 4],
  ])('%s, seed %i: 1,500 random messages never throw and never leave a surface broken', async (level, seed) => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const next = random(seed);
    let now = 0;
    const core = makeCore({ profile: level, clock: () => (now += 200), openUrl: () => undefined, confirmNavigation: () => true });
    for (let step = 0; step < 1500; step += 1) {
      const message = fuzzMessage(next);
      const errors = core.apply(message);
      for (const error of errors) expect(error).toMatchObject({ version: V, error: { code: expect.any(String), message: expect.any(String) } });
      const ids = core.surfaceIds();
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeLessThanOrEqual(Math.min(core.profile.limits.maxSurfaces, 1e9));
      for (const surfaceId of ids) {
        expect(() => JSON.stringify(core.snapshot(surfaceId))).not.toThrow();
        expect(() => structuredClone(core.dataModel(surfaceId))).not.toThrow();
      }
      if (step % 50 === 0 && ids[0] !== undefined) await core.triggerAction(ids[0], 'root').catch(() => undefined);
    }
    expect(sent.every((message) => message.version === V)).toBe(true);
  });
});
