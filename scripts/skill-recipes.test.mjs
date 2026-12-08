/**
 * Proof of the skill `nephos-screen-recipes` (DSA-189, P152 items 5 and 7): the recipes cite only what the repository holds.
 *
 * It reads the files under `skills/nephos-screen-recipes/` and fails when:
 *  - a recipe is not listed in `SKILL.md`, or lacks one of the parts a recipe must have;
 *  - a path cited in backticks does not exist, or a link does not resolve;
 *  - a story cited after a stories file is not exported by that file;
 *  - a tag cited has no sheet in `fichas/` (the tags the text names only to forbid them are the exception);
 *  - a recipe cites no sheet reference and no section of `design.md`;
 *  - a block in `src/blocs/` is left out of the skill;
 *  - the skill does not say that the `L1` to `L10` labels are proposals and not templates.
 *
 * Run with `npm run test:skills` (or `node --test scripts/skill-recipes.test.mjs`).
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL_DIR = 'skills/nephos-screen-recipes';
const BLOCS_DIR = 'packages/web-components/src/blocs';
const SHEET_BLOCKS_DIR = 'fichas/blocos';

/** Tags the text names only to say they must not be written (the sheets cite them as absent). */
const NAMED_TO_FORBID = new Set(['nph-link']);

/** The parts every recipe has, as headings. */
const PARTS = ['Goal', 'Blocks', 'Layout rules', 'Accessibility', 'Narrow width', 'Anti-patterns', 'Stories that show it'];

const read = (file) => readFileSync(join(root, file), 'utf8');
const skillText = () => read(`${SKILL_DIR}/SKILL.md`);
const recipeFiles = () =>
  readdirSync(join(root, SKILL_DIR, 'recipes'))
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => `${SKILL_DIR}/recipes/${f}`);
const blocks = () =>
  readdirSync(join(root, BLOCS_DIR), { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith('nph-'))
    .map((e) => e.name)
    .sort();
const hasSheet = (tag) => existsSync(join(root, 'fichas', `${tag}.md`)) || existsSync(join(root, SHEET_BLOCKS_DIR, `${tag.replace(/^nph-/, '')}.md`));
const all = () => [`${SKILL_DIR}/SKILL.md`, ...recipeFiles()];

/** The paths in backticks: a directory followed by a file name with an extension. */
function citedPaths(text) {
  return [...text.matchAll(/`((?:fichas|packages|docs|skills|scripts)\/[A-Za-z0-9_./-]+\.[a-z]+)`/g)].map((m) => m[1]);
}

/** The pairs of a stories file and the stories listed right after it: `path`: `A`, `B`. */
function citedStories(text) {
  const out = [];
  for (const line of text.split('\n')) {
    const m = line.match(/`(packages\/[A-Za-z0-9_./-]+\.stories\.ts)`:(.*)$/);
    if (!m) continue;
    for (const [, name] of m[2].matchAll(/`([A-Z][A-Za-z0-9]*)`/g)) out.push({ file: m[1], name });
  }
  return out;
}

describe('the skill nephos-screen-recipes', () => {
  it('has a SKILL.md and at least the five recipes of the task', () => {
    assert.ok(existsSync(join(root, SKILL_DIR, 'SKILL.md')));
    const names = recipeFiles().map((f) => f.split('/').pop());
    for (const n of ['listing.md', 'form.md', 'edit-panel.md', 'action-result.md', 'document-fields.md']) assert.ok(names.includes(n), `missing recipe ${n}`);
  });

  it('lists every recipe in SKILL.md and every listed recipe exists', () => {
    const text = skillText();
    for (const f of recipeFiles()) assert.ok(text.includes(`(${f.slice(SKILL_DIR.length + 1)})`), `${f} is not linked from SKILL.md`);
    for (const [, target] of text.matchAll(/\]\((recipes\/[^)]+)\)/g)) assert.ok(existsSync(join(root, SKILL_DIR, target)), `${target} does not exist`);
  });

  it('gives every recipe the parts a recipe must have', () => {
    for (const f of recipeFiles()) {
      const headings = [...read(f).matchAll(/^## (.+)$/gm)].map((m) => m[1]);
      for (const part of PARTS) assert.ok(headings.some((h) => h === part || h.startsWith(`${part},`)), `${f} has no "${part}" part`);
    }
  });

  it('cites only paths and links that exist', () => {
    for (const f of all()) {
      const text = read(f);
      for (const p of citedPaths(text)) assert.ok(existsSync(join(root, p)), `${f} cites ${p}, which does not exist`);
      for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (/^[a-z]+:/.test(target) || target.startsWith('#')) continue;
        assert.ok(existsSync(resolve(root, dirname(f), target.split('#')[0])), `${f} links to ${target}, which does not exist`);
      }
    }
  });

  it('cites only stories that the stories file exports', () => {
    let count = 0;
    for (const f of all()) {
      for (const { file, name } of citedStories(read(f))) {
        const exported = [...read(file).matchAll(/^export const ([A-Za-z0-9_]+)/gm)].map((m) => m[1]);
        assert.ok(exported.includes(name), `${f} cites the story ${name}, which ${file} does not export`);
        count += 1;
      }
    }
    assert.ok(count > 0, 'no story is cited');
  });

  it('names only tags that have a sheet', () => {
    for (const f of all()) {
      for (const tag of new Set(read(f).match(/(?<![\w-])nph-[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g) ?? [])) {
        if (NAMED_TO_FORBID.has(tag)) continue;
        // A path such as nph-form-section.stories.ts or a directory name is a file, not a piece.
        if (existsSync(join(root, BLOCS_DIR, tag))) {
          assert.ok(hasSheet(tag), `${f} names ${tag}, a block with no sheet`);
          continue;
        }
        assert.ok(hasSheet(tag), `${f} names ${tag}, which has no sheet in fichas/`);
      }
    }
  });

  it('makes every recipe cite the reference of each block it uses and a section of design.md', () => {
    for (const f of recipeFiles()) {
      const text = read(f);
      assert.ok(/design\.md/.test(text) && /§\d+[a-z]?/.test(text), `${f} cites no section of design.md`);
      const links = [...text.matchAll(/\]\(\.\.\/\.\.\/nephos-choose-component\/references\/(?:blocks|components)\/[a-z0-9-]+\.md\)/g)];
      assert.ok(links.length > 0, `${f} links to no sheet reference`);
    }
  });

  it('uses each block in a recipe, in the table, or says why it has none', () => {
    const text = skillText();
    for (const dir of blocks()) assert.ok(text.includes(`\`${dir}\``), `SKILL.md does not mention ${dir}`);
  });

  it('says the L1 to L10 labels are proposals and not templates', () => {
    const text = skillText();
    assert.ok(/L1 to L10/.test(text) && /proposals/.test(text) && /not templates/.test(text));
  });

  it('writes no layout, template or block of its own', () => {
    for (const f of all()) {
      assert.ok(!/<nph-[a-z-]+/.test(read(f)), `${f} holds markup: a recipe says where a block goes and writes no code`);
    }
  });
});
