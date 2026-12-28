/**
 * What the core hands to the other layers of `src/a2ui/` and nothing else: the library objects behind a catalog
 * and a core. It is not exported by `@iatec/nephos/a2ui` (P157, item 1: the library stays behind the interfaces
 * of the repository), so only the catalog layer and the host import it.
 */
import type { CatalogApi, ComponentNode, MessageProcessor, Signal, SurfaceModel } from '@a2ui/web_core';
import type { A2uiCatalog, A2uiCore } from './types';

const catalogs = new WeakMap<A2uiCatalog, CatalogApi>();

/** Wraps a catalog of `@a2ui/web_core` as an `A2uiCatalog`. The catalog layer builds it; the core reads it back. */
export function wrapCatalog(catalog: CatalogApi): A2uiCatalog {
  const wrapped: A2uiCatalog = Object.freeze({ id: catalog.id });
  catalogs.set(wrapped, catalog);
  return wrapped;
}

/** The library catalog of an `A2uiCatalog`; throws for an object `wrapCatalog` did not make. */
export function unwrapCatalog(catalog: A2uiCatalog): CatalogApi {
  const inner = catalogs.get(catalog);
  if (inner === undefined) {
    throw new TypeError(`[a2ui] The catalog "${catalog.id}" was not made by the catalog layer.`);
  }
  return inner;
}

/** What a renderer needs from a core to draw a surface. */
export interface CoreInternals {
  readonly processor: MessageProcessor;
  /** The library model of a surface, or `undefined`. */
  surface(surfaceId: string): SurfaceModel | undefined;
  /** The root node of a surface, a signal that changes when the root does; `undefined` for no surface. */
  root(surfaceId: string): Signal<ComponentNode | undefined> | undefined;
}

const cores = new WeakMap<A2uiCore, CoreInternals>();

export function registerCoreInternals(core: A2uiCore, internals: CoreInternals): void {
  cores.set(core, internals);
}

/** The internals of a core `createA2uiCore` made; throws for any other object. */
export function coreInternals(core: A2uiCore): CoreInternals {
  const internals = cores.get(core);
  if (internals === undefined) {
    throw new TypeError('[a2ui] The core was not made by createA2uiCore.');
  }
  return internals;
}
