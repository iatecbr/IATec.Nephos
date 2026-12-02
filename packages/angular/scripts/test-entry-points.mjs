/**
 * The entry points of the package in a production build (DSA-149): builds `fixtures/entry-points` with the Angular CLI against the
 * output folder of the package (`dist/nephos-angular`), serves it, and opens it in Chromium to check that
 *
 * - an element is registered only by the entry point that is used: `nph-button` (used) and `nph-badge` (imported for its side
 *   effect) are defined, and `nph-dialog` (named as a type only), `nph-input` (in a route not visited yet), `nph-textarea` (in a
 *   `@defer` block not shown yet), `nph-rich-text-editor` and `nph-chart` are not;
 * - the route `/form` and the `@defer` block load their element on demand, from a chunk of their own, and the bundle that loads
 *   first does not carry the editor, which bundles Lexical.
 *
 * It needs `npm run build:lib` and `npm run build:angular` first. Run with: node scripts/test-entry-points.mjs (inside
 * packages/angular), part of npm run test:angular.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { manifestTags } from './generate.mjs';

const require = createRequire(import.meta.url);
/* The CLI is run as a script, not through npx: npx moves to the root of the package and would find its angular.json. */
const ng = join(dirname(require.resolve('@angular/cli/package.json')), 'bin', 'ng.js');
const here = dirname(fileURLToPath(import.meta.url));
const packageRoot = join(here, '..');
const repositoryRoot = join(packageRoot, '..', '..');
const built = join(packageRoot, 'dist', 'nephos-angular');
const source = join(here, 'fixtures', 'entry-points');
/*
 * The application is built from a copy at the root of the repository, outside `packages/angular`: a file inside the package that
 * imports `@iatec/nephos-angular/<tag>` would resolve to the package itself (a self-reference through `exports`), to the sources
 * and not to the output folder. The root `node_modules` still gives it Angular, Lit and the elements.
 */
const fixture = join(repositoryRoot, '.nephos-fixture-entry-points');
const dist = join(fixture, 'dist', 'browser');
const link = join(fixture, 'node_modules', '@iatec', 'nephos-angular');

const fail = (message) => {
  console.error(`test-entry-points: ${message}`);
  process.exitCode = 1;
};
const cleanup = () => rmSync(fixture, { recursive: true, force: true });

if (!existsSync(join(built, 'package.json'))) {
  console.error('test-entry-points: dist/nephos-angular does not exist. Run npm run build:angular first.');
  process.exit(1);
}
const tags = manifestTags(JSON.parse(readFileSync(join(packageRoot, '..', 'web-components', 'dist', 'custom-elements.json'), 'utf8')));

cleanup();
cpSync(source, fixture, { recursive: true });
/* The copy sits somewhere else: the two paths its configuration writes relative to the original become absolute. */
const rewrite = (file, replace) => writeFileSync(join(fixture, file), replace(readFileSync(join(fixture, file), 'utf8')));
rewrite('tsconfig.json', (text) => text.replace('"../../../tsconfig.lib.json"', JSON.stringify(join(packageRoot, 'tsconfig.lib.json'))));
rewrite('angular.json', (text) =>
  text.replace('"../../../../../node_modules/@angular/cli/lib/config/schema.json"', JSON.stringify(join(repositoryRoot, 'node_modules/@angular/cli/lib/config/schema.json'))),
);
/* The application finds the package the way it finds one installed: by name, in a node_modules folder. */
mkdirSync(dirname(link), { recursive: true });
symlinkSync(built, link, 'dir');

let browser;
let server;
try {
  const build = spawnSync(process.execPath, [ng, 'build', '--configuration', 'production'], { cwd: fixture, encoding: 'utf8' });
  if (build.status !== 0) {
    console.error(`${build.stdout}${build.stderr}`);
    throw new Error('the production build of the fixture failed.');
  }
  if (!existsSync(join(dist, 'index.html'))) throw new Error('the build wrote no index.html.');

  const files = readdirSync(dist).filter((name) => name.endsWith('.js'));
  const read = (name) => readFileSync(join(dist, name), 'utf8');
  const initial = [...read('index.html').matchAll(/(?:src|href)="([^"]+\.js)"/g)].map((match) => match[1]);
  if (initial.length === 0) throw new Error('index.html loads no script.');
  const lexical = (name) => /lexical/i.test(read(name));
  if (files.some(lexical)) {
    throw new Error(`a bundle of the fixture carries Lexical, the editor of nph-rich-text-editor: ${files.filter(lexical).join(', ')}`);
  }
  const chunkOf = (needle) => files.filter((name) => !initial.includes(name) && read(name).includes(needle));
  if (chunkOf('nph-input').length === 0) throw new Error('no lazy chunk holds nph-input: the route did not split it.');
  if (chunkOf('nph-textarea').length === 0) throw new Error('no lazy chunk holds nph-textarea: the @defer block did not split it.');
  for (const name of initial) {
    for (const element of ['nph-input', 'nph-textarea', 'nph-rich-text-editor', 'nph-chart']) {
      if (new RegExp(`customElements\\.define\\(["']${element}["']`).test(read(name))) {
        throw new Error(`the first bundle ${name} registers ${element}.`);
      }
    }
  }

  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
  server = createServer((request, response) => {
    const path = normalize(new URL(request.url ?? '/', 'http://localhost').pathname);
    const file = join(dist, path === '/' ? 'index.html' : path);
    if (!file.startsWith(dist) || !existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;

  browser = await chromium.launch();
  const page = await browser.newPage();
  const logged = [];
  page.on('pageerror', (error) => logged.push(String(error)));
  page.on('console', (message) => message.type() === 'error' && logged.push(message.text()));
  await page.addInitScript((list) => {
    window.__tags = list;
  }, tags);
  await page.goto(origin);
  await page.waitForFunction(() => window.__ready === true, undefined, { timeout: 30000 });

  const state = () => page.evaluate(() => window.__state());
  const first = await state();
  for (const element of ['nph-button', 'nph-badge']) {
    if (!first.includes(element)) fail(`${element} is not registered on load; registered: ${first.join(', ')}.`);
  }
  for (const element of ['nph-dialog', 'nph-input', 'nph-textarea', 'nph-rich-text-editor', 'nph-chart']) {
    if (first.includes(element)) fail(`${element} is registered on load, and nothing in the first screen uses it.`);
  }

  await page.evaluate(() => window.__go());
  await page.waitForFunction(() => customElements.get('nph-input') !== undefined, undefined, { timeout: 15000 });
  const afterRoute = await state();
  if (afterRoute.includes('nph-textarea')) fail('visiting the route registered nph-textarea, which only the @defer block uses.');

  await page.evaluate(() => window.__notes());
  await page.waitForFunction(() => customElements.get('nph-textarea') !== undefined, undefined, { timeout: 15000 });
  const afterDefer = await state();
  for (const element of ['nph-rich-text-editor', 'nph-chart', 'nph-dialog']) {
    if (afterDefer.includes(element)) fail(`${element} is registered, and no entry point that registers it was used.`);
  }
  if (logged.length > 0) fail(`the page logged errors: ${logged.join(' | ')}`);

  if (!process.exitCode) {
    console.log(
      `test-entry-points: a production build registers only the entry points it uses (${first.join(", ")} on load, nph-input after the route, nph-textarea after the @defer block), and no bundle carries Lexical.`,
    );
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
} finally {
  await browser?.close();
  server?.close();
  cleanup();
}
