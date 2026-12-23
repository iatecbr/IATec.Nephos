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

/** The part of the header of design.md whose keys are Portuguese (contract), kept in a fixture. */
const HEADER_EXTRA = JSON.parse(readFileSync(new URL('./fixtures/skills/design-header.json', import.meta.url), 'utf8')).lines.join('\n') + '\n';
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
${HEADER_EXTRA}---
# design.md
## 1. Hard rules
1. Every component has the prefix nph-.
---
## 2. Color — selection criteria
Question of color.
---
## 2b. Typography — selection criteria
Question of typography.
---
## 2c. Spacing — selection criteria
Question of spacing.
---
## 2d. Radius — selection criteria
Question of radius.
---
## 2e. Elevation — selection criteria
Question of elevation.
---
## 2f. Grid and layout — selection criteria
**12 columns at every breakpoint.**
---
## 2g. Motion — selection criteria
Question of motion.
---
## 2h. Icons — selection criteria
Question of icons.
---
## 2i. Chart color — selection criteria
Question of chart color.
---
## 3. Dark mode
Elevation lightens.
---
## 4. Accessibility
Text 4.5:1.
---
## 5. Anti-patterns
| # | Never |
|---|---|
| A1 | Consume the core layer in component CSS |
| A2 | Write a literal color |
| A16 | Write a literal size |
| A70b | Use Sharp |
---
## 8. Procedure for gaps
Inherit or ask.
---
## 9. Pointers
`;

/** What a SKILL.md needs to load. The seeded skills link to every reference the generator writes for them. */
const SKILL_MD = (name, links = '') => `---
name: ${name}
description: Use when the fixture needs a skill.
---
# ${name}
${links}
`;

let root;
const put = (path, text) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
};
const dir = (path) => mkdirSync(join(root, path), { recursive: true });
const read = (path) => readFileSync(join(root, path), 'utf8');
const quiet = () => {};
/** The links of the seeded SKILL.md of the design skill, so a test can rewrite the file and keep them. */
const readLinks = () => read('skills/nephos-design-contract/SKILL.md').split('\n').filter((l) => l.startsWith('[')).join('\n');

/** A repository with two components, a child piece, one block and a few tokens. */
function seed() {
  for (const tag of ['nph-badge', 'nph-button', 'nph-accordion', 'nph-accordion-item', 'nph-file-upload', 'nph-file-upload-item', 'nph-grid', 'nph-grid-item', 'nph-stack', 'nph-stack-item']) dir(`packages/web-components/src/components/${tag}`);
  dir('packages/web-components/src/blocs/nph-page-header');
  put('fichas/nph-badge.md', SHEET('nph-badge', 'component'));
  put('fichas/nph-button.md', SHEET('nph-button', 'component'));
  put('fichas/nph-accordion.md', SHEET('nph-accordion', 'component') + 'The items are nph-accordion-item.\n');
  put('fichas/nph-file-upload.md', SHEET('nph-file-upload', 'component') + 'The rows are nph-file-upload-item.\n');
  put('fichas/nph-grid.md', `${SHEET('nph-grid', 'component')}The items are nph-grid-item.\n`);
  put('fichas/nph-stack.md', `${SHEET('nph-stack', 'component')}The weight is the nph-stack-item.\n`);
  put('fichas/blocos/page-header.md', SHEET('page-header', 'block'));
  put('fichas/blocos/README.md', '# Blocks\n');
  const modules = ['nph-badge', 'nph-button', 'nph-accordion', 'nph-file-upload', 'nph-grid', 'nph-stack', 'nph-page-header'].map((tag) => ({ path: `dist/${tag}/${tag}.js`, declarations: [ELEMENT(tag)] }));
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
  seedSkills();
}

/** The two skills of the fixture, each with a link to every reference the generator writes for it. */
function seedSkills() {
  const choose = [
    ...['nph-badge', 'nph-button', 'nph-accordion', 'nph-file-upload', 'nph-grid', 'nph-stack'].map((t) => `[${t}](references/summaries/components/${t}.md)`),
    '[nph-page-header](references/summaries/blocks/page-header.md)',
    '[blocks](references/blocks.md)',
    '[evidence](references/usage-evidence.md)',
    '[index](references/index.md)',
  ].join('\n');
  const design = [
    ...['hard-rules', 'selection-criteria', 'dark-mode-and-accessibility', 'anti-patterns', 'icons', 'theme-contract', 'gap-procedure'].map((f) => `[${f}](references/${f}.md)`),
    '[tokens](references/tokens/index.md)',
  ].join('\n');
  put('skills/nephos-choose-component/SKILL.md', SKILL_MD('nephos-choose-component', choose));
  put('skills/nephos-design-contract/SKILL.md', SKILL_MD('nephos-design-contract', design));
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
    assert.deepEqual(Object.keys(CHILD_PIECES).sort(), ['nph-accordion-item', 'nph-file-upload-item', 'nph-grid-item', 'nph-stack-item']);
  });
});

describe('the summaries', () => {
  const summary = (tag) => read(`${REFERENCES_DIR}/summaries/components/${tag}.md`);
  it('writes one summary per component and per block, beside the full reference', () => {
    assert.equal(run(root, { log: quiet }), 0);
    for (const f of ['components/nph-badge.md', 'components/nph-button.md', 'components/nph-accordion.md', 'blocks/page-header.md']) {
      assert.ok(read(`${REFERENCES_DIR}/summaries/${f}`).length > 0, f);
    }
  });
  it('carries what is needed to choose the piece, copied from the sheet', () => {
    run(root, { log: quiet });
    const text = summary('nph-badge');
    assert.match(text, /^# nph-badge \(summary\)$/m);
    assert.match(text, /Import: `@iatec\/nephos\/nph-badge`/);
    assert.match(text, /^## What it solves\n\nLabels the state of an item\.$/m);
    assert.match(text, /^- To label a state\.$/m);
    assert.match(text, /^- As a button: use nph-button\.$/m);
    assert.match(text, /^- `emphasis` \(axis appearance\): solid for weight, light for calm\.$/m);
    assert.match(text, /^- combines_with: nph-button$/m);
    assert.match(text, /^- Use it for a state\.$/m);
  });
  it('lists the API without its constraint, and says where the constraint is', () => {
    run(root, { log: quiet });
    const text = summary('nph-badge');
    assert.match(text, /\| Name \| Type \| Values \| Required \| Default \|/);
    assert.match(text, /\| `text` \| string \|  \| true \| empty \|/);
    assert.doesNotMatch(text, /One or two words\./);
    assert.doesNotMatch(text, /Accessibility|Text only\./);
    assert.match(text, /Events \(manifest\): `nph-badge-change`\./);
    assert.match(text, /\]\(\.\.\/\.\.\/components\/nph-badge\.md\)/);
    assert.match(text, /Before you write the tag, open the \[full reference\]/);
    assert.match(read(`${REFERENCES_DIR}/components/nph-badge.md`), /One or two words\./);
  });
  it('is shorter than the full reference', () => {
    run(root, { log: quiet });
    assert.ok(summary('nph-badge').length < read(`${REFERENCES_DIR}/components/nph-badge.md`).length);
  });
  it('links the summary, and not the full reference, from the index, the blocks and the evidence', () => {
    run(root, { log: quiet });
    assert.match(read(`${REFERENCES_DIR}/index.md`), /\[`nph-badge`\]\(summaries\/components\/nph-badge\.md\)/);
    assert.match(read(`${REFERENCES_DIR}/index.md`), /\[`nph-page-header`\]\(summaries\/blocks\/page-header\.md\)/);
    assert.match(read(`${REFERENCES_DIR}/blocks.md`), /\(summaries\/blocks\/page-header\.md\)/);
    assert.match(read(`${REFERENCES_DIR}/usage-evidence.md`), /\(summaries\/components\/nph-badge\.md\)/);
  });
  it('--check fails when a sheet changes without regenerating, and when a summary is edited by hand', () => {
    run(root, { log: quiet });
    put(`${REFERENCES_DIR}/summaries/components/nph-button.md`, 'edited\n');
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('summaries/components/nph-button.md: stale')), messages.join('\n'));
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
    const skill = (text) => put('skills/nephos-design-contract/SKILL.md', SKILL_MD('nephos-design-contract', `${text}\n${readLinks()}`));
    skill('Use color/background and never badge/ghost-background.');
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('SKILL.md: names the token badge/ghost-background')), messages.join('\n'));
    skill('Use color/background.');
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

const DESIGN_REFS = REFERENCES_DIR.replace('nephos-choose-component', 'nephos-design-contract');

describe('the design reference', () => {
  it('writes the seven files from the sections and the header of design.md', () => {
    assert.equal(run(root, { log: quiet }), 0);
    for (const f of ['hard-rules', 'selection-criteria', 'dark-mode-and-accessibility', 'anti-patterns', 'icons', 'theme-contract', 'gap-procedure']) {
      assert.ok(read(`${DESIGN_REFS}/${f}.md`).length > 0, f);
    }
    assert.match(read(`${DESIGN_REFS}/hard-rules.md`), /1\. Every component has the prefix nph-\./);
    assert.match(read(`${DESIGN_REFS}/gap-procedure.md`), /Inherit or ask\./);
  });

  it('copies every foundation of section 2, in order, with its heading', () => {
    run(root, { log: quiet });
    const text = read(`${DESIGN_REFS}/selection-criteria.md`);
    const headings = [...text.matchAll(/^## (\d+[a-z]?)\. /gm)].map((m) => m[1]);
    assert.deepEqual(headings, ['2', '2b', '2c', '2d', '2e', '2f', '2g', '2h', '2i']);
    assert.match(text, /Question of chart color\./);
  });

  it('groups the anti-patterns by theme and keeps the code of each row', () => {
    run(root, { log: quiet });
    const text = read(`${DESIGN_REFS}/anti-patterns.md`);
    assert.match(text, /## General rules and color \(section 2\)[\s\S]*\| A1 \| Consume the core layer/);
    assert.match(text, /## Typography \(section 2b\)[\s\S]*\| A16 \| Write a literal size/);
    assert.match(text, /## Icons \(section 2h\)[\s\S]*\| A70b \| Use Sharp/);
    assert.match(text, /There are 4 rows \(A1 to A70b/);
  });

  it('lists the icon and license rules and the brands from the header', () => {
    run(root, { log: quiet });
    assert.match(read(`${DESIGN_REFS}/icons.md`), /\| The license key \| An environment variable\. \|/);
    assert.match(read(`${DESIGN_REFS}/icons.md`), /\| Forbidden styles \| thin, sharp \|/);
    assert.match(read(`${DESIGN_REFS}/icons.md`), /\| A70b \| Use Sharp \|/);
    assert.match(read(`${DESIGN_REFS}/theme-contract.md`), /The brands of the `theme` collection are Alpha, Beta\./);
  });

  it('--check fails when design.md changes without regenerating', () => {
    run(root, { log: quiet });
    put('design.md', DESIGN.replace('Elevation lightens.', 'Elevation darkens.'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('dark-mode-and-accessibility.md: stale')), messages.join('\n'));
  });

  it('fails when a section is missing', () => {
    put('design.md', DESIGN.replace('## 4. Accessibility', '## 4x. Something else'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('the section 4 does not exist')), messages.join('\n'));
  });

  it('fails when an anti-pattern falls outside every group', () => {
    put('design.md', DESIGN.replace('| A70b | Use Sharp |', '| A70b | Use Sharp |\n| A200 | Something new |'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('A200 falls outside every group')), messages.join('\n'));
  });

  it('fails when the header lacks a rule the reference copies', () => {
    put('design.md', DESIGN.replace('  build: "Pulled at build time."\n', ''));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => /the header has no \w+\.build/.test(m)), messages.join('\n'));
  });
});

describe('the blocks and the evidence of use', () => {
  const BLOCK = (extra = '') => SHEET('page-header', 'block', extra).replace('combines_with: [nph-button]', 'combines_with: [nph-button]\n  requires: [nph-button]\n  layout_context: "A listing screen."');

  it('lists each block with what it requires and where it lives', () => {
    put('fichas/blocos/page-header.md', BLOCK());
    run(root, { log: quiet });
    const text = read(`${REFERENCES_DIR}/blocks.md`);
    assert.match(text, /\| \[`nph-page-header`\]\(summaries\/blocks\/page-header\.md\) \| nph-button \| A listing screen\. \|/);
    assert.match(text, /not a recipe/);
  });

  it('says none when no piece uses it yet, and shows the text when one does', () => {
    put('fichas/nph-badge.md', SHEET('nph-badge', 'component', 'sources:\n  usage_evidence: "none in code yet"\n'));
    put('fichas/nph-button.md', SHEET('nph-button', 'component', 'sources:\n  usage_evidence: "pending — no approved screen consumes the button yet"\n'));
    put('fichas/nph-accordion.md', SHEET('nph-accordion', 'component', 'sources:\n  usage_evidence: "the Examples section of its Docs page"\n') + 'The items are nph-accordion-item.\n');
    run(root, { log: quiet });
    const rows = read(`${REFERENCES_DIR}/usage-evidence.md`).split('\n');
    assert.match(rows.find((l) => l.includes('`nph-badge`')), /\| none \| none in code yet \|/);
    assert.match(rows.find((l) => l.includes('`nph-button`')), /\| none \| pending/);
    assert.match(rows.find((l) => l.includes('`nph-accordion`')), /\| see text \| the Examples section of its Docs page \|/);
    assert.match(rows.find((l) => l.includes('`nph-file-upload`')), /\| none \| \(not recorded\) \|/);
  });
});

describe('the text written by hand', () => {
  const fails = (match) => {
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => match.test(m)), messages.join('\n'));
  };
  const designSkill = (text, name = 'nephos-design-contract') => put('skills/nephos-design-contract/SKILL.md', SKILL_MD(name, `${text}\n${readLinks()}`));

  it('passes with the seeded skills', () => {
    run(root, { log: quiet });
    assert.equal(run(root, { check: true, log: quiet }), 0);
  });

  it('fails when a skill has no SKILL.md', () => {
    rmSync(join(root, 'skills/nephos-choose-component/SKILL.md'));
    fails(/skills\/nephos-choose-component: has no SKILL\.md/);
  });

  it('fails when the front matter is missing, misnamed or has no description', () => {
    put('skills/nephos-design-contract/SKILL.md', '# no front matter\n');
    fails(/has no front matter on line 1/);
    designSkill('x', 'other-name');
    fails(/the front matter name is "other-name" and the folder is "nephos-design-contract"/);
    put('skills/nephos-design-contract/SKILL.md', '---\nname: nephos-design-contract\n---\n');
    fails(/the front matter has no description/);
  });

  it('fails when the description is longer than the format allows', () => {
    const links = readLinks();
    put('skills/nephos-design-contract/SKILL.md', `---\nname: nephos-design-contract\ndescription: ${'x'.repeat(1025)}\n---\n${links}\n`);
    fails(/the description has 1025 characters/);
  });

  it('fails when a link does not resolve', () => {
    run(root, { log: quiet });
    designSkill('See [gone](references/gone.md).');
    fails(/the link references\/gone\.md does not resolve/);
  });

  it('fails when the text names a piece that does not exist', () => {
    designSkill('Use nph-ghost for that.');
    fails(/names nph-ghost, which is not a piece/);
  });

  it('accepts a piece that does not exist but that the sheets cite as absent', () => {
    designSkill('Never write nph-alert-dialog.');
    assert.equal(run(root, { log: quiet }), 0);
  });

  it('fails when the text cites an anti-pattern that is not a row of section 5', () => {
    designSkill('Refuse it (A99).');
    fails(/cites the anti-pattern A99/);
    designSkill('Refuse it (A70b and A2).');
    assert.equal(run(root, { log: quiet }), 0);
  });

  it('fails when the text cites a section that design.md does not have', () => {
    designSkill('See §7 for that.');
    fails(/cites §7, which is not a section of design\.md/);
    designSkill('See §2b and §8.');
    assert.equal(run(root, { log: quiet }), 0);
  });

  it('fails when the choice skill leaves a piece out', () => {
    const text = read('skills/nephos-choose-component/SKILL.md').replace('[nph-button](references/summaries/components/nph-button.md)\n', '');
    put('skills/nephos-choose-component/SKILL.md', text);
    fails(/does not link to the summary of nph-button/);
  });

  describe('the neighbor of a line of the tree', () => {
    const withLine = (line) => {
      const text = read('skills/nephos-choose-component/SKILL.md');
      put('skills/nephos-choose-component/SKILL.md', `${text}\n${line}\n`);
    };
    const BADGE = '- [`nph-badge`](references/summaries/components/nph-badge.md):';
    it('accepts a neighbor that the sheet of the piece names', () => {
      withLine(`${BADGE} labels a state. Not as a button (\`nph-button\`).`);
      run(root, { log: quiet });
      assert.equal(run(root, { check: true, log: quiet }), 0);
    });
    it('accepts a neighbor that only the sheet of the neighbor names, and one named in words', () => {
      put('fichas/nph-button.md', SHEET('nph-button', 'component', 'sources:\n  usage_evidence: "Not for a state: use nph-badge."\n'));
      put('fichas/nph-badge.md', SHEET('nph-badge', 'component', 'sources:\n  usage_evidence: "The Page header block shows it."\n'));
      withLine(`- [\`nph-button\`](references/summaries/components/nph-button.md): an action. Not for a state (\`nph-badge\`).`);
      withLine(`${BADGE} labels a state, in the title (\`nph-page-header\`).`);
      run(root, { log: quiet });
      assert.equal(run(root, { check: true, log: quiet }), 0);
    });
    it('fails when neither sheet names the neighbor', () => {
      withLine(`${BADGE} labels a state. Not for a file (\`nph-file-upload\`).`);
      fails(/the line of nph-badge names nph-file-upload, which neither sheet names/);
    });
    it('does not hold a name that is not a piece with a sheet', () => {
      withLine(`${BADGE} labels a state. Not for a row (\`nph-accordion-item\`).`);
      run(root, { log: quiet });
      assert.equal(run(root, { check: true, log: quiet }), 0);
    });
  });
  it('fails when the choice skill leaves out the blocks or the evidence', () => {
    const text = read('skills/nephos-choose-component/SKILL.md').replace('[blocks](references/blocks.md)\n', '').replace('[evidence](references/usage-evidence.md)\n', '');
    put('skills/nephos-choose-component/SKILL.md', text);
    fails(/does not link to skills\/nephos-choose-component\/references\/blocks\.md/);
    fails(/does not link to skills\/nephos-choose-component\/references\/usage-evidence\.md/);
  });

  it('fails when the design skill leaves a reference out', () => {
    const text = read('skills/nephos-design-contract/SKILL.md').replace('[icons](references/icons.md)\n', '');
    put('skills/nephos-design-contract/SKILL.md', text);
    fails(/does not link to skills\/nephos-design-contract\/references\/icons\.md/);
  });

  it('does not hold skills/evaluation to the rules of a skill', () => {
    run(root, { log: quiet });
    put('skills/evaluation/README.md', '# Scenarios\nSee [x](nowhere.md) and nph-ghost and A99.\n');
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.every((m) => !m.includes('nph-ghost') && !m.includes('A99')), messages.join('\n'));
    assert.ok(messages.some((m) => m.includes('the link nowhere.md does not resolve')), messages.join('\n'));
  });
});

describe('the framework references', () => {
  const ROW = (tag, component, extra = '') => `
  {
    tag: '${tag}',
    Component: ${component},
    inputs: ['value' as const satisfies keyof PropsOf<typeof ${component}>],
    events: [{ prop: 'onNphChange' as const satisfies keyof PropsOf<typeof ${component}>, name: 'nph-change' }],
    native: [{ prop: 'onChange' as const, name: 'change' }, { prop: 'onInput' as const, name: 'input' }, { prop: 'onCancel' as const, name: 'cancel' }],
    models: [${extra}],
  },`;
  const TABLE = (extra) => `export const ELEMENTS = [${ROW('nph-badge', 'NphBadge')}${ROW('nph-button', 'NphButton', extra)}\n];\n`;
  const exportsOf = (extra = {}) => JSON.stringify({ name: 'pkg', exports: { '.': './x', './nph-*': './y', ...extra } });
  const FW = (name) => `skills/nephos-${name}`;
  const skill = (name, body) => put(`${FW(name)}/SKILL.md`, SKILL_MD(`nephos-${name}`, `[elements](references/elements.md)\n${body}`));

  beforeEach(() => {
    put('packages/react/src/testing/elements-table.ts', TABLE(''));
    put('packages/react/package.json', exportsOf());
    put('packages/vue/src/testing/elements-table.ts', TABLE("{ name: 'modelValue' as const, prop: 'value', event: 'input', kind: 'value' }"));
    put('packages/vue/package.json', exportsOf());
    put('packages/angular/package.json', JSON.stringify({ exports: { '.': './src/public-api.ts', './nph-button': './nph-button/nph-button.component.ts', './toast': './toast/toast.ts' } }));
    put('packages/angular/src/public-api.ts', 'export class NphPlatform {}\n');
    put('packages/angular/toast/toast.ts', 'export class NphToastController {}\n');
    put('packages/angular/nph-button/nph-button.component.ts', 'export class NphButtonComponent {\n  readonly nphChange: OutputEmitterRef<CustomEvent> = output();\n}\nexport class NphButtonControlDirective {\n  readonly touch: OutputEmitterRef<void> = output();\n}\n');
    put('packages/angular/scripts/form-controls.json', JSON.stringify({ controls: { 'nph-button': { kind: 'value', properties: ['value'] } } }));
    for (const name of ['react', 'vue', 'angular']) skill(name, '');
  });

  it('writes a table for each framework whose package is in the repository', () => {
    assert.equal(run(root, { log: quiet }), 0);
    assert.match(read(`${FW('react')}/references/elements.md`), /\| `nph-button` \| `@iatec\/nephos-react\/nph-button` \| `NphButton` \| `onNphChange` \| `value` \| `onCancel` \|/);
    assert.match(read(`${FW('vue')}/references/elements.md`), /\| `nph-button` \| `@iatec\/nephos-vue\/nph-button` \| `NphButton` \| `@nph-change` \| v-model \(value, on input\) \| `@cancel` \|/);
    assert.match(read(`${FW('angular')}/references/elements.md`), /\| `nph-button` \| `@iatec\/nephos-angular\/nph-button` \| `NphButtonComponent` \| `nphChange` \| `NphButtonControlDirective` \| value: value \|/);
  });

  it('leaves the touch output of a control out of the outputs', () => {
    run(root, { log: quiet });
    assert.doesNotMatch(read(`${FW('angular')}/references/elements.md`), /`touch`/);
  });

  it('skips a framework with no package, and then asks nothing of its skill', () => {
    rmSync(join(root, 'packages/vue'), { recursive: true });
    rmSync(join(root, `${FW('vue')}`), { recursive: true });
    assert.equal(run(root, { log: quiet }), 0);
    assert.throws(() => read(`${FW('vue')}/references/elements.md`));
  });

  it('--check fails when the table of a package changes without regenerating', () => {
    run(root, { log: quiet });
    put('packages/react/src/testing/elements-table.ts', TABLE('').replace('onNphChange', 'onNphPick').replace("'nph-change'", "'nph-pick'"));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('nephos-react/references/elements.md: stale')), messages.join('\n'));
  });

  it('fails when the skill does not link to its table', () => {
    put(`${FW('react')}/SKILL.md`, SKILL_MD('nephos-react', 'No link.'));
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('nephos-react/SKILL.md: does not link to skills/nephos-react/references/elements.md')), messages.join('\n'));
  });

  it('fails when the text imports a path the package does not export', () => {
    skill('angular', "Use `@iatec/nephos-angular/dialog` and `@iatec/nephos-angular/toast`.");
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('imports @iatec/nephos-angular/dialog, which the package does not export')), messages.join('\n'));
    assert.ok(messages.every((m) => !m.includes('angular/toast,')), messages.join('\n'));
  });

  it('accepts the entry point of a piece through the pattern, and rejects a name that is not a piece', () => {
    skill('react', 'Use `@iatec/nephos-react/nph-button` and `@iatec/nephos-react`.');
    run(root, { log: quiet });
    assert.equal(run(root, { check: true, log: quiet }), 0);
    skill('react', 'Use `@iatec/nephos-react/nph-ghost`.');
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('imports @iatec/nephos-react/nph-ghost')), messages.join('\n'));
  });

  it('fails when the text names an event that no wrapper holds', () => {
    skill('react', 'Use onNphChange and onNphGhost.');
    skill('vue', 'Use @nph-change and @nph-ghost.');
    skill('angular', 'Use (nphChange) and (nphGhost).');
    const messages = [];
    assert.equal(run(root, { check: true, log: (m) => messages.push(m) }), 1);
    assert.ok(messages.some((m) => m.includes('the event prop onNphGhost')), messages.join('\n'));
    assert.ok(messages.some((m) => m.includes('the listener @nph-ghost')), messages.join('\n'));
    assert.ok(messages.some((m) => m.includes('the output nphGhost')), messages.join('\n'));
    assert.ok(messages.every((m) => !/onNphChange,|@nph-change,|output nphChange/.test(m)), messages.join('\n'));
  });
});
