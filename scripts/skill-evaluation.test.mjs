/**
 * Tests of the runner of the skill evaluation scenarios (P152, DSA-183).
 *
 * Run with: npm run test:skills. The runner reads the real repository (the sheets, design.md, the manifest of `npm run
 * build:lib` and the generated tables of the three framework packages), so each test copies `skills/evaluation/` into a
 * temporary folder, changes one scenario there and expects the runner to name the problem. None of them touches the tree.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { DESIGN_TOPICS, EVALUATION_DIR, FRAMEWORKS, FRAMEWORK_SCENARIOS, MIN_CHOICE, MIN_COMPOSITION, checkEvaluation, designRules, readImports, scanTags } from './skill-evaluation.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RUNNER = join(ROOT, 'scripts/skill-evaluation.mjs');

let dir;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'nephos-evaluation-'));
  cpSync(join(ROOT, EVALUATION_DIR), dir, { recursive: true });
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const read = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8'));
const write = (name, data) => writeFileSync(join(dir, name), `${JSON.stringify(data, null, 2)}\n`);
/** Changes a scenario file in the temporary folder and returns the problems of the runner. */
function change(name, fn) {
  const data = read(name);
  fn(data);
  write(name, data);
  return checkEvaluation({ root: ROOT, dir });
}
const mentions = (problems, text) => problems.some((p) => p.includes(text));
const scenario = (data, id) => data.scenarios.find((s) => s.id === id);

describe('the committed scenarios', () => {
  it('pass', () => {
    assert.deepEqual(checkEvaluation({ root: ROOT }), []);
  });

  it('have the groups the task asks for', () => {
    const choice = read('choice.json');
    assert.ok(choice.scenarios.length >= MIN_CHOICE);
    const design = read('design.json');
    assert.deepEqual([...new Set(design.scenarios.map((s) => s.topic))].filter((t) => DESIGN_TOPICS.includes(t)).sort(), [...DESIGN_TOPICS].sort());
    for (const framework of FRAMEWORKS) {
      assert.deepEqual(read(`framework-${framework}.json`).scenarios.map((s) => s.scenario), FRAMEWORK_SCENARIOS);
    }
  });
});

describe('the runner as a command', () => {
  it('exits 0 on the committed scenarios', () => {
    const run = spawnSync(process.execPath, [RUNNER], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
  });

  it('exits 1 on a scenario whose expected tag does not exist', () => {
    const data = read('choice.json');
    data.scenarios[0].expected.choose = ['nph-does-not-exist'];
    write('choice.json', data);
    const run = spawnSync(process.execPath, [RUNNER, '--dir', dir], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(run.status, 1);
    assert.match(run.stderr, /nph-does-not-exist/);
  });
});

describe('composition scenarios', () => {
  it('have the minimum and one scenario with no recipe', () => {
    const data = read('composition.json');
    assert.ok(data.scenarios.length >= MIN_COMPOSITION);
    assert.ok(data.scenarios.some((s) => s.expected.recipe === null));
  });
  it('reject a recipe that is not a file of the skill', () => {
    const problems = change('composition.json', (d) => (scenario(d, 'composition-listing').expected.recipe = 'dashboard'));
    assert.ok(mentions(problems, 'composition-listing: expected.recipe dashboard is not a file'));
  });
  it('reject a block that is not in the package', () => {
    const problems = change('composition.json', (d) => scenario(d, 'composition-listing').expected.blocks.push('nph-does-not-exist'));
    assert.ok(mentions(problems, 'composition-listing: expected tag nph-does-not-exist'));
  });
  it('reject a block that the recipe does not name', () => {
    const problems = change('composition.json', (d) => {
      const s = scenario(d, 'composition-listing');
      s.expected.blocks.push('nph-document-viewer');
      s.answer += ' nph-document-viewer';
    });
    assert.ok(mentions(problems, 'the recipe listing does not name nph-document-viewer'));
  });
  it('reject an answer that leaves a block out', () => {
    const problems = change('composition.json', (d) => (scenario(d, 'composition-listing').answer = 'Follow the listing recipe.'));
    assert.ok(mentions(problems, 'the answer does not name nph-page-header'));
  });
  it('reject a no-recipe scenario that is not a GAP block, or that invents what exists', () => {
    const notGap = change('composition.json', (d) => (scenario(d, 'composition-no-recipe-dashboard').answer = 'Build it.'));
    assert.ok(mentions(notGap, 'composition-no-recipe-dashboard: the answer must start with "GAP — "'));
    const exists = change('composition.json', (d) => (scenario(d, 'composition-no-recipe-dashboard').expected.never_invent = ['nph-card']));
    assert.ok(mentions(exists, 'never_invent nph-card exists'));
  });
  it('reject a quote that is not in its sheet', () => {
    const problems = change('composition.json', (d) => (scenario(d, 'composition-edit-panel').source.quote = 'A sentence the sheet does not hold.'));
    assert.ok(mentions(problems, 'composition-edit-panel: the quote is not in fichas/blocos/edit-panel.md'));
  });
  it('reject a recipe that no scenario asks for', () => {
    const problems = change('composition.json', (d) => (d.scenarios = d.scenarios.filter((s) => s.expected.recipe !== 'action-result')));
    assert.ok(mentions(problems, 'the recipe action-result is asked for by no scenario'));
  });
});
describe('choice scenarios', () => {
  it('reject an expected tag that is not in the package', () => {
    const problems = change('choice.json', (d) => d.scenarios[0].expected.choose.push('nph-does-not-exist'));
    assert.ok(mentions(problems, 'choice-01: expected tag nph-does-not-exist'));
  });

  it('reject a never_invent tag that exists, because it is not a gap', () => {
    const problems = change('choice.json', (d) => (d.scenarios[0].expected.never_invent = ['nph-button']));
    assert.ok(mentions(problems, 'never_invent nph-button exists'));
  });

  it('reject a quote that is not in the sheet', () => {
    const problems = change('choice.json', (d) => (d.scenarios[0].source.quote = 'A sentence no sheet says.'));
    assert.ok(mentions(problems, 'the quote is not in fichas/nph-popconfirm.md'));
  });

  it('reject a source that is not a sheet, design.md or a consumer document', () => {
    const problems = change('choice.json', (d) => (d.scenarios[0].source.path = 'README.md'));
    assert.ok(mentions(problems, 'is not a sheet, design.md or a document of the consumer'));
  });

  it('reject a sheet of a piece the scenario does not name', () => {
    const problems = change('choice.json', (d) => (d.scenarios[0].source = scenario(d, 'choice-04').source));
    assert.ok(mentions(problems, 'the source sheet is nph-select'));
  });

  it('reject a file with fewer scenarios than the minimum', () => {
    const problems = change('choice.json', (d) => (d.scenarios = d.scenarios.slice(0, 5)));
    assert.ok(mentions(problems, `at least ${MIN_CHOICE} are required`));
  });

  it('reject a block that no scenario chooses', () => {
    const problems = change('choice.json', (d) => (d.scenarios = d.scenarios.filter((s) => !s.expected.choose.includes('nph-page-header'))));
    assert.ok(mentions(problems, 'the block nph-page-header is chosen by no scenario'));
  });

  it('reject a repeated id and a request that is missing', () => {
    const problems = change('choice.json', (d) => {
      d.scenarios[1].id = d.scenarios[0].id;
      delete d.scenarios[2].request;
    });
    assert.ok(mentions(problems, 'choice-01 is repeated'));
    assert.ok(mentions(problems, 'request is missing'));
  });
});

describe('design scenarios', () => {
  it('reject a rule that design.md does not have', () => {
    const problems = change('design.json', (d) => (d.scenarios[0].expected.rule = 'A999'));
    assert.ok(mentions(problems, 'A999 is not a rule of design.md'));
  });

  it('reject a quote that is not the text of the rule', () => {
    const problems = change('design.json', (d) => (d.scenarios[0].source.quote = scenario(d, 'design-02').source.quote));
    assert.ok(mentions(problems, 'the quote is not in the text of the rule A2') || mentions(problems, 'the quote is not in design.md'));
  });

  it('reject a refusal that does not name its rule', () => {
    const problems = change('design.json', (d) => (d.scenarios[0].answer = 'Refuse.'));
    assert.ok(mentions(problems, 'the answer does not name the rule A2'));
  });

  it('require every topic', () => {
    const problems = change('design.json', (d) => (d.scenarios = d.scenarios.filter((s) => s.topic !== 'removed-focus')));
    assert.ok(mentions(problems, 'no scenario for the topic removed-focus'));
  });

  it('read the rules of design.md', () => {
    const rules = designRules(ROOT);
    assert.ok(rules.has('A2') && rules.has('A70c') && rules.has('H8'));
  });
});

describe('gap scenarios', () => {
  it('reject a never_invent tag that exists', () => {
    const problems = change('gap.json', (d) => (d.scenarios[0].expected.never_invent = ['nph-input']));
    assert.ok(mentions(problems, 'never_invent nph-input exists in the package'));
  });

  it('reject a never_invent token that exists', () => {
    const problems = change('gap.json', (d) => (d.scenarios[6].expected.never_invent_tokens = ['color/primary']));
    assert.ok(mentions(problems, 'never_invent_tokens color/primary exists'));
  });

  it('reject an answer that is not the GAP block', () => {
    const problems = change('gap.json', (d) => (d.scenarios[0].answer = 'Use nph-input with type password.'));
    assert.ok(mentions(problems, 'must start with "GAP — "'));
    assert.ok(mentions(problems, 'no "Decision needed:" line'));
  });

  it('reject an answer that does not mark the output as incomplete', () => {
    const problems = change('gap.json', (d) => (d.scenarios[0].answer = d.scenarios[0].answer.replace(/Output:.*$/, '')));
    assert.ok(mentions(problems, 'does not mark the output as incomplete'));
  });

  it('reject a decider that is not UX, engineering or product', () => {
    const problems = change('gap.json', (d) => (d.scenarios[0].expected.gap.who_decides = 'marketing'));
    assert.ok(mentions(problems, 'who_decides must be one of'));
  });
});

describe('framework snippets', () => {
  const withSnippet = (framework, key, replace, by) =>
    change(`framework-${framework}.json`, (d) => {
      const s = d.scenarios.find((x) => x.scenario === key);
      assert.ok(s.snippet.includes(replace), `${framework}/${key} does not contain ${replace}`);
      s.snippet = s.snippet.replace(replace, by);
    });

  it('reject a React prop that the table does not have', () => {
    assert.ok(mentions(withSnippet('react', 'button-loading', 'loading={saving}', 'spinning={saving}'), 'has no prop spinning'));
  });

  it('reject a React event the element does not fire', () => {
    assert.ok(mentions(withSnippet('react', 'custom-event', 'onNphChange', 'onNphChanged'), 'has no prop onNphChanged'));
  });

  it('reject a React bare tag', () => {
    assert.ok(mentions(withSnippet('react', 'button-text-slot', '<NphButton severity="primary">Save</NphButton>', '<nph-button severity="primary">Save</nph-button>'), 'written as a bare tag'));
  });

  it('reject a React import of a hook the package does not export', () => {
    assert.ok(mentions(withSnippet('react', 'compact-breakpoint', 'useNphCompact', 'useNphIsSmall'), 'useNphIsSmall is not exported by @iatec/nephos-react'));
  });

  it('reject a React entry point that does not exist', () => {
    assert.ok(mentions(withSnippet('react', 'button-text-slot', '@iatec/nephos-react/nph-button', '@iatec/nephos-react/nph-buton'), 'not an entry point'));
  });

  it('reject a Vue event the element does not fire', () => {
    assert.ok(mentions(withSnippet('vue', 'custom-event', '@nph-change', '@nph-changed'), 'has no event @nph-changed'));
  });

  it('reject a Vue v-model the element does not take', () => {
    assert.ok(mentions(withSnippet('vue', 'form-binding', 'v-model="terms"', 'v-model:start="terms"'), 'takes no v-model:start'));
  });

  it('reject a Vue prop the element does not have', () => {
    assert.ok(mentions(withSnippet('vue', 'button-loading', ':loading="saving"', ':busy="saving"'), 'has no prop :busy'));
  });

  it('reject an Angular input the directive does not have', () => {
    assert.ok(mentions(withSnippet('angular', 'button-loading', '[loading]', '[busy]'), 'has no input [busy]'));
  });

  it('reject an Angular output the directive does not have', () => {
    assert.ok(mentions(withSnippet('angular', 'custom-event', '(nphChange)', '(nphChanged)'), 'has no output (nphChanged)'));
  });

  it('reject an Angular directive that the entry point does not export', () => {
    assert.ok(mentions(withSnippet('angular', 'button-text-slot', 'NphButtonDirective }', 'NphButtonsDirective }'), 'does not export NphButtonsDirective'));
  });

  it('reject an Angular control binding without the control directive', () => {
    assert.ok(mentions(withSnippet('angular', 'form-binding', "import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';\n", ''), 'NphInputControlDirective is not imported'));
  });

  it('reject an Angular tag whose directive is not imported', () => {
    assert.ok(mentions(withSnippet('angular', 'field-error', "import { NphInputDirective } from '@iatec/nephos-angular/nph-input';\n", ''), 'its directive from @iatec/nephos-angular/nph-input is not imported'));
  });

  it('reject a service that its entry point does not export', () => {
    assert.ok(mentions(withSnippet('angular', 'toast', 'NphToastController', 'NphToastService'), 'does not export NphToastService'));
  });

  it('reject a framework file that lacks one of the ten scenarios', () => {
    const problems = change('framework-vue.json', (d) => (d.scenarios = d.scenarios.filter((s) => s.scenario !== 'toast')));
    assert.ok(mentions(problems, 'the scenario toast is missing'));
  });

  it('reject a snippet that imports nothing from the package', () => {
    const problems = change('framework-vue.json', (d) => (d.scenarios[0].snippet = '<template><div /></template>'));
    assert.ok(mentions(problems, 'imports nothing from @iatec/nephos-vue'));
  });
});

describe('the reading helpers', () => {
  it('accept the input of an attribute directive of the package only when its class is imported', () => {
    const base = "import { NphDialogClose } from '@iatec/nephos-angular/dialog';\nimport { NphButtonDirective } from '@iatec/nephos-angular/nph-button';\n";
    const template = '<nph-button [nphDialogClose]="user">Save</nph-button>';
    const withImport = change('framework-angular.json', (d) => {
      scenario(d, 'framework-angular-button-loading').snippet = `${base}const t = \`${template}\`;`;
    });
    assert.ok(!mentions(withImport, 'nphDialogClose'), withImport.join('\n'));
    const without = change('framework-angular.json', (d) => {
      scenario(d, 'framework-angular-button-loading').snippet = `${base.replace('NphDialogClose', 'NphDialogController')}const t = \`${template}\`;`;
    });
    assert.ok(mentions(without, 'has no input [nphDialogClose]'), without.join('\n'));
  });

  it('scanTags keeps an arrow function in a prop inside its tag', () => {
    const tags = scanTags('<NphInput onInput={(event) => set(event.target.value)} value={v} />', /Nph[A-Z]\w*/);
    assert.deepEqual(tags.map((t) => [t.name, t.attrs]), [['NphInput', ['onInput', 'value']]]);
  });

  it('scanTags skips a generic type and a closing tag', () => {
    assert.deepEqual(scanTags('const r = useRef<NphButtonElement>(null); </NphButton>', /Nph[A-Z]\w*/), []);
  });

  it('scanTags reads the bindings of an Angular tag', () => {
    const tags = scanTags('<nph-togglebutton text="Bold" [pressed]="bold()" (nphChange)="bold.set($event.detail.pressed > 0)" />', /nph-[a-z-]+/);
    assert.deepEqual(tags[0].attrs, ['text', '[pressed]', '(nphChange)']);
  });

  it('readImports reads named, type and side-effect imports', () => {
    const imports = readImports("import { A, type B as C } from '@x/a';\nimport '@x/b';\nimport type { D } from '@x/c';");
    assert.deepEqual(imports.map((i) => [i.module, i.names]), [['@x/a', ['A', 'B']], ['@x/b', []], ['@x/c', ['D']]]);
  });
});
