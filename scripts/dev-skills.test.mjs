/**
 * Tests of the skills for whoever changes this repository, in `.kiro/skills/` (P155): the format Kiro reads, the rules of authoring that a
 * test can see, and that every command and file a skill names exists.
 *
 * Run with: node --test scripts/dev-skills.test.mjs, part of npm run test:dev-skills.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = '.kiro/skills';
const read = (path) => readFileSync(join(root, path), 'utf8');
const names = readdirSync(join(root, SKILLS), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
const scripts = JSON.parse(read('package.json')).scripts;

/** The files under a folder, relative to it. */
function filesUnder(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? filesUnder(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`],
  );
}

/** The links of a Markdown text that point to a file: `[text](path)` with no scheme and no anchor only. */
function fileLinks(text) {
  return [...text.matchAll(/\[[^\]]*\]\(([^)#\s]+)(?:#[^)]*)?\)/g)].map((match) => match[1]).filter((target) => !/^[a-z]+:/.test(target));
}

describe('the skills of the contributor', () => {
  it('are the two the decision names, and no more without a decision', () => {
    assert.deepEqual(names.sort(), ['nephos-component-audit', 'nephos-pr-proof']);
  });

  for (const name of names) {
    const skill = `${SKILLS}/${name}/SKILL.md`;
    const text = read(skill);
    const front = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '';
    const field = (key) => new RegExp(`^${key}: (.+)$`, 'm').exec(front)?.[1] ?? '';

    describe(name, () => {
      it('has a name that is its folder, in lowercase letters, numbers and hyphens, up to 64 characters', () => {
        assert.equal(field('name'), name);
        assert.match(name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.ok(name.length <= 64);
      });
      it('has a description of up to 1024 characters that says what it does and when to use it, in the third person', () => {
        const description = field('description');
        assert.ok(description.length > 0 && description.length <= 1024, `${description.length} characters`);
        assert.match(description, /\bUse when\b/);
        assert.doesNotMatch(description, /^(?:I|You|We)\b|\b(?:I can|you can|I will)\b/i);
      });
      it('keeps the body under 500 lines, as the guidelines for authoring a skill ask', () => {
        assert.ok(text.split('\n').length < 500);
      });
      it('has no front matter field Kiro does not read', () => {
        for (const line of front.split('\n').filter((entry) => /^[a-z-]+:/.test(entry))) {
          assert.ok(['name', 'description', 'license', 'compatibility', 'metadata'].includes(line.split(':')[0]), line);
        }
      });
      it('links only files that exist, and links every file of references/, one level deep', () => {
        for (const target of fileLinks(text)) assert.ok(existsSync(join(root, SKILLS, name, target)), `${target} does not exist`);
        const linked = new Set(fileLinks(text).map((target) => normalize(join(SKILLS, name, target))));
        for (const file of filesUnder(`${SKILLS}/${name}`).filter((path) => path.includes('/references/'))) {
          assert.ok(linked.has(normalize(file)), `${file} is not linked from SKILL.md`);
          assert.equal(fileLinks(read(file)).length, 0, `${file} links another file: references stay one level deep`);
        }
      });
      it('names only npm scripts and files of scripts/ that exist', () => {
        const everything = filesUnder(`${SKILLS}/${name}`).filter((path) => path.endsWith('.md')).map(read).join('\n');
        for (const match of everything.matchAll(/npm run ([\w:-]+)/g)) assert.ok(scripts[match[1]] !== undefined, `npm run ${match[1]} is not a script`);
        for (const match of everything.matchAll(/node (scripts\/[\w.-]+\.mjs)/g)) assert.ok(existsSync(join(root, match[1])), `${match[1]} does not exist`);
      });
      it('has evaluation scenarios, at least three, written before the text', () => {
        const file = `${SKILLS}/${name}/evaluation/scenarios.json`;
        assert.ok(existsSync(join(root, file)), `${file} does not exist`);
        const { scenarios } = JSON.parse(read(file));
        assert.ok(scenarios.length >= 3);
        for (const scenario of scenarios) assert.ok(scenario.id && scenario.request, JSON.stringify(scenario).slice(0, 60));
      });
    });
  }
});

describe('the skill of the audit', () => {
  const text = read(`${SKILLS}/nephos-component-audit/SKILL.md`);
  it('is read-only: it says so, and names no command that writes files as a step', () => {
    assert.match(text, /read-only/);
    assert.doesNotMatch(text, /^\s*-\s*\[ \].*npm run generate:(?!.*check)/m);
  });
  it('explains every code of check that the script can print', () => {
    const lib = read('scripts/audit-component-lib.mjs');
    const checks = [...lib.matchAll(/add\('check', '([\w-]+)'/g)].map((match) => match[1]);
    assert.ok(checks.length >= 5);
    for (const code of new Set(checks)) assert.ok(text.includes(`\`${code}\``), `the skill does not explain ${code}`);
  });
});

describe('the skill of the proofs', () => {
  const text = read(`${SKILLS}/nephos-pr-proof/SKILL.md`);
  it('says the commands of the review that AGENTS.md says', () => {
    assert.ok(text.includes('gh pr edit <number> --add-reviewer @copilot'));
    assert.match(text, /never merges its own pull request/);
  });
  it('names each category whose flow is a judgment', async () => {
    const { CATEGORIES } = await import('./pr-proof-lib.mjs');
    for (const [category, value] of Object.entries(CATEGORIES)) if (value.direct === 'judgment') assert.ok(text.includes(`\`${category}\``), category);
  });
});
