import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';
/*
 * Drives the clean application of DSA-160 in Chromium: a component, a form, a dialog, a toast and a menu with a route.
 * Usage: node clean-install-check.mjs <repository root> <dist/<app>/browser folder of the clean application>
 * The repository root only gives this script its copy of Playwright; the application under test uses the packed tarballs.
 */
const [repositoryRoot, root] = process.argv.slice(2);
if (!repositoryRoot || !root) throw new Error('Usage: node clean-install-check.mjs <repository root> <dist browser folder>');
const require = createRequire(`${repositoryRoot}/package.json`);
const { chromium } = require('playwright');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.ico': 'image/x-icon' };
const server = createServer((req, res) => {
  let file = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(root, 'index.html');
  res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
  res.end(readFileSync(file));
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(base);
await page.waitForSelector('#home-title');

// 1. a component
const registered = await page.evaluate(() => ['nph-button', 'nph-input', 'nph-field', 'nph-togglebutton', 'nph-navigation-menu'].map((t) => !!customElements.get(t)));
check('component: nph-button, nph-input, nph-field, nph-togglebutton and nph-navigation-menu are registered', registered.every(Boolean), registered.join());
const saveText = await page.evaluate(() => document.querySelector('#save').text);
check('component: the input `text` reached the element', saveText === 'Save', saveText);
await page.click('#bold');
await page.waitForFunction(() => document.querySelector('#bold-state').textContent === 'true', null, { timeout: 3000 }).catch(() => {});
check('component: the typed output (nphChange) reached the signal', (await page.textContent('#bold-state')) === 'true');
const notRegistered = await page.evaluate(() => ['nph-rich-text-editor', 'nph-chart'].map((t) => !!customElements.get(t)));
check('entry points: the editor and the chart are not registered', notRegistered.every((v) => !v), notRegistered.join());

// 2. a form
await page.fill('#email >> input', 'ada@example.com');
check('form: [formField] on nph-input writes the model while typing', (await page.textContent('#email-model')) === 'ada@example.com');
await page.fill('#email >> input', '');
await page.focus('#email >> input');
await page.evaluate(() => document.activeElement.blur());
await page.click('#bold');
await page.waitForTimeout(200);
const fieldError = await page.evaluate(() => document.querySelector('nph-field').error);
check('form: nph-field shows the message of the field after touch', fieldError === 'Enter an e-mail', fieldError);

// 3. a dialog
await page.click('#open-dialog');
await page.waitForSelector('nph-dialog[open]', { timeout: 5000 }).catch(() => {});
const dialogOpen = await page.evaluate(() => !!document.querySelector('nph-dialog')?.open);
check('dialog: NphDialogController opens nph-dialog with the component and the data', dialogOpen && (await page.textContent('#dialog-user')) === 'Ada');
await page.click('#dialog-save');
await page.waitForFunction(() => document.querySelector('#dialog-result').textContent !== '', null, { timeout: 5000 });
const result = await page.textContent('#dialog-result');
check('dialog: the footer action closes it with the data and the role', result === 'close:Ada', result);
await page.waitForFunction(() => !document.querySelector('nph-dialog'), null, { timeout: 5000 }).catch(() => {});
check('dialog: the element leaves the page after the exit', await page.evaluate(() => !document.querySelector('nph-dialog')));

// 4. a toast
await page.click('#open-toast');
await page.waitForSelector('nph-notification', { timeout: 5000 });
const toast = await page.evaluate(() => {
  const n = document.querySelector('nph-notification');
  return { description: n.description, severity: n.severity, inRegion: !!n.closest('nph-toast-region') };
});
check('toast: NphToastController shows the notification in the region', toast.description === 'User saved' && toast.severity === 'success' && toast.inRegion, JSON.stringify(toast));

// 5. a menu with a route
await page.evaluate(() => (window.__marker = 'same-document'));
const hrefs = await page.evaluate(() => document.querySelector('nph-navigation-menu').shadowRoot.querySelectorAll('a[href]').length);
check('menu: nph-navigation-menu draws links', hrefs > 0, `${hrefs} link(s)`);
await page.evaluate(() => document.querySelector('nph-navigation-menu').shadowRoot.querySelector('a[href="/about"]').click());
await page.waitForSelector('#about-title');
const marker = await page.evaluate(() => window.__marker);
check('menu: a click navigates through the Router with no page reload', page.url() === `${base}/about` && marker === 'same-document', `${page.url()} ${marker}`);
check('app: no error in the console and no uncaught exception', errors.length === 0, errors.join(' | ').slice(0, 300));

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length === 0 ? 0 : 1);
