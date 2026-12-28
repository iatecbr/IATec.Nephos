/**
 * The A2UI v1.0 core (P157, items 1 and 4; DSA-208): the official `@a2ui/web_core` applies the messages and keeps
 * the surfaces, their data models and the resolved component trees; this file puts it behind the interface of
 * `types.ts`. It imports only the root of the library, which has no Lit and no DOM.
 */
import { isComponentNode, MessageProcessor, NodeResolver, peekValue, ResolvedBinding, type ComponentNode } from '@a2ui/web_core';
import { createGuard, type Guard } from './guard';
import { registerCoreInternals, unwrapCatalog } from './internal';
import { withNavigation } from './navigation';
import { A2UI_TRUST_PROFILES, type A2uiTrustProfile } from './profiles';
import { redact, REDACTED, sensitiveValues } from './sensitive';
import { createAllowlistUrlPolicy, createPermissiveUrlPolicy, type A2uiUrlPolicy } from './url-policy';
import {
  A2UI_PROTOCOL_VERSION,
  type A2uiCore,
  type A2uiCoreOptions,
  type A2uiErrorMessage,
  type A2uiNodeSnapshot,
  type A2uiRendererDataModel,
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

/** The body of an `action` message, or `undefined` for any other message. */
function actionOf(value: unknown): Record<string, unknown> | undefined {
  if (!isRecord(value)) return undefined;
  return isRecord(value.action) ? value.action : undefined;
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

/**
 * Applies the messages one at a time, so a message that fails does not stop the ones after it. The guard of the
 * profile sees each message first; the library applies what it lets through.
 */
function applyMessages(processor: MessageProcessor, guard: Guard, messages: unknown, emit: (message: A2uiRendererMessage) => void): A2uiErrorMessage[] {
  const errors: A2uiErrorMessage[] = [];
  for (const message of Array.isArray(messages) ? messages : [messages]) {
    const rejected = versionError(message) ?? (isRecord(message) ? guard.check(message) : undefined);
    if (rejected !== undefined) {
      errors.push(rejected);
      emit(rejected);
      continue;
    }
    /* The library reports these errors to `onMessage` through its outbound listener as well. */
    const failed = processor.processMessagesWithErrors([message]).filter(isErrorMessage);
    if (failed.length === 0 && isRecord(message)) guard.commit(message);
    errors.push(...failed);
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

const NO_SECRETS = (): Set<string> => new Set();

function profileOf(options: A2uiCoreOptions): A2uiTrustProfile {
  const profile = options.profile ?? 'restricted';
  return typeof profile === 'string' ? A2UI_TRUST_PROFILES[profile] : profile;
}

/** The library objects of a core under its profile: the catalogs with their `openUrl` guarded, and the processor. */
function setUp(options: A2uiCoreOptions, profile: A2uiTrustProfile, policy: A2uiUrlPolicy, outbound: (message: unknown) => void) {
  const warn = options.onWarning ?? (() => undefined);
  const catalogs = options.catalogs.map((catalog) =>
    withNavigation(unwrapCatalog(catalog), { profile, policy, confirm: options.confirmNavigation, open: options.openUrl, warn }),
  );
  const processor = new MessageProcessor(catalogs, undefined, {
    version: A2UI_PROTOCOL_VERSION,
    outboundListener: outbound,
    unifiedOutbound: true,
    reportErrorsOnly: true,
  });
  const guard = createGuard(profile, new Map(catalogs.map((catalog) => [catalog.id, catalog])), options.clock ?? Date.now);
  return { processor, guard, warn };
}

/** Creates the A2UI v1.0 core of one renderer. */
export function createA2uiCore(options: A2uiCoreOptions): A2uiCore {
  if (options.catalogs.length === 0) throw new TypeError('[a2ui] createA2uiCore needs at least one catalog.');
  const profile = profileOf(options);
  const urlPolicy = options.urlPolicy ?? (profile.urlPolicy === 'permissive' ? createPermissiveUrlPolicy() : createAllowlistUrlPolicy());
  /* Late-bound: the secrets are read from the surfaces, which exist only once the processor does. */
  let secrets = NO_SECRETS;
  const emit = (message: A2uiRendererMessage): void => {
    const out = redact(message, secrets());
    if (isRendererMessage(out)) options.onMessage?.(out);
  };
  const outbound = (message: unknown): void => {
    if (!isRendererMessage(message)) return;
    const action = actionOf(message);
    if (action !== undefined && profile.actions !== 'all' && !profile.actions.includes(String(action.name))) {
      warn({ code: 'ACTION_BLOCKED', message: `The action "${String(action.name)}" stays in the renderer under the profile ${profile.level}.`, surfaceId: String(action.surfaceId) });
      return;
    }
    emit(message);
  };
  const { processor, guard, warn } = setUp(options, profile, urlPolicy, outbound);
  const surfaces = trackSurfaces(processor);
  const listed = (surfaceId: string): unknown[] =>
    (options.sensitivePaths ?? []).map((path): unknown => processor.getSurface(surfaceId)?.dataModel.get(path));
  const surfaceSecrets = (surfaceId: string): Set<string> => {
    const root = surfaces.root(surfaceId);
    return sensitiveValues(root === undefined ? undefined : snapshotOf(root), listed(surfaceId));
  };
  secrets = () => {
    const all = new Set<string>();
    for (const surfaceId of processor.getSurfaces().keys()) for (const secret of surfaceSecrets(surfaceId)) all.add(secret);
    return all;
  };
  const core = buildCore({ options, processor, guard, surfaces, profile, urlPolicy, emit, secrets: () => secrets() });
  registerCoreInternals(core, { processor, surface: (surfaceId) => processor.getSurface(surfaceId), root: surfaces.rootSignal });
  return core;
}

interface CoreParts {
  readonly options: A2uiCoreOptions;
  readonly processor: MessageProcessor;
  readonly guard: Guard;
  readonly surfaces: ReturnType<typeof trackSurfaces>;
  readonly profile: A2uiTrustProfile;
  readonly urlPolicy: A2uiUrlPolicy;
  readonly emit: (message: A2uiRendererMessage) => void;
  readonly secrets: () => Set<string>;
}

/** The data models of `sendDataModel`, with the listed paths and every secret redacted. */
function dataModelsToSend(parts: CoreParts): A2uiRendererDataModel | undefined {
  if (!parts.profile.sendDataModel) return undefined;
  const models: unknown = parts.processor.getRendererDataModel(A2UI_PROTOCOL_VERSION);
  if (!isRecord(models) || !isRecord(models.surfaces)) return undefined;
  const surfaces = Object.fromEntries(
    Object.entries(models.surfaces).map(([surfaceId, model]) => {
      const copy: unknown = structuredClone(model);
      for (const path of parts.options.sensitivePaths ?? []) {
        const segments = path.split('/').slice(1);
        const last = segments.pop();
        const parent = segments.reduce<unknown>((at, key) => (isRecord(at) ? at[key] : undefined), copy);
        if (isRecord(parent) && last !== undefined && last in parent) parent[last] = REDACTED;
      }
      return [surfaceId, copy];
    }),
  );
  const redacted = redact(surfaces, parts.secrets());
  return isRecord(redacted) ? { version: A2UI_PROTOCOL_VERSION, surfaces: redacted } : undefined;
}

function buildCore(parts: CoreParts): A2uiCore {
  const { options, processor, guard, surfaces, emit } = parts;
  let disposed = false;
  const assertAlive = (): void => {
    if (disposed) throw new Error('[a2ui] The core was disposed.');
  };
  return {
    version: A2UI_PROTOCOL_VERSION,
    profile: parts.profile,
    urlPolicy: parts.urlPolicy,
    apply: (messages) => (assertAlive(), applyMessages(processor, guard, messages, emit)),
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
    rendererDataModel: () => dataModelsToSend(parts),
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
}
