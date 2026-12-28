/**
 * `@iatec/nephos/a2ui` (P157, item 4): the A2UI v1.0 feature of Nephos. Today it is the core (DSA-208); the
 * catalog of Nephos (DSA-210 to DSA-213) and the host `nph-a2ui-surface` (DSA-214) join it in their tasks.
 */
export {
  A2UI_PROTOCOL_VERSION,
  createA2uiCore,
  type A2uiActionMessage,
  type A2uiCapabilities,
  type A2uiCatalog,
  type A2uiCore,
  type A2uiCoreOptions,
  type A2uiErrorCode,
  type A2uiErrorMessage,
  type A2uiNodeSnapshot,
  type A2uiProtocolVersion,
  type A2uiRendererMessage,
} from './core/index';
