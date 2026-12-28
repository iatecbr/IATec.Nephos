/**
 * The public types of the A2UI core (P157, item 4). They name what the protocol carries, not the types of
 * `@a2ui/web_core`, so a change of library does not change them.
 */

/** The one protocol version Nephos accepts (P157, item 3). */
export const A2UI_PROTOCOL_VERSION = '1.0';
export type A2uiProtocolVersion = typeof A2UI_PROTOCOL_VERSION;

/**
 * A catalog the core can apply messages against. It is built by the catalog layer (`src/a2ui/catalog/`), which
 * knows the components and the functions; the core only reads its id.
 */
export interface A2uiCatalog {
  /** The `catalogId` an agent names in `createSurface`. */
  readonly id: string;
}

/** The error codes of the renderer to agent `error` message (A2UI v1.0, "Renderer to agent messages"). */
export type A2uiErrorCode = 'VALIDATION_FAILED' | 'CATALOG_NOT_FOUND' | 'INTEGRITY_ERROR' | (string & {});

/** A renderer to agent `error` message. */
export interface A2uiErrorMessage {
  readonly version: A2uiProtocolVersion;
  readonly error: {
    readonly code: A2uiErrorCode;
    readonly message: string;
    /** The surface the failed message named, or `''` when it named none. */
    readonly surfaceId?: string;
    /** The JSON Pointer, inside the failed message, of what failed. */
    readonly path?: string;
    readonly [key: string]: unknown;
  };
}

/** A renderer to agent `action` message: a person triggered an action of a component. */
export interface A2uiActionMessage {
  readonly version: A2uiProtocolVersion;
  readonly action: {
    readonly name: string;
    readonly surfaceId: string;
    readonly sourceComponentId: string;
    readonly timestamp: string;
    /** The context of the action, with its bindings resolved against the data model. */
    readonly context: Readonly<Record<string, unknown>>;
    readonly [key: string]: unknown;
  };
}

/**
 * Any message the renderer sends to the agent: `action`, `error`, and the function messages (`callAgentFunction`,
 * `rendererFunctionResponse`), whose wiring is DSA-215.
 */
export type A2uiRendererMessage =
  | A2uiActionMessage
  | A2uiErrorMessage
  | { readonly version: A2uiProtocolVersion; readonly [kind: string]: unknown };

/** A component of a surface as the core resolved it: its bindings read from the data model, its children resolved. */
export interface A2uiNodeSnapshot {
  readonly id: string;
  readonly type: string;
  /** Every other key is a resolved property; an action is the string `<Action>`. */
  readonly [property: string]: unknown;
}

/** What the renderer declares to the agent: the protocol versions and the catalogs it accepts. */
export type A2uiCapabilities = Readonly<Record<A2uiProtocolVersion, { readonly supportedCatalogIds: readonly string[] }>>;

export interface A2uiCoreOptions {
  /** The catalogs a `createSurface` may name. At least one. */
  readonly catalogs: readonly A2uiCatalog[];
  /**
   * Receives every renderer to agent message, in the order they happen: the errors of `apply` and the actions
   * a person triggers. The transport (DSA-209) sends them to the agent.
   */
  readonly onMessage?: (message: A2uiRendererMessage) => void;
}

/** The A2UI v1.0 protocol for one renderer: the surfaces, their data models and the messages that change them. */
export interface A2uiCore {
  readonly version: A2uiProtocolVersion;
  /**
   * Applies agent to renderer messages, in order: `createSurface`, `updateComponents`, `updateDataModel` and
   * `deleteSurface`. A message that fails, because it is malformed, names another protocol version, names a
   * surface that does not exist or an unknown catalog, changes nothing and becomes an error; the messages after
   * it are still applied. Returns the errors, which also reach `onMessage`.
   */
  apply(messages: unknown): readonly A2uiErrorMessage[];
  /** The ids of the surfaces that exist, in the order they were created. */
  surfaceIds(): readonly string[];
  /** A copy of the data model of a surface, or of the value at a JSON Pointer in it; `undefined` for no surface. */
  dataModel(surfaceId: string, path?: string): unknown;
  /** The resolved component tree of a surface, from its `root`; `undefined` for no surface or no root yet. */
  snapshot(surfaceId: string): A2uiNodeSnapshot | undefined;
  /**
   * Triggers the action of a component, as a click would, and resolves once the action message reached
   * `onMessage`. A component inside a template is named by its instance, as `snapshot` shows it.
   * Rejects when the surface, the component or its action does not exist.
   */
  triggerAction(surfaceId: string, componentId: string): Promise<void>;
  /** Called with the id of each surface a `createSurface` adds. Returns the function that stops it. */
  onSurfaceCreated(listener: (surfaceId: string) => void): () => void;
  /** Called with the id of each surface a `deleteSurface` removes. Returns the function that stops it. */
  onSurfaceDeleted(listener: (surfaceId: string) => void): () => void;
  /** What this renderer declares to the agent. */
  capabilities(): A2uiCapabilities;
  /** Deletes every surface and stops every listener. The core cannot be used after. */
  dispose(): void;
}
