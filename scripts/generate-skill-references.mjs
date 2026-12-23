/**
 * Generator of the per-component and per-block references of the agent skills (P152, DSA-181).
 *
 * It reads every `fichas/nph-*.md` and `fichas/blocos/*.md` with `scripts/spec-lib.mjs` and the manifest
 * `packages/web-components/dist/custom-elements.json`, and writes into `skills/nephos-choose-component/references/`:
 *   - `components/<tag>.md`  one file per component sheet;
 *   - `blocks/<name>.md`     one file per block sheet;
 *   - `summaries/components/<tag>.md` and `summaries/blocks/<name>.md`  the short form of each: what it solves, when to use it and
 *     not, the invalid combinations, the variants, the relations, the hints and the API without its constraints, so an agent
 *     that chooses between neighbors reads a few lines of each and opens the full reference only for the piece it picked;
 *   - `index.md`             the index by intent.
 *
 * Nothing is written by hand there: a statement is copied from the sheet or from the manifest, never invented.
 *
 * Usage (from the root):
 *   node scripts/generate-skill-references.mjs            writes the files and removes the stale ones
 *   node scripts/generate-skill-references.mjs --check    writes nothing; exits 1 on any difference or integrity problem
 *
 * The integrity checks run in both modes:
 *   - every sheet is read (a sheet the reader rejects fails with its line);
 *   - every `nph-` name cited in a sheet is a tag of `src/components/` or `src/blocs/`, a name the source of the package
 *     writes in quotes (an event, for instance), a name of the manifest, or an entry of NOT_IMPLEMENTED, which the
 *     reference then flags;
 *   - every directory of `src/components/` and `src/blocs/` has a sheet, except the child pieces of CHILD_PIECES, which
 *     are documented through the sheet of their parent;
 *   - every sheet has its directory and its entry in the manifest;
 *   - every relative link of a generated file resolves;
 *   - no generated text and no text written by hand under `skills/` names a token that is missing from
 *     `packages/web-components/src/tokens/source/*.tokens.json`.
 *
 * It also writes the token and foundation reference of the skill `nephos-design-contract` (`scripts/skill-token-references.mjs`,
 * DSA-182): one file per group of semantic tokens, the tokens a component never consumes, and an index; and its design
 * reference (`scripts/skill-design-references.mjs`, DSA-184): the hard rules, the selection criteria, the anti-patterns, the
 * icon rules, the theme contract and the gap procedure, copied from `design.md`.
 *
 * Next to the per-piece references it writes two files that read across every sheet (DSA-185): `blocks.md`, the blocks with
 * what each requires and where it lives, and `usage-evidence.md`, where each piece is used already.
 *
 * The text written by hand under `skills/nephos-*` is held to rules too: a `SKILL.md` with the front matter, a relative
 * link that resolves, a name of a piece that exists, a citation of an `A` code or of a section of `design.md` that exists,
 * and, for `nephos-choose-component`, a link to the reference of every piece.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SpecError, readSpec } from './spec-lib.mjs';
import { DESIGN_REFERENCES_DIR, DesignReferenceError, buildDesignReferences } from './skill-design-references.mjs';
import { FRAMEWORK_REFERENCES, FRAMEWORK_SKILLS, buildFrameworkReferences, packageExports } from './skill-framework-references.mjs';
import { TOKENS_DIR, TokenReferenceError, buildTokenReferences } from './skill-token-references.mjs';
import { leaves } from './tokens-lib.mjs';

/** The skill that owns these references. */
export const SKILL = 'nephos-choose-component';
export const REFERENCES_DIR = `skills/${SKILL}/references`;
const COMPONENTS_DIR = 'packages/web-components/src/components';
const BLOCKS_DIR = 'packages/web-components/src/blocs';
const MANIFEST = 'packages/web-components/dist/custom-elements.json';
const TOKEN_SOURCES = ['core', 'theme', 'semantic'].map((n) => `packages/web-components/src/tokens/source/${n}.tokens.json`);
const GENERATED_BY = 'scripts/generate-skill-references.mjs';
/** The folders whose every file is generated: a file there that is not expected is stale. */
const MANAGED_DIRS = [REFERENCES_DIR, DESIGN_REFERENCES_DIR, ...Object.keys(FRAMEWORK_SKILLS).map(FRAMEWORK_REFERENCES)];

/**
 * Child pieces that have no sheet of their own: each is documented through the sheet of its parent, which must cite it.
 * An explicit list, so a directory without a sheet that is not here fails.
 */
export const CHILD_PIECES = {
  'nph-accordion-item': 'nph-accordion',
  'nph-file-upload-item': 'nph-file-upload',
  'nph-grid-item': 'nph-grid',
  'nph-stack-item': 'nph-stack',
};

/**
 * Pieces that sheets cite and that are NOT in the package. A sheet may point to one as the right choice for a case; the
 * reference then says, in its own words, that the piece does not exist, so an agent never writes the tag.
 * A name enters here only with the reason and where it is recorded.
 */
export const NOT_IMPLEMENTED = {
  'nph-alert-dialog': 'deferred, not in the package (P87 and P146 item 13); use nph-dialog until it exists',
  'nph-link': 'does not exist; an action that navigates uses nph-button (fichas/blocos/action-result.md)',
  'nph-input-file': 'does not exist yet (DP-DU7 in fichas/blocos/document-upload.md); use nph-file-upload',
  'nph-panel-menu': 'is not a piece of the package; the panel menu is `navigation="panel-menu"` on nph-sidebar, and only `--nph-panel-menu-*` tokens exist',
};

/**
 * Token names that design.md cites only to say they do not exist, so a generated text may contain them. A name enters
 * here with the place that says it is absent; a token that is merely missing from the sources is a failure.
 */
export const ABSENT_TOKENS = {
  'status/pending': 'design.md, color/muted: "there is no status/pending"',
  'space/page-margin': 'design.md, section 2f: removed for duplicating the value without responding to the breakpoint',
  'chart/7': 'design.md, section 2i: "There is no chart/7"',
};

export class GenerateError extends Error {}

const TAG_WORD = /(?<![\w-])nph-[a-z][a-z0-9]*(?:-[a-z0-9]+)*/g;
const FIRST_GROUPS_OF_TOKEN = /(?<![\w/.-])([a-z][a-z0-9]*)\/([a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*)(\*)?/g;
/** Media types share the `group/name` shape of a token and are not one. */
const MEDIA_TYPE = /^(?:image\/(?:png|jpe?g|gif|webp|svg)|application\/|text\/(?:plain|html|csv|css))/;

/* ---------- reading ---------- */

function readJson(root, path) {
  const file = join(root, path);
  if (!existsSync(file)) throw new GenerateError(`${path} does not exist${path === MANIFEST ? '; run npm run build:lib first' : ''}`);
  return JSON.parse(readFileSync(file, 'utf8'));
}

function directories(root, path) {
  const dir = join(root, path);
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith('nph-'))
    .map((e) => e.name)
    .sort();
}

/** Reads one sheet. Returns `null` for a file that is not a sheet. */
function readSheet(root, path) {
  const text = readFileSync(join(root, path), 'utf8');
  let spec;
  try {
    spec = readSpec(text);
  } catch (e) {
    if (e instanceof SpecError) throw new GenerateError(`${path}:${e.line}: ${e.message}`);
    throw e;
  }
  return spec === null ? null : { path, text, data: spec.data };
}

/** The class that declares a custom element, by tag, from the manifest. */
function elementsOf(manifest) {
  const map = new Map();
  for (const mod of manifest.modules ?? []) {
    for (const d of mod.declarations ?? []) {
      if (d.customElement && d.tagName) map.set(d.tagName, d);
    }
  }
  return map;
}

/** Every `nph-` name that the package source writes in quotes (events, tags): not the tests, stories or demos. */
function sourceNames(root) {
  const names = new Set();
  const walk = (dir) => {
    const abs = join(root, dir);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(path);
      else if (/\.ts$/.test(e.name) && !/\.(test|stories|docs\.stories|demo)\.ts$/.test(e.name)) {
        for (const m of readFileSync(join(root, path), 'utf8').matchAll(/['"`](nph-[a-z][a-z0-9-]*)['"`]/g)) names.add(m[1]);
      }
    }
  };
  walk('packages/web-components/src');
  return names;
}

/** Every name of a token, as `group/sub-group/name`, from the three sources. */
function tokenNames(root) {
  const names = new Set();
  for (const path of TOKEN_SOURCES) {
    /* A leaf and every group above it: a text style is a group (`text/label-md`) of leaves. */
    for (const [segments] of leaves(readJson(root, path))) {
      for (let i = 1; i <= segments.length; i++) names.add(segments.slice(0, i).join('/'));
    }
  }
  return names;
}

/** Reads everything the generator depends on. */
export function collect(root) {
  const problems = [];
  const sheets = [];
  const componentsDir = join(root, 'fichas');
  const blocksDir = join(root, 'fichas/blocos');
  const files = [];
  if (existsSync(componentsDir)) {
    for (const f of readdirSync(componentsDir).sort()) if (/^nph-.+\.md$/.test(f)) files.push([`fichas/${f}`, 'component']);
  }
  if (existsSync(blocksDir)) {
    for (const f of readdirSync(blocksDir).sort()) if (f.endsWith('.md') && f !== 'README.md') files.push([`fichas/blocos/${f}`, 'block']);
  }
  for (const [path, kind] of files) {
    try {
      const sheet = readSheet(root, path);
      if (sheet === null) {
        problems.push(`${path}: the file is not a sheet (no frontmatter on line 1)`);
        continue;
      }
      sheets.push({ ...sheet, kind });
    } catch (e) {
      if (!(e instanceof GenerateError)) throw e;
      problems.push(e.message);
    }
  }
  return {
    sheets,
    problems,
    components: directories(root, COMPONENTS_DIR),
    blocks: directories(root, BLOCKS_DIR),
    elements: elementsOf(readJson(root, MANIFEST)),
    tokens: tokenNames(root),
    sourceNames: sourceNames(root),
  };
}

/* ---------- rendering ---------- */

/** One line of text, safe inside a table cell. */
function cell(v) {
  if (v === undefined || v === null || v === '') return '';
  if (Array.isArray(v)) return v.map(cell).join(', ');
  if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `${k}: ${cell(x)}`).join('; ');
  return String(v).replace(/\s+/g, ' ').replace(/\|/g, '\\|').trim();
}

function list(items) {
  return items.map((i) => `- ${cell(i)}`).join('\n');
}

function table(header, rows) {
  const line = (r) => `| ${r.join(' | ')} |`;
  return [line(header), line(header.map(() => '---')), ...rows.map(line)].join('\n');
}

/** A map whose values are text or lists, as a bullet list. A key with an empty list is left out. */
function mapList(map) {
  return Object.entries(map ?? {})
    .filter(([, v]) => !(Array.isArray(v) && v.length === 0) && v !== '')
    .map(([k, v]) => `- ${k}: ${cell(v)}`)
    .join('\n');
}

function section(title, body) {
  return body && String(body).trim() !== '' ? `\n## ${title}\n\n${body}\n` : '';
}

function manifestSections(el) {
  const out = [];
  const attrs = (el.attributes ?? []).map((a) => [`\`${a.name}\``, cell(a.type?.text), cell(a.default), cell(a.description)]);
  if (attrs.length) out.push(section('Attributes of the element (manifest)', table(['Attribute', 'Type', 'Default', 'Description'], attrs)));
  const props = (el.members ?? [])
    .filter((m) => m.kind === 'field' && !m.static && !m.name.startsWith('_') && !m.name.startsWith('#') && (m.privacy ?? 'public') === 'public')
    .map((m) => [`\`${m.name}\``, cell(m.type?.text), cell(m.attribute ? `attribute \`${m.attribute}\`` : 'property only'), cell(m.description)]);
  if (props.length) out.push(section('Properties of the element (manifest)', table(['Property', 'Type', 'Reflects to', 'Description'], props)));
  const events = (el.events ?? []).map((e) => [`\`${e.name}\``, cell(e.type?.text), cell(e.description)]);
  if (events.length) out.push(section('Events (manifest)', table(['Event', 'Detail', 'Description'], events)));
  const slots = (el.slots ?? []).map((s) => [s.name ? `\`${s.name}\`` : '(default)', cell(s.description)]);
  if (slots.length) out.push(section('Slots (manifest)', table(['Slot', 'Description'], slots)));
  const parts = (el.cssParts ?? []).map((p) => [`\`${p.name}\``, cell(p.description)]);
  if (parts.length) out.push(section('CSS parts (manifest)', table(['Part', 'Description'], parts)));
  const vars = (el.cssProperties ?? []).map((p) => [`\`${p.name}\``, cell(p.default), cell(p.description)]);
  if (vars.length) out.push(section('CSS custom properties (manifest)', table(['Property', 'Default', 'Description'], vars)));
  return out.join('');
}

/** A notice for each piece of NOT_IMPLEMENTED that the sheet cites. */
function missingPieces(data) {
  const cited = new Set(strings(data).flatMap((t) => t.match(TAG_WORD) ?? []));
  return Object.entries(NOT_IMPLEMENTED)
    .filter(([name]) => cited.has(name))
    .map(([name, why]) => `- \`${name}\` ${why}. Never write this tag.`)
    .join('\n');
}

function apiTable(api) {
  const rows = Object.entries(api ?? {}).map(([name, d]) => [
    `\`${name}\``,
    cell(d.type),
    cell(d.values ? d.values.map((v) => `\`${v}\``) : ''),
    cell(d.required),
    cell(d.default),
    cell(d.reflects),
    cell(d.constraint),
  ]);
  return rows.length ? table(['Name', 'Type', 'Values', 'Required', 'Default', 'Reflects', 'Constraint'], rows) : '';
}

function variantsList(variants) {
  return Object.entries(variants ?? {})
    .map(([name, v]) => {
      const lines = [`- \`${name}\` (axis ${cell(v.axis)}): ${cell(v.choose_when)}`];
      if (v.do_not_combine_with?.length) lines.push(`  - do not combine with: ${cell(v.do_not_combine_with)}`);
      return lines.join('\n');
    })
    .join('\n');
}

/** A path from one generated file to a file of the repository, with `/` separators. */
function link(fromFile, toFile) {
  return relative(dirname(fromFile), toFile).split(sep).join('/');
}

/** Renders one reference. `file` is the path of the reference from the root, used to write the links. */
export function renderReference({ sheet, tag, element, file }) {
  const d = sheet.data;
  const level = sheet.kind === 'block' ? 'block' : 'component';
  const head = [
    `<!-- Generated by ${GENERATED_BY} from ${sheet.path} and the manifest of the package. Do not edit by hand. -->`,
    '',
    `# ${tag}`,
    '',
    `- Level: ${level}`,
    `- Status of the sheet: ${cell(d.status)}`,
    `- Import: \`@iatec/nephos/${tag}\``,
    `- Sheet: [${sheet.path}](${link(file, sheet.path)})`,
  ].join('\n');
  const parts = [
    head + '\n',
    section('What it solves', cell(d.solves)),
    section('Use when', list(d.use_when ?? [])),
    section('Do not use when', list(d.do_not_use_when ?? [])),
    section('Cited pieces that do not exist', missingPieces(d)),
    section('API of the sheet', apiTable(d.api)),
    section('Variants', variantsList(d.variants)),
    section('Invalid combinations', list(d.invalid_combinations ?? [])),
    section('Relations', mapList(d.relations)),
    section('Accessibility', mapList(d.accessibility)),
    section('Hints for an agent', list(d.ai_hints ?? [])),
    manifestSections(element),
  ];
  return parts.join('').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

/** The names of what the manifest lists for an element, as one line: `a`, `b`. A slot with no name is the default one. */
function namesLine(items, name = (i) => i.name) {
  return items.map((i) => (name(i) ? `\`${name(i)}\`` : '(default)')).join(', ');
}
/** The API of the sheet without its constraints and without what reflects: the names an agent writes and the values they take. */
function apiGlance(api) {
  const rows = Object.entries(api ?? {}).map(([name, d]) => [
    `\`${name}\``,
    cell(d.type),
    cell(d.values ? d.values.map((v) => `\`${v}\``) : ''),
    cell(d.required),
    cell(d.default),
  ]);
  return rows.length ? table(['Name', 'Type', 'Values', 'Required', 'Default'], rows) : '';
}
/**
 * Renders the short form of one reference. It holds what an agent needs to choose the piece and to tell it from its neighbors,
 * copied from the sheet; the constraint of each entry of the API, the accessibility, the states and the tables of the manifest are
 * in the full reference, which it links.
 */
export function renderSummary({ sheet, tag, element, file, fullFile }) {
  const d = sheet.data;
  const level = sheet.kind === 'block' ? 'block' : 'component';
  const head = [
    `<!-- Generated by ${GENERATED_BY} from ${sheet.path} and the manifest of the package. Do not edit by hand. -->`,
    '',
    `# ${tag} (summary)`,
    '',
    `- Level: ${level}`,
    `- Status of the sheet: ${cell(d.status)}`,
    `- Import: \`@iatec/nephos/${tag}\``,
    `- Full reference: [${tag}](${link(file, fullFile)}), with the constraint of each API entry, the accessibility and the manifest`,
    `- Sheet: [${sheet.path}](${link(file, sheet.path)})`,
  ].join('\n');
  const slots = (element.slots ?? []).length ? `Slots (manifest): ${namesLine(element.slots)}.` : '';
  const events = (element.events ?? []).filter((e) => typeof e.name === 'string').length
    ? `Events (manifest): ${namesLine(element.events.filter((e) => typeof e.name === 'string'))}.`
    : '';
  const parts = [
    head + '\n',
    section('What it solves', cell(d.solves)),
    section('Use when', list(d.use_when ?? [])),
    section('Do not use when', list(d.do_not_use_when ?? [])),
    section('Cited pieces that do not exist', missingPieces(d)),
    section('Invalid combinations', list(d.invalid_combinations ?? [])),
    section('Variants', variantsList(d.variants)),
    section('Relations', mapList(d.relations)),
    section('Hints for an agent', list(d.ai_hints ?? [])),
    section('API at a glance', [apiGlance(d.api), slots, events].filter((t) => t !== '').join('\n\n')),
    `\nBefore you write the tag, open the [full reference](${link(file, fullFile)}): this summary leaves out the constraint of each API entry and the accessibility.\n`,
  ];
  return parts.join('').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}
function renderIndex(entries, children, file) {
  const row = (e) => [`[\`${e.tag}\`](${link(file, e.summary)})`, cell(e.sheet.data.solves)];
  const components = entries.filter((e) => e.sheet.kind === 'component');
  const blocks = entries.filter((e) => e.sheet.kind === 'block');
  const lines = [
    `<!-- Generated by ${GENERATED_BY} from the sheets. Do not edit by hand. -->`,
    '',
    '# Index by intent',
    '',
    'Find the intent in the second column, then open the summary of the piece: when to use it, when not to, the invalid combinations, the variants, the hints and the API without its constraints. The summary links the full reference, which holds the constraint of each API entry and the accessibility; the sheet it points to is the source.',
    '',
    `## Components (${components.length})`,
    '',
    table(['Piece', 'What it solves'], components.map(row)),
    '',
    `## Blocks (${blocks.length})`,
    '',
    table(['Piece', 'What it solves'], blocks.map(row)),
  ];
  const kids = Object.entries(children);
  if (kids.length) {
    lines.push('', '## Child pieces', '', 'These have no sheet of their own and are used inside their parent. Read the reference of the parent.', '');
    lines.push(table(['Piece', 'Parent'], kids.map(([child, parent]) => [`\`${child}\``, `[\`${parent}\`](${link(file, `${REFERENCES_DIR}/components/${parent}.md`)})`])));
  }
  return lines.join('\n') + '\n';
}

/** The blocks, one row each, with what each requires and where it lives: what a person needs to compose a screen. */
function renderBlocks(entries, file) {
  const blocks = entries.filter((e) => e.sheet.kind === 'block');
  const rows = blocks.map((e) => [
    `[\`${e.tag}\`](${link(file, e.summary)})`,
    cell(e.sheet.data.relations?.requires) || '(none recorded)',
    cell(e.sheet.data.relations?.layout_context) || '(none recorded)',
  ]);
  return [
    `<!-- Generated by ${GENERATED_BY} from the sheets in fichas/blocos/. Do not edit by hand. -->`,
    '',
    '# Blocks',
    '',
    `A block is a web component with its own tag, its own import and its own wrappers in Angular, React and Vue, like any other piece. It is not a recipe: write the tag, not the pieces it requires. ${blocks.length} blocks.`,
    '',
    'The columns are `requires` (what the block is made of, and what it needs around it) and `layout_context` (where it lives on a screen), as each sheet states them. A cell that says pending or not in code yet is an open point of the sheet: do not fill it in.',
    '',
    table(['Block', 'Requires', 'Layout context'], rows),
    '',
  ].join('\n');
}

/** A value of `sources.usage_evidence` that says nothing uses the piece yet, or says nothing. */
const NO_EVIDENCE = /^`?(?:none|pending)`?\b|^no screen consumes it yet|no approved screen consumes/i;

/** Where each piece is used already, from `sources.usage_evidence` of its sheet. */
function renderUsageEvidence(entries, file) {
  const rows = entries.map((e) => {
    const evidence = cell(e.sheet.data.sources?.usage_evidence);
    const none = evidence === '' || NO_EVIDENCE.test(evidence);
    return [`[\`${e.tag}\`](${link(file, e.summary)})`, none ? 'none' : 'see text', evidence || '(not recorded)'];
  });
  const none = rows.filter((r) => r[1] === 'none').length;
  return [
    `<!-- Generated by ${GENERATED_BY} from the sheets. Do not edit by hand. -->`,
    '',
    '# Where each piece is used already',
    '',
    `The sheet field \`sources.usage_evidence\` says where a piece is used already. A piece marked \`none\` is documented and tested, and no approved screen proves it: say so when you recommend it, and do not present it as proven in use. ${none} of ${rows.length} pieces are marked \`none\`.`,
    '',
    'A piece is marked `none` when the field is empty, starts with `none` or `pending`, starts with `no screen consumes it yet`, or says no approved screen consumes it. For `see text`, read what the sheet says: an Examples story or a Docs page of the piece is documentation, not an approved screen, and a planned consumer is not a consumer.',
    '',
    table(['Piece', 'Used already', 'What the sheet says'], rows),
    '',
  ].join('\n');
}

/* ---------- integrity ---------- */

/** Every string of a value, nested. */
function strings(v) {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

function checkSheets(ctx, known) {
  const problems = [];
  const sheetTags = new Set();
  for (const sheet of ctx.sheets) {
    const piece = sheet.data.piece;
    const tag = sheet.kind === 'block' ? `nph-${piece}` : piece;
    const expectedFile = sheet.kind === 'block' ? `fichas/blocos/${piece}.md` : `fichas/${piece}.md`;
    if (sheet.path !== expectedFile) problems.push(`${sheet.path}: the field piece "${piece}" does not match the file name`);
    if (sheet.kind === 'component' && sheet.data.level !== 'component') problems.push(`${sheet.path}: level is "${sheet.data.level}" and the sheet is in fichas/`);
    if (sheet.kind === 'block' && sheet.data.level !== 'block') problems.push(`${sheet.path}: level is "${sheet.data.level}" and the sheet is in fichas/blocos/`);
    const dir = sheet.kind === 'block' ? ctx.blocks : ctx.components;
    if (!dir.includes(tag)) problems.push(`${sheet.path}: the tag ${tag} has no directory in ${sheet.kind === 'block' ? BLOCKS_DIR : COMPONENTS_DIR}`);
    if (!ctx.elements.has(tag)) problems.push(`${sheet.path}: the tag ${tag} is not in the manifest`);
    sheetTags.add(tag);
    for (const word of new Set(strings(sheet.data).flatMap((s) => s.match(TAG_WORD) ?? []))) {
      if (!known.has(word)) problems.push(`${sheet.path}: cites ${word}, which is not a tag, an event or a custom property of the package`);
    }
  }
  for (const tag of [...ctx.components, ...ctx.blocks]) {
    if (sheetTags.has(tag)) continue;
    const parent = CHILD_PIECES[tag];
    if (!parent) {
      problems.push(`${tag}: has a directory and no sheet, and is not in CHILD_PIECES`);
      continue;
    }
    const parentSheet = ctx.sheets.find((s) => s.data.piece === parent);
    if (!parentSheet) problems.push(`${tag}: its parent ${parent} has no sheet`);
    else if (!parentSheet.text.includes(tag)) problems.push(`${parentSheet.path}: does not cite its child piece ${tag}`);
  }
  for (const child of Object.keys(CHILD_PIECES)) {
    if (!ctx.components.includes(child) && !ctx.blocks.includes(child)) problems.push(`${child}: is in CHILD_PIECES and has no directory`);
  }
  return problems;
}

/** Names that look like a token (`group/name`) in a generated text, and that are missing from the sources. */
function missingTokens(text, tokens, groups) {
  const missing = new Set();
  for (const [, group, rest, star] of text.matchAll(FIRST_GROUPS_OF_TOKEN)) {
    const whole = `${group}/${rest}`;
    if (!groups.has(group) || MEDIA_TYPE.test(whole) || whole in ABSENT_TOKENS) continue;
    /* `dialog/highlight-*` or `dialog/highlight-` names a family: some token must start with it. */
    if (star || whole.endsWith('-')) {
      if (![...tokens].some((t) => t.startsWith(whole))) missing.add(whole + (star ?? ''));
    } else if (!tokens.has(whole)) missing.add(whole);
  }
  return [...missing];
}

/** The relative links of a markdown text that do not resolve from `file`. */
function brokenLinks(root, file, text) {
  const broken = [];
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/.test(target) || target.startsWith('#')) continue;
    const path = resolve(root, dirname(file), target.split('#')[0]);
    if (!existsSync(path)) broken.push(target);
  }
  return broken;
}

/** Every markdown file under `skills/` that the generator does not write: the text a person writes. */
function handWritten(root, files) {
  const out = [];
  const walk = (dir) => {
    if (!existsSync(join(root, dir))) return;
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(path);
      else if (e.name.endsWith('.md') && !files.has(path)) out.push(path);
    }
  };
  walk('skills');
  return out.sort();
}

/**
 * What a framework skill may cite: an import path that the package exports, and an event that its wrappers hold
 * (`onNphTabChange` in React, `@nph-tab-change` in Vue, `(nphTabChange)` in Angular). Only a framework whose reference was built is checked.
 */
function frameworkTextProblems(root, file, text, frameworks, known) {
  const problems = [];
  for (const [, framework, sub] of text.matchAll(/@iatec\/nephos-(angular|react|vue)(?:\/([a-z0-9-]+))?(?![\w/-])/g)) {
    const exportsList = packageExports(root, framework);
    if (!exportsList) continue;
    const key = sub ? `./${sub}` : '.';
    const ok = exportsList.includes(key) || (sub && /^nph-/.test(sub) && exportsList.includes('./nph-*') && known.has(sub));
    if (!ok) problems.push(`${file}: imports @iatec/nephos-${framework}${sub ? `/${sub}` : ''}, which the package does not export`);
  }
  const rows = (framework) => frameworks[framework]?.text ?? '';
  const react = rows('react');
  if (react) {
    for (const name of new Set(text.match(/\bonNph[A-Za-z0-9]+/g) ?? [])) {
      if (!react.includes(`\`${name}\``)) problems.push(`${file}: names the event prop ${name}, which no React wrapper holds`);
    }
  }
  const vue = rows('vue');
  if (vue) {
    for (const name of new Set(text.match(/@nph-[a-z0-9-]+/g) ?? [])) {
      if (!vue.includes(`\`${name}\``)) problems.push(`${file}: names the listener ${name}, which no Vue wrapper holds`);
    }
  }
  const angular = rows('angular');
  if (angular) {
    for (const [, name] of new Set([...text.matchAll(/\((nph[A-Z][A-Za-z0-9]*)\)/g)].map((m) => [m[0], m[1]]))) {
      if (!angular.includes(`\`${name}\``)) problems.push(`${file}: names the output ${name}, which no Angular component or control holds`);
    }
  }
  return problems;
}

/** The skills of this repository: `skills/nephos-*`. `skills/evaluation` is not a skill. */
function skillNames(root) {
  const dir = join(root, 'skills');
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name.startsWith('nephos-'))
    .map((e) => e.name)
    .sort();
}

/** The front matter of a `SKILL.md`: `{ name, description }` or `null`. Only the two keys of the format are read. */
function frontMatter(text) {
  const m = text.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const read = (key) => m[1].match(new RegExp(`^${key}:[ \\t]*(.*)$`, 'm'))?.[1].trim().replace(/^(["'])(.*)\1$/, '$2') ?? '';
  return { name: read('name'), description: read('description') };
}

/** The files, from the root, that the relative links of a markdown text point to. */
function linkTargets(file, text) {
  const out = new Set();
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^[a-z]+:/.test(target) || target.startsWith('#')) continue;
    out.add(join(dirname(file), target.split('#')[0]).split(sep).join('/'));
  }
  return out;
}

const SKILL_DESCRIPTION_MAX = 1024;
const A_CODE = /(?<![\w-])A\d+[a-d]?(?![\w])/g;
const SECTION_CITATION = /§(\d+[a-z]?)/g;

/**
 * What the text written by hand under `skills/nephos-*` must hold (P152 item 5): a skill that loads, and no statement
 * that points to a piece, a code or a section that does not exist. `known` is the set of names of the package,
 * `codes` the `A` codes of section 5 of `design.md`, `sectionIds` its section numbers and `entries` the generated
 * references of the sheets.
 */
/** Whether a text names a piece, by its tag or in words: `nph-form-section` is also "the Form section block". */
function namesPiece(text, tag) {
  if (new RegExp(`(?<![\\w-])${tag}(?![\\w-])`).test(text)) return true;
  const words = tag.replace(/^nph-/, '').split('-').join('[ -]');
  return new RegExp(`(?<![\\w-])${words}(?![\\w-])`, 'i').test(text);
}
/**
 * The tree of `nephos-choose-component` says, for each piece, the neighbor that takes the case the piece does not, as the sheet
 * states it. A line that names a neighbor which neither its own sheet nor the sheet of that neighbor names is a rule the skill made
 * up, or one a sheet no longer holds: it fails, so the text written by hand cannot drift from the sheets.
 */
export function neighborProblems(skillFile, text, entries) {
  const bySheet = new Map(entries.map((e) => [e.tag, strings(e.sheet.data).join('\n')]));
  const problems = [];
  for (const line of text.split('\n')) {
    const head = /^- \[`(nph-[a-z0-9-]+)`\]\(references\/summaries\/[^)]*\):/.exec(line);
    if (!head || !bySheet.has(head[1])) continue;
    const own = head[1];
    for (const neighbor of new Set((line.slice(head[0].length).match(TAG_WORD) ?? []).filter((t) => t !== own && bySheet.has(t)))) {
      if (!namesPiece(bySheet.get(own), neighbor) && !namesPiece(bySheet.get(neighbor), own)) {
        problems.push(`${skillFile}: the line of ${own} names ${neighbor}, which neither sheet names: the rule is not in the sheets`);
      }
    }
  }
  return problems;
}
function skillTextProblems(root, files, { known, codes, sectionIds, entries, frameworks }) {
  const problems = [];
  const written = handWritten(root, files);
  for (const name of skillNames(root)) {
    const skill = `skills/${name}/SKILL.md`;
    if (!existsSync(join(root, skill))) {
      problems.push(`skills/${name}: has no SKILL.md`);
      continue;
    }
    const text = readFileSync(join(root, skill), 'utf8');
    const fm = frontMatter(text);
    if (fm === null) problems.push(`${skill}: has no front matter on line 1`);
    else {
      if (fm.name !== name) problems.push(`${skill}: the front matter name is "${fm.name}" and the folder is "${name}"`);
      if (fm.description === '') problems.push(`${skill}: the front matter has no description`);
      else if (fm.description.length > SKILL_DESCRIPTION_MAX) problems.push(`${skill}: the description has ${fm.description.length} characters, over the ${SKILL_DESCRIPTION_MAX} of the format`);
    }
    const targets = linkTargets(skill, text);
    if (name === 'nephos-choose-component') {
      for (const e of entries) if (!targets.has(e.summary)) problems.push(`${skill}: does not link to the summary of ${e.tag} (${e.summary})`);
      problems.push(...neighborProblems(skill, text, entries));
      for (const f of ['blocks.md', 'usage-evidence.md', 'index.md']) if (!targets.has(`${REFERENCES_DIR}/${f}`)) problems.push(`${skill}: does not link to ${REFERENCES_DIR}/${f}`);
    }
    const framework = Object.keys(FRAMEWORK_SKILLS).find((f) => FRAMEWORK_SKILLS[f] === name);
    if (framework && frameworks[framework]) {
      const f = `${FRAMEWORK_REFERENCES(framework)}/elements.md`;
      if (!targets.has(f)) problems.push(`${skill}: does not link to ${f}`);
    }
    if (name === 'nephos-design-contract') {
      const own = [...files.keys()].filter((f) => f.startsWith(`${DESIGN_REFERENCES_DIR}/`) && !f.slice(DESIGN_REFERENCES_DIR.length + 1).includes('/'));
      for (const f of [...own, `${TOKENS_DIR}/index.md`]) if (!targets.has(f)) problems.push(`${skill}: does not link to ${f}`);
    }
  }
  for (const file of written.filter((f) => /^skills\/nephos-[^/]+\//.test(f))) {
    const text = readFileSync(join(root, file), 'utf8');
    for (const word of new Set(text.match(TAG_WORD) ?? [])) {
      if (!known.has(word)) problems.push(`${file}: names ${word}, which is not a piece, an event or a custom property of the package`);
    }
    problems.push(...frameworkTextProblems(root, file, text, frameworks, known));
    for (const code of new Set(text.match(A_CODE) ?? [])) {
      if (!codes.has(code)) problems.push(`${file}: cites the anti-pattern ${code}, which is not a row of section 5 of design.md`);
    }
    for (const [, id] of text.matchAll(SECTION_CITATION)) {
      if (!sectionIds.has(id)) problems.push(`${file}: cites §${id}, which is not a section of design.md`);
    }
  }
  return problems;
}

/* ---------- build ---------- */

/**
 * Builds the expected references. Returns `{ files, problems }`, where `files` maps the path from the root to the
 * text. It reads the disk and writes nothing.
 */
export function build(root) {
  const ctx = collect(root);
  const known = new Set([...ctx.components, ...ctx.blocks, ...ctx.sourceNames, ...Object.keys(NOT_IMPLEMENTED)]);
  for (const el of ctx.elements.values()) {
    for (const e of el.events ?? []) known.add(e.name);
    for (const p of el.cssProperties ?? []) known.add(p.name.replace(/^--/, ''));
    for (const p of el.cssParts ?? []) known.add(p.name);
    for (const a of el.attributes ?? []) known.add(a.name);
  }
  const problems = [...ctx.problems, ...checkSheets(ctx, known)];
  const files = new Map();
  const entries = [];
  for (const sheet of ctx.sheets) {
    const piece = sheet.data.piece;
    const tag = sheet.kind === 'block' ? `nph-${piece}` : piece;
    const element = ctx.elements.get(tag);
    if (!element) continue;
    const file = sheet.kind === 'block' ? `${REFERENCES_DIR}/blocks/${piece}.md` : `${REFERENCES_DIR}/components/${tag}.md`;
    files.set(file, renderReference({ sheet, tag, element, file }));
    const summary = `${REFERENCES_DIR}/summaries/${sheet.kind === 'block' ? 'blocks' : 'components'}/${sheet.kind === 'block' ? piece : tag}.md`;
    files.set(summary, renderSummary({ sheet, tag, element, file: summary, fullFile: file }));
    entries.push({ sheet, tag, file, summary });
  }
  const indexFile = `${REFERENCES_DIR}/index.md`;
  files.set(indexFile, renderIndex(entries, CHILD_PIECES, indexFile));
  const blocksFile = `${REFERENCES_DIR}/blocks.md`;
  files.set(blocksFile, renderBlocks(entries, blocksFile));
  const evidenceFile = `${REFERENCES_DIR}/usage-evidence.md`;
  files.set(evidenceFile, renderUsageEvidence(entries, evidenceFile));
  let designReferences;
  try {
    designReferences = buildDesignReferences(root);
  } catch (e) {
    if (!(e instanceof DesignReferenceError)) throw e;
    throw new GenerateError(e.message);
  }
  for (const [file, text] of designReferences.files) files.set(file, text);
  problems.push(...designReferences.problems);
  let tokenReferences;
  try {
    tokenReferences = buildTokenReferences(root);
  } catch (e) {
    if (!(e instanceof TokenReferenceError)) throw e;
    throw new GenerateError(e.message);
  }
  for (const [file, text] of tokenReferences.files) files.set(file, text);
  problems.push(...tokenReferences.problems);
  const frameworkReferences = buildFrameworkReferences(root);
  for (const [file, text] of frameworkReferences.files) files.set(file, text);
  problems.push(...frameworkReferences.problems);
  const groups = new Set([...ctx.tokens].map((t) => t.split('/')[0]));
  for (const [file, text] of files) {
    for (const t of missingTokens(text, ctx.tokens, groups)) problems.push(`${file}: names the token ${t}, which is not in the token sources`);
  }
  /* The text written by hand is held to the same rule: a skill never names a token that does not exist. */
  for (const file of handWritten(root, files)) {
    for (const t of missingTokens(readFileSync(join(root, file), 'utf8'), ctx.tokens, groups)) problems.push(`${file}: names the token ${t}, which is not in the token sources`);
  }
  problems.push(...skillTextProblems(root, files, { known, codes: designReferences.codes, sectionIds: designReferences.sections, entries, frameworks: frameworkReferences.built }));
  return { files, problems, entries, tokens: ctx.tokens, groups };
}

/** Files that exist under the generated folders. */
function existing(root) {
  const out = [];
  const walk = (dir) => {
    if (!existsSync(join(root, dir))) return;
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(path);
      else out.push(path);
    }
  };
  for (const managed of MANAGED_DIRS) walk(managed);
  return out.sort();
}

/** The differences between the expected files and the disk, as messages. Broken links count as problems. */
export function differences(root, files) {
  const out = [];
  for (const [file, text] of files) {
    if (!existsSync(join(root, file))) out.push(`${file}: missing`);
    else if (readFileSync(join(root, file), 'utf8') !== text) out.push(`${file}: stale`);
  }
  for (const file of existing(root)) if (!files.has(file)) out.push(`${file}: not generated any more`);
  return out;
}

/** Link problems are looked up after the files are on disk, so a link to another reference resolves. */
export function linkProblems(root, files) {
  const out = [];
  for (const [file, text] of files) {
    for (const target of brokenLinks(root, file, text)) out.push(`${file}: the link ${target} does not resolve`);
  }
  /* The text written by hand is held to the same rule. */
  for (const file of handWritten(root, files)) {
    for (const target of brokenLinks(root, file, readFileSync(join(root, file), 'utf8'))) out.push(`${file}: the link ${target} does not resolve`);
  }
  return out;
}

export function write(root, files) {
  for (const file of existing(root)) if (!files.has(file)) rmSync(join(root, file));
  for (const [file, text] of files) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
}

/** Runs the command. Returns the exit code and writes the messages to `log`. */
export function run(root, { check = false, log = console.error } = {}) {
  let result;
  try {
    result = build(root);
  } catch (e) {
    if (!(e instanceof GenerateError)) throw e;
    log(e.message);
    return 1;
  }
  const problems = [...result.problems];
  if (check) {
    problems.push(...differences(root, result.files));
    if (problems.length === 0) problems.push(...linkProblems(root, result.files));
  } else if (problems.length === 0) {
    write(root, result.files);
    problems.push(...linkProblems(root, result.files));
  }
  if (problems.length) {
    for (const p of problems) log(p);
    log(`FAILED: ${problems.length} problem(s)${check ? '; run npm run generate:skills and commit what it writes' : ''}.`);
    return 1;
  }
  log(`${check ? 'OK' : 'Written'}: ${result.files.size} file(s) under skills/.`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  process.exit(run(root, { check: process.argv.includes('--check') }));
}
