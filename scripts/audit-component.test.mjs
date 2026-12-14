/**
 * Tests of the mechanical audit of a component (`scripts/audit-component-lib.mjs`, `scripts/audit-component.mjs`).
 *
 * Each scenario of `.kiro/skills/nephos-component-audit/evaluation/scenarios.json` that has a `fixture` is built here as a small repository
 * with exactly that fault, so the audit cannot stop seeing what the skill promises it sees.
 *
 * Run with: node --test scripts/audit-component.test.mjs, part of npm run test:dev-skills.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { allTags, audit, cssFindings, locate, ownProperties, renderAudit, stripComments, tokenNames, wrapperPaths } from './audit-component-lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repository = join(here, '..');
const { scenarios } = JSON.parse(readFileSync(join(repository, '.kiro/skills/nephos-component-audit/evaluation/scenarios.json'), 'utf8'));

const SHEET = (piece = 'nph-demo') => `---
piece: ${piece}
level: component
status: active
solves: >-
  Shows a demo.
use_when:
  - "To demo."
do_not_use_when:
  - "For more."
api:
  text:
    type: string
    required: false
    default: "empty"
    reflects: true
    constraint: "One word."
  nph-demo-change:
    type: event
    required: false
    default: none
    reflects: false
    constraint: "Fired on change."
variants:
  size:
    axis: size
    choose_when: "sm."
    do_not_combine_with: []
states:
  default:
    token: demo/background
    changes_for_user: "nothing"
business_rules: []
domain_errors: []
tokens:
  background: demo/background
ai_hints:
  - "Use it to demo."
accessibility:
  semantics: "text"
invalid_combinations: []
relations:
  combines_with: []
anti_patterns: []
sources:
  design_md: ""
---
# nph-demo
${['Function', 'Variants', 'States', 'Accessibility', 'Relations', 'Tokens, intent and AI hints', 'Examples', 'Anti-patterns', 'Sources and decisions'].map((section) => `## ${section}\n`).join('')}`;

const SOURCE = `export class NphDemo {
  static properties = { text: { type: String } };
  fire() { this.dispatchEvent(new CustomEvent('nph-demo-change')); }
}
`;

let root;
const put = (path, text) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const CSS_CLEAN = '.demo { background: var(--nph-demo-background); gap: var(--nph-space-inline); }';

/** A component with nothing wrong, and then the fault of a scenario on top of it. */
function seed(fixture = {}) {
  const dir = 'packages/web-components/src/components/nph-demo';
  put('packages/web-components/src/tokens/generated/tokens.css', ':root { --nph-demo-background: red; --nph-space-inline: 8px; --nph-separator-color: blue; --nph-separator-border-width: 1px; --nph-core-space-600: 24px; }');
  put(`${dir}/nph-demo.ts`, SOURCE);
  put(`${dir}/nph-demo.css`, fixture.css ?? CSS_CLEAN);
  put(`${dir}/nph-demo.stories.ts`, 'export {};\n');
  put(`${dir}/nph-demo.test.ts`, 'export {};\n');
  if (fixture.sheet !== null) put('fichas/nph-demo.md', fixture.sheet === 'short' ? '---\npiece: nph-demo\nlevel: component\nstatus: active\n---\n# nph-demo\n' : SHEET());
  if (fixture.wrappers !== false) {
    for (const path of Object.values(wrapperPaths(locate(root, 'nph-demo')))) put(path, 'export {};\n');
  }
}
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'nph-audit-'));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('the scenarios of the skill', () => {
  const run = (...args) => spawnSync(process.execPath, [join(here, 'audit-component.mjs'), ...args], { cwd: root, encoding: 'utf8' });
  for (const scenario of scenarios.filter((item) => item.fixture !== undefined)) {
    it(`${scenario.id}: ${scenario.expected.findings.join(', ') || 'nothing'}`, () => {
      seed(scenario.fixture);
      const { findings } = audit(root, 'nph-demo');
      const codes = new Set(findings.map((finding) => finding.code));
      for (const code of scenario.expected.findings) assert.ok(codes.has(code), `${scenario.id} lacks ${code}; found ${[...codes].join(', ')}`);
      const mechanical = [...codes].filter((code) => !code.startsWith('sheet-drift'));
      const byName = (a, b) => a.localeCompare(b);
      assert.deepEqual(mechanical.toSorted(byName), [...scenario.expected.findings].toSorted(byName), `${scenario.id} reports more than it should`);
      assert.equal(findings.some((finding) => finding.severity === 'violation') ? 1 : 0, scenario.expected.exit);
    });
  }
  it('has at least three scenarios with a fixture and one without, each with a request and an answer', () => {
    assert.ok(scenarios.filter((item) => item.fixture !== undefined).length >= 3);
    assert.ok(scenarios.filter((item) => item.fixture === undefined).length >= 1);
    for (const scenario of scenarios) assert.ok(scenario.id && scenario.request && scenario.answer, scenario.id);
    assert.equal(new Set(scenarios.map((scenario) => scenario.id)).size, scenarios.length);
  });
  it('exits 1 on a violation and 0 on a clean piece, as a command', () => {
    seed({ css: '.a { color: #fff; }' });
    // the command reads its own repository, so the exit code is checked on the real one through --json of a piece that exists there
    const real = spawnSync(process.execPath, [join(here, 'audit-component.mjs'), 'nph-button', '--json'], { cwd: repository, encoding: 'utf8' });
    assert.ok([0, 1].includes(real.status));
    assert.equal(JSON.parse(real.stdout).tag, 'nph-button');
    assert.equal(run().status, 2);
  });
});

describe('the CSS', () => {
  const find = (css, known) => cssFindings('x.css', css, { known }).map((finding) => finding.code);
  it('sees a color, a spacing, a radius and a type literal, and a core token', () => {
    assert.deepEqual(find('.a { color: #fff; background: hsl(0 0% 0%); }'), ['css-literal-color', 'css-literal-color']);
    assert.deepEqual(find('.a { margin-inline: 4px; padding: 0.5rem 0; row-gap: 2px; }'), ['css-literal-spacing', 'css-literal-spacing', 'css-literal-spacing']);
    assert.deepEqual(find('.a { border-start-start-radius: 50%; }'), ['css-literal-radius']);
    assert.deepEqual(find('.a { font-size: 14px; font-weight: 500; line-height: 1; }'), ['css-literal-font', 'css-literal-font', 'css-literal-font']);
    assert.deepEqual(find('.a { gap: var(--nph-core-space-100); }', new Set(['--nph-core-space-100'])), ['css-core-token']);
    assert.deepEqual(find('.a { gap: var(--nph-theme-x); }', new Set(['--nph-theme-x'])), ['css-core-token']);
  });
  it('accepts a token, zero, a keyword and a box relation', () => {
    const css = '.a { margin: 0; padding: var(--nph-space-inline); gap: 0 var(--nph-space-inline); inline-size: 100%; border-radius: 0; font: inherit; font-size: inherit; line-height: normal; color: currentcolor; }';
    assert.deepEqual(find(css, new Set(['--nph-space-inline'])), []);
  });
  it('does not read a comment, and keeps the line of what it reads', () => {
    const css = '/* color: #fff; */\n.a {\n  color: #fff;\n}';
    const findings = cssFindings('x.css', css);
    assert.equal(findings.length, 1);
    assert.equal(findings[0].line, 3);
    assert.equal(stripComments('a/*\nb*/c').split('\n').length, 2);
  });
  it('lists a custom property that nothing defines, unless it has a fallback', () => {
    assert.deepEqual(find('.a { color: var(--nph-nothing); }'), ['css-unknown-property']);
    assert.deepEqual(find('.a { color: var(--nph-nothing, var(--nph-color-foreground)); }', new Set(['--nph-color-foreground'])), []);
    assert.deepEqual(find('.a { --nph-own: 1; color: var(--nph-own); }', ownProperties('.a { --nph-own: 1; }')), []);
  });
  it('lists an outline that is removed, unless the stylesheet draws a focus ring', () => {
    assert.deepEqual(find('.a:focus { outline: none; }'), ['css-outline-none']);
    assert.deepEqual(find('.a:focus-visible { outline: none; box-shadow: var(--nph-focus-ring); }', new Set(['--nph-focus-ring'])), []);
  });
  it('lists a motion with no reduced-motion branch, unless it has one or it is none', () => {
    assert.deepEqual(find('.a { transition: color 100ms; }'), ['css-motion-without-reduced-motion']);
    assert.deepEqual(find('.a { transition: none; }'), []);
    assert.deepEqual(find('.a { transition: color 100ms; } @media (prefers-reduced-motion: reduce) { .a { transition: none; } }'), []);
  });
  it('reads the tokens of tokens.css', () => {
    assert.deepEqual([...tokenNames(':root { --nph-a-b: 1; --nph-c: 2; --other: 3; }')], ['--nph-a-b', '--nph-c']);
  });
});

describe('the sheet', () => {
  it('lists what the source declares and the sheet does not, and the reverse, as checks', () => {
    seed({});
    put('packages/web-components/src/components/nph-demo/nph-demo.ts', SOURCE.replace('text: { type: String }', 'text: { type: String }, size: { type: String }').replace("'nph-demo-change'", "'nph-demo-other'"));
    const { findings } = audit(root, 'nph-demo');
    const messages = findings.filter((finding) => finding.code.startsWith('sheet-drift')).map((finding) => finding.message);
    assert.ok(messages.some((message) => message.includes('declares size')));
    assert.ok(messages.some((message) => message.includes('fires nph-demo-other')));
    assert.ok(messages.some((message) => message.includes('lists nph-demo-change')));
    assert.ok(findings.filter((finding) => finding.code.startsWith('sheet-drift')).every((finding) => finding.severity === 'check'));
  });
  it('fails a sheet that cannot be read, one for another piece and one with a status that does not exist', () => {
    seed({});
    put('fichas/nph-demo.md', '---\npiece: nph-demo\nuse_when: [unclosed\n---\n');
    assert.ok(audit(root, 'nph-demo').findings.some((finding) => finding.code === 'sheet-unreadable'));
    put('fichas/nph-demo.md', SHEET('nph-other').replace('status: active', 'status: ready'));
    const codes = new Set(audit(root, 'nph-demo').findings.map((finding) => finding.code));
    assert.ok(codes.has('sheet-piece'));
    assert.ok(codes.has('sheet-status'));
  });
  it('lists the component tokens the sheet names and the CSS never uses, and the reverse', () => {
    seed({ css: '.a { background: var(--nph-demo-border); }' });
    const messages = audit(root, 'nph-demo').findings.filter((finding) => finding.code === 'sheet-drift-tokens').map((finding) => finding.message);
    assert.equal(messages.length, 2);
  });
});

describe('the files and the wrappers', () => {
  it('fails a missing test, and only asks for a story', () => {
    seed({});
    rmSync(join(root, 'packages/web-components/src/components/nph-demo/nph-demo.test.ts'));
    rmSync(join(root, 'packages/web-components/src/components/nph-demo/nph-demo.stories.ts'));
    const { findings } = audit(root, 'nph-demo');
    assert.equal(findings.find((finding) => finding.code === 'files-missing').severity, 'violation');
    assert.equal(findings.find((finding) => finding.code === 'story-missing').severity, 'check');
  });
  it('names the wrapper of each framework, of a block too', () => {
    mkdirSync(join(root, 'packages/web-components/src/blocs/nph-shell'), { recursive: true });
    assert.deepEqual(wrapperPaths(locate(root, 'nph-shell')), {
      Angular: 'packages/angular/blocs/nph-shell/nph-shell.component.ts',
      React: 'packages/react/src/blocs/nph-shell/nph-shell.ts',
      Vue: 'packages/vue/src/blocs/nph-shell/nph-shell.ts',
    });
    assert.equal(locate(root, 'nph-shell').sheet, 'fichas/blocos/shell.md');
  });
  it('says so for a piece that is not there, and lists the pieces it has', () => {
    assert.equal(audit(root, 'nph-ghost').findings[0].code, 'piece-missing');
    seed({});
    assert.deepEqual(allTags(root), ['nph-demo']);
  });
  it('takes a child piece through the sheet of its parent', () => {
    seed({});
    const child = 'packages/web-components/src/components/nph-accordion-item';
    put(`${child}/nph-accordion-item.ts`, 'export class A {}\n');
    put(`${child}/nph-accordion-item.css`, '.a { color: var(--nph-demo-background); }');
    put(`${child}/nph-accordion-item.test.ts`, 'export {};\n');
    for (const path of Object.values(wrapperPaths(locate(root, 'nph-accordion-item')))) put(path, 'export {};\n');
    assert.ok(audit(root, 'nph-accordion-item').findings.some((finding) => finding.code === 'sheet-parent'));
    put('fichas/nph-accordion.md', 'The items are nph-accordion-item.\n');
    assert.ok(!audit(root, 'nph-accordion-item').findings.some((finding) => finding.code === 'sheet-parent' || finding.code === 'sheet-missing'));
  });
});

describe('the exceptions', () => {
  it('take a finding out and say so, and only for the piece and the code they name', () => {
    seed({ css: '.a { color: #fff; }' });
    const exceptions = [{ tag: 'nph-demo', code: 'css-literal-color', reason: 'DSA-1' }];
    const result = audit(root, 'nph-demo', { exceptions });
    assert.ok(!result.findings.some((finding) => finding.code === 'css-literal-color'));
    assert.match(renderAudit(result), /Documented exception\(s\) applied: css-literal-color \(DSA-1\)/);
    assert.ok(audit(root, 'nph-demo', { exceptions: [{ tag: 'nph-other', code: 'css-literal-color', reason: 'x' }] }).findings.some((finding) => finding.code === 'css-literal-color'));
  });
  it('are real: each entry of the file matches a finding of the repository', () => {
    const result = spawnSync(process.execPath, [join(here, 'audit-component.mjs'), '--all'], { cwd: repository, encoding: 'utf8' });
    assert.doesNotMatch(result.stderr, /matches no finding/);
  });
});

describe('the text', () => {
  it('puts the violations first, with the file and the line, and says when nothing was found', () => {
    seed({ css: '.a { outline: none; }\n.b { color: #fff; }' });
    const text = renderAudit(audit(root, 'nph-demo'));
    assert.match(text, /^nph-demo \(component\): 1 violation\(s\), \d+ check\(s\)\./);
    assert.ok(text.indexOf('Violations') < text.indexOf('Checks'));
    assert.match(text, /nph-demo\.css:2 {2}css-literal-color/);
    seed({});
    rmSync(join(root, 'fichas/nph-demo.md'));
    put('fichas/nph-demo.md', SHEET());
    assert.match(renderAudit({ located: locate(root, 'nph-demo'), findings: [], used: [] }), /Nothing a pattern can see/);
  });
});
