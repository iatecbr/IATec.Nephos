/**
 * Proof of the skill `nephos-code-style` (P152, amendment of DSA-202). The skill ships one formatter and one linter configuration per framework, and the
 * three must stay equal where they are meant to be equal. Oxfmt and Oxlint are tools of the consumer, not of this repository, so this test installs and runs
 * nothing: it reads the files. The code of the pages of `examples/` was run through the tools when the skill was written (evidence of DSA-202).
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

const ROOT = new URL('..', import.meta.url).pathname;
const SKILL = 'skills/nephos-code-style';
const FRAMEWORKS = ['angular', 'react', 'vue'];
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const json = (path) => JSON.parse(read(path));
const fmt = Object.fromEntries(FRAMEWORKS.map((f) => [f, json(`${SKILL}/config/${f}/.oxfmtrc.json`)]));
const lint = Object.fromEntries(FRAMEWORKS.map((f) => [f, json(`${SKILL}/config/${f}/.oxlintrc.json`)]));

/** What a framework may do differently from the others. Everything else must be equal. */
const FORMATTER_DIFFERS = new Set(['associations']);
const LINT_KEYS_THAT_DIFFER = new Set(['plugins', 'rules', 'overrides']);
const RULES_THAT_DIFFER = new Set([
  'unicorn/filename-case',
  'max-lines-per-function',
  'typescript/no-extraneous-class',
  'typescript/unbound-method',
  'typescript/no-misused-promises',
]);

test('the formatter configurations differ only where a framework needs it', () => {
  for (const key of new Set(FRAMEWORKS.flatMap((f) => Object.keys(fmt[f])))) {
    if (FORMATTER_DIFFERS.has(key)) continue;
    for (const f of FRAMEWORKS) assert.deepEqual(fmt[f][key], fmt.angular[key], `.oxfmtrc.json ${key} differs in ${f}`);
  }
  assert.ok(fmt.angular.associations?.some((a) => a.language === 'angular-html'), 'the Angular configuration formats its templates');
});

test('the formatter keeps the agreed values', () => {
  for (const f of FRAMEWORKS) {
    const c = fmt[f];
    assert.equal(c.printWidth, 100);
    assert.equal(c.tabWidth, 2);
    assert.equal(c.useTabs, false);
    assert.equal(c.semi, true);
    assert.equal(c.singleQuote, true);
    assert.equal(c.trailingComma, 'all');
    assert.equal(c.endOfLine, 'lf');
    assert.equal(c.sortPackageJson, false, 'the first run must not reorder the package.json of the consumer');
    assert.ok(c.sortImports, 'imports are sorted');
  }
});

test('the linter configurations share every rule and every top-level key', () => {
  for (const key of new Set(FRAMEWORKS.flatMap((f) => Object.keys(lint[f])))) {
    if (LINT_KEYS_THAT_DIFFER.has(key)) continue;
    for (const f of FRAMEWORKS) assert.deepEqual(lint[f][key], lint.angular[key], `.oxlintrc.json ${key} differs in ${f}`);
  }
  const shared = new Set(Object.keys(lint.angular.rules).filter((r) => FRAMEWORKS.every((f) => r in lint[f].rules)));
  assert.ok(shared.size > 25, 'a base set of rules is common to the three');
  for (const rule of shared) {
    if (RULES_THAT_DIFFER.has(rule)) continue;
    for (const f of FRAMEWORKS) assert.deepEqual(lint[f].rules[rule], lint.angular.rules[rule], `rule ${rule} differs in ${f}`);
  }
  for (const f of FRAMEWORKS) {
    for (const rule of Object.keys(lint[f].rules)) {
      if (shared.has(rule) || rule.startsWith('react/') || rule.startsWith('vue/') || RULES_THAT_DIFFER.has(rule)) continue;
      assert.fail(`rule ${rule} is only in ${f}: put it in the three, or name it in this test as a framework rule`);
    }
  }
});

test('the linter keeps the agreed decisions', () => {
  for (const f of FRAMEWORKS) {
    const { rules, options } = lint[f];
    assert.equal(rules['max-depth'][1], 3);
    assert.equal(rules['max-lines'][1].max, 300);
    assert.ok(rules['max-lines-per-function'][1].max >= 50, 'a function may have at least 50 lines');
    assert.ok(!('no-magic-numbers' in rules), 'no-magic-numbers is off by decision: it is by review');
    assert.ok(!('denyWarnings' in options), 'a warning must not fail the run');
    for (const r of ['assignment', 'member-access', 'call', 'return', 'argument']) assert.equal(rules[`typescript/no-unsafe-${r}`], 'warn');
    assert.equal(rules['typescript/no-unsafe-type-assertion'], 'warn');
    assert.equal(rules['typescript/no-explicit-any'], 'error');
    assert.equal(rules['import/no-default-export'], 'error');
    assert.deepEqual(rules['oxc/no-barrel-file'], ['error', { threshold: 0 }]);
    assert.equal(rules['promise/prefer-await-to-then'], 'error');
    assert.equal(options.typeAware, true);
  }
});

test('each framework names its files as its own guide asks', () => {
  assert.deepEqual(lint.angular.rules['unicorn/filename-case'][1].case, 'kebabCase');
  assert.deepEqual(lint.react.rules['unicorn/filename-case'][1].cases, { pascalCase: true, camelCase: true });
  assert.deepEqual(lint.vue.rules['unicorn/filename-case'][1].cases, { camelCase: true, pascalCase: true });
  const vueFiles = lint.vue.overrides.find((o) => o.files.includes('**/*.vue'));
  assert.equal(vueFiles?.rules['unicorn/filename-case'][1].case, 'pascalCase');
});

test('the tsconfig base is strict and the shipped files exist', () => {
  const { compilerOptions: c } = json(`${SKILL}/config/tsconfig.base.json`);
  for (const flag of ['strict', 'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes', 'verbatimModuleSyntax', 'isolatedModules']) assert.equal(c[flag], true, flag);
  assert.ok(c.lib.includes('ES2023'), 'toSorted and findLast are in the lib');
  for (const file of ['.editorconfig', '.gitattributes']) assert.ok(existsSync(join(ROOT, SKILL, 'config', file)), file);
});

test('SKILL.md links only to files that exist, and every page of a framework exists', () => {
  const skill = read(`${SKILL}/SKILL.md`);
  for (const [, target] of skill.matchAll(/\]\(((?:rules|examples)\/[^)]+)\)/g)) assert.ok(existsSync(join(ROOT, SKILL, target)), target);
  for (const f of FRAMEWORKS) {
    assert.ok(skill.includes(`rules/${f}.md`), `SKILL.md links rules/${f}.md`);
    assert.ok(skill.includes(`examples/${f}.md`), `SKILL.md links examples/${f}.md`);
  }
  for (const [, file] of skill.matchAll(/`config\/(\.[a-z]+|tsconfig\.base\.json)`/g)) assert.ok(existsSync(join(ROOT, SKILL, 'config', file)), file);
});

test('the files of each example are named as the framework asks', () => {
  const names = {
    angular: (n) => /^[a-z0-9]+(-[a-z0-9]+)*(\.[a-z]+)*\.(ts|html)$/.test(n),
    react: (n) => /^([A-Z][A-Za-z0-9]*\.tsx|[a-z][A-Za-z0-9]*(\.[a-z]+)*\.ts)$/.test(n),
    vue: (n) => /^([A-Z][A-Za-z0-9]*\.vue|[a-z][A-Za-z0-9]*(\.[a-z]+)*\.ts)$/.test(n),
  };
  for (const f of FRAMEWORKS) {
    const text = read(`${SKILL}/examples/${f}.md`);
    const files = [...text.matchAll(/^`(src\/[^`]+)`$/gm)].map((m) => m[1]);
    assert.ok(files.length >= 6, `${f}: the example lists its files`);
    for (const file of files) assert.ok(names[f](file.split('/').pop()), `${f}: ${file} is not named as the framework asks`);
    assert.ok(!/export default/.test(text), `${f}: an example never uses a default export`);
    assert.ok(!/\) as [A-Z]|\w as [A-Z]\w+;/.test(text), `${f}: an example never casts with as`);
  }
});
