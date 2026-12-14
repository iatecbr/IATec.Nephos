/**
 * Tests of the plan that says how a change goes into `v/5.0.0` and which proofs it needs (`scripts/pr-proof-lib.mjs`, `scripts/pr-proof.mjs`).
 *
 * It runs the scenarios of `.kiro/skills/nephos-pr-proof/evaluation/scenarios.json`, and reads the table of `AGENTS.md`, so the plan cannot
 * say something the rule does not.
 *
 * Run with: node --test scripts/pr-proof.test.mjs, part of npm run test:dev-skills.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { CATEGORIES, categoryOf, plan, render } from './pr-proof-lib.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(root, path), 'utf8');
const { scenarios } = JSON.parse(read('.kiro/skills/nephos-pr-proof/evaluation/scenarios.json'));

describe('the scenarios of the skill', () => {
  for (const scenario of scenarios) {
    it(`${scenario.id}: ${scenario.expected.flow}`, () => {
      const result = plan(scenario.changed);
      assert.equal(result.flow, scenario.expected.flow);
      assert.deepEqual(result.categories, scenario.expected.categories);
      assert.deepEqual(result.judgment, scenario.expected.judgment);
      for (const command of scenario.expected.proofs) assert.ok(result.proofs.includes(command), `${scenario.id} lacks ${command}`);
    });
  }
  it('are at least three, and each has a request, the changed files and what is expected', () => {
    assert.ok(scenarios.length >= 3);
    for (const scenario of scenarios) {
      assert.ok(scenario.id && scenario.request && scenario.changed.length > 0 && scenario.expected.flow, scenario.id);
    }
    assert.equal(new Set(scenarios.map((scenario) => scenario.id)).size, scenarios.length);
  });
});

describe('the category of a path', () => {
  const table = {
    'docs/operacao/tarefas/DSA-1.md': 'operation',
    'packages/web-components/src/tokens/source/core.tokens.json': 'tokens',
    'packages/web-components/src/tokens/generated/tokens.css': 'tokens',
    'docs/decisoes-tecnicas.md': 'decision',
    'AGENTS.md': 'rules',
    'contributing.md': 'rules',
    'fichas/nph-button.md': 'sheet',
    'fichas/blocos/page-header.md': 'sheet',
    'packages/web-components/src/components/nph-button/nph-button.ts': 'component',
    'packages/web-components/src/blocs/nph-shell/nph-shell.css': 'component',
    'packages/web-components/src/shared/metadata/metadata.ts': 'component',
    'packages/behaviors/src/core/roving.ts': 'behaviors',
    'packages/angular/nph-button/nph-button.component.ts': 'wrappers',
    'packages/react/src/elements/nph-button/nph-button.ts': 'wrappers',
    'packages/angular/scripts/generate.mjs': 'scripts',
    'packages/web-components/scripts/build-lib.mjs': 'scripts',
    'scripts/test-naming.mjs': 'scripts',
    '.storybook/main.ts': 'storybook',
    'stories/welcome.stories.js': 'storybook',
    'skills/nephos-react/SKILL.md': 'skills',
    '.kiro/skills/nephos-pr-proof/SKILL.md': 'dev-skills',
    '.kiro/hooks/generate-wrappers.json': 'config',
    'package.json': 'config',
    'packages/angular/package.json': 'config',
    'azure-pipelines.yml': 'config',
    '.oxlintrc.json': 'config',
    'apps/angular-poc/src/app/app.ts': 'apps',
    'docs/consuming.md': 'docs',
    'design.md': 'docs',
    'README.md': 'docs',
    'tools/run.sh': 'unknown',
  };
  for (const [path, category] of Object.entries(table)) {
    it(`${path} is ${category}`, () => {
      assert.equal(categoryOf(path), category);
    });
  }
});

describe('the flow', () => {
  it('is a direct push only when every file is of a category that goes by push with no judgment', () => {
    assert.equal(plan(['docs/operacao/tarefas/a.md', 'packages/web-components/src/tokens/source/core.tokens.json']).flow, 'direct-push');
    assert.equal(plan(['docs/operacao/tarefas/a.md', 'scripts/test-naming.mjs']).flow, 'pull-request');
  });
  it('is a pull request, with the category named as a judgment, for a text that may or may not change a rule', () => {
    for (const path of ['docs/consuming.md', 'docs/decisoes-tecnicas.md', 'AGENTS.md']) {
      const result = plan([path]);
      assert.equal(result.flow, 'pull-request', path);
      assert.deepEqual(result.judgment, [categoryOf(path)], path);
      assert.deepEqual(result.forced, [], path);
    }
  });
  it('is a pull request when the change is of what always goes by pull request', () => {
    for (const path of ['fichas/nph-button.md', 'packages/web-components/src/components/nph-button/nph-button.ts', 'scripts/a.mjs', 'package.json', 'skills/x/SKILL.md', '.kiro/skills/x/SKILL.md', 'apps/x/y.ts']) {
      assert.equal(plan([path]).flow, 'pull-request', path);
      assert.deepEqual(plan([path]).forced, [categoryOf(path)], path);
    }
  });
  it('proves nothing for no file', () => {
    assert.equal(plan([]).proofs.length, 0);
    assert.match(render(plan([])), /nothing to prove/);
  });
});

describe('the proofs', () => {
  it('run in an order where what builds comes before what reads the build, and the count of the lint after the builds', () => {
    const { proofs } = plan(['packages/web-components/src/components/nph-chip/nph-chip.ts']);
    const at = (command) => proofs.indexOf(command);
    assert.ok(at('npm run build:lib') < at('npm test'));
    assert.ok(at('npm run build:lib') < at('npm run lint:ratchet'));
    assert.ok(at('npm run generate:wrappers:check') < at('npm run lint:ratchet'));
    assert.equal(proofs.at(-1), 'git diff --check');
  });
  it('count the lint warnings after the builds for any change of code, and not for a text', () => {
    for (const path of ['scripts/a.mjs', 'packages/behaviors/src/core/a.ts', 'apps/vue-poc/src/a.ts', '.storybook/main.ts']) assert.ok(plan([path]).proofs.includes('npm run lint:ratchet'), path);
    for (const path of ['fichas/nph-button.md', 'docs/consuming.md', 'AGENTS.md', 'package.json']) assert.ok(!plan([path]).proofs.includes('npm run lint:ratchet'), path);
  });
  it('repeat no command, and name each only once whatever the number of files', () => {
    const { proofs } = plan(['scripts/a.mjs', 'scripts/b.mjs', 'packages/web-components/src/components/nph-chip/nph-chip.ts']);
    assert.equal(new Set(proofs).size, proofs.length);
  });
  it('add the tests of the script a change touches', () => {
    assert.ok(plan(['scripts/wrapper-read-lib.mjs']).proofs.includes('npm run test:generators'));
    assert.ok(plan(['scripts/skill-impact-lib.mjs']).proofs.includes('npm run test:skills'));
    assert.ok(plan(['scripts/lint-ratchet.mjs']).proofs.includes('npm run test:lint'));
    assert.ok(plan(['scripts/pr-proof.mjs']).proofs.includes('npm run test:dev-skills'));
    assert.ok(plan(['scripts/build-tokens.mjs']).proofs.includes('npm run test:tokens'));
    assert.ok(plan(['packages/react/scripts/generate.mjs']).proofs.includes('npm run generate:wrappers:check'));
  });
  it('are npm scripts and files that exist', () => {
    const scripts = JSON.parse(read('package.json')).scripts;
    for (const category of Object.values(CATEGORIES)) {
      for (const command of category.proofs) {
        const npm = /^npm run ([\w:-]+)$/.exec(command)?.[1];
        if (npm !== undefined) assert.ok(scripts[npm] !== undefined, `${command} is not a script of package.json`);
        const node = /^node (scripts\/[\w.-]+)$/.exec(command)?.[1];
        if (node !== undefined) assert.ok(read(node).length > 0, `${command} is not a file`);
      }
    }
  });
});

describe('AGENTS.md', () => {
  const agents = read('AGENTS.md');
  const rows = agents
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^\| (Task and evidence record|Token-only|Text fix|Record of an already approved technical decision)/.test(line));
  const categoryOfRow = { 'Task and evidence record': 'operation', 'Token-only': 'tokens', 'Text fix': 'docs', 'Record of an already approved technical decision': 'decision' };
  const commandsOf = (row) =>
    [...row.split('|')[2].matchAll(/`([^`]+)`/g)].map((match) => match[1]).filter((text) => /^(npm |node |git )/.test(text));
  it('has the four rows of the table of the direct push', () => {
    assert.equal(rows.length, 4);
  });
  for (const key of Object.keys(categoryOfRow)) {
    it(`gives "${key}" no proof that the plan lacks`, () => {
      const row = rows.find((line) => line.startsWith(`| ${key}`));
      const category = CATEGORIES[categoryOfRow[key]];
      const commands = commandsOf(row);
      assert.ok(commands.length > 0, row);
      for (const command of commands) assert.ok(category.proofs.includes(command), `${categoryOfRow[key]} lacks ${command}`);
    });
  }
  it('says that a pull request needs what the plan puts in the pull request categories', () => {
    const section = agents.slice(agents.indexOf('- **Pull request from the task branch to `v/5.0.0`**')).replace(/\s+/g, ' ');
    for (const word of ['component code', 'CSS', 'story and test', 'scripts', 'Storybook', 'dependency and configuration', 'component sheet', 'new technical decision']) {
      assert.ok(section.includes(word), `AGENTS.md no longer says "${word}" goes by pull request`);
    }
    for (const category of ['component', 'scripts', 'storybook', 'config', 'sheet', 'rules']) assert.ok(CATEGORIES[category] !== undefined, category);
  });
  it('says the Copilot command the plan prints', () => {
    assert.ok(agents.includes('gh pr edit <number> --add-reviewer @copilot'));
    assert.match(render(plan(['scripts/a.mjs'])), /gh pr edit <number> --add-reviewer @copilot/);
  });
});

describe('the text', () => {
  it('names the flow, the categories and the numbered proofs', () => {
    const text = render(plan(['scripts/a.mjs']));
    assert.match(text, /^Changed: 1 file\(s\) in 1 category\(ies\)\./);
    assert.match(text, /Flow: pull request from a short branch off origin\/v\/5\.0\.0 to v\/5\.0\.0, because of scripts\./);
    assert.match(text, /\n {2}1\. /);
  });
  it('says the judgment it does not make', () => {
    const text = render(plan(['AGENTS.md']));
    assert.match(text, /Judgment, not decided here:\n {2}rules: /);
    assert.match(text, /when in doubt, a pull request/);
  });
  it('says a direct push is in a single push, after the proofs', () => {
    assert.match(render(plan(['docs/operacao/tarefas/a.md'])), /Flow: direct push to v\/5\.0\.0, after the proofs below pass, in a single push\./);
  });
});

describe('the command', () => {
  const run = (...args) => spawnSync(process.execPath, [join(root, 'scripts/pr-proof.mjs'), ...args], { cwd: root, encoding: 'utf8' });
  it('answers for a list of files with no git', () => {
    const result = run('--files', 'scripts/a.mjs,docs/operacao/tarefas/a.md');
    assert.equal(result.status, 0);
    assert.match(result.stdout, /Flow: pull request/);
  });
  it('prints the plan as JSON', () => {
    const result = run('--files', 'docs/operacao/tarefas/a.md', '--json');
    assert.equal(JSON.parse(result.stdout).flow, 'direct-push');
  });
  it('exits 1 and says to fetch when the base is not a commit', () => {
    const result = run('--base', 'no-such-ref');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /no-such-ref is not a commit or a branch/);
  });
});
