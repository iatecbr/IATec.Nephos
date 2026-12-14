/**
 * Tests of the count of warnings that Oxlint reports (`scripts/lint-ratchet-lib.mjs`).
 *
 * Run with: node --test scripts/lint-ratchet.test.mjs, part of npm run test:lint.
 */
import assert from 'node:assert/strict';
import { describe as suite, it } from 'node:test';
import { compare, countWarnings, describe, errorsOf, renderBaseline } from './lint-ratchet-lib.mjs';

const warning = (code) => ({ severity: 'warning', ...(code === undefined ? {} : { code }) });
const error = (code) => ({ severity: 'error', code });

suite('countWarnings', () => {
  it('counts the warnings by rule, sorted, and leaves the errors out', () => {
    const counts = countWarnings([warning('b(x)'), warning('a(y)'), warning('b(x)'), error('c(z)')]);
    assert.deepEqual(counts, { 'a(y)': 1, 'b(x)': 2 });
    assert.deepEqual(Object.keys(counts), ['a(y)', 'b(x)']);
  });
  it('counts a report that has no rule under (directive)', () => {
    assert.deepEqual(countWarnings([warning()]), { '(directive)': 1 });
  });
});

suite('errorsOf', () => {
  it('keeps only the errors', () => {
    assert.deepEqual(errorsOf([warning('a(x)'), error('b(y)')]), [error('b(y)')]);
  });
});

suite('compare', () => {
  it('is ok when every count is the baseline or lower', () => {
    const result = compare({ 'a(x)': 3, 'b(y)': 1 }, { 'a(x)': 3, 'b(y)': 2 });
    assert.equal(result.ok, true);
    assert.deepEqual(result.lowered, [{ rule: 'b(y)', was: 2, count: 1 }]);
  });
  it('fails when a rule has more than the baseline', () => {
    const result = compare({ 'a(x)': 4 }, { 'a(x)': 3 });
    assert.equal(result.ok, false);
    assert.deepEqual(result.raised, [{ rule: 'a(x)', was: 3, count: 4 }]);
  });
  it('fails when a rule the baseline does not have appears', () => {
    const result = compare({ 'new(rule)': 1 }, {});
    assert.equal(result.ok, false);
    assert.deepEqual(result.raised, [{ rule: 'new(rule)', was: 0, count: 1 }]);
  });
  it('lists a rule that reports nothing any more as gone, and stays ok', () => {
    const result = compare({}, { 'a(x)': 2 });
    assert.equal(result.ok, true);
    assert.deepEqual(result.gone, [{ rule: 'a(x)', was: 2, count: 0 }]);
  });
});

suite('describe', () => {
  it('names each rule that went up and each that went down', () => {
    const text = describe(compare({ 'a(x)': 4, 'b(y)': 1 }, { 'a(x)': 3, 'b(y)': 2 }));
    assert.match(text, /Warnings above the baseline/);
    assert.match(text, /a\(x\): 3 -> 4/);
    assert.match(text, /run npm run lint:ratchet -- --update/);
    assert.match(text, /b\(y\): 2 -> 1/);
  });
  it('says the gain was written when it was', () => {
    assert.match(describe(compare({}, { 'a(x)': 2 }), { updated: true }), /below the baseline, written to it/);
  });
  it('says nothing when nothing changed', () => {
    assert.equal(describe(compare({ 'a(x)': 1 }, { 'a(x)': 1 })), '');
  });
});

suite('renderBaseline', () => {
  it('writes the versions and the counts, and ends with a newline', () => {
    const text = renderBaseline({ 'a(x)': 1 }, { oxlint: '1.0.0' });
    assert.equal(text, '{\n  "tools": {\n    "oxlint": "1.0.0"\n  },\n  "warnings": {\n    "a(x)": 1\n  }\n}\n');
  });
});
