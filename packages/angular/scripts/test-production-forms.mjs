/**
 * The form controls in a production build (DSA-144, question 3): builds `fixtures/forms-production` with the Angular CLI
 * in production mode, serves it, and opens it in Chromium to check that `formControl` binds a control with no accessor,
 * that a directive that is not a control still fails, as it did in the rc.2 validation (a TypeError in production), and
 * that the control the generator writes for `nph-input` (DSA-148) works with `[formField]`, `formControl`, `formControlName`
 * and `ngModel`: it reads, writes, is disabled and touched, with no error logged.
 *
 * Run with: node scripts/test-production-forms.mjs (inside packages/angular), part of npm run test:angular.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync, existsSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
/* The CLI is run as a script, not through npx: npx moves to the root of the package and would find its angular.json. */
const ng = join(dirname(require.resolve('@angular/cli/package.json')), 'bin', 'ng.js');
const fixture = join(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'forms-production');
const dist = join(fixture, 'dist', 'browser');
const fail = (message) => {
  console.error(`test-production-forms: ${message}`);
  process.exit(1);
};

rmSync(join(fixture, 'dist'), { recursive: true, force: true });
const build = spawnSync(process.execPath, [ng, 'build', '--configuration', 'production'], { cwd: fixture, encoding: 'utf8' });
if (build.status !== 0) {
  console.error(`${build.stdout}${build.stderr}`);
  fail('the production build failed.');
}
if (!existsSync(join(dist, 'index.html'))) fail('the build wrote no index.html.');

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = createServer((request, response) => {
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

const browser = await chromium.launch();
try {
  const open = async (query) => {
    const page = await browser.newPage();
    const logged = [];
    page.on('pageerror', (error) => logged.push(String(error)));
    page.on('console', (message) => message.type() === 'error' && logged.push(message.text()));
    await page.goto(`${origin}/?case=${query}`);
    await page.waitForFunction(() => window.__result !== undefined, undefined, { timeout: 30000 });
    return { page, logged, result: await page.evaluate(() => window.__result) };
  };

  const control = await open('control');
  if (control.result.status !== 'ready') fail(`the control case failed: ${control.result.error}`);
  const typed = await control.page.evaluate(async () => {
    const input = document.querySelector('nph-input');
    const inner = input.shadowRoot.querySelector('input');
    const initial = input.value;
    inner.value = 'Linus';
    inner.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    const toModel = window.__field.value;
    window.__field.setValue('Grace');
    await new Promise((resolve) => setTimeout(resolve, 50));
    window.__field.disable();
    await new Promise((resolve) => setTimeout(resolve, 50));
    return { initial, toModel, toElement: input.value, disabled: input.disabled };
  });
  if (typed.initial !== 'Ada' || typed.toModel !== 'Linus' || typed.toElement !== 'Grace' || typed.disabled !== true) {
    fail(`the control does not bind in the production build: ${JSON.stringify(typed)}`);
  }
  if (control.logged.length > 0) fail(`the control case logged errors: ${control.logged.join(' | ')}`);

  /* No accessor and not a control: the error handler logs a TypeError, the one of the rc.2 validation; the code NG01203 is dev only. */
  const missing = await open('missing');
  const error = missing.logged.find((line) => /TypeError.*writeValue/.test(line));
  if (error === undefined) {
    fail(`a directive that is not a control must log the TypeError of the rc.2 validation, and gave ${JSON.stringify(missing.logged)}`);
  }
  for (const api of ['formField', 'formControl', 'formControlName', 'ngModel']) {
    const generated = await open(`generated-${api}`);
    if (generated.result.status !== 'ready') fail(`generated-${api} failed: ${generated.result.error}`);
    const seen = await generated.page.evaluate(async () => {
      const wait = () => new Promise((resolve) => setTimeout(resolve, 50));
      await wait();
      const input = document.querySelector('nph-input');
      const initial = input.value;
      const inner = input.shadowRoot.querySelector('input');
      inner.value = 'Linus';
      inner.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
      await wait();
      const toModel = window.__api.read();
      window.__api.write('Grace');
      await wait();
      const toElement = input.value;
      const touchedBefore = window.__api.touched();
      input.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));
      await wait();
      const touchedAfter = window.__api.touched();
      window.__api.disable();
      await wait();
      return { initial, toModel, toElement, touchedBefore, touchedAfter, disabled: input.disabled, invalid: input.invalid };
    });
    const expected = { initial: 'Ada', toModel: 'Linus', toElement: 'Grace', touchedBefore: false, touchedAfter: true, disabled: true, invalid: false };
    if (JSON.stringify(seen) !== JSON.stringify(expected)) {
      fail(`the generated control does not work with ${api} in the production build: ${JSON.stringify(seen)}`);
    }
    if (generated.logged.length > 0) fail(`generated-${api} logged errors: ${generated.logged.join(' | ')}`);
  }
  console.log('test-production-forms: the generated control works with the four forms directives in a production build; formControl binds a control with no accessor in a production build; a directive that is not a control logs a TypeError on writeValue.');
} finally {
  await browser.close();
  server.close();
  rmSync(join(fixture, 'dist'), { recursive: true, force: true });
}
