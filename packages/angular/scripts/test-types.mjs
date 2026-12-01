/**
 * Proof that the generated directives type the templates (DSA-145): the Angular compiler, with strictTemplates, must
 * reject every binding of `fixtures/strict-templates/wrong-bindings.ts`.
 *
 * Each component of the fixture has one `// expect: <message>` line. The proof passes when the compiler fails, when
 * every expected message is in its output, and when it reports no other error, so a fixture that fails for an
 * unrelated reason (a missing module, a typo) does not pass.
 *
 * Run with: npm run test:types -w @iatec/nephos-angular
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = join(here, 'fixtures', 'strict-templates');
const require = createRequire(import.meta.url);
const ngc = join(dirname(require.resolve('@angular/compiler-cli/package.json')), 'bundles', 'src', 'bin', 'ngc.js');

const expected = [...readFileSync(join(fixture, 'wrong-bindings.ts'), 'utf8').matchAll(/\/\/ expect: (.+)$/gm)].map(
  (match) => match[1].trim(),
);

const run = spawnSync(process.execPath, [ngc, '-p', join(fixture, 'tsconfig.json')], { encoding: 'utf8' });
/* The compiler colors its report even when the output is not a terminal. */
const output = `${run.stdout}${run.stderr}`.replace(/\u001b\[[0-9;]*m/g, '');
const errors = output.match(/error (?:TS|NG)\d+/g) ?? [];
const missing = expected.filter((message) => !output.includes(message));

if (run.status === 0 || missing.length > 0 || errors.length !== expected.length) {
  console.error(output);
  if (run.status === 0) console.error('test-types: the fixture compiled; every binding of it must fail.');
  for (const message of missing) console.error(`test-types: no error says "${message}".`);
  if (errors.length !== expected.length) {
    console.error(`test-types: ${errors.length} error(s), ${expected.length} expected.`);
  }
  process.exit(1);
}
console.log(`test-types: the ${expected.length} wrong bindings fail to compile, as expected.`);
