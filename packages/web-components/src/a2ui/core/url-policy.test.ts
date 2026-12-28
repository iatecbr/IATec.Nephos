/**
 * The URL security policy (DSA-216) against the official cases of the A2UI repository: `url_policy_check`,
 * `url_policy_entries` and `url_redact` of `conformance/core/url_security_policy.yaml`, converted to JSON in
 * `conformance/url-policy.cases.json` with their source and license. The `url_policy_resolution` and
 * `url_policy_catalog` cases need the catalog elements, and are run in their tasks.
 */
import { describe, expect, it } from 'vitest';
import cases from './conformance/url-policy.cases.json';
import {
  createAllowlistUrlPolicy,
  createPermissiveUrlPolicy,
  redactUrl,
  validateHostEntry,
  type A2uiAllowlistOptions,
  type A2uiUrlContext,
  type A2uiUrlPolicy,
} from './url-policy';

interface Step {
  readonly url?: string;
  readonly context?: A2uiUrlContext;
  readonly expect?: string | null;
  readonly entry?: string;
  readonly valid?: boolean;
}
interface CasePolicy extends Omit<A2uiAllowlistOptions, 'rewrite'> {
  readonly type: 'permissive' | 'allowlist';
  readonly rewrite?: Partial<Record<A2uiUrlContext, { readonly prefix: string }>>;
}
interface Case {
  readonly name: string;
  readonly action: 'url_policy_check' | 'url_policy_entries' | 'url_redact';
  readonly policy?: CasePolicy;
  readonly steps: readonly Step[];
}

/** The rewrite of the suite: an allowed absolute http(s) URL becomes the prefix and the URL percent-encoded. */
const prefixRewrite = (prefix: string) => (url: string) => (/^https?:/i.test(url) ? `${prefix}${encodeURIComponent(url)}` : url);

function policyOf(policy: CasePolicy): A2uiUrlPolicy {
  const { type, rewrite, ...options } = policy;
  if (type === 'permissive') return createPermissiveUrlPolicy(options);
  const hooks = Object.fromEntries(Object.entries(rewrite ?? {}).map(([context, { prefix }]) => [context, prefixRewrite(prefix)]));
  return createAllowlistUrlPolicy({ ...options, rewrite: hooks });
}

const all = (cases as { cases: Case[] }).cases;

describe('the official cases of the URL security policy', () => {
  it('has every case of the three actions it runs', () => {
    expect(all.filter((item) => item.action === 'url_policy_check')).toHaveLength(33);
    expect(all.reduce((count, item) => count + item.steps.length, 0)).toBe(311);
  });

  describe.each(all.filter((item) => item.action === 'url_policy_check').map((item) => [item.name, item] as const))('%s', (_name, item) => {
    const policy = policyOf(item.policy!);
    it.each(item.steps.map((step) => [`${step.context}: ${JSON.stringify(step.url)}`, step] as const))('%s', (_label, step) => {
      expect(policy.check(step.url, step.context!)).toBe(step.expect ?? undefined);
    });
  });

  it.each(all.filter((item) => item.action === 'url_policy_entries').flatMap((item) => item.steps.map((step) => [JSON.stringify(step.entry), step] as const)))(
    'host entry %s',
    (_label, step) => {
      if (step.valid === true) expect(() => validateHostEntry(step.entry!)).not.toThrow();
      else expect(() => createAllowlistUrlPolicy({ media: [step.entry!] })).toThrow('is not a host entry');
    },
  );

  it.each(all.filter((item) => item.action === 'url_redact').flatMap((item) => item.steps.map((step) => [JSON.stringify(step.url), step] as const)))(
    'redacts %s',
    (_label, step) => {
      expect(redactUrl(step.url!)).toBe(step.expect);
    },
  );
});

describe('what the policy refuses when it is created', () => {
  it('a media type that is not one, and a relative embed', () => {
    expect(() => createPermissiveUrlPolicy({ allowedMediaDataTypes: ['not a type'] })).toThrow('is not a media type');
    expect(() => createAllowlistUrlPolicy({ allowRelative: ['embed' as 'media'] })).toThrow('never relative');
  });

  it('a value that is not a string is blocked, and a rewrite that throws or returns nothing blocks the URL', () => {
    const policy = createAllowlistUrlPolicy({
      media: ['cdn.example.com'],
      rewrite: {
        media: (url) => {
          if (url.includes('boom')) throw new Error('boom');
          return url.includes('none') ? null : url;
        },
      },
    });
    expect(policy.check(42, 'media')).toBeUndefined();
    expect(policy.check('https://cdn.example.com/boom.png', 'media')).toBeUndefined();
    expect(policy.check('https://cdn.example.com/none.png', 'media')).toBeUndefined();
    expect(policy.check('https://cdn.example.com/a.png', 'media')).toBe('https://cdn.example.com/a.png');
  });
});
