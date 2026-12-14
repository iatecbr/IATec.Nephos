/**
 * Which hand-written skill text a change to a sheet or to a component can make wrong (P152, amendment of 14/12/2026).
 *
 * The skills copy what the sheets say, and the text written by hand (the tree of `nephos-choose-component`, the recipes, the
 * bindings of the framework skills, the scenarios of `skills/evaluation`) names pieces, props and events. The generator proves what it
 * can prove on every run (a name exists, a link resolves, a neighbor is in a sheet). What it cannot prove is that the sentence is still
 * true after a sheet changed, so this file finds, with no model involved, where someone has to look:
 *
 * - the contract of a piece: the fields of its sheet that a skill depends on (what it solves, when to use it and not, the invalid
 *   combinations, the variants, the relations, the hints, and the names, types, values, requirement and default of its API);
 * - the public surface of a component: the properties, events, slots, parts and custom properties its source declares;
 * - the lines of the text written by hand that name the piece.
 *
 * A piece whose contract or surface differs from a base (the last commit by default) is changed; the lines that name it are the
 * list to check. It reads sheets with `scripts/spec-lib.mjs` and the source with the same readers the wrapper generators use, and it
 * never reads the manifest, so it needs no build.
 */
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { SpecError, readSpec } from './spec-lib.mjs';
import { firedEvents } from './wrapper-read-lib.mjs';

const COMPONENTS_DIR = 'packages/web-components/src/components';
const BLOCKS_DIR = 'packages/web-components/src/blocs';
const SHEETS_DIR = 'fichas';
const BLOCK_SHEETS_DIR = 'fichas/blocos';

/** A value, with the keys of every object in order, so the same content always gives the same text. */
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]));
  }
  return value;
}

const sha = (value) => createHash('sha256').update(JSON.stringify(canonical(value))).digest('hex');

/** The fields of an API entry that a skill depends on: not its constraint, which is prose for the person who writes the component. */
function apiShape(api) {
  return Object.fromEntries(
    Object.entries(api ?? {}).map(([name, entry]) => [name, { type: entry?.type, values: entry?.values, required: entry?.required, default: entry?.default }]),
  );
}

/** What a skill depends on in a sheet. */
export function contractOf(data) {
  return {
    solves: data.solves,
    use_when: data.use_when,
    do_not_use_when: data.do_not_use_when,
    invalid_combinations: data.invalid_combinations,
    variants: data.variants,
    relations: data.relations,
    ai_hints: data.ai_hints,
    api: apiShape(data.api),
  };
}

export const contractHash = (data) => sha(contractOf(data));

/**
 * The public surface a source file declares: the keys of `static properties`, the events it fires, the slots and parts of its
 * template, and the `@slot`, `@csspart` and `@cssprop` of its comments.
 */
export function publicSurface(sourceText, fileName = 'source.ts') {
  const source = ts.createSourceFile(fileName, sourceText, ts.ScriptTarget.Latest, true);
  const properties = new Set();
  const visit = (node) => {
    if (
      ts.isPropertyDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === 'properties' &&
      ts.getModifiers(node)?.some((modifier) => modifier.kind === ts.SyntaxKind.StaticKeyword) &&
      node.initializer !== undefined
    ) {
      const literal = ts.isObjectLiteralExpression(node.initializer) ? node.initializer : ts.forEachChild(node.initializer, (child) => (ts.isObjectLiteralExpression(child) ? child : undefined));
      for (const member of literal?.properties ?? []) {
        if (member.name !== undefined && (ts.isIdentifier(member.name) || ts.isStringLiteralLike(member.name))) properties.add(member.name.text);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  const slots = new Set([...sourceText.matchAll(/<slot(?:\s[^>]*?\bname="([^"]+)")?[\s/>]/g)].map((match) => match[1] ?? ''));
  for (const match of sourceText.matchAll(/@slot\s+(?:\{[^}]*\}\s+)?([\w-]+)?/g)) slots.add(match[1] ?? '');
  const parts = new Set();
  for (const match of sourceText.matchAll(/\bpart="([^"$]+)"/g)) for (const name of match[1].split(/\s+/)) if (name !== '') parts.add(name);
  for (const match of sourceText.matchAll(/@csspart\s+([\w-]+)/g)) parts.add(match[1]);
  const cssProperties = new Set([...sourceText.matchAll(/@cssprop\w*\s+(?:\{[^}]*\}\s+)?(--[\w-]+)/g)].map((match) => match[1]));
  return {
    properties: [...properties].sort(),
    events: [...firedEvents(sourceText)].sort(),
    slots: [...slots].sort(),
    parts: [...parts].sort(),
    cssProperties: [...cssProperties].sort(),
  };
}

export const surfaceHash = (sourceText, fileName) => sha(publicSurface(sourceText, fileName));

/** The files a reader can see: the working tree, or a commit. `list(dir)` gives the file names of a folder, `read(path)` its text. */
export function workingTree(root) {
  return {
    name: 'the working tree',
    list: (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }).map((entry) => ({ name: entry.name, directory: entry.isDirectory() })) : []),
    read: (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : null),
  };
}

export function gitRef(root, ref) {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
  } catch {
    throw new Error(`${ref} is not a commit or a branch of this repository.`);
  }
  return {
    name: ref,
    list: (dir) => {
      try {
        return git('ls-tree', ref, `${dir}/`)
          .split('\n')
          .filter(Boolean)
          .map((line) => {
            const [meta, name] = line.split('\t');
            return { name: name.slice(dir.length + 1), directory: meta.split(' ')[1] === 'tree' };
          });
      } catch {
        return [];
      }
    },
    read: (path) => {
      try {
        return git('show', `${ref}:${path}`);
      } catch {
        return null;
      }
    },
  };
}

/**
 * The pieces of a tree, by tag: the hash of the contract of its sheet and the hash of the surface of its source. A sheet that cannot
 * be read is kept as `problem`, because the generator is the one that explains it.
 */
export function readPieces(tree) {
  const pieces = new Map();
  const entry = (tag) => {
    if (!pieces.has(tag)) pieces.set(tag, { tag, contract: null, surface: null, problem: null });
    return pieces.get(tag);
  };
  const sheet = (dir, file, tagOf) => {
    const text = tree.read(`${dir}/${file}`);
    if (text === null) return;
    try {
      const spec = readSpec(text);
      if (spec !== null) entry(tagOf(spec.data)).contract = contractHash(spec.data);
    } catch (error) {
      if (!(error instanceof SpecError)) throw error;
      entry(file.replace(/\.md$/, '').replace(/^(?!nph-)/, 'nph-')).problem = `${dir}/${file}:${error.line}: ${error.message}`;
    }
  };
  for (const { name, directory } of tree.list(SHEETS_DIR)) if (!directory && /^nph-.+\.md$/.test(name)) sheet(SHEETS_DIR, name, (data) => data.piece);
  for (const { name, directory } of tree.list(BLOCK_SHEETS_DIR)) if (!directory && name.endsWith('.md') && name !== 'README.md') sheet(BLOCK_SHEETS_DIR, name, (data) => `nph-${data.piece}`);
  for (const dir of [COMPONENTS_DIR, BLOCKS_DIR]) {
    for (const { name, directory } of tree.list(dir)) {
      if (!directory || !name.startsWith('nph-')) continue;
      const text = tree.read(`${dir}/${name}/${name}.ts`);
      if (text !== null) entry(name).surface = surfaceHash(text, `${name}.ts`);
    }
  }
  return pieces;
}

/** The pieces that differ between two readings, with why: `new`, `removed`, `sheet` (the contract) and `source` (the surface). */
export function changedPieces(before, after) {
  const changes = [];
  for (const tag of [...new Set([...before.keys(), ...after.keys()])].sort()) {
    const was = before.get(tag);
    const now = after.get(tag);
    const reasons = [];
    if (was === undefined) reasons.push('new');
    else if (now === undefined) reasons.push('removed');
    else {
      if (was.contract !== now.contract) reasons.push('sheet');
      if (was.surface !== now.surface) reasons.push('source');
    }
    if (reasons.length > 0) changes.push({ tag, reasons });
  }
  return changes;
}

/** The text written by hand that depends on a piece: never `references/`, which the generator writes. */
export function handWrittenFiles(tree) {
  const files = [];
  for (const { name, directory } of tree.list('skills')) {
    if (!directory) continue;
    if (name === 'evaluation') {
      for (const file of tree.list('skills/evaluation')) if (file.name.endsWith('.json')) files.push(`skills/evaluation/${file.name}`);
      continue;
    }
    if (!name.startsWith('nephos-')) continue;
    if (tree.read(`skills/${name}/SKILL.md`) !== null) files.push(`skills/${name}/SKILL.md`);
    for (const folder of ['recipes', 'rules', 'examples']) {
      for (const file of tree.list(`skills/${name}/${folder}`)) if (!file.directory && /\.(md|json)$/.test(file.name)) files.push(`skills/${name}/${folder}/${file.name}`);
    }
  }
  return files.sort();
}

/** The lines of the hand-written text that name each piece, by tag: `{ file, line, text }`. */
export function citations(tree, tags) {
  const found = new Map(tags.map((tag) => [tag, []]));
  for (const file of handWrittenFiles(tree)) {
    const text = tree.read(file);
    if (text === null) continue;
    text.split('\n').forEach((line, index) => {
      /* The path of a sheet in a scenario names the piece by its file name: the scenario is found by the lines that use the piece. */
      if (/"path":\s*"fichas\//.test(line)) return;
      for (const tag of tags) {
        if (new RegExp(`(?<![\\w-])${tag}(?![\\w-])`).test(line)) found.get(tag).push({ file, line: index + 1, text: line.trim().slice(0, 140) });
      }
    });
  }
  return found;
}

/** A piece named by a hundred lines of scenarios would bury the others: the first ones show where to look, and grep finds the rest. */
const MAX_LINES_PER_PIECE = 12;
const WHY = {
  new: 'a new piece: it needs its line in the tree of nephos-choose-component, and the recipes and scenarios that should use it',
  removed: 'a piece that is gone: every line below names it',
  sheet: 'the sheet changed what the piece solves, when to use it, its neighbors, its variants or its API',
  source: 'the source changed its properties, events, slots, parts or custom properties',
};

/** The text the hook shows. It is empty when nothing a skill depends on changed. */
export function report(changes, cited, { base = 'HEAD', problems = [] } = {}) {
  if (changes.length === 0 && problems.length === 0) return '';
  const lines = [`Skill text to check: ${changes.length} piece(s) changed since ${base}.`, ''];
  for (const { tag, reasons } of changes) {
    lines.push(`${tag}: ${reasons.map((reason) => WHY[reason]).join('; ')}.`);
    const hits = cited.get(tag) ?? [];
    if (hits.length === 0) lines.push('  no line of the hand-written text names it.');
    for (const hit of hits.slice(0, MAX_LINES_PER_PIECE)) lines.push(`  ${hit.file}:${hit.line}  ${hit.text}`);
    if (hits.length > MAX_LINES_PER_PIECE) lines.push(`  and ${hits.length - MAX_LINES_PER_PIECE} more line(s): grep the tag in skills/ outside references/.`);
  }
  for (const problem of problems) lines.push(`unreadable: ${problem}`);
  lines.push(
    '',
    'For each line above, compare it with the sheet and the source of the piece. Fix only what is now wrong, and write nothing the sheet or the manifest does not say.',
    'Do not edit skills/*/references/: npm run generate:skills writes them. Then run npm run test:skills.',
  );
  return `${lines.join('\n')}\n`;
}

/** The whole analysis against a base. */
export function analyze(root, base = 'HEAD') {
  const before = readPieces(gitRef(root, base));
  const tree = workingTree(root);
  const after = readPieces(tree);
  const changes = changedPieces(before, after);
  const cited = citations(tree, changes.map((change) => change.tag));
  const problems = [...after.values()].filter((piece) => piece.problem !== null).map((piece) => piece.problem);
  return { changes, cited, problems, text: report(changes, cited, { base, problems }) };
}
