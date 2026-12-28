/**
 * `@iatec/nephos/a2ui` (P157, item 4): the A2UI v1.0 feature of Nephos. Today it is the core (DSA-208) and the
 * contract of the transports (DSA-209), whose implementations are `@iatec/nephos/a2ui/transports/memory`,
 * `@iatec/nephos/a2ui/transports/mock`, `@iatec/nephos/a2ui/transports/fetch-jsonl`, `@iatec/nephos/a2ui/transports/sse` and
 * `@iatec/nephos/a2ui/transports/websocket`; the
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
  type A2uiLocalWarning,
  type A2uiRendererDataModel,
  type A2uiErrorCode,
  type A2uiErrorMessage,
  type A2uiNodeSnapshot,
  type A2uiProtocolVersion,
  type A2uiRendererMessage,
} from './core/index';
export {
  A2uiTransportError,
  type A2uiConnectOptions,
  type A2uiTransport,
  type A2uiTransportEvent,
  type A2uiTransportFailure,
  type A2uiTransportMetadata,
} from './transports/types';
export {
  A2uiUrlPolicyError,
  createAllowlistUrlPolicy,
  createPermissiveUrlPolicy,
  redactUrl,
  validateHostEntry,
  type A2uiAllowlistOptions,
  type A2uiUrlBaselineOptions,
  type A2uiUrlContext,
  type A2uiUrlPolicy,
} from './core/url-policy';
export {
  A2UI_TRUST_PROFILES,
  trustProfile,
  type A2uiLimits,
  type A2uiTrustLevel,
  type A2uiTrustProfile,
} from './core/profiles';
