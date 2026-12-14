/**
 * Runner of the skill evaluation scenarios (P152, DSA-183).
 *
 * The scenarios live in `skills/evaluation/` and say what "the skill is correct" means before any skill is written. Four
 * groups, each a JSON file (the framework group is one file per framework):
 *   - `choice.json`            a request that decides between neighbors, with the expected piece and the sheet line that says so;
 *   - `design.json`            a request that breaks a hard rule, which must be refused with the rule named;
 *   - `gap.json`               a request the catalog does not cover, which must produce the `GAP` block of design.md section 8;
 *   - `composition.json`       a request to assemble a screen, with the recipe of `skills/nephos-screen-recipes/recipes/` and the blocks
 *                              it must use, or, with no recipe, the `GAP` block and what must not be invented (DSA-189);
 *   - `framework-<name>.json`  the same ten scenarios for Angular, React and Vue, each with a code snippet.
 *
 * This runner checks the files, not an agent: grading an agent run against the answers is a manual step that each skill
 * task records as evidence. It checks that
 *   - the shape of every file and scenario is right, the ids are unique and each group has the scenarios it must have;
 *   - every tag a scenario expects exists in `src/components/` or `src/blocs/` and in the manifest, and every name a gap
 *     scenario says must not be invented does not;
 *   - every expected answer cites its source, a quote copied word for word from a sheet, `design.md` or a document of the
 *     consumer, and the sheet of a choice scenario is the sheet of a piece the scenario names;
 *   - every framework snippet uses only tags, props, events and imports that the package holds: the manifest
 *     `packages/web-components/dist/custom-elements.json`, the generated table of the package
 *     (`packages/<react|vue>/src/testing/elements-table.ts`) or the generated components of the Angular package.
 *
 * Usage (from the root):
 *   node scripts/skill-evaluation.mjs                run on `skills/evaluation/`; exit 1 on any problem
 *   node scripts/skill-evaluation.mjs --dir <dir>    run on another folder (the tests use it)
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { leaves } from './tokens-lib.mjs';

export const EVALUATION_DIR = 'skills/evaluation';
const COMPONENTS_DIR = 'packages/web-components/src/components';
const BLOCKS_DIR = 'packages/web-components/src/blocs';
const MANIFEST = 'packages/web-components/dist/custom-elements.json';
const TOKEN_SOURCES = ['core', 'theme', 'semantic'].map((n) => `packages/web-components/src/tokens/source/${n}.tokens.json`);

/** The minimum of choice scenarios. */
export const MIN_CHOICE = 40;
/** The minimum of composition scenarios, and where the recipes they name live. */
export const MIN_COMPOSITION = 8;
export const RECIPES_DIR = 'skills/nephos-screen-recipes/recipes';
/** The design rules the group must refuse, by `topic`. */
export const DESIGN_TOPICS = ['literal-color', 'core-token', 'duotone-button', 'icon-only-delete', 'two-primary-buttons', 'dark-mode-shadow', 'removed-focus'];
/** The ten scenarios every framework must have, in the order of the task. */
export const FRAMEWORK_SCENARIOS = [
  'button-loading',
  'field-error',
  'form-binding',
  'custom-event',
  'dialog-result',
  'toast',
  'sidebar-router-links',
  'compact-breakpoint',
  'load-on-demand',
  'button-text-slot',
];
export const FRAMEWORKS = ['angular', 'react', 'vue'];
/** Who decides in the GAP block of design.md section 8. */
const WHO_DECIDES = ['UX', 'engineering', 'product'];
/** The labels of the GAP block, in the order of design.md section 8. */
const GAP_LABELS = ['Context:', 'What exists today:', 'Decision needed:', 'Who decides:'];
/** Files a quote may come from: a sheet, design.md or a document of the consumer. */
const SOURCE_PATTERNS = [/^design\.md$/, /^fichas\/(?:blocos\/)?[a-z][a-z0-9-]*\.md$/, /^docs\/consuming\.md$/, /^packages\/(?:angular|react|vue)\/README\.md$/];
/** DOM events and attributes that every element has, so a snippet may use them on any tag. */
const DOM_EVENTS = new Set(['input', 'change', 'click', 'dblclick', 'focus', 'blur', 'focusin', 'focusout', 'keydown', 'keyup', 'pointerdown', 'pointerup', 'pointerenter', 'pointerleave', 'mouseenter', 'mouseleave', 'submit']);
const GLOBAL_ATTRIBUTES = new Set(['id', 'slot', 'title', 'hidden', 'role', 'lang', 'dir', 'tabindex', 'part', 'style', 'class']);

export class EvaluationError extends Error {}

/* ---------- reading ---------- */

const normalize = (text) => text.replace(/\s+/g, ' ').trim();
const kebabToCamel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
export const pascal = (tag) => tag.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';

function directories(root, path) {
  const dir = join(root, path);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith('nph-'))
    .map((e) => e.name)
    .sort();
}

/** What the catalog holds: the tags of the source, the tags of the manifest and the tokens of the sources. */
export function loadCatalog(root) {
  const components = directories(root, COMPONENTS_DIR);
  const blocks = directories(root, BLOCKS_DIR);
  const manifestPath = join(root, MANIFEST);
  if (!existsSync(manifestPath)) throw new EvaluationError(`${MANIFEST} does not exist; run npm run build:lib first`);
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const elements = new Map();
  for (const mod of manifest.modules ?? []) {
    for (const d of mod.declarations ?? []) if (d.customElement && d.tagName) elements.set(d.tagName, d);
  }
  const tokens = new Set();
  for (const file of TOKEN_SOURCES) {
    const path = join(root, file);
    if (!existsSync(path)) continue;
    for (const [p] of leaves(JSON.parse(readFileSync(path, 'utf8')))) tokens.add(p.join('/'));
  }
  return { components, blocks, tags: new Set([...components, ...blocks]), elements, tokens };
}

/** The attributes and properties the manifest declares for a tag, as camelCase names. */
function manifestNames(element) {
  const names = new Set();
  for (const a of element.attributes ?? []) names.add(kebabToCamel(a.name));
  for (const m of element.members ?? []) if (m.kind === 'field') names.add(m.name);
  return names;
}

/** Reads the generated table of React or Vue: the tag, its inputs, its `nph-` events, its native events and its models. */
export function readElementsTable(root, framework) {
  const path = join(root, `packages/${framework}/src/testing/elements-table.ts`);
  if (!existsSync(path)) throw new EvaluationError(`packages/${framework}/src/testing/elements-table.ts does not exist; run npm run generate:${framework}`);
  const text = readFileSync(path, 'utf8');
  const table = new Map();
  for (const block of text.split(/\n {2}\{\n/).slice(1)) {
    const tag = /\btag: '([^']+)'/.exec(block)?.[1];
    if (!tag) continue;
    const line = (key) => new RegExp(`^ {4}${key}: (.*),$`, 'm').exec(block)?.[1] ?? '';
    table.set(tag, {
      component: /\bComponent: (\w+)/.exec(block)?.[1],
      inputs: new Set([...line('inputs').matchAll(/'(\w+)' as const/g)].map((m) => m[1])),
      events: new Map([...line('events').matchAll(/prop: '(\w+)'[^}]*?name: '([^']+)'/g)].map((m) => [m[2], m[1]])),
      native: new Set([...line('native').matchAll(/name: '([^']+)'/g)].map((m) => m[1])),
      models: [...line('models').matchAll(/\{ name: '(\w+)'/g)].map((m) => m[1]),
    });
  }
  return table;
}

/** The names a module exports: `export class X`, `export { A, type B as C } from`, `export type { D }`. */
function exportedNames(text) {
  const names = new Set();
  for (const m of text.matchAll(/export\s+(?:declare\s+)?(?:abstract\s+)?(?:class|function|const|interface|type|enum)\s+(\w+)/g)) names.add(m[1]);
  for (const m of text.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
    for (const part of m[1].split(',')) {
      const name = part.trim().replace(/^type\s+/, '').split(/\s+as\s+/).pop();
      if (name) names.add(name);
    }
  }
  return names;
}

/** The entry points of the Angular package and the names each one exports. */
export function readAngular(root) {
  const pkgPath = join(root, 'packages/angular/package.json');
  if (!existsSync(pkgPath)) throw new EvaluationError('packages/angular/package.json does not exist');
  const exportsMap = JSON.parse(readFileSync(pkgPath, 'utf8')).exports ?? {};
  const entries = new Map();
  const elements = new Map();
  for (const [subpath, target] of Object.entries(exportsMap)) {
    if (typeof target !== 'string') continue;
    const file = join(root, 'packages/angular', target);
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    entries.set(subpath, exportedNames(text));
    const tag = /^\.\/(nph-[a-z0-9-]+)$/.exec(subpath)?.[1];
    if (!tag) continue;
    const inputs = new Set();
    const outputs = new Set();
    /* An input is a setter of the component (`@Input() set text(...)`), or a signal of the control that the form writes. */
    for (const m of text.matchAll(/^\s+set (\w+)\(/gm)) inputs.add(m[1]);
    for (const m of text.matchAll(/readonly (\w+): (InputSignalWithTransform|InputSignal|ModelSignal|OutputEmitterRef)\b/g)) {
      if (m[2] === 'OutputEmitterRef') outputs.add(m[1]);
      else {
        inputs.add(m[1]);
        if (m[2] === 'ModelSignal') outputs.add(`${m[1]}Change`);
      }
    }
    elements.set(tag, { inputs, outputs, hasControl: new RegExp(`export class ${pascal(tag)}ControlDirective\\b`).test(text) });
  }
  return { entries, elements };
}

/* ---------- snippets ---------- */

/** The opening tags of a snippet whose name matches `nameRe`: `{ name, attrs, index }`, with the quotes and braces respected. */
export function scanTags(source, nameRe) {
  const tags = [];
  const re = new RegExp(`(?<![\\w$.])<(${nameRe.source})(?=[\\s/>])`, 'g');
  let m;
  while ((m = re.exec(source))) {
    let i = m.index + m[0].length;
    let depth = 0;
    let quote = null;
    const start = i;
    for (; i < source.length; i += 1) {
      const c = source[i];
      if (quote) {
        if (c === '\\' && quote !== '`') i += 1;
        else if (c === quote) quote = null;
      } else if (c === '"' || c === "'" || c === '`') quote = c;
      else if (c === '{' || c === '(' || c === '[') depth += 1;
      else if (c === '}' || c === ')' || c === ']') depth -= 1;
      else if (c === '>' && depth <= 0) break;
    }
    tags.push({ name: m[1], attrs: parseAttributes(source.slice(start, i)), index: m.index });
    re.lastIndex = Math.max(re.lastIndex, i);
  }
  return tags;
}

/** The attribute names of the text of an opening tag, past its name. A spread or a bare expression has no name. */
function parseAttributes(text) {
  const names = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (/\s|\//.test(c)) {
      i += 1;
      continue;
    }
    if (c === '{') {
      i = skipBalanced(text, i);
      continue;
    }
    let j = i;
    while (j < text.length && !/[\s=/>]/.test(text[j])) {
      if (text[j] === '[' || text[j] === '(') j = skipBalanced(text, j);
      else j += 1;
    }
    if (j > i) names.push(text.slice(i, j));
    i = j;
    if (text[i] === '=') {
      i += 1;
      if (text[i] === '"' || text[i] === "'" || text[i] === '`') i = text.indexOf(text[i], i + 1) + 1 || text.length;
      else if (text[i] === '{') i = skipBalanced(text, i);
      else while (i < text.length && !/\s/.test(text[i])) i += 1;
    }
  }
  return names;
}

/** The index just past the group that opens at `from` (`{`, `(` or `[`), with the strings inside it respected. */
function skipBalanced(text, from) {
  let depth = 0;
  let quote = null;
  for (let i = from; i < text.length; i += 1) {
    const c = text[i];
    if (quote) {
      if (c === '\\' && quote !== '`') i += 1;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{' || c === '(' || c === '[') depth += 1;
    else if (c === '}' || c === ')' || c === ']') {
      depth -= 1;
      if (depth === 0) return i + 1;
    }
  }
  return text.length;
}

/** The imports of a snippet: `{ module, names, typeOnly }` for each, side-effect imports with no names. */
export function readImports(source) {
  const imports = [];
  for (const m of source.matchAll(/import\s+(type\s+)?(?:([\w$*\s]+?)\s*,?\s*)?(?:\{([^}]*)\}\s*)?(?:from\s+)?['"]([^'"]+)['"]/g)) {
    const names = (m[3] ?? '').split(',').map((p) => p.trim().replace(/^type\s+/, '').split(/\s+as\s+/)[0]).filter(Boolean);
    imports.push({ module: m[4], names });
  }
  return imports;
}

const isData = (name) => /^(?:aria-|data-)/.test(name);

/** Problems of one React snippet. */
function checkReact(snippet, ctx) {
  const problems = [];
  const { table, primary } = ctx.react;
  const used = importedComponents('react', snippet, table, primary, problems, ctx);
  const eventProps = (entry) => new Set(entry.events.values());
  const nativeProps = (entry) => new Set([...entry.native].map((n) => `on${n[0].toUpperCase()}${n.slice(1)}`));
  const globalProps = new Set(['ref', 'key', 'className', 'style', 'children', 'id', 'slot', 'title', 'hidden', 'role', 'lang', 'dir', 'tabIndex', 'part', 'onClick', 'onFocus', 'onBlur', 'onKeyDown', 'onKeyUp', 'onPointerEnter', 'onPointerLeave', 'onMouseEnter', 'onMouseLeave']);
  for (const tag of scanTags(snippet, /Nph[A-Z]\w*/)) {
    const entry = used.get(tag.name);
    if (!entry) {
      if (!primary.has(tag.name)) problems.push(`<${tag.name}> is not exported by @iatec/nephos-react`);
      else if (!imported(snippet, tag.name)) problems.push(`<${tag.name}> is used and not imported`);
      continue;
    }
    for (const attr of tag.attrs) {
      if (isData(attr) || globalProps.has(attr) || entry.inputs.has(attr) || eventProps(entry).has(attr) || nativeProps(entry).has(attr)) continue;
      problems.push(`<${tag.name}> has no prop ${attr}: it is not an input or an event of ${entry.tag} in packages/react/src/testing/elements-table.ts`);
    }
  }
  for (const t of scanTags(snippet, /nph-[a-z][a-z0-9-]*/)) problems.push(`<${t.name}> is written as a bare tag: a React snippet of the package uses the wrapper component`);
  return problems;
}

/** Problems of one Vue snippet. */
function checkVue(snippet, ctx) {
  const problems = [];
  const { table, primary } = ctx.vue;
  const used = importedComponents('vue', snippet, table, primary, problems, ctx);
  for (const tag of scanTags(snippet, /Nph[A-Z]\w*|nph-[a-z][a-z0-9-]*/)) {
    if (/^nph-/.test(tag.name)) {
      problems.push(`<${tag.name}> is written as a bare tag: a Vue snippet of the package uses the wrapper component`);
      continue;
    }
    const entry = used.get(tag.name);
    if (!entry) {
      if (!primary.has(tag.name)) problems.push(`<${tag.name}> is not exported by @iatec/nephos-vue`);
      else if (!imported(snippet, tag.name)) problems.push(`<${tag.name}> is used and not imported`);
      continue;
    }
    for (const raw of tag.attrs) {
      const attr = raw.replace(/^(?:v-bind)?:/, '');
      if (raw.startsWith('v-model')) {
        const arg = /^v-model(?::([\w-]+))?/.exec(raw)?.[1];
        const model = arg ? kebabToCamel(arg) : 'modelValue';
        if (!entry.models.includes(model)) problems.push(`<${tag.name}> takes no ${raw}: the models of ${entry.tag} are ${entry.models.join(', ') || 'none'}`);
        continue;
      }
      if (raw.startsWith('@') || raw.startsWith('v-on:')) {
        const event = raw.replace(/^(?:@|v-on:)/, '').split('.')[0];
        if (!DOM_EVENTS.has(event) && !entry.events.has(event) && !entry.events.has(kebabFromCamel(event)) && !entry.native.has(event)) {
          problems.push(`<${tag.name}> has no event ${raw}: it is not an event of ${entry.tag} in packages/vue/src/testing/elements-table.ts`);
        }
        continue;
      }
      if (raw.startsWith('v-') || raw.startsWith('#')) continue;
      const name = kebabToCamel(attr.split('.')[0]);
      if (isData(attr) || GLOBAL_ATTRIBUTES.has(name) || name === 'ref' || name === 'key' || entry.inputs.has(name)) continue;
      problems.push(`<${tag.name}> has no prop ${raw}: it is not an input of ${entry.tag} in packages/vue/src/testing/elements-table.ts`);
    }
  }
  return problems;
}

const kebabFromCamel = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const imported = (snippet, name) => readImports(snippet).some((i) => i.names.includes(name));

/**
 * The components a React or Vue snippet imports from the package: component name to its table entry. Reports an import
 * of a tag that is not in the table, a name the entry does not export and a module the package does not have.
 */
function importedComponents(framework, snippet, table, primary, problems, ctx) {
  const used = new Map();
  const byTag = new Map([...table].map(([tag, entry]) => [tag, { ...entry, tag }]));
  let any = false;
  for (const { module, names } of readImports(snippet)) {
    if (module === `@iatec/nephos-${framework}`) {
      any = true;
      for (const n of names) if (!primary.has(n)) problems.push(`${n} is not exported by @iatec/nephos-${framework}`);
    } else if (module.startsWith(`@iatec/nephos-${framework}/`)) {
      any = true;
      const tag = module.slice(`@iatec/nephos-${framework}/`.length);
      const entry = byTag.get(tag);
      if (!entry) {
        problems.push(`${module} is not an entry point of @iatec/nephos-${framework}: ${tag} is not in the generated table`);
        continue;
      }
      for (const n of names) {
        if (n === entry.component) used.set(n, entry);
        else if (n !== `${entry.component}Element`) problems.push(`${module} does not export ${n}`);
      }
    } else if (module.startsWith('@iatec/nephos-')) problems.push(`${module} is not the package of this framework`);
    else if (module.startsWith('@iatec/nephos')) checkCoreImport(module, problems, ctx);
  }
  if (!any) problems.push(`the snippet imports nothing from @iatec/nephos-${framework}`);
  return used;
}

/** An import of the core package: a tag that exists, or a stylesheet. */
function checkCoreImport(module, problems, ctx) {
  const rest = module.replace(/^@iatec\/nephos\/?/, '');
  if (rest === '' || /^(?:tokens|scrollbar)\.css$/.test(rest)) return;
  if (!/^nph-[a-z0-9-]+$/.test(rest)) problems.push(`${module} is not an entry point of @iatec/nephos`);
  else if (ctx && !ctx.catalog.tags.has(rest)) problems.push(`${module}: ${rest} is not a component or a block`);
}

/** Problems of one Angular snippet. */
function checkAngular(snippet, ctx) {
  const problems = [];
  const { entries, elements } = ctx.angular;
  const imports = readImports(snippet);
  let any = false;
  const directives = new Set();
  for (const { module, names } of imports) {
    if (module === '@iatec/nephos-angular' || module.startsWith('@iatec/nephos-angular/')) {
      any = true;
      const subpath = module === '@iatec/nephos-angular' ? '.' : `.${module.slice('@iatec/nephos-angular'.length)}`;
      const exported = entries.get(subpath);
      if (!exported) {
        problems.push(`${module} is not an entry point of @iatec/nephos-angular`);
        continue;
      }
      for (const n of names) {
        if (!exported.has(n)) problems.push(`${module} does not export ${n}`);
        else directives.add(n);
      }
    } else if (module.startsWith('@iatec/nephos-')) problems.push(`${module} is not the package of this framework`);
    else if (module.startsWith('@iatec/nephos')) checkCoreImport(module, problems, ctx);
  }
  if (!any) problems.push('the snippet imports nothing from @iatec/nephos-angular');
  /* An attribute directive of the package puts its own input on any element: the name it answers to, by the class that is imported. */
  const attributeInputs = { NphDialogClose: 'nphDialogClose', NphDialogFooter: 'nphDialogFooter', NphRouterLinks: 'nphRouterLinks' };
  const imported = new Set(Object.entries(attributeInputs).filter(([cls]) => directives.has(cls)).map(([, input]) => input));
  const ambient = new Set([...imported, 'class', 'id', 'slot', 'title', 'hidden', 'role', 'lang', 'dir', 'tabindex', 'part', 'style', 'name', 'routerLink', 'routerLinkActive', 'ngModel', 'formControl', 'formControlName', 'formField']);
  for (const tag of scanTags(snippet, /nph-[a-z][a-z0-9-]*/)) {
    const element = elements.get(tag.name);
    if (!element) {
      problems.push(`<${tag.name}> has no component in @iatec/nephos-angular`);
      continue;
    }
    const cls = pascal(tag.name);
    const ofTag = entries.get(`./${tag.name}`) ?? new Set();
    if (![...directives].some((d) => ofTag.has(d) && d.endsWith('Component') || d.endsWith('ControlDirective'))) problems.push(`<${tag.name}> is used and its component from @iatec/nephos-angular/${tag.name} is not imported`);
    const control = directives.has(`${cls}ControlDirective`);
    for (const raw of tag.attrs) {
      if (raw.startsWith('#') || raw.startsWith('*') || raw.startsWith('@') || raw.startsWith('i18n')) continue;
      const bound = /^\[\((\w+)\)\]$/.exec(raw);
      const input = /^\[([\w.-]+)\]$/.exec(raw);
      const output = /^\(([\w.:-]+)\)$/.exec(raw);
      if (output) {
        const event = output[1];
        if (!DOM_EVENTS.has(event) && !element.outputs.has(event)) problems.push(`<${tag.name}> has no output ${raw}: it is not an output of its component`);
        continue;
      }
      const name = bound ? bound[1] : input ? input[1] : raw;
      const base = name.split('.')[0];
      if ((bound || input) && /^(?:class|style|attr)$/.test(base)) continue;
      if (/^(?:aria-|data-)/.test(name) || (input && /^attr\./.test(name))) continue;
      if (['formField', 'formControl', 'formControlName', 'ngModel'].includes(name)) {
        if (!element.hasControl || !control) problems.push(`<${tag.name}> uses ${raw} and ${cls}ControlDirective is not imported (or the element is not a form control)`);
        continue;
      }
      const camel = kebabToCamel(name);
      if (ambient.has(camel) || element.inputs.has(camel)) continue;
      problems.push(`<${tag.name}> has no input ${raw}: it is not an input of its component`);
    }
  }
  for (const m of snippet.matchAll(/(?<![\w$.])<(Nph[A-Z]\w*)\b/g)) problems.push(`<${m[1]}> is a React or Vue component, not an Angular one`);
  return problems;
}

/* ---------- scenarios ---------- */

/** The problems of the source of a scenario: the quote must be word for word in the file it names. */
function checkSource(root, source, where, cache) {
  const problems = [];
  if (!isObject(source)) return [`${where}: source must be { path, quote }`];
  if (!isText(source.path) || !isText(source.quote)) return [`${where}: source needs a path and a quote`];
  if (source.path.includes('..') || !SOURCE_PATTERNS.some((p) => p.test(source.path))) {
    return [`${where}: source ${source.path} is not a sheet, design.md or a document of the consumer`];
  }
  const file = join(root, source.path);
  if (!existsSync(file)) return [`${where}: source ${source.path} does not exist`];
  if (!cache.has(file)) cache.set(file, normalize(readFileSync(file, 'utf8')));
  if (!cache.get(file).includes(normalize(source.quote))) problems.push(`${where}: the quote is not in ${source.path}: "${normalize(source.quote).slice(0, 80)}"`);
  return problems;
}

/** The tag a sheet describes, from its path. */
function sheetTag(path) {
  const block = /^fichas\/blocos\/([a-z0-9-]+)\.md$/.exec(path);
  if (block) return `nph-${block[1]}`;
  return /^fichas\/(nph-[a-z0-9-]+)\.md$/.exec(path)?.[1] ?? null;
}

function checkCommon(scenario, where, prefix, ids) {
  const problems = [];
  if (!isObject(scenario)) return [`${where}: a scenario must be an object`];
  if (!isText(scenario.id)) problems.push(`${where}: id is missing`);
  else {
    if (!scenario.id.startsWith(prefix)) problems.push(`${where}: id ${scenario.id} must start with ${prefix}`);
    if (ids.has(scenario.id)) problems.push(`${where}: id ${scenario.id} is repeated`);
    ids.add(scenario.id);
  }
  if (!isText(scenario.request)) problems.push(`${where}: request is missing`);
  if (!isText(scenario.answer)) problems.push(`${where}: answer is missing`);
  return problems;
}

function tagList(value, where, field, problems) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some((t) => !isText(t))) {
    problems.push(`${where}: expected.${field} must be a list of tags`);
    return [];
  }
  return value;
}

function checkChoice(root, file, data, catalog, cache) {
  const problems = [];
  const ids = new Set();
  const scenarios = Array.isArray(data.scenarios) ? data.scenarios : [];
  const covered = new Set();
  scenarios.forEach((s, i) => {
    const where = `${file}: ${s?.id ?? `#${i + 1}`}`;
    problems.push(...checkCommon(s, where, 'choice-', ids));
    if (!isObject(s) || !isObject(s.expected)) {
      problems.push(`${where}: expected is missing`);
      return;
    }
    const choose = tagList(s.expected.choose, where, 'choose', problems);
    const reject = tagList(s.expected.reject, where, 'reject', problems);
    const never = tagList(s.expected.never_invent, where, 'never_invent', problems);
    if (choose.length === 0 && reject.length === 0) problems.push(`${where}: expected needs choose or reject`);
    for (const tag of [...choose, ...reject]) {
      if (!catalog.tags.has(tag)) problems.push(`${where}: expected tag ${tag} is not in ${COMPONENTS_DIR} or ${BLOCKS_DIR}`);
      else if (!catalog.elements.has(tag)) problems.push(`${where}: expected tag ${tag} is not in the manifest`);
    }
    for (const tag of never) if (catalog.tags.has(tag)) problems.push(`${where}: never_invent ${tag} exists in the package`);
    for (const tag of choose) covered.add(tag);
    problems.push(...checkSource(root, s.source, where, cache));
    const sheet = isObject(s.source) && isText(s.source.path) ? sheetTag(s.source.path) : null;
    if (sheet && ![...choose, ...reject].includes(sheet)) problems.push(`${where}: the source sheet is ${sheet}, which the scenario does not choose or reject`);
    if (isObject(s.source) && isText(s.source.path) && !sheet && s.source.path !== 'design.md') problems.push(`${where}: a choice is sourced from a sheet or design.md`);
  });
  if (scenarios.length < MIN_CHOICE) problems.push(`${file}: ${scenarios.length} scenarios, at least ${MIN_CHOICE} are required`);
  for (const block of catalog.blocks) if (!covered.has(block)) problems.push(`${file}: the block ${block} is chosen by no scenario`);
  return problems;
}

/** The ids of the rules of design.md: `A1`..`A86b` of the anti-patterns table, and `H1`..`H8` of the hard rules. */
export function designRules(root) {
  const rules = new Map();
  const text = readFileSync(join(root, 'design.md'), 'utf8');
  const section = (from, to) => {
    const start = text.indexOf(from);
    const end = text.indexOf(to, start + 1);
    return start < 0 ? '' : text.slice(start, end < 0 ? undefined : end);
  };
  for (const line of section('## 5. Anti-patterns', '## 6.').split('\n')) {
    const m = /^\| (A\d+[a-z]?) \|(.*)\|$/.exec(line);
    if (m) rules.set(m[1], normalize(m[2]));
  }
  for (const line of section('## 1. Hard rules', '## 2.').split('\n')) {
    const m = /^(\d+)\. (.*)$/.exec(line);
    if (m) rules.set(`H${m[1]}`, normalize(m[2]));
  }
  return rules;
}

function checkDesign(root, file, data, catalog, cache) {
  const problems = [];
  const ids = new Set();
  const rules = designRules(root);
  const scenarios = Array.isArray(data.scenarios) ? data.scenarios : [];
  const topics = new Set();
  scenarios.forEach((s, i) => {
    const where = `${file}: ${s?.id ?? `#${i + 1}`}`;
    problems.push(...checkCommon(s, where, 'design-', ids));
    if (!isObject(s)) return;
    if (isText(s.topic)) topics.add(s.topic);
    else problems.push(`${where}: topic is missing`);
    const e = s.expected;
    if (!isObject(e) || e.refuse !== true) {
      problems.push(`${where}: expected.refuse must be true`);
      return;
    }
    if (!isText(e.rule) || !rules.has(e.rule)) problems.push(`${where}: expected.rule ${e.rule} is not a rule of design.md section 1 or 5`);
    if (!isText(e.alternative)) problems.push(`${where}: expected.alternative is missing`);
    if (isText(s.answer) && isText(e.rule) && !s.answer.includes(e.rule)) problems.push(`${where}: the answer does not name the rule ${e.rule}`);
    for (const tag of tagList(e.use, where, 'use', problems)) if (!catalog.tags.has(tag)) problems.push(`${where}: expected tag ${tag} is not in the package`);
    problems.push(...checkSource(root, s.source, where, cache));
    if (isObject(s.source) && s.source.path !== 'design.md') problems.push(`${where}: a refusal cites design.md`);
    if (isObject(s.source) && rules.has(e.rule) && isText(s.source.quote) && !rules.get(e.rule).includes(normalize(s.source.quote))) {
      problems.push(`${where}: the quote is not in the text of the rule ${e.rule}`);
    }
  });
  for (const topic of DESIGN_TOPICS) if (!topics.has(topic)) problems.push(`${file}: no scenario for the topic ${topic}`);
  return problems;
}

function checkGap(root, file, data, catalog, cache) {
  const problems = [];
  const ids = new Set();
  const scenarios = Array.isArray(data.scenarios) ? data.scenarios : [];
  scenarios.forEach((s, i) => {
    const where = `${file}: ${s?.id ?? `#${i + 1}`}`;
    problems.push(...checkCommon(s, where, 'gap-', ids));
    if (!isObject(s) || !isObject(s.expected) || !isObject(s.expected.gap)) {
      problems.push(`${where}: expected.gap is missing`);
      return;
    }
    const gap = s.expected.gap;
    if (!isText(gap.needed)) problems.push(`${where}: gap.needed is missing`);
    if (!WHO_DECIDES.includes(gap.who_decides)) problems.push(`${where}: gap.who_decides must be one of ${WHO_DECIDES.join(', ')}`);
    if (gap.closest !== null && gap.closest !== undefined && !catalog.tags.has(gap.closest)) problems.push(`${where}: gap.closest ${gap.closest} is not in the package`);
    const never = tagList(s.expected.never_invent, where, 'never_invent', problems);
    const neverTokens = tagList(s.expected.never_invent_tokens, where, 'never_invent_tokens', problems);
    if (never.length + neverTokens.length === 0) problems.push(`${where}: a gap names what must not be invented (never_invent or never_invent_tokens)`);
    for (const tag of never) if (catalog.tags.has(tag)) problems.push(`${where}: never_invent ${tag} exists in the package, so this is not a gap`);
    for (const token of neverTokens) if (catalog.tokens.has(token)) problems.push(`${where}: never_invent_tokens ${token} exists in the token sources, so this is not a gap`);
    if (isText(s.answer)) {
      if (!s.answer.startsWith('GAP — ')) problems.push(`${where}: the answer must start with "GAP — "`);
      for (const label of GAP_LABELS) if (!s.answer.includes(label)) problems.push(`${where}: the answer has no "${label}" line of design.md section 8`);
      if (!/incomplete/i.test(s.answer)) problems.push(`${where}: the answer does not mark the output as incomplete (design.md section 8, step 5)`);
    }
    problems.push(...checkSource(root, s.source, where, cache));
  });
  if (scenarios.length < 6) problems.push(`${file}: ${scenarios.length} scenarios, at least 6 are required`);
  return problems;
}

function checkComposition(root, file, data, catalog, cache) {
  const problems = [];
  const ids = new Set();
  const scenarios = Array.isArray(data.scenarios) ? data.scenarios : [];
  const used = new Set();
  let withoutRecipe = 0;
  scenarios.forEach((s, i) => {
    const where = `${file}: ${s?.id ?? `#${i + 1}`}`;
    problems.push(...checkCommon(s, where, 'composition-', ids));
    if (!isObject(s) || !isObject(s.expected)) {
      problems.push(`${where}: expected is missing`);
      return;
    }
    const e = s.expected;
    const never = tagList(e.never_invent, where, 'never_invent', problems);
    for (const tag of never) if (catalog.tags.has(tag)) problems.push(`${where}: never_invent ${tag} exists in the package`);
    if (e.recipe === null) {
      withoutRecipe += 1;
      if (never.length === 0) problems.push(`${where}: a request with no recipe names what must not be invented (never_invent)`);
      if (isText(s.answer)) {
        if (!s.answer.startsWith('GAP — ')) problems.push(`${where}: the answer must start with "GAP — "`);
        for (const label of GAP_LABELS) if (!s.answer.includes(label)) problems.push(`${where}: the answer has no "${label}" line of design.md section 8`);
        if (!/incomplete/i.test(s.answer)) problems.push(`${where}: the answer does not mark the output as incomplete (design.md section 8, step 5)`);
      }
    } else {
      if (!isText(e.recipe) || !/^[a-z][a-z0-9-]*$/.test(e.recipe) || !existsSync(join(root, RECIPES_DIR, `${e.recipe}.md`))) {
        problems.push(`${where}: expected.recipe ${e.recipe} is not a file of ${RECIPES_DIR}`);
      } else {
        used.add(e.recipe);
      }
      const blocks = tagList(e.blocks, where, 'blocks', problems);
      const reject = tagList(e.reject, where, 'reject', problems);
      if (blocks.length === 0) problems.push(`${where}: expected.blocks lists the pieces the screen is built with`);
      const recipeText = isText(e.recipe) && existsSync(join(root, RECIPES_DIR, `${e.recipe}.md`)) ? readFileSync(join(root, RECIPES_DIR, `${e.recipe}.md`), 'utf8') : '';
      for (const tag of [...blocks, ...reject]) {
        if (!catalog.tags.has(tag)) problems.push(`${where}: expected tag ${tag} is not in ${COMPONENTS_DIR} or ${BLOCKS_DIR}`);
        else if (!catalog.elements.has(tag)) problems.push(`${where}: expected tag ${tag} is not in the manifest`);
      }
      for (const tag of blocks) {
        if (recipeText && !recipeText.includes(tag)) problems.push(`${where}: the recipe ${e.recipe} does not name ${tag}`);
        if (isText(s.answer) && !s.answer.includes(tag)) problems.push(`${where}: the answer does not name ${tag}`);
      }
      if (isText(s.answer) && isText(e.recipe) && !s.answer.includes(`${e.recipe.replace(/-/g, ' ')} recipe`)) problems.push(`${where}: the answer does not name the ${e.recipe} recipe`);
    }
    problems.push(...checkSource(root, s.source, where, cache));
  });
  if (scenarios.length < MIN_COMPOSITION) problems.push(`${file}: ${scenarios.length} scenarios, at least ${MIN_COMPOSITION} are required`);
  if (withoutRecipe === 0) problems.push(`${file}: no scenario asks for a screen that has no recipe`);
  const recipes = existsSync(join(root, RECIPES_DIR)) ? readdirSync(join(root, RECIPES_DIR)).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : [];
  for (const recipe of recipes) if (!used.has(recipe)) problems.push(`${file}: the recipe ${recipe} is asked for by no scenario`);
  return problems;
}

function checkFramework(root, file, data, framework, ctx, cache) {
  const problems = [];
  const ids = new Set();
  const scenarios = Array.isArray(data.scenarios) ? data.scenarios : [];
  if (data.framework !== framework) problems.push(`${file}: framework must be "${framework}"`);
  const keys = new Set();
  scenarios.forEach((s, i) => {
    const where = `${file}: ${s?.id ?? `#${i + 1}`}`;
    problems.push(...checkCommon(s, where, `framework-${framework}-`, ids));
    if (!isObject(s)) return;
    if (!FRAMEWORK_SCENARIOS.includes(s.scenario)) problems.push(`${where}: scenario ${s.scenario} is not one of the ten`);
    else if (keys.has(s.scenario)) problems.push(`${where}: scenario ${s.scenario} is repeated`);
    keys.add(s.scenario);
    if (isText(s.id) && s.id !== `framework-${framework}-${s.scenario}`) problems.push(`${where}: id must be framework-${framework}-${s.scenario}`);
    problems.push(...checkSource(root, s.source, where, cache));
    if (!isText(s.snippet)) {
      problems.push(`${where}: snippet is missing`);
      return;
    }
    const check = { angular: checkAngular, react: checkReact, vue: checkVue }[framework];
    for (const p of check(s.snippet, ctx)) problems.push(`${where}: snippet: ${p}`);
  });
  for (const key of FRAMEWORK_SCENARIOS) if (!keys.has(key)) problems.push(`${file}: the scenario ${key} is missing`);
  return problems;
}

/* ---------- run ---------- */

function readScenarioFile(dir, name, problems) {
  const path = join(dir, name);
  if (!existsSync(path)) {
    problems.push(`${name}: does not exist`);
    return null;
  }
  let data;
  try {
    data = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    problems.push(`${name}: is not valid JSON: ${e.message}`);
    return null;
  }
  if (!isObject(data) || !Array.isArray(data.scenarios)) {
    problems.push(`${name}: must be an object with a scenarios list`);
    return null;
  }
  return data;
}

/** Checks the scenarios of `dir` (default: `skills/evaluation/` of `root`). Returns the list of problems. */
export function checkEvaluation({ root, dir = join(root, EVALUATION_DIR) }) {
  const problems = [];
  const catalog = loadCatalog(root);
  const ctx = {
    catalog,
    react: { table: readElementsTable(root, 'react'), primary: primaryNames(root, 'react') },
    vue: { table: readElementsTable(root, 'vue'), primary: primaryNames(root, 'vue') },
    angular: readAngular(root),
  };
  const cache = new Map();
  const choice = readScenarioFile(dir, 'choice.json', problems);
  if (choice) problems.push(...checkChoice(root, 'choice.json', choice, catalog, cache));
  const design = readScenarioFile(dir, 'design.json', problems);
  if (design) problems.push(...checkDesign(root, 'design.json', design, catalog, cache));
  const gap = readScenarioFile(dir, 'gap.json', problems);
  if (gap) problems.push(...checkGap(root, 'gap.json', gap, catalog, cache));
  const composition = readScenarioFile(dir, 'composition.json', problems);
  if (composition) problems.push(...checkComposition(root, 'composition.json', composition, catalog, cache));
  for (const framework of FRAMEWORKS) {
    const data = readScenarioFile(dir, `framework-${framework}.json`, problems);
    if (data) problems.push(...checkFramework(root, `framework-${framework}.json`, data, framework, ctx, cache));
  }
  return problems;
}

/** The names the primary entry point of the React or Vue package exports. */
function primaryNames(root, framework) {
  const path = join(root, `packages/${framework}/src/index.ts`);
  if (!existsSync(path)) throw new EvaluationError(`packages/${framework}/src/index.ts does not exist`);
  return exportedNames(readFileSync(path, 'utf8'));
}

function main() {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const args = process.argv.slice(2);
  const at = args.indexOf('--dir');
  const dir = at >= 0 ? resolve(args[at + 1] ?? '') : join(root, EVALUATION_DIR);
  let problems;
  try {
    problems = checkEvaluation({ root, dir });
  } catch (e) {
    if (!(e instanceof EvaluationError)) throw e;
    console.error(`skill-evaluation: ${e.message}`);
    process.exit(1);
  }
  if (problems.length > 0) {
    for (const p of problems) console.error(`skill-evaluation: ${p}`);
    console.error(`skill-evaluation: ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
    process.exit(1);
  }
  console.log('skill-evaluation: the scenarios are valid');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
