/**
 * The limits of a trust profile (P157, item 7; DP-S1 of DSA-216), checked before the library applies a message: the
 * size of the message, the rate, the number of surfaces and of components, the depth of the tree and the blocked
 * component types. A message that breaks one is refused whole and changes nothing; the agent gets a
 * `VALIDATION_FAILED` error, the one code A2UI v1.0 defines for a message the renderer does not accept.
 */
import { buildComponentRefMap, getComponentReferences, V10_CHILD_REF_OPTIONS, type CatalogApi, type ComponentRefMap } from '@a2ui/web_core';
import type { A2uiLimits, A2uiTrustProfile } from './profiles';
import { A2UI_PROTOCOL_VERSION, type A2uiErrorMessage } from './types';

type Definition = Record<string, unknown>;

interface TrackedSurface {
  readonly catalogId: string;
  readonly components: Map<string, Definition>;
}

export interface Guard {
  /** The error for a message the profile refuses, or `undefined`. */
  check(message: Record<string, unknown>): A2uiErrorMessage | undefined;
  /** Records a message the library applied, so the next checks see its components. */
  commit(message: Record<string, unknown>): void;
}

const ONE_SECOND = 1000;

function refuse(surfaceId: string, path: string, message: string): A2uiErrorMessage {
  return { version: A2UI_PROTOCOL_VERSION, error: { code: 'VALIDATION_FAILED', surfaceId, path, message } };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function record(value: unknown): Record<string, unknown> | undefined {
  return isRecord(value) ? value : undefined;
}

/** The operation of a message, its body and its surface. */
function operationOf(message: Record<string, unknown>) {
  for (const name of ['createSurface', 'updateComponents', 'updateDataModel', 'deleteSurface'] as const) {
    const body = record(message[name]);
    if (body !== undefined) return { name, body, surfaceId: typeof body.surfaceId === 'string' ? body.surfaceId : '' };
  }
  return undefined;
}

function definitionsOf(body: Record<string, unknown>): Definition[] {
  if (!Array.isArray(body.components)) return [];
  return body.components.map(record).filter((item): item is Definition => item !== undefined);
}

function childrenOf(definition: Definition | undefined, catalog: ComponentRefMap): string[] {
  if (definition === undefined) return [];
  try {
    return Array.from(getComponentReferences(definition, catalog), ([id]) => id);
  } catch {
    return [];
  }
}

/**
 * What is wrong with the tree from `root`: a cycle of references, or a chain longer than `max`. Iterative, so a
 * chain of any length cannot overflow the stack. A cycle is refused under every profile: the renderer would
 * otherwise draw an endless tree.
 */
function treeProblem(components: ReadonlyMap<string, Definition>, catalog: ComponentRefMap, max: number): 'cycle' | 'deep' | undefined {
  if (!components.has('root')) return undefined;
  const below = new Map<string, number>();
  const onPath = new Set(['root']);
  const stack = [{ id: 'root', next: 0, children: childrenOf(components.get('root'), catalog) }];
  for (let top = stack.at(-1); top !== undefined; top = stack.at(-1)) {
    const child = top.children[top.next];
    top.next += 1;
    if (child !== undefined) {
      if (onPath.has(child)) return 'cycle';
      if (below.has(child) || !components.has(child)) continue;
      if (stack.length + 1 > max) return 'deep';
      onPath.add(child);
      stack.push({ id: child, next: 0, children: childrenOf(components.get(child), catalog) });
      continue;
    }
    stack.pop();
    onPath.delete(top.id);
    below.set(top.id, 1 + Math.max(0, ...top.children.map((id) => below.get(id) ?? 0)));
  }
  return (below.get('root') ?? 0) > max ? 'deep' : undefined;
}

/** The rate and the size of a message. */
function createVolume(limits: A2uiLimits, now: () => number) {
  const times: number[] = [];
  const encoder = new TextEncoder();
  return (message: Record<string, unknown>, surfaceId: string): A2uiErrorMessage | undefined => {
    const at = now();
    while (times.length > 0 && at - (times[0] ?? at) >= ONE_SECOND) times.shift();
    if (times.length >= limits.maxMessagesPerSecond) return refuse(surfaceId, '/', `More than ${limits.maxMessagesPerSecond} messages in one second.`);
    times.push(at);
    let json: string;
    try {
      json = JSON.stringify(message);
    } catch {
      return refuse(surfaceId, '/', 'The message is not JSON.');
    }
    if (encoder.encode(json).length > limits.maxMessageBytes) {
      return refuse(surfaceId, '/', `The message is larger than ${limits.maxMessageBytes} bytes.`);
    }
    return undefined;
  };
}

/** The components of a `createSurface` or an `updateComponents`: the blocked types, the count and the tree. */
function checkComponents(
  profile: A2uiTrustProfile,
  refMaps: ReadonlyMap<string, ComponentRefMap>,
  tracked: TrackedSurface | undefined,
  operation: { readonly name: string; readonly body: Record<string, unknown>; readonly surfaceId: string },
): A2uiErrorMessage | undefined {
  const { limits } = profile;
  const { name, body, surfaceId } = operation;
  const definitions = definitionsOf(body);
  const blockedAt = definitions.findIndex((definition) => profile.blockedComponents.includes(String(definition.component)));
  if (blockedAt !== -1) return refuse(surfaceId, `/${name}/components/${blockedAt}/component`, `The component "${String(definitions[blockedAt]?.component)}" is not allowed.`);
  const catalogId = name === 'createSurface' ? String(body.catalogId) : tracked?.catalogId;
  const merged = new Map(name === 'createSurface' ? [] : tracked?.components);
  for (const definition of definitions) if (typeof definition.id === 'string') merged.set(definition.id, definition);
  if (merged.size > limits.maxComponentsPerSurface) return refuse(surfaceId, `/${name}/components`, `A surface holds at most ${limits.maxComponentsPerSurface} components.`);
  const catalog = catalogId === undefined ? undefined : refMaps.get(catalogId);
  const problem = catalog === undefined ? undefined : treeProblem(merged, catalog, limits.maxDepth);
  if (problem === 'cycle') return refuse(surfaceId, `/${name}/components`, 'The components of the surface refer to each other in a cycle.');
  if (problem === 'deep') return refuse(surfaceId, `/${name}/components`, `The tree of the surface is deeper than ${limits.maxDepth}.`);
  return undefined;
}

export function createGuard(profile: A2uiTrustProfile, catalogs: ReadonlyMap<string, CatalogApi>, now: () => number): Guard {
  const refMaps = new Map(Array.from(catalogs, ([id, catalog]) => [id, buildComponentRefMap(catalog, V10_CHILD_REF_OPTIONS)]));
  const surfaces = new Map<string, TrackedSurface>();
  const volume = createVolume(profile.limits, now);
  return {
    check(message) {
      const operation = operationOf(message);
      const surfaceId = operation?.surfaceId ?? '';
      const first = volume(message, surfaceId);
      if (first !== undefined || operation === undefined) return first;
      if (operation.name === 'createSurface' && !surfaces.has(surfaceId) && surfaces.size >= profile.limits.maxSurfaces) {
        return refuse(surfaceId, '/createSurface', `At most ${profile.limits.maxSurfaces} surfaces at once.`);
      }
      if (operation.name !== 'createSurface' && operation.name !== 'updateComponents') return undefined;
      return checkComponents(profile, refMaps, surfaces.get(surfaceId), operation);
    },
    commit(message) {
      const operation = operationOf(message);
      if (operation === undefined) return;
      const { name, body, surfaceId } = operation;
      if (name === 'deleteSurface') surfaces.delete(surfaceId);
      if (name === 'createSurface') surfaces.set(surfaceId, { catalogId: String(body.catalogId), components: new Map() });
      const tracked = surfaces.get(surfaceId);
      if (tracked === undefined || (name !== 'createSurface' && name !== 'updateComponents')) return;
      for (const definition of definitionsOf(body)) if (typeof definition.id === 'string') tracked.components.set(definition.id, definition);
    },
  };
}
