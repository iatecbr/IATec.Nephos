/**
 * The URL security policy of A2UI (P157, item 7; DSA-216), as `specification/proposals/url_security_policy.md` of the
 * A2UI repository defines it: a baseline every policy runs, the permissive and the allowlist policies, the rewrite
 * hook, and the redacted form a report may carry. `@a2ui/web_core` 0.19.1 marks the URL properties and does not
 * enforce the marks (issue #4045), so the repository applies the policy. Pure functions: no DOM, no library.
 */

export type A2uiUrlContext = 'media' | 'navigation' | 'embed';

export interface A2uiUrlBaselineOptions {
  /** Extra `data:` media types allowed in `media`, such as `image/svg+xml`. */
  readonly allowedMediaDataTypes?: readonly string[];
  /** The contexts that accept relative URLs besides `media`; `embed` never does. */
  readonly allowRelative?: readonly ('media' | 'navigation')[];
}

export interface A2uiAllowlistOptions extends A2uiUrlBaselineOptions {
  /** The hosts of each context; an omitted context allows no host. */
  readonly media?: readonly string[];
  readonly navigation?: readonly string[];
  readonly embed?: readonly string[];
  /** The contexts that accept `http:` as well as `https:`. */
  readonly allowHttp?: readonly A2uiUrlContext[];
  /** Changes an allowed URL, such as a proxy for media; `null`, `undefined` or a throw blocks it. */
  readonly rewrite?: Partial<Record<A2uiUrlContext, (url: string) => string | null | undefined>>;
}

export interface A2uiUrlPolicy {
  /** The URL as it may be used in `context`, or `undefined` when the policy blocks it. */
  check(url: unknown, context: A2uiUrlContext): string | undefined;
}

export class A2uiUrlPolicyError extends Error {
  override readonly name = 'A2uiUrlPolicyError';
}

const UNSAFE = /[\p{Cc}\p{White_Space}\p{Cf}\\]/u;
const SCHEME = /^([A-Za-z][A-Za-z0-9+.-]*):/;
const FORBIDDEN_HOST = /[\s#%/:<>?@[\\\]^|]/;
const NUMERIC_LABEL = /^(?:[0-9]+|0[xX]|0[xX][0-9a-fA-F]+)$/;
const TOKEN = "[!$%&'*+\\-.^_`|~0-9A-Za-z]+";
const MEDIA_TYPE = new RegExp(`^${TOKEN}/${TOKEN}$`);
const DEFAULT_PORT: Readonly<Record<string, string>> = { http: '80', https: '443' };
const KNOWN_SCHEMES = new Set(['javascript', 'vbscript', 'file', 'blob', 'ftp', 'mailto', 'tel']);

/** A dotted-decimal IPv4 address: four parts from 0 to 255, no leading zeros. */
function isIpv4(host: string): boolean {
  const parts = host.split('.');
  return parts.length === 4 && parts.every((part) => /^(?:0|[1-9][0-9]{0,2})$/.test(part) && Number(part) <= 255);
}

/** The compressed, WHATWG form of an IPv6 literal written in brackets, or `undefined` when it is not one. */
function ipv6(literal: string): string | undefined {
  if (!/^\[[0-9A-Fa-f:.]+\]$/.test(literal)) return undefined;
  try {
    const host = new URL(`http://${literal}/`).hostname;
    return host.startsWith('[') ? host : undefined;
  } catch {
    return undefined;
  }
}

function percentDecode(text: string): string | undefined {
  if (/%(?![0-9A-Fa-f]{2})/.test(text)) return undefined;
  try {
    return decodeURIComponent(text);
  } catch {
    return undefined;
  }
}

/** A hostname as the policy compares it (decoded, lowercase, one trailing dot dropped), or `undefined` when the baseline blocks it. */
function hostname(raw: string): string | undefined {
  const decoded = percentDecode(raw);
  if (decoded === undefined || /[^\x20-\x7e]/.test(decoded) || FORBIDDEN_HOST.test(decoded)) return undefined;
  const host = (decoded.endsWith('.') ? decoded.slice(0, -1) : decoded).toLowerCase();
  if (host === '') return undefined;
  const labels = host.split('.');
  if (labels.some((label) => label === '')) return undefined;
  if (NUMERIC_LABEL.test(labels.at(-1) ?? '') && !isIpv4(host)) return undefined;
  return host;
}

function validPort(port: string): boolean {
  return /^(?:0|[1-9][0-9]{0,4})$/.test(port) && Number(port) <= 65535;
}

interface Authority {
  /** The host as the policy compares it. */
  readonly host: string;
  /** The port as written, or `undefined` when none is. */
  readonly port: string | undefined;
}

/** Splits `host[:port]` and checks both against the baseline. */
function hostAndPort(text: string): Authority | undefined {
  let rawHost = text;
  let port: string | undefined;
  if (text.startsWith('[')) {
    const close = text.indexOf(']');
    if (close === -1) return undefined;
    rawHost = text.slice(0, close + 1);
    const rest = text.slice(close + 1);
    if (rest !== '') {
      if (!rest.startsWith(':')) return undefined;
      port = rest.slice(1);
    }
  } else {
    const colon = text.indexOf(':');
    if (colon !== -1) {
      rawHost = text.slice(0, colon);
      port = text.slice(colon + 1);
    }
  }
  if (port !== undefined && !validPort(port)) return undefined;
  const host = rawHost.startsWith('[') ? ipv6(rawHost) : hostname(rawHost);
  return host === undefined ? undefined : { host, port };
}

/** The authority of an `http(s)` URL, or `undefined` when the baseline blocks it. */
function httpAuthority(url: string, scheme: string): Authority | undefined {
  const rest = url.slice(scheme.length + 1);
  if (!rest.startsWith('//')) return undefined;
  const authority = rest.slice(2).split(/[/?#]/, 1)[0] ?? '';
  if (authority === '' || authority.includes('@')) return undefined;
  return hostAndPort(authority);
}

/** The lowercase media type of a well-formed `data:` URL, or `undefined`. */
function dataMediaType(url: string): string | undefined {
  const body = url.slice('data:'.length);
  const comma = body.indexOf(',');
  const hash = body.indexOf('#');
  if (comma === -1 || (hash !== -1 && hash < comma)) return undefined;
  const type = body.slice(0, body.search(/[;,]/)).toLowerCase();
  return MEDIA_TYPE.test(type) && !type.includes('#') ? type : undefined;
}

function isPassiveMedia(type: string, extra: ReadonlySet<string>): boolean {
  if (extra.has(type)) return true;
  return /^(?:image|audio|video)\//.test(type) && type !== 'image/svg+xml';
}

interface Baseline {
  readonly extraMedia: ReadonlySet<string>;
  readonly relative: ReadonlySet<string>;
}

function baselineOf(options: A2uiUrlBaselineOptions): Baseline {
  const extra = (options.allowedMediaDataTypes ?? []).map((type) => {
    const lower = type.toLowerCase();
    if (!MEDIA_TYPE.test(lower) || lower.includes('#')) throw new A2uiUrlPolicyError(`"${type}" is not a media type.`);
    return lower;
  });
  const relative = options.allowRelative ?? [];
  if ((relative as readonly string[]).includes('embed')) throw new A2uiUrlPolicyError('An embed URL is never relative.');
  return { extraMedia: new Set(extra), relative: new Set(relative) };
}

/** Whether the baseline allows `url` in `context`. */
function baselineAllows(url: string, context: A2uiUrlContext, baseline: Baseline): boolean {
  if (url === '' || UNSAFE.test(url) || url.startsWith('//')) return false;
  const scheme = SCHEME.exec(url)?.[1]?.toLowerCase();
  if (scheme === undefined) return context === 'media' || (context === 'navigation' && baseline.relative.has('navigation'));
  if (scheme === 'http' || scheme === 'https') return httpAuthority(url, scheme) !== undefined;
  if (scheme === 'data') {
    const type = dataMediaType(url);
    return context === 'media' && type !== undefined && isPassiveMedia(type, baseline.extraMedia);
  }
  return context === 'navigation' && (scheme === 'mailto' || scheme === 'tel');
}

/** The permissive policy: every URL the baseline allows. */
export function createPermissiveUrlPolicy(options: A2uiUrlBaselineOptions = {}): A2uiUrlPolicy {
  const baseline = baselineOf(options);
  return {
    check: (url, context) => (typeof url === 'string' && baselineAllows(url, context, baseline) ? url : undefined),
  };
}

interface HostEntry {
  readonly kind: 'host' | 'wildcard';
  /** The host, or the suffix of a wildcard, as the policy compares it. */
  readonly host: string;
  readonly port: string | undefined;
}

/** Parses one entry of a host list; throws for an entry that can never match a URL the baseline allows. */
function parseEntry(entry: string): HostEntry {
  const invalid = new A2uiUrlPolicyError(`"${entry}" is not a host entry.`);
  if (entry === '' || /[^\x21-\x7e]|[/@%]/.test(entry) || entry.startsWith('.')) throw invalid;
  const wildcard = entry.startsWith('*.');
  const text = wildcard ? entry.slice(2) : entry;
  if (text.includes('*')) throw invalid;
  const parsed = hostAndPort(text);
  const raw = text.startsWith('[') ? text.slice(0, text.indexOf(']') + 1) : text.split(':', 1)[0] ?? '';
  if (parsed === undefined || raw.endsWith('.')) throw invalid;
  if (wildcard) {
    const labels = parsed.host.split('.');
    if (parsed.host.startsWith('[') || labels.length < 2 || NUMERIC_LABEL.test(labels.at(-1) ?? '')) throw invalid;
  }
  return { kind: wildcard ? 'wildcard' : 'host', host: parsed.host, port: parsed.port };
}

function matches(entry: HostEntry, url: Authority, scheme: string): boolean {
  if (entry.port !== undefined && entry.port !== (url.port ?? DEFAULT_PORT[scheme])) return false;
  return entry.kind === 'host' ? entry.host === url.host : url.host.endsWith(`.${entry.host}`);
}

/** Validates the entries of a host list, as `createAllowlistUrlPolicy` does; throws for an invalid one. */
export function validateHostEntry(entry: string): void {
  parseEntry(entry);
}

/** The allowlist policy: HTTPS only, one host list per context, fail-closed for an omitted context. */
export function createAllowlistUrlPolicy(options: A2uiAllowlistOptions = {}): A2uiUrlPolicy {
  const baseline = baselineOf(options);
  const lists: Record<A2uiUrlContext, HostEntry[]> = {
    media: (options.media ?? []).map(parseEntry),
    navigation: (options.navigation ?? []).map(parseEntry),
    embed: (options.embed ?? []).map(parseEntry),
  };
  const allowHttp = new Set(options.allowHttp ?? []);
  const hostAllows = (url: string, context: A2uiUrlContext): boolean => {
    const scheme = SCHEME.exec(url)?.[1]?.toLowerCase();
    if (scheme === undefined) return baseline.relative.has(context);
    if (scheme !== 'http' && scheme !== 'https') return true;
    if (scheme === 'http' && !allowHttp.has(context)) return false;
    const authority = httpAuthority(url, scheme);
    return authority !== undefined && lists[context].some((entry) => matches(entry, authority, scheme));
  };
  const rewrite = (url: string, context: A2uiUrlContext): string | undefined => {
    const hook = options.rewrite?.[context];
    if (hook === undefined) return url;
    try {
      const out: unknown = hook(url);
      return typeof out === 'string' ? out : undefined;
    } catch {
      return undefined;
    }
  };
  return {
    check(url, context) {
      if (typeof url !== 'string' || !baselineAllows(url, context, baseline) || !hostAllows(url, context)) return undefined;
      const out = rewrite(url, context);
      if (out === undefined) return undefined;
      return out === url || baselineAllows(out, context, baseline) ? out : undefined;
    },
  };
}

/**
 * What a report of a blocked URL may carry (the `URL_BLOCKED` warning): never its user, path, query, fragment or
 * payload. Treat it as untrusted text: the host and the media type still come from the URL.
 */
export function redactUrl(url: string): string {
  const scheme = SCHEME.exec(url)?.[1]?.toLowerCase();
  if (scheme === undefined) return 'relative';
  const unsafe = UNSAFE.test(url);
  if (scheme === 'http' || scheme === 'https') {
    const authority = unsafe ? undefined : httpAuthority(url, scheme);
    if (authority === undefined) return `${scheme}:`;
    const port = authority.port === undefined || authority.port === DEFAULT_PORT[scheme] ? '' : `:${authority.port}`;
    return `${scheme}://${authority.host}${port}`;
  }
  if (scheme === 'data') {
    const type = unsafe ? undefined : dataMediaType(url);
    return type === undefined ? 'data:' : `data:${type}`;
  }
  return KNOWN_SCHEMES.has(scheme) ? `${scheme}:` : 'other:';
}
