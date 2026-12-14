/**
 * Runs Oxlint on the repository and holds its warnings to the baseline (P154).
 *
 *   node scripts/lint-ratchet.mjs                  fails on an error, and on a rule with more warnings than the baseline
 *   node scripts/lint-ratchet.mjs --update         writes the baseline again; it refuses to raise a count
 *   node scripts/lint-ratchet.mjs --update --allow-increase   writes it even when a count went up, for a new rule or a new version of the tools
 *
 * The type-aware rules read the declaration files of the packages, so the count depends on the build: run it after `npm run build:lib`,
 * `build:angular`, `build:react` and `build:vue`. It refuses to count before that, because a count made without them is another count.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compare, countWarnings, describe, errorsOf, renderBaseline } from './lint-ratchet-lib.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BASELINE = 'scripts/lint-baseline.json';
const BUILDS = [
  ['packages/web-components/dist/custom-elements.json', 'npm run build:lib'],
  ['packages/angular/dist/nephos-angular/package.json', 'npm run build:angular'],
  ['packages/react/dist/index.js', 'npm run build:react'],
  ['packages/vue/dist/index.js', 'npm run build:vue'],
];

const fail = (message) => {
  console.error(`lint-ratchet: ${message}`);
  process.exit(1);
};

const missing = BUILDS.filter(([file]) => !existsSync(join(root, file)));
if (missing.length > 0) fail(`the build is missing (${missing.map(([, command]) => command).join(', ')}). The count of the type-aware rules depends on it.`);

const versionOf = (name) => JSON.parse(readFileSync(join(root, 'node_modules', name, 'package.json'), 'utf8')).version;
const versions = { oxlint: versionOf('oxlint'), 'oxlint-tsgolint': versionOf('oxlint-tsgolint') };

const run = spawnSync('npx', ['--no-install', 'oxlint', '--format', 'json', '.'], { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, shell: process.platform === 'win32' });
if (run.error !== undefined) fail(run.error.message);
let report;
try {
  report = JSON.parse(run.stdout);
} catch {
  fail(`oxlint did not give a report.\n${run.stderr}`);
}
const diagnostics = report.diagnostics ?? [];
const errors = errorsOf(diagnostics);
if (errors.length > 0) {
  for (const error of errors.slice(0, 40)) console.error(`${error.filename}: ${error.code ?? 'directive'}: ${error.message}`);
  fail(`${errors.length} error(s). Run npm run lint to see them all.`);
}

const counts = countWarnings(diagnostics);
const update = process.argv.includes('--update');
const baselineFile = join(root, BASELINE);
const stored = existsSync(baselineFile) ? JSON.parse(readFileSync(baselineFile, 'utf8')) : { tools: {}, warnings: {} };
const result = compare(counts, stored.warnings);
const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

if (update) {
  if (!result.ok && !process.argv.includes('--allow-increase')) {
    console.error(describe(result));
    fail('the baseline would go up. Fix the new warnings, or pass --allow-increase for a new rule or a new version of the tools.');
  }
  writeFileSync(baselineFile, renderBaseline(counts, versions));
  console.log(`lint-ratchet: ${BASELINE} written, ${total} warning(s) in ${Object.keys(counts).length} rule(s).`);
  process.exit(0);
}

if (JSON.stringify(stored.tools) !== JSON.stringify(versions)) {
  fail(`the baseline was counted with ${JSON.stringify(stored.tools)} and these are ${JSON.stringify(versions)}: a new version can report other things. Run npm run lint:ratchet -- --update --allow-increase and review the diff.`);
}
const text = describe(result);
if (text !== '') console.error(text);
if (!result.ok) fail('a rule reports more warnings than the baseline.');
console.log(`lint-ratchet: 0 errors, ${total} warning(s), none above the baseline.`);
