/**
 * The A2UI v1.0 core in Node (DSA-208). The catalog of these tests is the basic catalog of `@a2ui/web_core`,
 * because the core knows no catalog; the Nephos catalog is DSA-210. Each `describe` is one message or one rule
 * of the specification (https://a2ui.org/specification/v1.0-a2ui/), listed in the evidence of DSA-208.
 */
import { Catalog } from '@a2ui/web_core';
import { basicCatalog, BASIC_FUNCTIONS } from '@a2ui/web_core/catalogs/basic/v1';
import { afterEach, describe, expect, it } from 'vitest';
import { createA2uiCore, type A2uiCore, type A2uiRendererMessage } from './index';
import { coreInternals, unwrapCatalog, wrapCatalog } from './internal';

const BASIC = wrapCatalog(basicCatalog);
const V = '1.0';

let core: A2uiCore | undefined;
let sent: A2uiRendererMessage[] = [];

function makeCore(catalogs = [BASIC]): A2uiCore {
  sent = [];
  core = createA2uiCore({ catalogs, onMessage: (message) => sent.push(message) });
  return core;
}

afterEach(() => {
  core?.dispose();
  core = undefined;
});

const createSurface = (surfaceId: string, extra: Record<string, unknown> = {}) => ({
  version: V,
  createSurface: { surfaceId, catalogId: BASIC.id, ...extra },
});

const greeting = (surfaceId: string) =>
  createSurface(surfaceId, {
    dataModel: { user: { name: 'Ada' } },
    components: [
      { id: 'root', component: 'Column', children: ['hello'] },
      { id: 'hello', component: 'Text', text: { '@path': '/user/name' } },
    ],
  });

describe('createSurface', () => {
  it('creates a surface with its components and its data model in the same message', () => {
    const a2ui = makeCore();
    expect(a2ui.apply([greeting('main')])).toEqual([]);
    expect(a2ui.surfaceIds()).toEqual(['main']);
    expect(a2ui.dataModel('main')).toEqual({ user: { name: 'Ada' } });
    expect(a2ui.snapshot('main')).toMatchObject({ id: 'root', type: 'Column', children: [{ id: 'hello', type: 'Text', text: 'Ada' }] });
  });

  it('creates an empty surface that a later updateComponents fills', () => {
    const a2ui = makeCore();
    expect(a2ui.apply([createSurface('main')])).toEqual([]);
    expect(a2ui.snapshot('main')).toBeUndefined();
    expect(
      a2ui.apply([{ version: V, updateComponents: { surfaceId: 'main', components: [{ id: 'root', component: 'Text', text: 'Hi' }] } }]),
    ).toEqual([]);
    expect(a2ui.snapshot('main')).toMatchObject({ id: 'root', type: 'Text', text: 'Hi' });
  });

  it('tells each listener the id of the surface it created', () => {
    const a2ui = makeCore();
    const created: string[] = [];
    const stop = a2ui.onSurfaceCreated((id) => created.push(id));
    a2ui.apply([greeting('a')]);
    stop();
    a2ui.apply([greeting('b')]);
    expect(created).toEqual(['a']);
  });

  it('rejects a second surface with the same id and keeps the first one', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    const [error] = a2ui.apply([createSurface('main', { dataModel: { user: { name: 'Bea' } } })]);
    expect(error?.error).toMatchObject({ code: 'INTEGRITY_ERROR', surfaceId: 'main' });
    expect(a2ui.dataModel('main', '/user/name')).toBe('Ada');
  });

  it('rejects a catalog the renderer does not have', () => {
    const a2ui = makeCore();
    const [error] = a2ui.apply([{ version: V, createSurface: { surfaceId: 'main', catalogId: 'https://example.com/other.json' } }]);
    expect(error?.error).toMatchObject({ code: 'CATALOG_NOT_FOUND', surfaceId: 'main' });
    expect(a2ui.surfaceIds()).toEqual([]);
  });
});

describe('updateComponents', () => {
  it('replaces a component by its id and keeps the others', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    a2ui.apply([{ version: V, updateComponents: { surfaceId: 'main', components: [{ id: 'hello', component: 'Text', text: 'Bye' }] } }]);
    expect(a2ui.snapshot('main')).toMatchObject({ id: 'root', children: [{ id: 'hello', text: 'Bye' }] });
  });

  it('rejects an update to a surface that was never created, the ordering rule, and changes nothing', () => {
    const a2ui = makeCore();
    const [error] = a2ui.apply([
      { version: V, updateComponents: { surfaceId: 'early', components: [{ id: 'root', component: 'Text', text: 'x' }] } },
    ]);
    expect(error?.error).toMatchObject({ code: 'INTEGRITY_ERROR', surfaceId: 'early' });
    expect(a2ui.surfaceIds()).toEqual([]);
  });
});

describe('updateDataModel', () => {
  it('writes a value at a path, and the bindings read the new value', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    expect(a2ui.apply([{ version: V, updateDataModel: { surfaceId: 'main', path: '/user/name', value: 'Bea' } }])).toEqual([]);
    expect(a2ui.dataModel('main', '/user/name')).toBe('Bea');
    expect(a2ui.snapshot('main')).toMatchObject({ children: [{ id: 'hello', text: 'Bea' }] });
  });

  it('replaces the whole data model when the path is omitted', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    a2ui.apply([{ version: V, updateDataModel: { surfaceId: 'main', value: { user: { name: 'Cy' } } } }]);
    expect(a2ui.dataModel('main')).toEqual({ user: { name: 'Cy' } });
  });

  it('removes the value at a path when the message has no value', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    a2ui.apply([{ version: V, updateDataModel: { surfaceId: 'main', path: '/user/name' } }]);
    expect(a2ui.dataModel('main', '/user')).toEqual({});
  });

  it('gives a copy, so changing what dataModel returned does not change the surface', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    (a2ui.dataModel('main') as { user: { name: string } }).user.name = 'changed';
    expect(a2ui.dataModel('main', '/user/name')).toBe('Ada');
  });
});

describe('deleteSurface', () => {
  it('removes the surface, tells the listeners and refuses later messages to it', () => {
    const a2ui = makeCore();
    const deleted: string[] = [];
    a2ui.onSurfaceDeleted((id) => deleted.push(id));
    a2ui.apply([greeting('a'), greeting('b')]);
    expect(a2ui.apply([{ version: V, deleteSurface: { surfaceId: 'a' } }])).toEqual([]);
    expect(a2ui.surfaceIds()).toEqual(['b']);
    expect(deleted).toEqual(['a']);
    expect(a2ui.snapshot('a')).toBeUndefined();
    expect(a2ui.dataModel('a')).toBeUndefined();
    const [error] = a2ui.apply([{ version: V, updateDataModel: { surfaceId: 'a', path: '/x', value: 1 } }]);
    expect(error?.error.code).toBe('INTEGRITY_ERROR');
  });
});

describe('several surfaces at once', () => {
  it('keeps one data model per surface', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('a'), greeting('b')]);
    a2ui.apply([{ version: V, updateDataModel: { surfaceId: 'b', path: '/user/name', value: 'Bea' } }]);
    expect(a2ui.snapshot('a')).toMatchObject({ children: [{ text: 'Ada' }] });
    expect(a2ui.snapshot('b')).toMatchObject({ children: [{ text: 'Bea' }] });
  });
});

describe('malformed messages', () => {
  it('rejects a message with no version, a message with no operation and a message that breaks its schema', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    const errors = a2ui.apply([
      { createSurface: { surfaceId: 'x', catalogId: BASIC.id } },
      { version: V },
      { version: V, updateComponents: { surfaceId: 'main', components: [] } },
      'not an object',
    ]);
    expect(errors).toHaveLength(4);
    for (const error of errors) expect(error).toMatchObject({ version: V, error: { code: 'VALIDATION_FAILED' } });
    expect(a2ui.surfaceIds()).toEqual(['main']);
    expect(a2ui.snapshot('main')).toMatchObject({ children: [{ text: 'Ada' }] });
  });

  it('applies the messages after one that failed', () => {
    const a2ui = makeCore();
    const errors = a2ui.apply([greeting('a'), { version: V, deleteSurface: {} }, greeting('b')]);
    expect(errors).toHaveLength(1);
    expect(a2ui.surfaceIds()).toEqual(['a', 'b']);
  });

  it('rejects a message of another protocol version before the library applies it (P157, item 3)', () => {
    const a2ui = makeCore();
    const [error] = a2ui.apply([{ version: 'v0.9', createSurface: { surfaceId: 'old', catalogId: BASIC.id } }]);
    expect(error).toEqual({
      version: V,
      error: {
        code: 'VALIDATION_FAILED',
        surfaceId: 'old',
        path: '/version',
        message: 'The message names "v0.9"; this renderer accepts only A2UI 1.0.',
      },
    });
    expect(a2ui.surfaceIds()).toEqual([]);
  });

  it('sends every error to the agent through onMessage, in order', () => {
    const a2ui = makeCore();
    a2ui.apply([{ version: '0.8' }, { version: V, updateDataModel: { surfaceId: 'none', path: '/x', value: 1 } }]);
    expect(sent.map((message) => 'error' in message && (message.error as { code: string }).code)).toEqual([
      'VALIDATION_FAILED',
      'INTEGRITY_ERROR',
    ]);
  });
});

describe('bindings', () => {
  it('resolves an @path binding to its value: a library that breaks binding fails here (P157, item 1)', () => {
    const a2ui = makeCore();
    a2ui.apply([
      createSurface('main', {
        dataModel: { form: { name: 'Ada' } },
        components: [{ id: 'root', component: 'TextField', label: 'Name', value: { '@path': '/form/name' } }],
      }),
    ]);
    const root = a2ui.snapshot('main');
    expect(root?.value).toBe('Ada');
    expect(typeof root?.value).toBe('string');
  });

  it('evaluates an @call to a function of the catalog', () => {
    const a2ui = makeCore();
    a2ui.apply([
      createSurface('main', {
        dataModel: { user: 'Ada' },
        components: [{ id: 'root', component: 'Text', text: { '@call': 'formatString', args: { value: 'Hello ${/user}' } } }],
      }),
    ]);
    expect(a2ui.snapshot('main')?.text).toBe('Hello Ada');
  });

  it('expands template children, one instance per item, with paths relative to the item and @index', () => {
    const a2ui = makeCore();
    a2ui.apply([
      createSurface('main', {
        dataModel: { tasks: ['Buy milk', 'Pay bills'] },
        components: [
          { id: 'root', component: 'List', children: { path: '/tasks', componentId: 'row' } },
          { id: 'row', component: 'Row', children: ['index', 'text'] },
          { id: 'index', component: 'Text', text: { '@call': '@index', args: {} } },
          { id: 'text', component: 'Text', text: { '@path': '' } },
        ],
      }),
    ]);
    const rows = a2ui.snapshot('main')?.children as { instance: string; children: { text: string }[] }[];
    expect(rows.map((row) => row.instance)).toEqual(['row-[/tasks/0]', 'row-[/tasks/1]']);
    expect(rows.map((row) => row.children.map((child) => child.text))).toEqual([
      ['0', 'Buy milk'],
      ['1', 'Pay bills'],
    ]);
  });

  it('adds and removes template instances when the list in the data model changes', () => {
    const a2ui = makeCore();
    a2ui.apply([
      createSurface('main', {
        dataModel: { tasks: ['a'] },
        components: [
          { id: 'root', component: 'List', children: { path: '/tasks', componentId: 'row' } },
          { id: 'row', component: 'Text', text: { '@path': '' } },
        ],
      }),
    ]);
    a2ui.apply([{ version: V, updateDataModel: { surfaceId: 'main', path: '/tasks', value: ['a', 'b', 'c'] } }]);
    expect((a2ui.snapshot('main')?.children as { text: string }[]).map((row) => row.text)).toEqual(['a', 'b', 'c']);
    a2ui.apply([{ version: V, updateDataModel: { surfaceId: 'main', path: '/tasks', value: [] } }]);
    expect(a2ui.snapshot('main')?.children).toEqual([]);
  });
});

describe('renderer to agent: action', () => {
  const button = (context: Record<string, unknown>) =>
    createSurface('main', {
      dataModel: { user: 'Ada', tasks: ['a', 'b'] },
      components: [
        { id: 'root', component: 'Column', children: ['save', 'list'] },
        { id: 'save', component: 'Button', child: 'label', action: { event: { name: 'save', context } } },
        { id: 'label', component: 'Text', text: 'Save' },
        { id: 'list', component: 'List', children: { path: '/tasks', componentId: 'pick' } },
        { id: 'pick', component: 'Button', child: 'label', action: { event: { name: 'pick', context: { task: { '@path': '' } } } } },
      ],
    });

  it('sends the action with its context resolved against the data model', async () => {
    const a2ui = makeCore();
    a2ui.apply([button({ who: { '@path': '/user' }, fixed: 1 })]);
    await a2ui.triggerAction('main', 'save');
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({
      version: V,
      action: { name: 'save', surfaceId: 'main', sourceComponentId: 'save', context: { who: 'Ada', fixed: 1 } },
    });
    expect(typeof (sent[0] as { action: { timestamp: unknown } }).action.timestamp).toBe('string');
  });

  it('resolves the context of an instance of a template against its item', async () => {
    const a2ui = makeCore();
    a2ui.apply([button({})]);
    await a2ui.triggerAction('main', 'pick-[/tasks/1]');
    expect(sent[0]).toMatchObject({ action: { name: 'pick', sourceComponentId: 'pick', context: { task: 'b' } } });
  });

  it('shows the action of a component in the snapshot as a placeholder, not as a function', () => {
    const a2ui = makeCore();
    a2ui.apply([button({})]);
    expect(a2ui.snapshot('main')).toMatchObject({ children: [{ id: 'save', action: '<Action>' }, { id: 'list' }] });
  });

  it('rejects a surface, a component or an action that does not exist', async () => {
    const a2ui = makeCore();
    a2ui.apply([button({})]);
    await expect(a2ui.triggerAction('none', 'save')).rejects.toThrow('No surface "none"');
    await expect(a2ui.triggerAction('main', 'none')).rejects.toThrow('No component "none"');
    await expect(a2ui.triggerAction('main', 'label')).rejects.toThrow('has no action');
  });
});

describe('capabilities', () => {
  it('declares v1.0 and the id of each catalog', () => {
    expect(makeCore().capabilities()).toEqual({ '1.0': { supportedCatalogIds: [BASIC.id] } });
  });
});

describe('a catalog loaded from its JSON document', () => {
  it('applies messages as the catalog defined in code does, once the functions are attached', () => {
    const fromJson = Catalog.fromJson(basicCatalog.toJson()).copyWith({ functions: BASIC_FUNCTIONS });
    const a2ui = makeCore([wrapCatalog(fromJson)]);
    a2ui.apply([greeting('main')]);
    expect(a2ui.snapshot('main')).toMatchObject({ children: [{ text: 'Ada' }] });
  });
});

describe('the boundary of the core', () => {
  it('refuses a catalog the catalog layer did not make, and a core createA2uiCore did not make', () => {
    expect(() => createA2uiCore({ catalogs: [{ id: 'fake' }] })).toThrow('was not made by the catalog layer');
    expect(() => coreInternals({} as A2uiCore)).toThrow('was not made by createA2uiCore');
    expect(() => createA2uiCore({ catalogs: [] })).toThrow('at least one catalog');
  });

  it('gives the renderer the library objects through the internals only', () => {
    const a2ui = makeCore();
    a2ui.apply([greeting('main')]);
    const internals = coreInternals(a2ui);
    expect(internals.surface('main')?.id).toBe('main');
    expect(internals.root('main')).toBeDefined();
    expect(unwrapCatalog(BASIC)).toBe(basicCatalog);
  });

  it('deletes every surface on dispose and refuses to be used after', () => {
    const a2ui = makeCore();
    const deleted: string[] = [];
    a2ui.onSurfaceDeleted((id) => deleted.push(id));
    a2ui.apply([greeting('a'), greeting('b')]);
    a2ui.dispose();
    expect(deleted).toEqual(['a', 'b']);
    expect(() => a2ui.apply([greeting('c')])).toThrow('disposed');
  });

  it('imports only the root of @a2ui/web_core and itself: no Lit, no DOM, no universal layer (P157, item 4)', () => {
    const sources = import.meta.glob<string>(['./*.ts', '!./*.test.ts'], { query: '?raw', import: 'default', eager: true });
    expect(Object.keys(sources).sort()).toEqual(['./core.ts', './guard.ts', './index.ts', './internal.ts', './navigation.ts', './profiles.ts', './sensitive.ts', './types.ts', './url-policy.ts']);
    for (const [file, text] of Object.entries(sources)) {
      const specifiers = [...text.matchAll(/from\s+'([^']+)'/g)].map((match) => match[1] ?? '');
      for (const specifier of specifiers) {
        expect(specifier === '@a2ui/web_core' || specifier.startsWith('./'), `${file} imports ${specifier}`).toBe(true);
      }
      expect(text, `${file} reaches the DOM`).not.toMatch(/\b(document|window|customElements|HTMLElement)\b/);
    }
  });
});
