/**
 * Proof of American English (P64, amendment of 15/10/2026).
 *
 * First it checks the configuration itself: each probe below is fed to cspell
 * on stdin under the path it names, so `cspell.config.yaml` applies to it as
 * to a real file. A probe with `expect` must report those words; a probe
 * without it must pass; one with `ignored` must be skipped by `ignorePaths`, which cspell
 * answers with "No files found to check (1 skipped)". The probes guard the exclusions: code and quotations
 * stay out, while the text of a template literal, of a json block of a task
 * and of a design.md list item with a space stays in.
 *
 * Second, it guards the time: each SLOW_PROBE is a long line built to make a pattern backtrack (many
 * commas, backticks, brackets), fed under a path whose overrides apply to it, and it must finish within
 * PROBE_TIMEOUT_MS. A pattern whose time grows with the number of commas once made the run never end
 * (line 312 of design.md, 43 commas); this probe names the path before the repository run hangs.
 *
 * Then it runs cspell over the repository, within RUN_TIMEOUT_MS, and exits with its code.
 *
 * Run with: npm run test:spelling
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/*
 * The cspell entry runs with the same Node that runs this script, as in
 * packages/web-components/scripts/build-lib.mjs.
 * cspell does not export its package.json, so the folder comes from its main module.
 */
function cspellEntry() {
  let dir = dirname(fileURLToPath(import.meta.resolve('cspell')));
  while (!existsSync(join(dir, 'package.json'))) dir = dirname(dir);
  const { bin } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  return join(dir, typeof bin === 'string' ? bin : bin.cspell);
}
const entry = cspellEntry();

/* The probes carry British and Portuguese words on purpose. */
/* cspell:disable */
const PROBES = [
  { name: 'Markdown prose', path: 'docs/probe.md', text: 'The colour of the text.\n', expect: ['colour'] },
  { name: 'Markdown citation between backticks', path: 'docs/probe.md', text: 'The word `colour` is British.\n' },
  {
    name: 'template literal in code',
    path: 'packages/web-components/src/probe.ts',
    text: 'console.error(`Invalid colour: ${value}`);\n',
    expect: ['colour'],
  },
  {
    name: 'snake_case identifier in code',
    path: 'packages/web-components/src/probe.ts',
    text: "const DEFAULT_COLOUR = 'red';\nfunction normalise_value(value) { return value; }\n",
    expect: ['colour', 'normalise'],
  },
  {
    name: 'member access in code',
    path: 'packages/web-components/src/probe.ts',
    text: 'this.colour = value.normaliseText();\n',
    expect: ['colour', 'normalise'],
  },
  {
    name: 'file name, reverse domain and host',
    path: 'docs/probe.md',
    text: 'Run verificar-operacao.mjs, read com.iatec.nephos and open figma.com.\n',
  },
  {
    name: 'member of a member in code',
    path: 'packages/web-components/src/probe.ts',
    text: 'const name = this.colour.app;\n',
    expect: ['colour'],
  },
  {
    name: 'public names, ARIA attributes, custom properties and token names in code',
    path: 'packages/web-components/src/probe.ts',
    text: "el.setAttribute('aria-labelledby', 'nph-togglebutton');\nel.style.color = 'var(--nph-color-foreground)'; // color/foreground\n",
  },
  {
    name: 'reason of a language exception',
    path: 'scripts/language-exceptions.json',
    text: '[{ "file": "README.md", "class": "prose-text", "names": ["Sistemas"], "reason": "The colour of a brand." }]\n',
    expect: ['colour'],
  },
  { name: 'citation in a code comment', path: 'packages/web-components/src/probe.ts', text: '/** The British `colour` is cited. */\n' },
  {
    name: 'template literal after a block comment on the same line',
    path: 'packages/web-components/src/probe.ts',
    text: '/* validation */ console.error(`Invalid colour: ${value}`);\n',
    expect: ['colour'],
  },
  {
    name: 'template literal on the closing line of a multiline comment',
    path: 'packages/web-components/src/probe.ts',
    text: '/**\n * Validation.\n */ console.error(`Invalid colour: ${value}`);\n',
    expect: ['colour'],
  },
  {
    name: 'json block, as the data of a task',
    path: 'docs/probe.md',
    text: '```json\n{\n  "goal": "Make the centre of the box the colour."\n}\n```\n',
    expect: ['centre', 'colour'],
  },
  {
    name: 'prose and a second json block after a json block',
    path: 'docs/probe.md',
    text: '```json\n{ "goal": "A goal." }\n```\n\nThe colour.\n\n```json\n{ "goal": "The centre." }\n```\n',
    expect: ['colour', 'centre'],
  },
  {
    name: 'json block fenced by four backticks, then a code block',
    path: 'docs/probe.md',
    text: '````json\n{ "goal": "The colour." }\n````\n\nThe centre.\n\n```sh\necho text\n```\n',
    expect: ['colour', 'centre'],
  },
  {
    name: 'prose after a code block closed by a longer fence',
    path: 'docs/probe.md',
    text: '```sh\necho text\n````\n\nThe colour.\n\n```sh\necho more\n```\n',
    expect: ['colour'],
  },
  {
    name: 'code block after a json block',
    path: 'docs/probe.md',
    text: '```json\n{ "goal": "A goal." }\n```\n\nThe text.\n\n```sh\necho behaviour\n```\n',
  },
  {
    name: 'design.md list item with a space',
    path: 'design.md',
    text: 'regras:\n  use_em: [a centre phrase, cor]\n',
    expect: ['centre'],
  },
  {
    name: 'design.md commas and colons inside quoted values',
    path: 'design.md',
    text:
      "x:\n  use: 'Choose size, colour, and alignment.'\n  use_em: ['title, centre, button']\n" +
      "  other_em: ['behaviour, layout and spacing']\n  note: \"Reads, as: judgement\"\n" +
      "  grade: { use: 'a, catalogue: b', size: 16 }\n",
    expect: ['colour', 'centre', 'behaviour', 'judgement', 'catalogue'],
  },
  {
    name: 'design.md bracket inside a quoted value',
    path: 'design.md',
    text: 'x:\n  use: "Choose: [size, colour, alignment]."\n',
    expect: ['colour'],
  },
  {
    name: 'design.md brace inside a quoted value',
    path: 'design.md',
    text: 'x:\n  use: "Choose {colour: red} for the text."\n  note: \'A {centre: top} rule.\'\n',
    expect: ['colour', 'centre'],
  },
  { name: 'Angular package, hand-written code', path: 'packages/angular/src/probe.ts', text: 'console.error(`Invalid colour: ${value}`);\n', expect: ['colour'] },
  {
    name: 'Angular package, generated directive',
    path: 'packages/angular/nph-button/probe.ts',
    text: 'console.error(`Invalid colour: ${value}`);\n',
    ignored: true,
  },
  { name: 'Angular proof app, code', path: 'apps/angular-poc/src/app/probe.ts', text: 'console.error(`Invalid colour: ${value}`);\n', expect: ['colour'] },
  {
    name: 'Angular proof app, Portuguese dictionary',
    path: 'apps/angular-poc/src/app/core/messages/messages.pt-BR.ts',
    text: "export const messages = { save: 'Salvar o pedido', cancel: 'Cancelar' };\n",
    ignored: true,
  },
  {
    name: 'design.md keys and values without a space',
    path: 'design.md',
    text:
      'movimento:\n  deslize: opacidade\n  linear_so_em: [progresso, girador]\n' +
      "  lista: [progresso, 'girador', \"opacidade\"]\n  grade: { margem: 16, estilo_figma: grid/compact }\n",
  },
];

/* Long lines that make a backtracking pattern explode, under the path whose overrides they reach. */
const SLOW_PROBES = [
  { name: 'design.md quoted value with many commas', path: 'design.md', text: `x:\n  use: "${'word, '.repeat(80)}end."\n` },
  { name: 'design.md flow list with many items', path: 'design.md', text: `x:\n  use_em: [${'a phrase, '.repeat(80)}end]\n` },
  { name: 'design.md flow map with many entries', path: 'design.md', text: `x:\n  grade: { ${'a phrase, '.repeat(80)}size: 16 }\n` },
  { name: 'Markdown with many code spans and an open fence', path: 'docs/probe.md', text: `${'`a` text, '.repeat(800)}\n\`\`\`\n${'line\n'.repeat(800)}` },
  { name: 'code comment with many code spans', path: 'packages/web-components/src/probe.ts', text: `/**\n * ${'`a` text, '.repeat(800)}\n */\n` },
  { name: 'exception file with many names', path: 'scripts/language-exceptions.json', text: `[{ "names": [${'"a b", '.repeat(800)}"c"], "reason": "x" }]\n` },
];
/* cspell:enable */
/* cspell starts in about a second; a linear pattern reads each probe in well under that. */
const PROBE_TIMEOUT_MS = 15_000;
/* The repository run takes under a minute; ten is a hang, not a slow machine. */
const RUN_TIMEOUT_MS = 600_000;

function cspell(args, input, timeout) {
  return spawnSync(process.execPath, [entry, ...args], { cwd: root, input, encoding: 'utf8', timeout });
}

const failures = [];
for (const probe of PROBES) {
  const result = cspell(['--no-progress', '--no-summary', `stdin://${probe.path}`], probe.text);
  const reported = [...result.stdout.matchAll(/\(([^)]+)\)/g)].map((m) => m[1].toLowerCase());
  const expect = probe.expect ?? [];
  if (probe.ignored) {
    if (!/\(1 skipped\)/.test(`${result.stdout}${result.stderr}`)) failures.push(`${probe.name}: expected the path to be ignored, cspell read it`);
    continue;
  }
  const missing = expect.filter((word) => !reported.includes(word));
  if (missing.length > 0) failures.push(`${probe.name}: cspell did not report ${missing.join(', ')}`);
  if (expect.length === 0 && result.status !== 0) {
    failures.push(`${probe.name}: expected to pass, cspell reported ${result.stdout.trim() || result.stderr.trim()}`);
  }
}

/*
 * The exceptions of npm run test:naming reach cspell (scripts/cspell-exceptions.mjs): a name that
 * scripts/language-exceptions.json accepts in a Markdown file passes there and is reported in a file no entry
 * names. The name comes from the list, so the probe follows it: the first one with a letter outside ASCII
 * that no dictionary of the configuration already holds, in a file that cspell reads.
 */
const candidates = JSON.parse(readFileSync(join(root, 'scripts/language-exceptions.json'), 'utf8'))
  .filter((entry) => entry.file.endsWith('.md') && !/[*?{]/.test(entry.file))
  .flatMap((entry) => (entry.names ?? []).filter((name) => /^\p{L}+$/u.test(name) && /[^\x00-\x7f]/.test(name)).map((name) => ({ file: entry.file, name })));
/* One run over every candidate: what it reports in docs/probe.md is what no dictionary already holds. */
const unknown = new Set(
  [...cspell(['--no-progress', '--no-summary', 'stdin://docs/probe.md'], candidates.map(({ name }) => `The name ${name} is cited.\n`).join('')).stdout.matchAll(/\(([^)]+)\)/g)].map(
    (m) => m[1],
  ),
);
let exceptionChecked = false;
for (const { file, name } of candidates.filter((candidate) => unknown.has(candidate.name))) {
  const inFile = cspell(['--no-progress', '--no-summary', `stdin://${file}`], `The name ${name} is cited.\n`);
  if (/skipped/.test(`${inFile.stdout}${inFile.stderr}`)) continue;
  if (inFile.status !== 0) failures.push(`exception name: ${name} is listed for ${file}, cspell reported ${inFile.stdout.trim()}`);
  exceptionChecked = true;
  break;
}
if (!exceptionChecked) failures.push('exception name: no name of scripts/language-exceptions.json with a letter outside ASCII in a file that cspell reads');

if (failures.length > 0) {
  console.error('FAILED: the cspell configuration does not do what its probes say.');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`${PROBES.length + 1} configuration probe(s) pass.`);

for (const probe of SLOW_PROBES) {
  const started = Date.now();
  const result = cspell(['--no-progress', '--no-summary', `stdin://${probe.path}`], probe.text, PROBE_TIMEOUT_MS);
  if (result.error?.code === 'ETIMEDOUT') {
    failures.push(`${probe.name}: cspell did not finish in ${PROBE_TIMEOUT_MS / 1000} s; a pattern that applies to ${probe.path} backtracks`);
  } else if (result.status === null || result.status > 1) {
    failures.push(`${probe.name}: cspell failed (${result.stderr.trim() || `status ${result.status}`}) after ${Date.now() - started} ms`);
  }
}
if (failures.length > 0) {
  console.error('FAILED: a pattern of the cspell configuration takes too long on a long line.');
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`${SLOW_PROBES.length} time probe(s) pass.`);

const run = spawnSync(process.execPath, [entry, '--no-progress'], { cwd: root, stdio: 'inherit', timeout: RUN_TIMEOUT_MS });
if (run.error?.code === 'ETIMEDOUT') {
  console.error(`FAILED: cspell did not finish in ${RUN_TIMEOUT_MS / 60_000} minutes. Run it with --verbose to see the file it stops on.`);
  process.exit(1);
}
process.exit(run.status ?? 1);
