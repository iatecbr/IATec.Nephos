/**
 * Sensitive data never reaches the agent (DP-S2 of DSA-216, answered by Helielton on 28/12/2026). The value of a
 * `TextField` whose `variant` is `obscured`, and the value at each data model path the application lists, is
 * replaced by `[redacted]` in everything the renderer sends: the context of an action, the data model of
 * `sendDataModel`, an error, a function call. It stays readable to the component that shows it.
 */
import type { A2uiNodeSnapshot } from './types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export const REDACTED = '[redacted]';

/** The values of the obscured text fields of a resolved tree, templates included. */
function obscuredValues(node: unknown, found: Set<string>): void {
  if (Array.isArray(node)) {
    for (const item of node) obscuredValues(item, found);
    return;
  }
  if (!isRecord(node)) return;
  const record = node;
  if (record.type === 'TextField' && record.variant === 'obscured' && typeof record.value === 'string') found.add(record.value);
  for (const value of Object.values(record)) obscuredValues(value, found);
}

function asText(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return undefined;
}

/** The sensitive values of a surface, now: what its obscured fields show and what its listed paths hold. An empty value is not a secret. */
export function sensitiveValues(tree: A2uiNodeSnapshot | undefined, listed: readonly unknown[]): Set<string> {
  const found = new Set<string>();
  obscuredValues(tree, found);
  for (const value of listed) {
    const text = asText(value);
    if (text !== undefined) found.add(text);
  }
  found.delete('');
  return found;
}

/** Below this length a secret is replaced only where a value equals it: inside a text, `1` would match every `1`. */
const SUBSTRING_MIN = 4;

/**
 * A copy of `value` where a secret is `[redacted]`: a string or a number equal to it, and, for a secret of four
 * characters or more, every occurrence inside a string or a key.
 */
export function redact(value: unknown, secrets: ReadonlySet<string>): unknown {
  if (secrets.size === 0) return value;
  /* The longest first, so a secret that holds another is replaced whole. */
  const inside: string[] = [];
  for (const secret of secrets) {
    if (secret.length < SUBSTRING_MIN) continue;
    const at = inside.findIndex((other) => other.length < secret.length);
    if (at === -1) inside.push(secret);
    else inside.splice(at, 0, secret);
  }
  const text = (input: string): string =>
    secrets.has(input) ? REDACTED : inside.reduce((out, secret) => out.split(secret).join(REDACTED), input);
  const walk = (item: unknown): unknown => {
    if (typeof item === 'string') return text(item);
    if (typeof item === 'number' && secrets.has(String(item))) return REDACTED;
    if (Array.isArray(item)) return item.map(walk);
    if (isRecord(item)) return Object.fromEntries(Object.entries(item).map(([key, entry]) => [text(key), walk(entry)]));
    return item;
  };
  return walk(value);
}
