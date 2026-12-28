/**
 * The A2UI v1.0 core (P157, items 1 and 4; DSA-208): the official `@a2ui/web_core` applies the messages and keeps
 * the surfaces, their data models and the resolved component trees; this file puts it behind the interface of
 * `types.ts`. It imports only the root of the library, which has no Lit and no DOM.
 */
import { isComponentNode, MessageProcessor, NodeResolver, peekValue, ResolvedBinding, type ComponentNode } from '@a2ui/web_core';
import { registerCoreInternals, unwrapCatalog } from './internal';
import {
  A2UI_PROTOCOL_VERSION,
  type A2uiCore,
  type A2uiCoreOptions,
  type A2uiErrorMessage,
  type A2uiNodeSnapshot,
  type A2uiRendererMessage,
} from './types';

const ACTION_PLACEHOLDER = '<Action>';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Every message the core sends is v1.0: a message of another version never reaches the library. */
function isRendererMessage(value: unknown): value is A2uiRendererMessage {
  return isRecord(value) && value.version === A2UI_PROTOCOL_VERSION;
}

function isErrorMessage(value: unknown): value is A2uiErrorMessage {
  return isRecord(value) && value.version === A2UI_PROTOCOL_VERSION && isRecord(value.error);
}

/** The surface a message names, read before the library validates it, for an error of our own. */
function surfaceIdOf(message: unknown): string {
  if (!isRecord(message)) return '';
  for (const value of Object.values(message)) {
    if (isRecord(value) && typeof value.surfaceId === 'string') return value.surfaceId;
  }
  return '';
}

/** A message that names another protocol version than v1.0 is rejected before the library sees it (P157, item 3). */
function versionError(message: unknown): A2uiErrorMessage | undefined {
  const version = isRecord(message) ? message.version : undefined;
  if (version === A2UI_PROTOCOL_VERSION) return undefined;
  const named = typeof version === 'string' ? `"${version}"` : 'no version';
  return {
    version: A2UI_PROTOCOL_VERSION,
    error: {
      code: 'VALIDATION_FAILED',
      surfaceId: surfaceIdOf(message),
      path: '/version',
      message: `The message names ${named}; this renderer accepts only A2UI ${A2UI_PROTOCOL_VERSION}.`,
    },
  };
}

function propsOf(node: ComponentNode): Record<string, unknown> {
  const props: unknown = peekValue(node.props);
  return isRecord(props) ? props : {};
}

/**
 * A resolved property value as plain data: a binding becomes its value, a node its snapshot, a function the
 * action placeholder.
 */
function plain(value: unknown): unknown {
  if (value instanceof ResolvedBinding) return plain(value.value);
  if (isComponentNode(value)) return snapshotOf(value);
  if (typeof value === 'function') return ACTION_PLACEHOLDER;
  if (Array.isArray(value)) return value.map(plain);
  if (isRecord(value)) return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)]));
  return value;
}

function snapshotOf(node: ComponentNode): A2uiNodeSnapshot {
  const resolved = Object.fromEntries(
    Object.entries(propsOf(node))
      /* The library adds a setter beside each writable binding (`setValue` beside `value`); it is not data. */
      .filter(([key, value]) => !(typeof value === 'function' && /^set[A-Z]/.test(key)))
      .map(([key, value]) => [key, plain(value)]),
  );
  return { ...resolved, id: node.componentId, type: node.type, instance: node.instanceId, dataPath: node.dataPath };
}

function findNode(node: ComponentNode | undefined, instance: string): ComponentNode | undefined {
  if (node === undefined) return undefined;
  if (node.instanceId === instance) return node;
  for (const value of Object.values(propsOf(node))) {
    for (const child of Array.isArray(value) ? value : [value]) {
      const found = isComponentNode(child) ? findNode(child, instance) : undefined;
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

/** Applies the messages one at a time, so a message that fails does not stop the ones after it. */
function applyMessages(processor: MessageProcessor, messages: unknown, emit: (message: A2uiRendererMessage) => void): A2uiErrorMessage[] {
  const errors: A2uiErrorMessage[] = [];
  for (const message of Array.isArray(messages) ? messages : [messages]) {
    const rejected = versionError(message);
    if (rejected !== undefined) {
      errors.push(rejected);
      emit(rejected);
      continue;
    }
    /* The library reports these errors to `onMessage` through its outbound listener as well. */
    errors.push(...processor.processMessagesWithErrors([message]).filter(isErrorMessage));
  }
  return errors;
}

/** Runs the action of a component of the resolved tree, as a click would. */
async function runAction(root: ComponentNode | undefined, surfaceId: string, componentId: string): Promise<void> {
  if (root === undefined) throw new Error(`[a2ui] No surface "${surfaceId}".`);
  const node = findNode(root, componentId);
  if (node === undefined) throw new Error(`[a2ui] No component "${componentId}" on the surface "${surfaceId}".`);
  const action = propsOf(node).action;
  if (typeof action !== 'function') throw new Error(`[a2ui] The component "${componentId}" has no action.`);
  const done: unknown = Reflect.apply(action, undefined, []);
  await done;
}

/** A set of listeners and the function that adds one and returns its removal. */
function listeners(): { readonly add: (listener: (surfaceId: string) => void) => () => void; readonly call: (surfaceId: string) => void; readonly clear: () => void } {
  const set = new Set<(surfaceId: string) => void>();
  return {
    add: (listener) => {
      set.add(listener);
      return () => set.delete(listener);
    },
    call: (surfaceId) => {
      for (const listener of set) listener(surfaceId);
    },
    clear: () => set.clear(),
  };
}

/**
 * Keeps one node resolver per surface, from its `createSurface` to its `deleteSurface`, and tells the listeners of
 * the core.
 */
function trackSurfaces(processor: MessageProcessor) {
  const resolvers = new Map<string, NodeResolver>();
  const created = listeners();
  const deleted = listeners();
  const subscriptions = [
    processor.onSurfaceCreated((surface) => {
      resolvers.set(surface.id, new NodeResolver(surface));
      created.call(surface.id);
    }),
    processor.onSurfaceDeleted((surfaceId) => {
      resolvers.get(surfaceId)?.dispose();
      resolvers.delete(surfaceId);
      deleted.call(surfaceId);
    }),
  ];
  return {
    created,
    deleted,
    rootSignal: (surfaceId: string) => resolvers.get(surfaceId)?.rootNode,
    root(surfaceId: string): ComponentNode | undefined {
      const root = resolvers.get(surfaceId)?.rootNode;
      return root === undefined ? undefined : peekValue(root);
    },
    stop() {
      for (const subscription of subscriptions) subscription.unsubscribe();
      created.clear();
      deleted.clear();
    },
  };
}

/** Creates the A2UI v1.0 core of one renderer. */
export function createA2uiCore(options: A2uiCoreOptions): A2uiCore {
  if (options.catalogs.length === 0) throw new TypeError('[a2ui] createA2uiCore needs at least one catalog.');
  const emit = (message: A2uiRendererMessage): void => options.onMessage?.(message);
  const processor = new MessageProcessor(options.catalogs.map(unwrapCatalog), undefined, {
    version: A2UI_PROTOCOL_VERSION,
    outboundListener: (message) => {
      if (isRendererMessage(message)) emit(message);
    },
    unifiedOutbound: true,
    reportErrorsOnly: true,
  });
  const surfaces = trackSurfaces(processor);
  let disposed = false;
  const assertAlive = (): void => {
    if (disposed) throw new Error('[a2ui] The core was disposed.');
  };
  const core: A2uiCore = {
    version: A2UI_PROTOCOL_VERSION,
    apply: (messages) => (assertAlive(), applyMessages(processor, messages, emit)),
    surfaceIds: () => Array.from(processor.getSurfaces().keys()),
    dataModel(surfaceId, path = '/') {
      const value: unknown = processor.getSurface(surfaceId)?.dataModel.get(path);
      return structuredClone(value);
    },
    snapshot(surfaceId) {
      const root = surfaces.root(surfaceId);
      return root === undefined ? undefined : snapshotOf(root);
    },
    triggerAction: async (surfaceId, componentId) => (assertAlive(), runAction(surfaces.root(surfaceId), surfaceId, componentId)),
    onSurfaceCreated: surfaces.created.add,
    onSurfaceDeleted: surfaces.deleted.add,
    capabilities: () => ({ [A2UI_PROTOCOL_VERSION]: { supportedCatalogIds: options.catalogs.map((catalog) => catalog.id) } }),
    dispose() {
      if (disposed) return;
      for (const surfaceId of Array.from(processor.getSurfaces().keys())) {
        processor.processMessages([{ version: A2UI_PROTOCOL_VERSION, deleteSurface: { surfaceId } }]);
      }
      surfaces.stop();
      processor.dispose();
      disposed = true;
    },
  };
  registerCoreInternals(core, { processor, surface: (surfaceId) => processor.getSurface(surfaceId), root: surfaces.rootSignal });
  return core;
}
