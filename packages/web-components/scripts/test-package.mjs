/**
 * Proof of the `@iatec/nephos` package (P70, amended by P75).
 *
 * Reads `package.json` and the `dist/` that `npm run build:lib` wrote, and
 * checks that what a consumer imports is really there:
 *   - the package contract: scoped name, public, a release candidate on the
 *     `rc` tag or a stable version on `latest` (P156), `lit` and Font Awesome
 *     as peers;
 *   - every component folder has an `exports` entry that resolves, in
 *     JavaScript and in declarations, declares its tag in
 *     `HTMLElementTagNameMap` and is described by the manifest;
 *   - every import line the documentation shows (`import '@iatec/nephos/...'`)
 *     resolves through `exports`, and no line uses the old, unscoped name
 *     (the decision log keeps P70 as it was written, and `docs/operacao/`
 *     is the record of past tasks; neither is read);
 *   - `dist/` carries no story, test, local path, `import.meta.env` or
 *     `?inline`, imports nothing but `lit`, `@fortawesome/*` and itself,
 *     names nothing of the private `@iatec/nephos-behaviors` (P145) and
 *     defines each custom element once;
 *   - the tokens in `dist/tokens.css` are byte for byte the generated ones;
 *   - the agent skills stay at the root of the repository: `files`, `prepack` and `postpack` do not name them and the files
 *     `npm pack` would send hold no path under `skills/` (DSA-190).
 *
 * When these checks pass, a real Chromium imports each component through the package,
 * `import '@iatec/nephos/nph-<name>'`, and finds it registered with its CSS, `nph-label`
 * included (`vitest.package.config.ts` and `scripts/test-package.browser.test.mjs`; DSA-35).
 *
 * Run with: npm run build:lib && npm run test:package
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** The package: its `package.json`, `src/` and the `dist/` the build wrote. */
const PACKAGE_ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/** The repository, two folders above the package: the documentation whose import lines are checked. */
const REPO_ROOT = join(PACKAGE_ROOT, '..', '..');
const dist = join(PACKAGE_ROOT, 'dist');
const pkg = JSON.parse(readFileSync(join(PACKAGE_ROOT, 'package.json'), 'utf8'));

const failures = [];
let checks = 0;

function check(condition, message) {
  checks += 1;
  if (!condition) failures.push(message);
}

function walk(folder) {
  const files = [];
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      files.push(...walk(path));
    } else {
      files.push(path);
    }
  }
  return files;
}

/** `@iatec/nephos` or one of its subpaths, and not another package whose name starts the same way. */
function isPackageSpecifier(specifier) {
  return specifier === '@iatec/nephos' || specifier.startsWith('@iatec/nephos/');
}
/* A behaviors import in a component source once failed as a subpath of this package (DSA-135). */
check(isPackageSpecifier('@iatec/nephos/nph-button'), 'isPackageSpecifier: a subpath of the package is the package');
check(!isPackageSpecifier('@iatec/nephos-behaviors/core'), 'isPackageSpecifier: @iatec/nephos-behaviors is another package');

/** Resolves `./nph-badge` through the `exports` map, with its single `*` pattern. */
function resolveExport(subpath, condition) {
  const exportsMap = pkg.exports ?? {};
  let target = exportsMap[subpath];
  let star = null;
  if (target === undefined) {
    for (const [key, value] of Object.entries(exportsMap)) {
      const [prefix, suffix] = key.split('*');
      if (suffix === undefined) continue;
      if (subpath.startsWith(prefix) && subpath.endsWith(suffix) && subpath.length >= key.length - 1) {
        star = subpath.slice(prefix.length, subpath.length - suffix.length);
        target = value;
        break;
      }
    }
  }
  if (target === undefined) return null;
  const file = typeof target === 'string' ? target : target[condition];
  if (file === undefined) return null;
  return star === null ? file : file.replaceAll('*', star);
}

/* 1. Package contract. */
check(pkg.name === '@iatec/nephos', `name is ${pkg.name}, expected @iatec/nephos`);
check(pkg.private !== true, 'package.json is still private');
/* A release candidate goes to `rc` and a stable version to `latest` (P75, P156); any other prerelease is refused, as in the pipeline. */
const releaseCandidate = /^\d+\.\d+\.\d+-rc\.\d+$/.test(pkg.version);
const stable = /^\d+\.\d+\.\d+$/.test(pkg.version);
check(releaseCandidate || stable, `version ${pkg.version} is neither a release candidate (x.y.z-rc.N) nor a stable version (x.y.z)`);
const expectedTag = stable ? 'latest' : 'rc';
check(pkg.publishConfig?.tag === expectedTag, `publishConfig.tag is ${pkg.publishConfig?.tag} and must be "${expectedTag}" for ${pkg.version}: a release candidate goes to rc and a stable version to latest (P156)`);
check(
  typeof pkg.publishConfig?.registry === 'string' && pkg.publishConfig.registry.endsWith('/_packaging/IATec.Community/npm/registry/'),
  'publishConfig.registry must be the IATec.Community feed',
);
check(pkg.type === 'module', 'type must be module');
for (const peer of ['lit', '@fortawesome/pro-light-svg-icons', '@fortawesome/pro-solid-svg-icons']) {
  check(pkg.peerDependencies?.[peer] !== undefined, `${peer} must be a peerDependency`);
  check(pkg.dependencies?.[peer] === undefined, `${peer} must not be a dependency`);
}
check(
  pkg.sideEffects === true,
  'sideEffects must be true: importing a component registers it and importing tokens.css loads it. A list that misses src/ makes every bundler of this repository, Storybook included, drop `import ../nph-icon/nph-icon`',
);

check(existsSync(dist), 'dist/ does not exist: run npm run build:lib first');
if (!existsSync(dist)) {
  console.error('test:package FAILED\n- dist/ does not exist: run npm run build:lib first');
  process.exit(1);
}

/* 2. Every component folder is reachable. */
/* The elements are the folders of `src/components` and of `src/blocs`: both ship flat in `dist/<name>/`. */
const sourceFolders = ['src/components', 'src/blocs'];
const components = sourceFolders
  .flatMap((folder) =>
    readdirSync(join(PACKAGE_ROOT, folder), { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith('nph-'))
      .map((entry) => entry.name),
  )
  .sort();
const manifest = existsSync(join(dist, 'custom-elements.json'))
  ? JSON.parse(readFileSync(join(dist, 'custom-elements.json'), 'utf8'))
  : null;
check(manifest !== null, 'dist/custom-elements.json does not exist');
const manifestTags = new Set(
  (manifest?.modules ?? []).flatMap((module) =>
    (module.declarations ?? []).filter((declaration) => declaration.customElement === true).map((declaration) => declaration.tagName),
  ),
);

for (const name of components) {
  const js = resolveExport(`./${name}`, 'import');
  const types = resolveExport(`./${name}`, 'types');
  check(js !== null && existsSync(join(PACKAGE_ROOT, js)), `${name}: "import" does not resolve to a file (${js})`);
  check(types !== null && existsSync(join(PACKAGE_ROOT, types)), `${name}: "types" does not resolve to a file (${types})`);
  if (types !== null && existsSync(join(PACKAGE_ROOT, types))) {
    const declarations = readFileSync(join(PACKAGE_ROOT, types), 'utf8');
    check(
      new RegExp(`['"]${name}['"]\\s*:`).test(declarations),
      `${name}: the declaration file does not add the tag to HTMLElementTagNameMap`,
    );
  }
  check(manifestTags.has(name), `${name}: not described in custom-elements.json`);
}
check(components.length > 0, 'no component folder found');
/*
 * Every path the manifest names is a file the package ships, relative to the
 * package root (`dist/` is in `files`), and no tag name is left as the constant
 * `TAG`. A manifest that points at `src/` describes files nobody receives.
 */
const manifestModules = new Set((manifest?.modules ?? []).map((module) => module.path));
const manifestReferences = [];
(function collect(node) {
  if (Array.isArray(node)) node.forEach(collect);
  else if (node !== null && typeof node === 'object') {
    for (const [key, value] of Object.entries(node)) {
      if (key === 'module' && typeof value === 'string') manifestReferences.push(value);
      else collect(value);
    }
  }
})(manifest?.modules ?? []);
for (const path of [...manifestModules, ...manifestReferences]) {
  check(
    path.startsWith('dist/') && existsSync(join(PACKAGE_ROOT, path)) && (pkg.files ?? []).includes('dist'),
    `custom-elements.json names ${path}, which is not a file of the package`,
  );
}
for (const reference of manifestReferences) {
  check(manifestModules.has(reference), `custom-elements.json refers to module ${reference}, which it does not describe`);
}
check(!manifestTags.has('TAG'), 'custom-elements.json still has the constant TAG as a tag name');

for (const tag of manifestTags) {
  check(components.includes(tag), `custom-elements.json describes ${tag}, which is not a component folder`);
}

for (const subpath of ['./tokens.css', './scrollbar.css', './custom-elements.json', './package.json']) {
  const target = resolveExport(subpath, 'import') ?? resolveExport(subpath, 'default');
  check(target !== null && existsSync(join(PACKAGE_ROOT, target)), `exports ${subpath} does not resolve to a file (${target})`);
}
check(
  existsSync(join(dist, 'tokens.css')) &&
    readFileSync(join(dist, 'tokens.css'), 'utf8') === readFileSync(join(PACKAGE_ROOT, 'src/tokens/generated/tokens.css'), 'utf8'),
  'dist/tokens.css is not identical to src/tokens/generated/tokens.css',
);

/* 3. The import lines the documentation shows resolve. */
const scoped = /@iatec\/nephos(\/[^'"\s;`,)]*)/g;
const importLine = /import\s+(?:[^'"\n]*?from\s+)?['"]([^'"]+)['"]/g;
const documentFiles = [
  ...walk(join(PACKAGE_ROOT, 'src')),
  ...walk(join(REPO_ROOT, '.storybook')),
  ...walk(join(REPO_ROOT, 'docs')).filter((file) => {
    /* Compared as a posix path, so the filter is the same on Windows. */
    const posixPath = relative(REPO_ROOT, file).split(sep).join('/');
    return posixPath !== 'docs/decisoes-tecnicas.md' && !posixPath.startsWith('docs/operacao/');
  }),
  ...walk(join(REPO_ROOT, 'fichas')),
  join(REPO_ROOT, 'README.md'),
  join(REPO_ROOT, 'README.pt-BR.md'),
  join(REPO_ROOT, 'README.es.md'),
].filter((file) => /\.(ts|js|json|md)$/.test(file) && !/\.test\.ts$/.test(file) && existsSync(file));

let documentedLines = 0;
for (const file of documentFiles) {
  const text = readFileSync(file, 'utf8');
  const where = relative(REPO_ROOT, file);
  for (const match of text.matchAll(importLine)) {
    const specifier = match[1];
    /* The unscoped name is the one P70 had before P75. */
    if (/^nephos(\/|$)/.test(specifier)) {
      check(false, `${where}: import of "${specifier}" uses the old, unscoped package name; use @iatec/nephos`);
    }
    /* The package itself or a subpath of it; `@iatec/nephos-behaviors` (P145) is another package. */
    if (!isPackageSpecifier(specifier)) continue;
    documentedLines += 1;
    const subpath = `.${specifier.slice('@iatec/nephos'.length)}`.replace('nph-<name>', `${components[0]}`);
    const js = resolveExport(subpath, 'import') ?? resolveExport(subpath, 'default');
    check(js !== null && existsSync(join(PACKAGE_ROOT, js)), `${where}: "${specifier}" does not resolve through exports`);
  }
  for (const match of text.matchAll(scoped)) {
    const subpath = `.${match[1]}`.replace('nph-<name>', `${components[0]}`).replace('nph-*', `${components[0]}`).replace(/[.:]$/, '');
    /* A path inside the installed package (`node_modules/@iatec/nephos/dist/...`), not an import specifier. */
    if (subpath === './' || subpath.startsWith('./dist/')) continue;
    const js = resolveExport(subpath, 'import') ?? resolveExport(subpath, 'default');
    check(js !== null && existsSync(join(PACKAGE_ROOT, js)), `${where}: "@iatec/nephos${match[1]}" does not resolve through exports`);
  }
}

/* 4. What is inside dist/. */
const distFiles = walk(dist);
const javascript = distFiles.filter((file) => file.endsWith('.js'));
for (const file of distFiles) {
  const where = relative(PACKAGE_ROOT, file);
  check(!/\.(test|stories|demo)\./.test(where), `${where}: a story, test or demo reached the package`);
  check(statSync(file).size > 0, `${where}: empty file`);
}
/*
 * Elements a component defines for its own use (P133, item 3). They are not published: no folder, no `exports` entry, no sheet,
 * and the manifest drops them. Each one is named here by its tag, so a second `customElements.define` that is not on this list
 * still fails the count below. `nph-date-picker-control` is the control row of the date picker: the `nph-field` names one control,
 * and the row hands the contract to the text beside the calendar button.
 */
const INTERNAL_ELEMENTS = ['nph-date-picker-control'];
/*
 * The math modules `nph-chart` bundles are not part of its contract (DSA-101): nothing a consumer reads of the chart, the
 * declarations and the manifest, imports or types a structure of them, and the script has no import left to install.
 * A comment may name them; an import or a type may not.
 */
const D3_IMPORT = /(?:from|import)\s*["']d3-[a-z-]+["']|import\(["']d3-[a-z-]+["']\)/;
const D3_TYPE = /\bd3\.|@types\/d3|\bd3-[a-z]+["'`]/;
for (const file of [...javascript, ...walk(dist).filter((path) => path.endsWith('.d.ts'))]) {
  if (!/nph-chart/.test(relative(PACKAGE_ROOT, file))) continue;
  const text = readFileSync(file, 'utf8');
  check(!D3_IMPORT.test(text), `${relative(PACKAGE_ROOT, file)}: imports a math module, which must be bundled or not exposed`);
}
const chartModule = (JSON.parse(readFileSync(join(dist, 'custom-elements.json'), 'utf8')).modules ?? []).filter((entry) =>
  /nph-chart/.test(entry.path ?? ''),
);
check(chartModule.length > 0, 'dist/custom-elements.json: no module of nph-chart');
check(!D3_TYPE.test(JSON.stringify(chartModule)), 'dist/custom-elements.json: the nph-chart module exposes a math library type');
/*
 * The behaviors package is private and bundled (P145, item 5): no file of `dist/` imports it, no declaration names it and the
 * manifest does not either. A comment of the bundled code may carry its path; an import or a type may not.
 */
const BEHAVIORS_IMPORT = /(?:from|import)\s*\(?\s*["']@iatec\/nephos-behaviors(?:\/[^"']*)?["']/;
for (const file of distFiles) {
  const where = relative(PACKAGE_ROOT, file);
  if (file.endsWith('.js')) {
    check(!BEHAVIORS_IMPORT.test(readFileSync(file, 'utf8')), `${where}: imports @iatec/nephos-behaviors, which must be bundled`);
  } else if (file.endsWith('.d.ts') || file.endsWith('.json')) {
    check(!readFileSync(file, 'utf8').includes('nephos-behaviors'), `${where}: names @iatec/nephos-behaviors, which is private`);
  }
}
check(BEHAVIORS_IMPORT.test("import { nextIndex } from '@iatec/nephos-behaviors/core'"), 'BEHAVIORS_IMPORT: misses a behaviors import');
/**
 * The specifiers a module imports: a static `import` or `export ... from` at the start of a statement, and a dynamic
 * `import('...')`. A `from '...'` inside a string is not an import: the bundled `@a2ui/web_core` (P157) has the message
 * "is not reachable from '${rootId}'", which a pattern that reads `from` anywhere took for one.
 */
function importSpecifiers(text) {
  const statics = [...text.matchAll(/^[ \t]*(?:import|export)\b[^'"`;]*?["']([^"']+)["']/gm)].map((match) => match[1]);
  const dynamics = [...text.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)].map((match) => match[1]);
  return [...statics, ...dynamics];
}
check(
  JSON.stringify(
    importSpecifiers(
      "import { html } from 'lit';\nimport './a.js';\nexport { b } from \"./b.js\";\nconst c = () => import('./c.js');\nthrow new Error(`not reachable from '${rootId}'`);",
    ),
  ) === JSON.stringify(['lit', './a.js', './b.js', './c.js']),
  'importSpecifiers: reads an import a module does not have, or misses one it has',
);
const definitions = new Map();
for (const file of javascript) {
  const where = relative(PACKAGE_ROOT, file);
  const text = readFileSync(file, 'utf8');
  check(!/import\.meta\.env/.test(text), `${where}: still reads import.meta.env, which only a Vite consumer defines`);
  check(!/(?:from|import)\s*["'][^"']*\?inline/.test(text), `${where}: still imports a stylesheet with ?inline`);
  check(!/\/Users\/|[A-Za-z]:\\\\/.test(text), `${where}: carries a local path`);
  for (const specifier of importSpecifiers(text)) {
    const allowed = specifier.startsWith('.') || /^lit(\/|$)/.test(specifier) || specifier.startsWith('@fortawesome/');
    check(allowed, `${where}: imports "${specifier}", which is neither relative, lit nor @fortawesome`);
    if (specifier.startsWith('.')) {
      check(existsSync(join(dirname(file), specifier)), `${where}: relative import "${specifier}" does not exist`);
    }
  }
  for (const match of text.matchAll(/customElements\.define\(\s*([A-Za-z_$][\w$]*)\s*,/g)) {
    definitions.set(`${where}:${match[1]}`, (definitions.get(`${where}:${match[1]}`) ?? 0) + 1);
  }
}
check(
  definitions.size === components.length + INTERNAL_ELEMENTS.length,
  `expected ${components.length} customElements.define calls in dist, plus the ${INTERNAL_ELEMENTS.length} internal element(s) ${INTERNAL_ELEMENTS.join(', ')}, found ${definitions.size}`,
);
for (const tag of INTERNAL_ELEMENTS) {
  check(
    javascript.some((file) => readFileSync(file, 'utf8').includes(`"${tag}"`) || readFileSync(file, 'utf8').includes(`'${tag}'`)),
    `${tag}: the internal element is on the list, but no file of dist defines it`,
  );
}
for (const [key, count] of definitions) {
  check(count === 1, `${key}: defined ${count} times`);
}

/*
 * 5. Importing a component registers every component it renders. `nph-button`
 * renders `nph-icon` and `nph-spinner`: from its entry file, through the
 * relative imports, the build must still reach the modules that define them.
 * A bundler that drops a bare import leaves the button without its icon, and
 * nothing else would notice.
 */
const tagOfFile = new Map();
for (const file of javascript) {
  const text = readFileSync(file, 'utf8');
  const tag = text.match(/(?:const|var|let)\s+TAG\s*=\s*["'](nph-[a-z]+(?:-[a-z]+)*)["']/)?.[1];
  if (tag !== undefined && /customElements\.define\(\s*TAG\s*,/.test(text)) tagOfFile.set(file, tag);
}

function reachableTags(entry, seen = new Set()) {
  if (seen.has(entry)) return new Set();
  seen.add(entry);
  const tags = new Set();
  if (tagOfFile.has(entry)) tags.add(tagOfFile.get(entry));
  const text = readFileSync(entry, 'utf8');
  for (const match of text.matchAll(/(?:from|import)\s*["'](\.[^"']+)["']/g)) {
    for (const tag of reachableTags(join(dirname(entry), match[1]), seen)) tags.add(tag);
  }
  return tags;
}

for (const name of components) {
  const source = readFileSync(join(PACKAGE_ROOT, sourceFolders.find((folder) => existsSync(join(PACKAGE_ROOT, folder, name))) ?? 'src/components', name, `${name}.ts`), 'utf8');
  const expected = new Set([name]);
  for (const match of source.matchAll(/import\s+['"]\.\.\/(?:\.\.\/components\/)?(nph-[a-z]+(?:-[a-z]+)*)\/\1['"]/g)) expected.add(match[1]);
  const entry = join(PACKAGE_ROOT, resolveExport(`./${name}`, 'import') ?? `dist/${name}/${name}.js`);
  if (!existsSync(entry)) continue;
  const reached = reachableTags(entry);
  for (const tag of expected) {
    check(reached.has(tag), `${name}: importing it does not register ${tag}; the build dropped a bare import`);
  }
}

/*
 * 5b. The agent skills stay at the root of the repository and out of the package (P152, amended by DSA-190). Neither `files`
 * nor the pack scripts name `skills`, and the files an `npm pack` would send hold no path under `skills/`.
 */
check(!(pkg.files ?? []).some((entry) => /^\.?\/?skills(\/|$)/.test(entry)), 'package.json: files lists skills/, which stays at the root of the repository');
for (const script of ['prepack', 'postpack']) {
  check(!/skills/.test(pkg.scripts?.[script] ?? ''), `package.json: ${script} touches skills/, which stays at the root of the repository`);
}
const packed = JSON.parse(
  execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: PACKAGE_ROOT, encoding: 'utf8', shell: process.platform === 'win32' }),
);
/* npm 10 prints a list and npm 11 an object keyed by the package name. */
const packedEntry = Array.isArray(packed) ? packed[0] : packed[pkg.name];
const packedPaths = (packedEntry?.files ?? []).map((file) => file.path);
check(packedPaths.length > 0, 'npm pack --dry-run listed no file');
check(
  !packedPaths.some((path) => path === 'skills' || path.startsWith('skills/')),
  `the tarball holds a path under skills/: ${packedPaths.filter((path) => path.startsWith('skills/')).slice(0, 3).join(', ')}`,
);
if (failures.length > 0) {
  console.error(`test:package FAILED (${failures.length} of ${checks} checks)`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log(
  `test:package: ${checks} checks passed, ${components.length} components, ${documentedLines} documented import lines resolve.`,
);

/*
 * 6. In a browser, the import line registers the component with its CSS. Vitest runs with the
 * same Node that runs this script, from the `bin` of its package, so no `node_modules/.bin`
 * shim is executed (the same way as `scripts/build-lib.mjs`).
 */
const require = createRequire(join(PACKAGE_ROOT, 'package.json'));
const vitestManifest = require.resolve('vitest/package.json');
const vitestBin = require(vitestManifest).bin;
const vitest = join(dirname(vitestManifest), typeof vitestBin === 'string' ? vitestBin : vitestBin.vitest);
console.log('\n> import in a browser (vitest.package.config.ts)');
try {
  execFileSync(process.execPath, [vitest, 'run', '--config', 'vitest.package.config.ts'], { cwd: PACKAGE_ROOT, stdio: 'inherit' });
} catch (error) {
  console.error('test:package FAILED: importing a component through the package does not register it with its CSS');
  process.exit(typeof error.status === 'number' && error.status !== 0 ? error.status : 1);
}
console.log('test:package passed.');
