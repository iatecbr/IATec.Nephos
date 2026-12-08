/**
 * Tests of the generator of the skill references (P152, DSA-181).
 *
 * Run with: npm run test:skills. Each test builds a small repository in a temporary folder, so none of them depends on the
 * sheets or on the build of the package, and none of them touches the working tree.
 */
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { CHILD_PIECES, REFERENCES_DIR, build, differences, run } from './generate-skill-references.mjs';

const SHEET = (piece, level, extra = '') => `---
piece: ${piece}
level: ${level}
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
    constraint: "One or two words."
variants:
  emphasis:
    axis: appearance
    choose_when: "solid for weight, light for calm."
    do_not_combine_with: []
invalid_combinations: []
relations:
  combines_with: [nph-button]
accessibility:
  semantics: "Text only."
ai_hints:
  - "Use it for a state."
${extra}---
# ${piece}
`;

const ELEMENT = (tag) => ({
  kind: 'class',
  name: tag,
  tagName: tag,
  customElement: true,
  attributes: [{ name: 'text', type: { text: 'string' }, default: "''", description: 'The text.' }],
  events: [{ name: `${tag}-change`, type: { text: 'CustomEvent' }, description: 'Fired on change.' }],
});

const DESIGN = `---
sistema: Test
tokens_semantic:
  color/background:
    css: '--nph-color-background'
    use: "Page background."
    nao_use: "On a card."
tokens_typography:
  text/label-md:
    css: '--nph-text-label-md'
    use: "Labels."
tokens_breakpoint:
  md:  { valor: 768,  css: '--nph-breakpoint-md',  use: "Tablet. Build value." }
tokens_layout:
  layout/gutter:
    css: '--nph-layout-gutter'
    valor: 24
    use: "Gutter between columns."
---
# design.md

## 2f. Grid and layout — selection criteria
**12 columns at every breakpoint.**
---
## 3. Dark mode
`;

let root;
const put = (path, text) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const dir = (path) => mkdirSync(join(root, path), { recursive: true });
const read = (path) => readFileSync(join(root, path), 'utf8');
const quiet = () => {};

/** A repository with two components, a child piece, one block and a few tokens. */
function seed() {
  for (const tag of ['nph-badge', 'nph-button', 'nph-accordion', 'nph-accordion-item', 'nph-file-upload', 'nph-file-upload-item']) dir(`packages/web-components/src/components/${tag}`);
  dir('packages/web-components/src/blocs/nph-page-header');
  put('fichas/nph-badge.md', SHEET('nph-badge', 'component'));
  put('fichas/nph-button.md', SHEET('nph-button', 'component'));
  put('fichas/nph-accordion.md', SHEET('nph-accordion', 'component') + 'The items are nph-accordion-item.\n');
  put('fichas/nph-file-upload.md', SHEET('nph-file-upload', 'component') + 'The rows are nph-file-upload-item.\n');
  put('fichas/blocos/page-header.md', SHEET('page-header', 'block'));
  put('fichas/blocos/README.md', '# Blocks\n');
  const modules = ['nph-badge', 'nph-button', 'nph-accordion', 'nph-file-upload', 'nph-page-header'].map((tag) => ({ path: `dist/${tag}/${tag}.js`, declarations: [ELEMENT(tag)] }));
  put('packages/web-components/dist/custom-elements.json', JSON.stringify({ modules }));
  put('packages/web-components/src/tokens/source/core.tokens.json', JSON.stringify({ color: { red: { $value: '#f00', $type: 'color' } } }));
  put('packages/web-components/src/tokens/source/theme.tokens.json', '{}');
  put('packages/web-components/src/tokens/source/semantic.tokens.json', JSON.stringify({
    badge: { 'primary-solid-background': { $value: '{color.red}', $type: 'color' } },
    color: { background: { $type: 'color', $value: '{core.color.red}', $extensions: { 'com.iatec.nephos': { modes: { light: '{core.color.red}', dark: '{core.color.blue}' } } } } },
    layout: { gutter: { $type: 'dimension', $value: '{core.space.600}' } },
    text: { 'label-md': { size: { $value: '1rem' }, weight: { $value: 500 } } },
  }));
  put('design.md', DESIGN);
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'nph-skills-'));
  seed();
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('the references', () => {
  it('writes a reference per component, per block and an index', () => {
    assert.equal(run(root, { log: quiet }), 0);
    const base = REFERENCES_DIR;
    for (const f of ['components/nph-badge.md', 'components/nph-button.md', 'components/nph-accordion.md', 'blocks/page-header.md', 'index.md']) {
      assert.ok(read(`${base}/${f}`).length > 0, f);
    }
  });

  it('carries what the sheet says and what the manifest says', () => {
    run(root, { log: quiet });
    const text = read(`${REFERENCES_DIR}/components/nph-badge.md`);
    assert.match(text, /^# nph-badge$/m);
    assert.match(text, /Import: `@iatec\/nephos\/nph-badge`/);
    assert.match(text, /Labels the state of an item\./);
    assert.match(text, /^- To label a state\.$/m);
    assert.match(text, /\| `text` \| string \|/);
    assert.match(text, /^- combines_with: nph-button$/m);
    assert.match(text, /`nph-badge-change`/);
    assert.match(text, /\]\(\.\.\/\.\.\/\.\.\/\.\.\/fichas\/nph-badge\.md\)/);
  });

  it('names a block by its bare name and imports it by its tag', () => {
    run(root, { log: quiet });
    const text = read(`${REFERENCES_DIR}/blocks/page-header.md`);
    assert.match(text, /^# nph-page-header$/m);
    assert.match(text, /Import: `@iatec\/nephos\/nph-page-header`/);
  });

  it('documents a child piece through its parent in the index', () => {
    run(root, { log: quiet });
    assert.match(read(`${REFERENCES_DIR}/index.md`), /`nph-accordion-item`.*components\/nph-accordion\.md/);
    assert.deepEqual(Object.keys(CHILD_PIECES).sort(), ['nph-accordion-item', 'nph-file-upload-item']);
  });
});

describe('--check', () => {
  it('passes right after the generation', () => {
    run(root, { log: quiet });
    assert.equal(run(root, { check: true, log: quiet }), 0);
  });

  it('fails when a sheet changes without regenerating', () => {
    run(root, { log: quiet });
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('Labels the state of an item.', 'Labels something else.'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('nph-badge.md: stale')), messages.join('\n'));
  });

  it('fails when a generated file is edited by hand', () => {
    run(root, { log: quiet });
    put(`${REFERENCES_DIR}/components/nph-button.md`, 'edited\n');
    assert.equal(run(root, { check: true, log: quiet }), 1);
  });

  it('fails when a reference is missing or no longer generated', () => {
    run(root, { log: quiet });
    rmSync(join(root, `${REFERENCES_DIR}/components/nph-button.md`));
    put(`${REFERENCES_DIR}/components/nph-gone.md`, 'x\n');
    const { files } = build(root);
    const found = differences(root, files);
    assert.ok(found.includes(`${REFERENCES_DIR}/components/nph-button.md: missing`));
    assert.ok(found.includes(`${REFERENCES_DIR}/components/nph-gone.md: not generated any more`));
  });

  it('writes nothing', () => {
    run(root, { check: true, log: quiet });
    assert.throws(() => read(`${REFERENCES_DIR}/index.md`));
  });

  it('a run without --check removes the file of a piece that is gone', () => {
    run(root, { log: quiet });
    put(`${REFERENCES_DIR}/components/nph-gone.md`, 'x\n');
    run(root, { log: quiet });
    assert.throws(() => read(`${REFERENCES_DIR}/components/nph-gone.md`));
  });
});

const TOKENS = `${REFERENCES_DIR.replace('nephos-choose-component', 'nephos-design-contract')}/tokens`;

describe('the token reference', () => {
  it('writes a file per group, the tokens a component never consumes and an index', () => {
    assert.equal(run(root, { log: quiet }), 0);
    for (const f of ['color.md', 'layout.md', 'text.md', 'badge.md', 'not-consumable.md', 'index.md']) assert.ok(read(`${TOKENS}/${f}`).length > 0, f);
  });

  it('joins a token to its guidance by the CSS name and shows the value in each mode', () => {
    run(root, { log: quiet });
    const row = read(`${TOKENS}/color.md`).split('\n').find((l) => l.startsWith('| `color/background`'));
    assert.match(row, /`--nph-color-background`/);
    assert.match(row, /light: `core\/color\/red`; dark: `core\/color\/blue`/);
    assert.match(row, /Page background\./);
    assert.match(row, /On a card\./);
  });

  it('keeps a token with no guidance visible as a gap', () => {
    run(root, { log: quiet });
    assert.match(read(`${TOKENS}/badge.md`), /`badge\/primary-solid-background`.*\(no guidance in design\.md\)/);
  });

  it('describes a text style once, by its prefix', () => {
    run(root, { log: quiet });
    const row = read(`${TOKENS}/text.md`).split('\n').find((l) => l.startsWith('| `text/label-md`'));
    assert.match(row, /`--nph-text-label-md-\*`/);
    assert.match(row, /Labels\./);
  });

  it('reproduces section 2f of design.md and lists the breakpoints', () => {
    run(root, { log: quiet });
    const text = read(`${TOKENS}/layout.md`);
    assert.match(text, /\*\*12 columns at every breakpoint\.\*\*/);
    assert.match(text, /\| `md` \| `--nph-breakpoint-md` \| 768 \|/);
    assert.doesNotMatch(text, /Dark mode/);
  });

  it('lists core and theme as not consumable', () => {
    run(root, { log: quiet });
    assert.match(read(`${TOKENS}/not-consumable.md`), /## Core \(\d+\)/);
  });

  it('--check fails when a token is renamed in the sources', () => {
    run(root, { log: quiet });
    const path = 'packages/web-components/src/tokens/source/semantic.tokens.json';
    put(path, read(path).replace('"gutter"', '"gutter-renamed"'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('layout.md')), messages.join('\n'));
    assert.ok(messages.some((m) => m.includes('matches no token of the sources')), messages.join('\n'));
  });

  it('fails when an entry of the header describes no token', () => {
    put('design.md', DESIGN.replace('tokens_layout:', 'tokens_layout:\n  layout/ghost:\n    css: \'--nph-layout-ghost\'\n    use: "Nothing."'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('--nph-layout-ghost matches no token')), messages.join('\n'));
  });

  it('fails with the line when the header cannot be read', () => {
    put('design.md', DESIGN.replace('sistema: Test', 'sistema: Test\n\tbad: 1'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.match(messages[0], /design\.md:\d+: a tab is not accepted/);
  });

  it('fails when the section 2f is missing', () => {
    put('design.md', DESIGN.replace('## 2f. Grid and layout', '## 2x. Something else'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('section "2f. Grid and layout" does not exist')), messages.join('\n'));
  });

  it('holds the text written by hand to the same rule: a skill never names a token that does not exist', () => {
    run(root, { log: quiet });
    put('skills/nephos-design-contract/SKILL.md', 'Use color/background and never badge/ghost-background.\n');
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('SKILL.md: names the token badge/ghost-background')), messages.join('\n'));
    put('skills/nephos-design-contract/SKILL.md', 'Use color/background.\n');
    assert.equal(run(root, { check: true, log: quiet }), 0);
  });
});

describe('integrity', () => {
  const fails = (match) => {
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => match.test(m)), messages.join('\n'));
  };

  it('fails when a tag of a sheet has no directory', () => {
    rmSync(join(root, 'packages/web-components/src/components/nph-badge'), { recursive: true });
    fails(/nph-badge has no directory/);
  });

  it('fails when a tag is not in the manifest', () => {
    const modules = [{ path: 'dist/nph-button/nph-button.js', declarations: [ELEMENT('nph-button')] }];
    put('packages/web-components/dist/custom-elements.json', JSON.stringify({ modules }));
    fails(/nph-badge is not in the manifest/);
  });

  it('fails when a sheet cites a tag that does not exist', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('use nph-button', 'use nph-ghost'));
    fails(/cites nph-ghost/);
  });

  it('accepts an event the manifest declares', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('use nph-button', 'listen to nph-button-change'));
    assert.equal(run(root, { log: quiet }), 0);
  });

  it('flags a cited piece that is not implemented, in the reference', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('use nph-button', 'use nph-alert-dialog'));
    assert.equal(run(root, { log: quiet }), 0);
    assert.match(read(`${REFERENCES_DIR}/components/nph-badge.md`), /## Cited pieces that do not exist\n\n- `nph-alert-dialog` .*Never write this tag\./);
  });

  it('fails when a directory has no sheet and is not a child piece', () => {
    dir('packages/web-components/src/components/nph-orphan');
    fails(/nph-orphan: has a directory and no sheet/);
  });

  it('fails when the parent of a child piece does not cite it', () => {
    put('fichas/nph-accordion.md', SHEET('nph-accordion', 'component'));
    fails(/does not cite its child piece nph-accordion-item/);
  });

  it('fails when a sheet has the wrong piece for its file name', () => {
    put('fichas/nph-badge.md', SHEET('nph-chip', 'component'));
    fails(/does not match the file name/);
  });

  it('fails when a sheet has the level of the other kind', () => {
    put('fichas/blocos/page-header.md', SHEET('page-header', 'component'));
    fails(/level is "component" and the sheet is in fichas\/blocos/);
  });

  it('fails with the line when a sheet cannot be read', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('"To label a state."', '"To label a \\"state\\"."'));
    fails(/fichas\/nph-badge\.md:\d+: backslash inside quotes/);
  });

  it('fails when the generated text names a token that does not exist', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('One or two words.', 'Uses badge/ghost-background.'));
    fails(/names the token badge\/ghost-background/);
  });

  it('accepts a token that exists, a text style, a family and a media type', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('One or two words.', 'Uses badge/primary-solid-background, text/label-md, badge/primary-* and image/png.'));
    assert.equal(run(root, { log: quiet }), 0);
  });

  it('fails when a family of tokens has no member', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('One or two words.', 'Uses badge/ghost-*.'));
    fails(/names the token badge\/ghost-\*/);
  });

  it('fails when a link of a generated file does not resolve', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component').replace('One or two words.', 'See [x](../nowhere.md).'));
    assert.equal(run(root, { log: quiet }), 1);
  });

  it('fails when the manifest is missing, and says to build first', () => {
    rmSync(join(root, 'packages/web-components/dist/custom-elements.json'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.match(messages[0], /npm run build:lib/);
  });
});
