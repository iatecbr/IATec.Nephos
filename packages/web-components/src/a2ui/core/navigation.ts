/**
 * The `openUrl` function of a catalog under the profile and the URL policy (P157, item 7; DP-S1 of DSA-216; "How
 * SDKs apply the policy", item 5, of the URL proposal). The URL is checked in the `navigation` context; a blocked
 * URL never reaches the handler and becomes a local `URL_BLOCKED` warning, which carries only the redacted URL and
 * never goes to the agent. Then the profile opens it, asks the application first, or never opens it.
 */
import type { CatalogApi, FunctionApi, FunctionImplementation } from '@a2ui/web_core';
import type { A2uiTrustProfile } from './profiles';
import type { A2uiLocalWarning } from './types';
import { redactUrl, type A2uiUrlPolicy } from './url-policy';

export interface NavigationOptions {
  readonly profile: A2uiTrustProfile;
  readonly policy: A2uiUrlPolicy;
  /** Asked before a URL opens under `confirm`; no answer, or `false`, keeps it closed. */
  readonly confirm: ((url: string) => Promise<boolean> | boolean) | undefined;
  /** Opens an allowed URL; the function of the library (a new tab) when the application gives none. */
  readonly open: ((url: string) => void) | undefined;
  readonly warn: (warning: A2uiLocalWarning) => void;
}

function isImplementation(api: FunctionApi): api is FunctionImplementation {
  return 'execute' in api && typeof api.execute === 'function';
}

function guarded(original: FunctionImplementation, options: NavigationOptions): FunctionImplementation {
  const execute: FunctionImplementation['execute'] = (args, context, abortSignal) => {
    const raw = args.url;
    const url = options.policy.check(raw, 'navigation');
    if (url === undefined) {
      options.warn({ code: 'URL_BLOCKED', message: `openUrl: the URL ${redactUrl(typeof raw === 'string' ? raw : '')} is not allowed.` });
      return undefined;
    }
    if (options.profile.openUrl === 'never') {
      options.warn({ code: 'URL_BLOCKED', message: `openUrl: the profile ${options.profile.level} opens no URL (${redactUrl(url)}).` });
      return undefined;
    }
    const open = (): unknown => (options.open === undefined ? original.execute({ ...args, url }, context, abortSignal) : options.open(url));
    if (options.profile.openUrl === 'allow') return open();
    return (async () => {
      const accepted = (await options.confirm?.(url)) === true;
      if (accepted) open();
      else options.warn({ code: 'URL_BLOCKED', message: `openUrl: ${redactUrl(url)} was not confirmed.` });
    })();
  };
  return { ...original, execute };
}

/** The catalog with its `openUrl`, if it has one, under the profile; the same catalog otherwise. */
export function withNavigation(catalog: CatalogApi, options: NavigationOptions): CatalogApi {
  const original = catalog.functions.get('openUrl');
  if (original === undefined || !isImplementation(original)) return catalog;
  const functions: FunctionApi[] = Array.from(catalog.functions.values(), (item) => (item === original ? guarded(original, options) : item));
  return catalog.copyWith({ functions });
}
