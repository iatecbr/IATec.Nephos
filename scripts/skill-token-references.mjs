/**
 * The token and foundation reference of the skills (P152, DSA-182).
 *
 * Writes `skills/nephos-design-contract/references/tokens/`:
 *   - `<group>.md`          one file per group of semantic tokens (color, status, text, space, radius, ... and each
 *                           component group), with the CSS name, the value in each mode, `use` and `nao_use`;
 *   - `not-consumable.md`   the core and theme tokens, which a component never consumes;
 *   - `index.md`            the groups, how many tokens each has and how many carry guidance.
 *
 * Sources: the three `*.tokens.json` files for the names and the values, and the YAML header of `design.md` for what
 * each token is for. They are joined by the CSS name that the header declares in `css`. A token the header does not
 * describe stays visible as a gap; nothing is invented. The layout file reproduces section 2f of `design.md`.
 *
 * This file builds text from the repository. It writes nothing: `scripts/generate-skill-references.mjs` writes and
 * checks what it returns.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { HeaderError, readHeader } from './design-header-lib.mjs';
import { NS, aliasOf, leaves } from './tokens-lib.mjs';

export const TOKENS_DIR = 'skills/nephos-design-contract/references/tokens';
const TOKEN_SOURCES = { core: 'core', theme: 'theme', semantic: 'semantic' };
const GENERATED_BY = 'scripts/skill-token-references.mjs';

/**
 * Entries of the header that describe a value which is not a custom property of the generated CSS, so no token of
 * the sources matches them: the breakpoints are build values (design.md, section 2f).
 */
export const BUILD_VALUES = new Set(['--nph-breakpoint-md', '--nph-breakpoint-lg', '--nph-breakpoint-xl', '--nph-breakpoint-xxl']);

export class TokenReferenceError extends Error {}

function readJson(root, name) {
  const path = `packages/web-components/src/tokens/source/${TOKEN_SOURCES[name]}.tokens.json`;
  if (!existsSync(join(root, path))) throw new TokenReferenceError(`${path} does not exist`);
  return JSON.parse(readFileSync(join(root, path), 'utf8'));
}

/** The tokens of a source: `{ path: [..], name: 'a/b', css: '--nph-a-b', token }`. */
function tokensOf(root, name) {
  return leaves(readJson(root, name)).map(([path, token]) => ({ path, name: path.join('/'), css: `--nph-${path.join('-')}`, token }));
}

/** One line of text, safe inside a table cell. */
function cell(v) {
  if (v === undefined || v === null || v === '') return '';
  if (Array.isArray(v)) return v.map(cell).join(', ');
  if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `${k}: ${cell(x)}`).join('; ');
  return String(v).replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
}

function table(header, rows) {
  const line = (r) => `| ${r.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}

/** One part of a shadow layer: a reference becomes the name of its target, a dimension becomes `0px`. */
function part(x) {
  const a = aliasOf(x);
  if (a) return a.replace(/\./g, '/');
  if (x !== null && typeof x === 'object' && 'value' in x && 'unit' in x) return `${x.value}${x.unit}`;
  return String(x);
}

/** A value of a token as a short text: an alias becomes the name of its target. */
function show(v) {
  if (Array.isArray(v) && v.length && v.every((l) => l && typeof l === 'object' && 'offsetX' in l)) {
    return `\`${v.map((l) => [l.offsetX, l.offsetY, l.blur, l.spread, l.color].map(part).join(' ')).join(', ')}\``;
  }
  const a = aliasOf(v);
  if (a) return `\`${a.replace(/\./g, '/')}\``;
  if (v !== null && typeof v === 'object' && !Array.isArray(v) && 'value' in v && 'unit' in v && Object.keys(v).length === 2) return `\`${v.value}${v.unit}\``;
  if (v !== null && typeof v === 'object') return `\`${JSON.stringify(v, (k, x) => (typeof x === 'string' && aliasOf(x) ? aliasOf(x).replace(/\./g, '/') : x))}\``;
  return `\`${v}\``;
}

/** The value of a token in each mode, or its single value. */
function valueText(token) {
  const modes = token.$extensions?.[NS]?.modes;
  if (modes && Object.keys(modes).length) {
    const distinct = new Set(Object.values(modes).map((v) => JSON.stringify(v)));
    if (distinct.size === 1) return show(Object.values(modes)[0]);
    return Object.entries(modes).map(([m, v]) => `${m}: ${show(v)}`).join('; ');
  }
  return show(token.$value);
}

/** The entries of the header that describe a semantic or component token, by CSS name. */
function headerEntries(text) {
  let header;
  try {
    header = readHeader(text);
  } catch (e) {
    if (e instanceof HeaderError) throw new TokenReferenceError(`design.md:${e.line}: ${e.message}`);
    throw e;
  }
  if (header === null) throw new TokenReferenceError('design.md has no YAML header');
  const entries = new Map();
  const problems = [];
  for (const [block, body] of Object.entries(header.data)) {
    if (!block.startsWith('tokens_') || /^tokens_(core|theme)/.test(block)) continue;
    for (const [name, e] of Object.entries(body)) {
      if (!e || typeof e !== 'object' || typeof e.css !== 'string') continue;
      if (entries.has(e.css)) problems.push(`design.md: the css ${e.css} is declared twice (${entries.get(e.css).block} and ${block})`);
      entries.set(e.css, { block, name, ...e });
    }
  }
  return { entries, problems };
}

/** The blocks of the header whose entry is a prefix: one text style describes its five properties. */
const COMPOSITE_BLOCKS = new Set(['tokens_typography']);

/** The entry of the header that describes a token: its CSS name, or, for a text style, the style that holds it. */
function entryOf(css, entries) {
  if (entries.has(css)) return entries.get(css);
  let c = css;
  for (;;) {
    const i = c.lastIndexOf('-');
    if (i < '--nph-'.length) return null;
    c = c.slice(0, i);
    const e = entries.get(c);
    if (e && COMPOSITE_BLOCKS.has(e.block)) return e;
  }
}

/** The leading segments that every path shares. */
function commonPrefix(paths) {
  const first = paths[0];
  let n = first.length;
  for (const p of paths) {
    let i = 0;
    while (i < n && i < p.length && p[i] === first[i]) i++;
    n = i;
  }
  return first.slice(0, Math.max(n, 1));
}

function link(fromFile, toFile) {
  return relative(dirname(fromFile), toFile).split(sep).join('/');
}

/** The body of a section of `design.md`, from its heading to the next `---` line, as the document states it. */
function sectionOf(text, heading) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const start = lines.findIndex((l) => l.startsWith(`## ${heading}`));
  if (start === -1) return null;
  const end = lines.findIndex((l, i) => i > start && (l === '---' || l.startsWith('## ')));
  return lines.slice(start + 1, end === -1 ? undefined : end).join('\n').trim();
}

function groupFile(group, units, sheetExists, file) {
  const guided = units.filter((u) => u.entry).length;
  const rows = units.map((u) => {
    const css = u.tokens.length === 1 ? `\`${u.tokens[0].css}\`` : `\`${u.entry ? u.entry.css : u.tokens[0].css}-*\``;
    const values = u.tokens.length === 1 ? valueText(u.tokens[0].token) : u.tokens.map((t) => `${t.path.slice(u.prefix.length).join('/') || t.name}: ${valueText(t.token)}`).join('; ');
    const use = u.entry ? cell(u.entry.use) : '(no guidance in design.md)';
    return [`\`${u.name}\``, css, cell(values), use, cell(u.entry?.nao_use)];
  });
  const sheet = sheetExists ? `\n- Sheet: [fichas/nph-${group}.md](${link(file, `fichas/nph-${group}.md`)}); it lists the tokens the component consumes.` : '';
  return [
    `<!-- Generated by ${GENERATED_BY} from the token sources and the header of design.md. Do not edit by hand. -->`,
    '',
    `# Tokens: ${group}`,
    '',
    `- Tokens: ${units.reduce((n, u) => n + u.tokens.length, 0)} in ${units.length} row(s); ${guided} row(s) have guidance in the header of \`design.md\`.`,
    `- A row without guidance is a gap in the header, not a permission: ask, never invent a use.${sheet}`,
    '',
    table(['Token', 'CSS name', 'Value (in each mode)', 'Use', 'Do not use'], rows),
    '',
  ].join('\n');
}

/**
 * Builds the token reference. Returns `{ files, problems, names }`: the text of each file by path from the root, the
 * problems found and the set of every token name (the three sources, groups included).
 */
export function buildTokenReferences(root) {
  const designPath = join(root, 'design.md');
  if (!existsSync(designPath)) throw new TokenReferenceError('design.md does not exist');
  const designText = readFileSync(designPath, 'utf8');
  const { entries, problems } = headerEntries(designText);
  const semantic = tokensOf(root, 'semantic');
  const core = tokensOf(root, 'core');
  const theme = tokensOf(root, 'theme');

  /* Every entry of the header must describe a token of the sources; the build values are the only exception. */
  const used = new Set();
  const units = new Map();
  for (const t of semantic) {
    const entry = entryOf(t.css, entries);
    if (entry) used.add(entry.css);
    const key = entry ? entry.css : t.css;
    if (!units.has(key)) units.set(key, { entry, tokens: [] });
    units.get(key).tokens.push(t);
  }
  for (const css of entries.keys()) {
    if (!used.has(css) && !BUILD_VALUES.has(css)) problems.push(`design.md: the entry ${css} matches no token of the sources`);
  }
  for (const u of units.values()) {
    u.prefix = commonPrefix(u.tokens.map((t) => t.path));
    u.name = u.tokens.length === 1 ? u.tokens[0].name : u.prefix.join('/');
  }

  const byGroup = new Map();
  for (const u of units.values()) {
    const group = u.tokens[0].path[0];
    if (!byGroup.has(group)) byGroup.set(group, []);
    byGroup.get(group).push(u);
  }

  const files = new Map();
  const section = sectionOf(designText, '2f. Grid and layout');
  if (section === null) problems.push('design.md: the section "2f. Grid and layout" does not exist');
  for (const [group, list] of [...byGroup].sort(([a], [b]) => a.localeCompare(b))) {
    const file = `${TOKENS_DIR}/${group}.md`;
    let text = groupFile(group, list, existsSync(join(root, `fichas/nph-${group}.md`)), file);
    if (group === 'layout' && section !== null) {
      const breakpoints = [...entries.values()]
        .filter((e) => BUILD_VALUES.has(e.css))
        .map((e) => [`\`${e.name}\``, `\`${e.css}\``, cell(e.valor), cell(e.use)]);
      text +=
        '\n## Grid and layout, as design.md states it (section 2f)\n\n' +
        `${section}\n\n## Breakpoints (build values)\n\n` +
        `${table(['Breakpoint', 'CSS name', 'Value (px)', 'Use'], breakpoints)}\n`;
    }
    files.set(file, text);
  }

  /* The tokens a component never consumes. */
  const listed = (tokens) => {
    const parents = new Map();
    for (const t of tokens) {
      const parent = t.path.slice(0, -1).join('/');
      if (!parents.has(parent)) parents.set(parent, []);
      parents.get(parent).push(t.path[t.path.length - 1]);
    }
    return [...parents].map(([p, names]) => `- \`${p}\`: ${names.join(', ')}`).join('\n');
  };
  files.set(
    `${TOKENS_DIR}/not-consumable.md`,
    [
      `<!-- Generated by ${GENERATED_BY} from the token sources. Do not edit by hand. -->`,
      '',
      '# Tokens a component never consumes',
      '',
      'A component consumes only semantic tokens (design.md, hard rule 4). The core tokens below are the primitives the semantic layer aliases; the theme tokens switch with the brand. Never write one of them in component CSS or in an application: pick the semantic token of the same intent from the other files of this folder.',
      '',
      `## Core (${core.length})`,
      '',
      listed(core),
      '',
      `## Theme (${theme.length})`,
      '',
      listed(theme),
      '',
    ].join('\n'),
  );

  const rows = [...byGroup].sort(([a], [b]) => a.localeCompare(b)).map(([group, list]) => {
    const count = list.reduce((n, u) => n + u.tokens.length, 0);
    const guided = list.filter((u) => u.entry).reduce((n, u) => n + u.tokens.length, 0);
    return [`[\`${group}\`](${group}.md)`, String(count), String(guided)];
  });
  files.set(
    `${TOKENS_DIR}/index.md`,
    [
      `<!-- Generated by ${GENERATED_BY} from the token sources and the header of design.md. Do not edit by hand. -->`,
      '',
      '# Index of the semantic tokens',
      '',
      `Pick the group by what you are painting or spacing, then read its file for the CSS name, the value and when to use it. ${semantic.length} semantic tokens in ${rows.length} groups. A token with no guidance is a gap in \`design.md\`: ask, never invent.`,
      '',
      table(['Group', 'Tokens', 'With guidance'], rows),
      '',
      `The core (${core.length}) and theme (${theme.length}) tokens are not consumable: see [not-consumable.md](not-consumable.md).`,
      '',
    ].join('\n'),
  );

  const names = new Set();
  for (const t of [...semantic, ...core, ...theme]) for (let i = 1; i <= t.path.length; i++) names.add(t.path.slice(0, i).join('/'));
  return { files, problems, names };
}
