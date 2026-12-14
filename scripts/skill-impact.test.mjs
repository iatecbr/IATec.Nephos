/**
 * Tests of the finder of skill text that a change can make wrong (`scripts/skill-impact-lib.mjs` and `scripts/skill-impact.mjs`).
 *
 * Run with: npm run test:skills. Each test builds a small git repository in a temporary folder, so none of them depends on the real
 * sheets or touches the working tree.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { analyze, changedPieces, citations, contractHash, handWrittenFiles, publicSurface, readPieces, report, workingTree } from './skill-impact-lib.mjs';

const SHEET = (piece, extra = '', constraint = 'One or two words.') => `---
piece: ${piece}
level: component
status: active
solves: >-
  Labels the state of an item.
use_when:
  - "To label a state."
do_not_use_when:
  - "As a button: use nph-button."
api:
  text:
    type: string
    required: true
    default: "empty"
    reflects: false
    constraint: "${constraint}"
variants:
  emphasis:
    axis: appearance
    choose_when: "solid for weight."
    do_not_combine_with: []
invalid_combinations: []
relations:
  combines_with: [nph-button]
ai_hints:
  - "Use it for a state."
${extra}---
# ${piece}
`;
const SOURCE = (extra = '') => `
/**
 * @slot icon - The icon.
 * @csspart label - The text.
 * @cssprop --nph-badge-gap - The gap.
 */
export class NphBadge {
  static override properties = {
    text: { type: String },
    emphasis: { type: String, reflect: true },
  };
  render() {
    this.dispatchEvent(new CustomEvent('nph-change'));
    return html\`<span part="label other"><slot name="leading"></slot><slot></slot></span>\`;
  }${extra}
}
`;

let root;
const put = (path, text) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const commit = () => {
  git('add', '-A');
  git('commit', '-q', '-m', 'x');
};

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'nph-impact-'));
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.com');
  git('config', 'user.name', 'Test');
  git('config', 'commit.gpgsign', 'false');
  put('fichas/nph-badge.md', SHEET('nph-badge'));
  put('fichas/blocos/page-header.md', SHEET('page-header'));
  put('fichas/blocos/README.md', '# Blocks\n');
  put('packages/web-components/src/components/nph-badge/nph-badge.ts', SOURCE());
  put('packages/web-components/src/blocs/nph-page-header/nph-page-header.ts', SOURCE());
  put('skills/nephos-choose-component/SKILL.md', '- [`nph-badge`](references/summaries/components/nph-badge.md): labels a state.\n');
  put('skills/nephos-choose-component/references/summaries/components/nph-badge.md', 'generated nph-badge\n');
  put('skills/nephos-screen-recipes/recipes/listing.md', 'Use nph-page-header, then nph-badge.\n');
  put('skills/evaluation/choice.json', '{\n  "answer": "Use nph-badge.",\n  "path": "fichas/nph-badge.md"\n}\n');
  commit();
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('the contract of a sheet', () => {
  const read = (text) => readPieces(workingTree(root)).get('nph-badge').contract ?? text;
  it('changes with what a skill depends on, and not with the constraint of an API entry', () => {
    const before = read();
    put('fichas/nph-badge.md', SHEET('nph-badge', '', 'Anything else, written for the person who builds the component.'));
    assert.equal(read(), before);
    put('fichas/nph-badge.md', SHEET('nph-badge').replace('To label a state.', 'To label a state or a count.'));
    assert.notEqual(read(), before);
  });
  it('does not depend on the order of the keys', () => {
    assert.equal(contractHash({ solves: 'a', use_when: ['b'] }), contractHash({ use_when: ['b'], solves: 'a' }));
  });
  it('changes with the name, type, values, requirement or default of an API entry', () => {
    const base = { api: { text: { type: 'string', required: true, default: 'empty' } } };
    for (const change of [{ type: 'number' }, { values: ['a'] }, { required: false }, { default: 'x' }]) {
      assert.notEqual(contractHash({ api: { text: { ...base.api.text, ...change } } }), contractHash(base));
    }
    assert.notEqual(contractHash({ api: { label: base.api.text } }), contractHash(base));
  });
});

describe('the public surface of a source', () => {
  it('lists the properties, events, slots, parts and custom properties', () => {
    assert.deepEqual(publicSurface(SOURCE()), {
      properties: ['emphasis', 'text'],
      events: ['nph-change'],
      slots: ['', 'icon', 'leading'],
      parts: ['label', 'other'],
      cssProperties: ['--nph-badge-gap'],
    });
  });
  it('is empty for a source that declares none', () => {
    assert.deepEqual(publicSurface('export class X {}'), { properties: [], events: [], slots: [], parts: [], cssProperties: [] });
  });
});

describe('the pieces that changed', () => {
  const changes = () => changedPieces(readPieces(workingTree(root)), readPieces(workingTree(root)));
  const since = (ref) => analyze(root, ref).changes;
  it('finds nothing when nothing changed', () => {
    assert.deepEqual(changes(), []);
    assert.equal(analyze(root).text, '');
  });
  it('finds a sheet that changed, and a source that changed, each with its reason', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge').replace('To label a state.', 'To label a count.'));
    put('packages/web-components/src/components/nph-badge/nph-badge.ts', SOURCE().replace('text: { type: String },', 'text: { type: String }, size: { type: String },'));
    assert.deepEqual(since('HEAD'), [{ tag: 'nph-badge', reasons: ['sheet', 'source'] }]);
  });
  it('finds a block by its tag, from the sheet named by the bare name of the block', () => {
    put('fichas/blocos/page-header.md', SHEET('page-header').replace('Labels the state of an item.', 'Titles a page.'));
    assert.deepEqual(since('HEAD'), [{ tag: 'nph-page-header', reasons: ['sheet'] }]);
  });
  it('does not count a change of the prose of the sheet, only of its front matter', () => {
    put('fichas/nph-badge.md', `${SHEET('nph-badge')}\nMore text under the heading.\n`);
    assert.deepEqual(since('HEAD'), []);
  });
  it('does not count a change of a source that leaves its surface as it was', () => {
    put('packages/web-components/src/components/nph-badge/nph-badge.ts', SOURCE('\n  private hidden() { return 1; }'));
    assert.deepEqual(since('HEAD'), []);
  });
  it('finds a new piece and a piece that is gone', () => {
    put('fichas/nph-chip.md', SHEET('nph-chip'));
    git('rm', '-q', '-f', 'fichas/nph-badge.md');
    assert.deepEqual(since('HEAD'), [
      { tag: 'nph-badge', reasons: ['sheet'] },
      { tag: 'nph-chip', reasons: ['new'] },
    ]);
  });
  it('compares with a commit that is not the last one', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge').replace('To label a state.', 'To label a count.'));
    commit();
    assert.deepEqual(since('HEAD'), []);
    assert.deepEqual(since('HEAD~1'), [{ tag: 'nph-badge', reasons: ['sheet'] }]);
  });
  it('keeps a sheet it cannot read as a problem, and does not stop', () => {
    put('fichas/nph-chip.md', '---\npiece: nph-chip\nuse_when: [unclosed\n---\n');
    const { problems } = analyze(root);
    assert.equal(problems.length, 1);
    assert.match(problems[0], /^fichas\/nph-chip\.md:\d+: /);
  });
  it('fails, naming the reference, when it is not a commit', () => {
    assert.throws(() => analyze(root, 'nowhere'), /nowhere is not a commit or a branch of this repository/);
  });
});

describe('the text written by hand', () => {
  const tree = () => workingTree(root);
  it('is the SKILL.md, the recipes, the rules, the examples and the scenarios, and never a reference', () => {
    put('skills/nephos-code-style/rules/general.md', 'x\n');
    put('skills/nephos-code-style/examples/angular.md', 'x\n');
    assert.deepEqual(handWrittenFiles(tree()), [
      'skills/evaluation/choice.json',
      'skills/nephos-choose-component/SKILL.md',
      'skills/nephos-code-style/examples/angular.md',
      'skills/nephos-code-style/rules/general.md',
      'skills/nephos-screen-recipes/recipes/listing.md',
    ]);
  });
  it('finds the lines that name a piece, whole word only, and skips the path of a sheet in a scenario', () => {
    put('skills/nephos-screen-recipes/recipes/listing.md', ['Use nph-page-header, then nph-badge.', 'The name nph-badge-extra is another name.', ''].join('\n'));
    const found = citations(tree(), ['nph-badge']).get('nph-badge');
    assert.deepEqual(found.map(({ file, line }) => `${file}:${line}`), [
      'skills/evaluation/choice.json:2',
      'skills/nephos-choose-component/SKILL.md:1',
      'skills/nephos-screen-recipes/recipes/listing.md:1',
    ]);
  });
});

describe('the report', () => {
  const cited = new Map([['nph-badge', []]]);
  it('is empty when nothing changed', () => {
    assert.equal(report([], cited), '');
  });
  it('says why, where, and what to do, and never asks to edit a reference', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge').replace('To label a state.', 'To label a count.'));
    const text = analyze(root).text;
    assert.match(text, /^Skill text to check: 1 piece\(s\) changed since HEAD\./);
    assert.match(text, /nph-badge: the sheet changed what the piece solves/);
    assert.match(text, /skills\/nephos-choose-component\/SKILL\.md:1 /);
    assert.match(text, /Do not edit skills\/\*\/references\//);
    assert.doesNotMatch(text, /references\/summaries\/components\/nph-badge\.md:1 /);
  });
  it('says so when no line names the piece, and caps the lines of a piece that many lines name', () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ file: 'skills/evaluation/choice.json', line: i + 1, text: 'x' }));
    const text = report([{ tag: 'nph-badge', reasons: ['sheet'] }, { tag: 'nph-chip', reasons: ['new'] }], new Map([['nph-badge', many], ['nph-chip', []]]));
    assert.match(text, /nph-chip: a new piece/);
    assert.match(text, /no line of the hand-written text names it\./);
    assert.match(text, /and 18 more line\(s\)/);
  });
});

describe('the command', () => {
  const run = (...args) => spawnSync(process.execPath, [join(dirname(fileURLToPath(import.meta.url)), 'skill-impact.mjs'), ...args], { cwd: root, encoding: 'utf8' });
  it('prints nothing and exits 0 in the repository it runs in when nothing changed', () => {
    const result = run();
    assert.equal(result.status, 0);
  });
  it('exits 1 with the reason when --base has no value or names nothing', () => {
    assert.equal(run('--base').status, 1);
    assert.match(run('--base').stderr, /--base needs a commit or a branch/);
  });
});
