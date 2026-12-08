/**
 * Tests of the reader of the YAML header of design.md (P152, DSA-182). Run with: npm run test:skills.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { HeaderError, readHeader } from './design-header-lib.mjs';

const doc = (body) => `---\n${body}\n---\n# Title\n`;
const read = (body) => readHeader(doc(body)).data;
const fails = (body, match) => assert.throws(() => readHeader(doc(body)), (e) => e instanceof HeaderError && match.test(e.message));

describe('readHeader', () => {
  it('reads nested maps, plain and quoted keys, and the types of a scalar', () => {
    const d = read("a:\n  '50': { valor: '#ebf2fe', n: 3 }\n  b/c:\n    css: '--nph-b-c'\n    on: true\n    off: false\n    pi: 1.5\n    text: plain words");
    assert.equal(d.a['50'].valor, '#ebf2fe');
    assert.equal(d.a['50'].n, 3);
    assert.deepEqual({ ...d.a['b/c'] }, { css: '--nph-b-c', on: true, off: false, pi: 1.5, text: 'plain words' });
  });

  it('reads double quotes with an escaped quote, single quotes with a doubled quote and a comma inside', () => {
    const d = read(`a:\n  use: "say \\"hi\\", then go"\n  k: 'it''s, ok'\n  m: { u: "x, y", v: 2 }`);
    assert.equal(d.a.use, 'say "hi", then go');
    assert.equal(d.a.k, "it's, ok");
    assert.equal(d.a.m.u, 'x, y');
  });

  it('reads inline lists and folded blocks', () => {
    const d = read('a: [x, "y, z", 3]\nb: >-\n  one\n  two\nc: 1');
    assert.deepEqual(d.a, ['x', 'y, z', 3]);
    assert.equal(d.b, 'one two');
    assert.equal(d.c, 1);
  });

  it('skips blank lines and comment lines', () => {
    assert.deepEqual({ ...read('# top\n\na: 1\n  # inside\nb: 2') }, { a: 1, b: 2 });
  });

  it('keeps __proto__ and constructor out of the prototype chain', () => {
    fails('__proto__: 1', /__proto__/);
    assert.equal(read('constructor: 1').constructor, 1);
  });

  it('rejects, with the line, what it does not read', () => {
    fails('a: 1\n\tb: 2', /tab/);
    fails('a: 1\n b: 2', /multiple of 2/);
    fails('a: 1\na: 2', /repeated/);
    fails('a:\n    b: 1', /2 spaces deeper/);
    fails('a: 1\n  b: 2', /deeper than the line above/);
    fails('a: value # comment', /comment after a value/);
    fails('a: &anchor 1', /not accepted/);
    fails('a: "open', /quote/);
    fails('a: { x: 1', /does not close/);
    fails('a: "bad \\n escape"', /escape/);
  });

  it('reports the line of the document, not of the header', () => {
    try {
      readHeader(doc('a: 1\nb: 2\nb: 3'));
      assert.fail('should throw');
    } catch (e) {
      assert.equal(e.line, 4);
    }
  });

  it('returns null for a document with no header, and throws for one that does not close', () => {
    assert.equal(readHeader('# no header\n'), null);
    assert.throws(() => readHeader('---\na: 1\n'), /does not close/);
  });

  it('reads the header of the design.md of this repository', () => {
    const text = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'design.md'), 'utf8');
    const { data } = readHeader(text);
    assert.equal(data.sistema, 'Nephos');
    assert.ok(Object.keys(data.tokens_semantic).length > 100);
    assert.equal(data.tokens_semantic['color/background'].css, '--nph-color-background');
  });
});
