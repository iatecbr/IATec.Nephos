/**
 * The trust profiles of A2UI (P157, item 7; DP-S1 of DSA-216, answered by Helielton on 28/12/2026). A profile says
 * which components a surface may use, which actions reach the agent, what `openUrl` does, which URL policy applies
 * and how big a message, a surface and a stream may get. `restricted` is the default, so the most restrictive
 * configuration an application did not loosen applies.
 */

export type A2uiTrustLevel = 'trusted' | 'restricted' | 'untrusted';

export interface A2uiLimits {
  /** The size of one message, in UTF-8 bytes of its JSON. */
  readonly maxMessageBytes: number;
  /** The components one surface may hold at once. */
  readonly maxComponentsPerSurface: number;
  /** The longest chain of components from the root, the root counting as 1. */
  readonly maxDepth: number;
  /** The surfaces the core may hold at once. */
  readonly maxSurfaces: number;
  /** The messages the core applies in any span of one second. */
  readonly maxMessagesPerSecond: number;
}

export interface A2uiTrustProfile {
  readonly level: A2uiTrustLevel;
  /** The component types a surface may not use; a message that uses one is refused whole. */
  readonly blockedComponents: readonly string[];
  /** The action names that reach the agent, or `all`; any other action stays in the renderer. */
  readonly actions: 'all' | readonly string[];
  /** What the `openUrl` function does with a URL the navigation policy allows: open it, ask first, or never. */
  readonly openUrl: 'allow' | 'confirm' | 'never';
  /** The URL policy when the application gives none: permissive, or an allowlist with no host. */
  readonly urlPolicy: 'permissive' | 'allowlist';
  /** Whether a surface may ask, with `sendDataModel`, that its data model go to the agent with each message. */
  readonly sendDataModel: boolean;
  readonly limits: A2uiLimits;
}

const RESTRICTED_LIMITS: A2uiLimits = Object.freeze({
  maxMessageBytes: 256 * 1024,
  maxComponentsPerSurface: 500,
  maxDepth: 32,
  maxSurfaces: 20,
  maxMessagesPerSecond: 50,
});

/** The three profiles of DP-S1. `trusted` keeps only the limits of the library. */
export const A2UI_TRUST_PROFILES: Readonly<Record<A2uiTrustLevel, A2uiTrustProfile>> = Object.freeze({
  trusted: Object.freeze({
    level: 'trusted',
    blockedComponents: Object.freeze([]),
    actions: 'all',
    openUrl: 'allow',
    urlPolicy: 'permissive',
    sendDataModel: true,
    limits: Object.freeze({
      maxMessageBytes: Number.POSITIVE_INFINITY,
      maxComponentsPerSurface: Number.POSITIVE_INFINITY,
      maxDepth: Number.POSITIVE_INFINITY,
      maxSurfaces: Number.POSITIVE_INFINITY,
      maxMessagesPerSecond: Number.POSITIVE_INFINITY,
    }),
  }),
  restricted: Object.freeze({
    level: 'restricted',
    blockedComponents: Object.freeze([]),
    actions: 'all',
    openUrl: 'confirm',
    urlPolicy: 'allowlist',
    sendDataModel: true,
    limits: RESTRICTED_LIMITS,
  }),
  untrusted: Object.freeze({
    level: 'untrusted',
    blockedComponents: Object.freeze(['Modal']),
    actions: Object.freeze([]),
    openUrl: 'never',
    urlPolicy: 'allowlist',
    sendDataModel: false,
    limits: Object.freeze({
      maxMessageBytes: 64 * 1024,
      maxComponentsPerSurface: 200,
      maxDepth: 16,
      maxSurfaces: 5,
      maxMessagesPerSecond: 10,
    }),
  }),
});

/** A profile of a level, with what the application changes: the action names an `untrusted` surface may send, say. */
export function trustProfile(level: A2uiTrustLevel, changes: Partial<Omit<A2uiTrustProfile, 'level'>> = {}): A2uiTrustProfile {
  const base = A2UI_TRUST_PROFILES[level];
  return Object.freeze({ ...base, ...changes, level, limits: Object.freeze({ ...base.limits, ...changes.limits }) });
}
