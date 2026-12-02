/**
 * Audit of the proof application (DSA-159). It serves the production build of `apps/angular-poc` and measures it with Playwright and
 * axe-core: the weight and the registered elements of each route, then accessibility and responsiveness at four widths, in light and
 * dark and in two brands.
 *
 * Run from the root, after `npm run build:poc`:
 *   node docs/validation/angular-poc/audit.mjs [--out docs/validation/angular-poc/results.json]
 */
import { createReadStream, existsSync, statSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';

const require = createRequire(import.meta.url);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const dist = join(root, 'apps/angular-poc/dist/angular-poc/browser');
const outIndex = process.argv.indexOf('--out');
const outFile = resolve(root, outIndex > 0 ? (process.argv[outIndex + 1] ?? '') : 'docs/validation/angular-poc/results.json');
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const ROUTES = ['/dashboard', '/orders', '/settings'];
const WIDTHS = [1440, 1024, 768, 375];
const SCHEMES = ['light', 'dark'];
const BRANDS = ['sistemas', 'educacao'];
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json' };

function serve() {
  const server = createServer((request, response) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    let file = join(dist, path);
    if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) file = join(dist, 'index.html');
    response.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    createReadStream(file).pipe(response);
  });
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)));
}

/** Runs inside the page. Walks the light and the shadow DOM and measures what axe does not. */
function measurePage() {
  const all = [];
  const walk = (node) => {
    for (const element of node.querySelectorAll('*')) {
      all.push(element);
      if (element.shadowRoot) walk(element.shadowRoot);
    }
  };
  walk(document);
  const visible = (element) => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return box.width > 0 && box.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
  };
  const interactive = all.filter(
    (element) =>
      visible(element) &&
      (element.matches('a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=menuitem], [role=tab], [role=checkbox], [role=switch], [role=option], [role=link]') ||
        (element.tabIndex >= 0 && !/^(nph|app)-/.test(element.localName) && !element.matches('main, body'))),
  );
  const small = [];
  for (const element of interactive) {
    const box = element.getBoundingClientRect();
    if (box.width < 24 || box.height < 24) {
      small.push({ tag: element.localName, role: element.getAttribute('role'), width: Math.round(box.width), height: Math.round(box.height) });
    }
  }
  const below44 = interactive.filter((element) => {
    const box = element.getBoundingClientRect();
    return box.width < 44 || box.height < 44;
  }).length;
  const used = [...new Set(all.map((element) => element.localName).filter((name) => name.startsWith('nph-')))].sort();
  const root = document.documentElement;
  const main = document.querySelector('main');
  return {
    overflowPage: root.scrollWidth - root.clientWidth,
    overflowMain: main ? main.scrollWidth - main.clientWidth : 0,
    interactive: interactive.length,
    targetsBelow24: small.length,
    targetsBelow24Detail: small.slice(0, 6),
    targetsBelow44: below44,
    used,
  };
}

async function runAxe(page) {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const result = await globalThis.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
    return result.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      help: violation.help,
      nodes: violation.nodes.length,
      sample: violation.nodes.slice(0, 2).map((node) => node.target.join(' ')),
      message: violation.nodes[0]?.any[0]?.message ?? violation.nodes[0]?.all[0]?.message ?? violation.nodes[0]?.none[0]?.message ?? '',
    }));
  });
}

/**
 * Tabs through the page until the focus leaves it (the first stop on `body`). For each stop it takes a screenshot of the focused element
 * and, after the next Tab, another of the same area: identical pixels mean the stop shows no focus indicator. A stop is skipped when the
 * page scrolled between the two shots or when the next stop sits inside the same area.
 */
async function keyboard(page, limit = 80) {
  const stops = [];
  const hidden = [];
  const skipped = [];
  let previous = null;
  let wrapped = false;
  // What the first Tab reaches on a fresh load, then a reset of the starting point so the walk covers the whole page.
  await page.keyboard.press('Tab');
  const firstStop = await page.evaluate(() => `${document.activeElement?.localName}${document.activeElement?.id ? `#${document.activeElement.id}` : ''}`);
  await page.evaluate(() => {
    document.activeElement?.blur();
    document.body.tabIndex = -1;
    document.body.focus();
    document.body.removeAttribute('tabindex');
  });
  for (let step = 0; step < limit; step += 1) {
    await page.keyboard.press('Tab');
    const state = await page.evaluate(() => {
      const host = document.activeElement;
      if (!host || host === document.body) return { body: true };
      const box = host.getBoundingClientRect();
      const scroll = [window.scrollY, ...[...document.querySelectorAll('main, nph-sidebar')].map((element) => element.scrollTop)].join(',');
      return { body: false, name: `${host.localName}${host.id ? `#${host.id}` : ''}`, box: { x: box.x, y: box.y, width: box.width, height: box.height }, scroll };
    });
    if (previous) {
      const unchanged = state.body || (state.scroll === previous.scroll && (state.box.x >= previous.clip.x + previous.clip.width || state.box.x + state.box.width <= previous.clip.x || state.box.y >= previous.clip.y + previous.clip.height || state.box.y + state.box.height <= previous.clip.y));
      if (unchanged) {
        const after = await page.screenshot({ clip: previous.clip });
        if (after.equals(previous.shot)) hidden.push(previous.name);
      } else skipped.push(previous.name);
      previous = null;
    }
    if (state.body) {
      wrapped = true;
      break;
    }
    stops.push(state.name);
    const pad = 6;
    const view = page.viewportSize();
    const x = Math.max(0, state.box.x - pad);
    const y = Math.max(0, state.box.y - pad);
    const clip = { x, y, width: Math.min(view.width - x, state.box.width + pad * 2), height: Math.min(view.height - y, state.box.height + pad * 2) };
    if (clip.width < 1 || clip.height < 1) continue;
    previous = { name: state.name, clip, scroll: state.scroll, shot: await page.screenshot({ clip }) };
  }
  return { firstStop, stops: stops.length, distinct: new Set(stops).size, leftThePage: wrapped, withoutIndicator: [...new Set(hidden)], skipped: skipped.length };
}

async function openPage(browser, base, route, { width, scheme, brand }) {
  const context = await browser.newContext({ viewport: { width, height: width <= 768 ? 800 : 900 }, hasTouch: width <= 768, isMobile: width <= 375, reducedMotion: 'reduce' });
  const page = await context.newPage();
  const defined = new Set();
  const requests = [];
  await page.addInitScript(() => {
    const original = customElements.define.bind(customElements);
    globalThis.__defined = [];
    customElements.define = (name, ...rest) => {
      globalThis.__defined.push(name);
      return original(name, ...rest);
    };
  });
  page.on('response', (response) => requests.push(response.url()));
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
  await page.evaluate(
    ({ scheme: nextScheme, brand: nextBrand }) => {
      document.documentElement.setAttribute('data-nph-color-scheme', nextScheme);
      document.documentElement.setAttribute('data-nph-brand', nextBrand);
    },
    { scheme, brand },
  );
  await page.waitForTimeout(1000);
  for (const name of await page.evaluate(() => globalThis.__defined)) defined.add(name);
  return { page, context, defined: [...defined].sort(), requests, errors };
}

function weight(requests, base) {
  const files = [...new Set(requests.filter((url) => url.startsWith(base) && /\.(js|css)$/.test(url)).map((url) => url.slice(base.length + 1)))];
  const rows = files.map((name) => {
    const bytes = readFileSync(join(dist, name));
    return { name, raw: bytes.length, gzip: gzipSync(bytes, { level: 9 }).length };
  });
  return { files: rows, raw: rows.reduce((sum, row) => sum + row.raw, 0), gzip: rows.reduce((sum, row) => sum + row.gzip, 0) };
}

const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const result = { generatedAt: new Date().toISOString(), browser: browser.version(), chunks: [], routes: {}, audit: [], flows: {} };

for (const name of readdirSync(dist).filter((file) => /\.(js|css)$/.test(file))) {
  const bytes = readFileSync(join(dist, name));
  result.chunks.push({ name, raw: bytes.length, gzip: gzipSync(bytes, { level: 9 }).length });
}

// Weight and registered elements of each route, on a cold load at 1440 px.
for (const route of ROUTES) {
  const { page, context, defined, requests, errors } = await openPage(browser, base, route, { width: 1440, scheme: 'light', brand: 'sistemas' });
  const used = (await page.evaluate(measurePage)).used;
  result.routes[route] = { weight: weight(requests, base), defined, used, unusedButDefined: defined.filter((name) => !used.includes(name) && name.startsWith('nph-')), errors };
  await context.close();
}

// Accessibility and responsiveness: route x width x scheme x brand.
for (const route of ROUTES) {
  for (const width of WIDTHS) {
    for (const scheme of SCHEMES) {
      for (const brand of BRANDS) {
        const { page, context, errors } = await openPage(browser, base, route, { width, scheme, brand });
        const measured = await page.evaluate(measurePage);
        const violations = await runAxe(page);
        const keys = brand === 'sistemas' || width === 1024 ? await keyboard(page) : null;
        result.audit.push({ route, width, scheme, brand, ...measured, used: undefined, violations, keyboard: keys, errors });
        await context.close();
      }
    }
  }
}

// The three flows of the package at 375 and 1440: the mobile sidebar, the dialog and the toast over the veil.
for (const width of [375, 1440]) {
  const flow = {};
  const { page, context } = await openPage(browser, base, '/orders', { width, scheme: 'light', brand: 'sistemas' });
  if (width === 375) {
    await page.click('#open-menu');
    await page.waitForTimeout(500);
    flow.sidebar = await page.evaluate(() => {
      const sidebar = document.querySelector('nph-sidebar');
      const box = sidebar.shadowRoot.querySelector('dialog.panel, .panel')?.getBoundingClientRect();
      return { mode: sidebar.mode, open: sidebar.open, panelLeft: box ? Math.round(box.left) : null, panelWidth: box ? Math.round(box.width) : null, viewport: innerWidth };
    });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    flow.sidebarClosedByEscape = await page.evaluate(() => !document.querySelector('nph-sidebar').open);
  }
  // A toast first (sign out in the user menu), then the dialog, to see whether the toast stays above the veil.
  await page.click('#user-trigger');
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const menu = document.querySelector('nph-dropdown-menu');
    const items = [...menu.shadowRoot.querySelectorAll('[role=menuitem]')];
    items.at(-1)?.click();
  });
  await page.waitForTimeout(400);
  await page.click('#orders-create');
  await page.waitForTimeout(700);
  flow.dialog = await page.evaluate(() => {
    const dialog = document.querySelector('nph-dialog');
    if (!dialog) return { found: false };
    const buttons = [...dialog.querySelectorAll('nph-button')].map((button) => button.getBoundingClientRect());
    const stacked = buttons.length > 1 && Math.abs(buttons[0].left - buttons[1].left) < 4;
    const visual = buttons.length > 1 ? (buttons[0].top < buttons[1].top ? 'cancel-first' : 'save-first') : 'single';
    const box = dialog.shadowRoot?.querySelector('[part=dialog], dialog, [role=dialog]')?.getBoundingClientRect();
    return { found: true, buttons: buttons.length, stacked, visualOrder: visual, panelWidth: box ? Math.round(box.width) : null, viewport: innerWidth };
  });
  flow.toast = await page.evaluate(() => {
    const toast = document.querySelector('nph-toast-region nph-notification, nph-notification');
    if (!toast) return { found: false };
    const box = toast.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return {
      found: true,
      left: Math.round(box.left),
      right: Math.round(box.right),
      viewport: innerWidth,
      fits: box.left >= 0 && box.right <= innerWidth,
      onTop: hit ? toast.contains(hit) || hit === toast || Boolean(hit.closest('nph-toast-region, nph-notification')) : false,
    };
  });
  await page.keyboard.press('Tab');
  flow.dialogFocusInside = await page.evaluate(() => Boolean(document.activeElement?.closest('nph-dialog')));
  result[`flow${width}`] = flow;
  await context.close();
}

await browser.close();
server.close();
writeFileSync(outFile, `${JSON.stringify(result, null, 2)}\n`);
console.log(`wrote ${outFile}`);
