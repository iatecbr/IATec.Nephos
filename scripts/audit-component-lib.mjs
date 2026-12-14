/**
 * The mechanical part of the audit of a component or a block (P155).
 *
 * It reads what a person would grep for, and nothing that needs judgment: the files P03 asks for, the sheet and its keys, the wrappers, and
 * the CSS against the hard rules of `design.md` that a pattern can see (A1, A2, A16, A24, A32 and the focus and the motion). A finding is
 * a `violation`, which fails the audit, or a `check`, a thing to look at that the pattern cannot judge. The judgment (the accessibility, the
 * keyboard, the API, the neighbors) is the skill `nephos-component-audit`, which starts from this output.
 *
 * It writes nothing and reads no model: the same component gives the same findings.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { readSpec, SpecError } from './spec-lib.mjs';
import { CHILD_PIECES } from './generate-skill-references.mjs';
import { publicSurface } from './skill-impact-lib.mjs';

const COMPONENTS = 'packages/web-components/src/components';
const BLOCKS = 'packages/web-components/src/blocs';
const TOKENS = 'packages/web-components/src/tokens/generated/tokens.css';

/** The front matter keys of a sheet, from `fichas/_modelo.md`: all of them are required, and a blank one is read as "does not exist". */
export const SHEET_KEYS = [
  'piece', 'level', 'status', 'solves', 'use_when', 'do_not_use_when', 'api', 'variants', 'states', 'business_rules', 'domain_errors',
  'tokens', 'ai_hints', 'accessibility', 'invalid_combinations', 'relations', 'anti_patterns', 'sources',
];

/** The nine sections of the Markdown half of a sheet. */
export const SHEET_SECTIONS = [
  'Function', 'Variants', 'States', 'Accessibility', 'Relations', 'Tokens, intent and AI hints', 'Examples', 'Anti-patterns', 'Sources and decisions',
];

/** Where a piece lives and what its files are called. A block is `nph-<name>` in `src/blocs` and `fichas/blocos/<name>.md`. */
export function locate(root, tag) {
  const isBlock = existsSync(join(root, BLOCKS, tag));
  const dir = isBlock ? `${BLOCKS}/${tag}` : `${COMPONENTS}/${tag}`;
  return {
    tag,
    kind: isBlock ? 'block' : 'component',
    dir,
    exists: isBlock || existsSync(join(root, COMPONENTS, tag)),
    sheet: isBlock ? `fichas/blocos/${tag.replace(/^nph-/, '')}.md` : `fichas/${tag}.md`,
    piece: isBlock ? tag.replace(/^nph-/, '') : tag,
  };
}

/** The tags of every component and block that has a directory. */
export function allTags(root) {
  const list = (dir) => (existsSync(join(root, dir)) ? readdirSync(join(root, dir), { withFileTypes: true }).filter((e) => e.isDirectory() && e.name.startsWith('nph-')).map((e) => e.name) : []);
  return [...new Set([...list(COMPONENTS), ...list(BLOCKS)])].toSorted((a, b) => a.localeCompare(b));
}

/** A comment replaced by spaces, so the lines stay where they were. */
export function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

/** Every `property: value` of a stylesheet that is not the declaration of a custom property, with its line. */
function declarations(css) {
  const found = [];
  for (const match of css.matchAll(/(?:^|[;{}\s])([a-z-]+)[ \t]*:[ \t]*([^;{}]+)/g)) {
    const property = match[1];
    if (property.startsWith('--')) continue;
    found.push({ property, value: match[2].trim(), line: lineOf(css, match.index + match[0].indexOf(property)) });
  }
  return found;
}

const LITERAL_LENGTH = /(?<![\w.#-])\d*\.?\d*[1-9]\d*(?:\.\d+)?(?:px|rem|em|ch|vw|vh|vmin|vmax|%)(?![\w-])/;
const COLOR_LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\(/;
const SPACING = /^(?:margin|padding)(?:-[a-z]+)*$|^(?:gap|row-gap|column-gap)$/;
const RADIUS = /^border(?:-[a-z]+)*-radius$/;
const FONT = /^(?:font-size|font-weight|line-height)$/;
const FONT_KEYWORDS = /^(?:inherit|initial|unset|normal|currentcolor|revert)$/;

/** The findings of one stylesheet. `known` is every custom property that `tokens.css` or the component defines. */
export function cssFindings(file, cssText, { known = new Set() } = {}) {
  const css = stripComments(cssText);
  const findings = [];
  const add = (severity, code, line, message) => findings.push({ severity, code, file, line, message });
  const drawsFocus = /focus-ring|--nph-focus|:focus-visible|:focus-within/.test(css);
  for (const { property, value, line } of declarations(css)) {
    if (COLOR_LITERAL.test(value)) add('violation', 'css-literal-color', line, `${property}: ${value} writes a color literal (A2): use a semantic token.`);
    if (SPACING.test(property) && LITERAL_LENGTH.test(value)) add('violation', 'css-literal-spacing', line, `${property}: ${value} writes a spacing literal (A24): use var(--nph-space-*) or a component token.`);
    if (RADIUS.test(property) && LITERAL_LENGTH.test(value)) add('violation', 'css-literal-radius', line, `${property}: ${value} writes a radius literal (A32): use var(--nph-radius-*).`);
    if (FONT.test(property) && !/var\(/.test(value) && !FONT_KEYWORDS.test(value)) add('violation', 'css-literal-font', line, `${property}: ${value} writes a type literal (A16): use var(--nph-text-*).`);
    if (!drawsFocus && /^outline(?:-style|-width)?$/.test(property) && /^(?:none|0|0px)$/.test(value)) {
      add('check', 'css-outline-none', line, `${property}: ${value} removes an outline (A7): which rule draws the visible focus in its place?`);
    }
  }
  for (const match of css.matchAll(/var\(\s*--nph-(?:core|theme)-[\w-]+/g)) {
    add('violation', 'css-core-token', lineOf(css, match.index), `${match[0].replace(/^var\(\s*/, '')} is a ${/-core-/.test(match[0]) ? 'core' : 'theme'} token (A1): a component consumes the semantic layer only.`);
  }
  for (const match of css.matchAll(/var\(\s*(--nph-[\w-]+)\s*([,)])/g)) {
    if (match[2] === ',' || known.has(match[1])) continue;
    add('check', 'css-unknown-property', lineOf(css, match.index), `${match[1]} is not in tokens.css and this component does not define it: a typo, or a property its parent gives.`);
  }
  const animates = declarations(css).find(({ property, value }) => /^(?:transition|animation)(?:-duration)?$/.test(property) && !/^(?:none|0s?|0ms)\b/.test(value));
  if (animates !== undefined && !/prefers-reduced-motion/.test(css)) {
    add('check', 'css-motion-without-reduced-motion', animates.line, `${animates.property}: ${animates.value} runs motion and the stylesheet has no prefers-reduced-motion branch.`);
  }
  return findings;
}

/** Every custom property of `tokens.css`. */
export function tokenNames(tokensCss) {
  return new Set([...tokensCss.matchAll(/(--nph-[\w-]+)\s*:/g)].map((match) => match[1]));
}

/** The custom properties a stylesheet or a source defines for itself. */
export function ownProperties(...texts) {
  return new Set(texts.flatMap((text) => [...text.matchAll(/(--nph-[\w-]+)\s*:/g), ...text.matchAll(/setProperty\(\s*['"`](--nph-[\w-]+)/g)].map((match) => match[1])));
}

/** An entry of the api of a sheet that is a property: not a slot, an event, a part or a custom property. */
const isProperty = (entry) => !/slot|event|part|css|custom/i.test(String(entry?.type));
const isOwnName = (name) => name.startsWith('nph-') || name.startsWith('--');
const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** The findings of the sheet, and what it says against what the source declares. */
export function sheetFindings(located, sheetText, sourceText, cssText) {
  const file = located.sheet;
  const findings = [];
  const add = (severity, code, line, message) => findings.push({ severity, code, file, line, message });
  let spec;
  try {
    spec = readSpec(sheetText);
  } catch (error) {
    if (!(error instanceof SpecError)) throw error;
    return [{ severity: 'violation', code: 'sheet-unreadable', file, line: error.line, message: `the sheet cannot be read: ${error.message}` }];
  }
  if (spec === null) return [{ severity: 'violation', code: 'sheet-unreadable', file, line: 1, message: 'the sheet has no front matter on line 1.' }];
  const data = spec.data;
  const missing = SHEET_KEYS.filter((key) => !(key in data));
  if (missing.length > 0) add('violation', 'sheet-keys', 1, `the front matter lacks ${missing.join(', ')}: write not_applicable or pending, never leave it out.`);
  if (data.piece !== located.piece) add('violation', 'sheet-piece', 1, `piece is "${String(data.piece)}" and the file is the sheet of "${located.piece}".`);
  if (!['draft', 'active', 'deprecated'].includes(data.status)) add('violation', 'sheet-status', 1, `status is "${String(data.status)}": draft, active or deprecated.`);
  const headings = new Set([...sheetText.matchAll(/^## (.+?)\s*$/gm)].map((match) => match[1]));
  const absent = SHEET_SECTIONS.filter((section) => !headings.has(section));
  if (absent.length > 0) add('violation', 'sheet-sections', 1, `the sheet lacks the section(s) ${absent.map((s) => `"${s}"`).join(', ')}.`);
  const surface = publicSurface(sourceText);
  const api = data.api ?? {};
  const sheetProps = new Set(Object.entries(api).filter(([name, entry]) => isProperty(entry) && !isOwnName(name)).map(([name]) => camel(name)));
  const sheetEvents = new Set(Object.entries(api).filter(([name, entry]) => /event/i.test(String(entry?.type)) || name.startsWith('nph-')).map(([name]) => name));
  const notInSheet = surface.properties.filter((name) => !sheetProps.has(name));
  const notInSource = [...sheetProps].filter((name) => !surface.properties.includes(name));
  if (notInSheet.length > 0) add('check', 'sheet-drift-properties', 1, `the source declares ${notInSheet.join(', ')}, which the api of the sheet does not list.`);
  if (notInSource.length > 0) add('check', 'sheet-drift-properties', 1, `the api of the sheet lists ${notInSource.join(', ')}, which the source does not declare (a child piece of the same sheet is fine).`);
  const ownEvents = surface.events.filter((name) => name.startsWith('nph-'));
  const eventsNotInSheet = ownEvents.filter((name) => !sheetEvents.has(name));
  const eventsNotInSource = [...sheetEvents].filter((name) => name.startsWith('nph-') && !ownEvents.includes(name));
  if (eventsNotInSheet.length > 0) add('check', 'sheet-drift-events', 1, `the source fires ${eventsNotInSheet.join(', ')}, which the api of the sheet does not list.`);
  if (eventsNotInSource.length > 0) add('check', 'sheet-drift-events', 1, `the api of the sheet lists ${eventsNotInSource.join(', ')}, which the source does not fire.`);
  const flat = (value) => {
    if (typeof value === 'string') return [value];
    if (Array.isArray(value)) return value.flatMap(flat);
    if (value !== null && typeof value === 'object') return Object.values(value).flatMap(flat);
    return [];
  };
  const own = located.tag.replace(/^nph-/, '');
  const listed = new Set(flat(data.tokens).flatMap((text) => text.match(/[a-z0-9-]+\/[a-z0-9/-]+/g) ?? []).map((token) => `--nph-${token.replace(/\//g, '-')}`).filter((name) => name.startsWith(`--nph-${own}-`)));
  const used = new Set([...stripComments(cssText ?? '').matchAll(/var\(\s*(--nph-[\w-]+)/g)].map((match) => match[1]).filter((name) => name.startsWith(`--nph-${own}-`)));
  const unusedTokens = [...listed].filter((name) => !used.has(name));
  const unlistedTokens = [...used].filter((name) => !listed.has(name));
  if (unusedTokens.length > 0) add('check', 'sheet-drift-tokens', 1, `the sheet lists ${unusedTokens.length} component token(s) the CSS never uses, such as ${unusedTokens.slice(0, 3).join(', ')}.`);
  if (unlistedTokens.length > 0) add('check', 'sheet-drift-tokens', 1, `the CSS uses ${unlistedTokens.length} component token(s) the sheet does not list, such as ${unlistedTokens.slice(0, 3).join(', ')}.`);
  return findings;
}

/** The wrappers P146, P147 and P151 ask for, by the path each generator writes. */
export function wrapperPaths(located) {
  const { tag, kind } = located;
  return {
    Angular: kind === 'block' ? `packages/angular/blocs/${tag}/${tag}.component.ts` : `packages/angular/${tag}/${tag}.component.ts`,
    React: `packages/react/src/${kind === 'block' ? 'blocs' : 'elements'}/${tag}/${tag}.ts`,
    Vue: `packages/vue/src/${kind === 'block' ? 'blocs' : 'elements'}/${tag}/${tag}.ts`,
  };
}

/** A violation comes before a check. */
const weight = (finding) => (finding.severity === 'violation' ? 0 : 1);

/** The findings of a piece, read from `root`. `exceptions` is the list of `scripts/audit-component-exceptions.json`. */
export function audit(root, tag, { exceptions = [] } = {}) {
  const located = locate(root, tag);
  if (!located.exists) return { located, findings: [{ severity: 'violation', code: 'piece-missing', file: COMPONENTS, line: 1, message: `${tag} is not a directory of src/components or src/blocs.` }], used: [] };
  const read = (path) => (existsSync(join(root, path)) ? readFileSync(join(root, path), 'utf8') : null);
  const findings = [];
  const add = (severity, code, file, message) => findings.push({ severity, code, file, line: 1, message });
  for (const name of [`${tag}.ts`, `${tag}.css`, `${tag}.test.ts`]) {
    if (read(`${located.dir}/${name}`) === null) add('violation', 'files-missing', `${located.dir}/${name}`, `${name} is missing: P03 keeps the component, its CSS, its story and its test together.`);
  }
  if (read(`${located.dir}/${tag}.stories.ts`) === null) {
    add('check', 'story-missing', `${located.dir}/${tag}.stories.ts`, `${tag}.stories.ts is missing: P03 asks for a story beside the component (a child piece may be shown in the story of its parent).`);
  }
  const source = read(`${located.dir}/${tag}.ts`) ?? '';
  const css = read(`${located.dir}/${tag}.css`) ?? '';
  const tokens = tokenNames(read(TOKENS) ?? '');
  findings.push(...cssFindings(`${located.dir}/${tag}.css`, css, { known: new Set([...tokens, ...ownProperties(css, source)]) }));
  const sheet = read(located.sheet);
  const parent = CHILD_PIECES[tag];
  if (sheet === null && parent !== undefined) {
    /* A child piece is documented through the sheet of its parent, which must cite it (P152, DSA-181). */
    if (!new RegExp(`(?<![\\w-])${tag}(?![\\w-])`).test(read(`fichas/${parent}.md`) ?? '')) add('violation', 'sheet-parent', `fichas/${parent}.md`, `${tag} has no sheet of its own, and the sheet of ${parent} does not cite it.`);
  } else if (sheet === null) add('violation', 'sheet-missing', located.sheet, `there is no sheet: write ${located.sheet} from fichas/_modelo.md before in-review and done.`);
  else findings.push(...sheetFindings(located, sheet, source, css));
  for (const [framework, path] of Object.entries(wrapperPaths(located))) {
    if (read(path) === null) add('violation', 'wrappers-missing', path, `the ${framework} wrapper is missing: npm run build:lib, then npm run generate:wrappers.`);
  }
  const keyboard = /@keydown=|addEventListener\(\s*['"]keydown['"]/.test(source);
  if (keyboard && !/@iatec\/nephos-behaviors|\.\.\/controllers\//.test(source)) {
    add('check', 'keyboard-by-hand', `${located.dir}/${tag}.ts`, 'the component handles keydown itself and imports no behavior or controller: compare with docs/behaviors.md.');
  }
  const used = [];
  const kept = findings.filter((finding) => {
    const exception = exceptions.find((item) => item.tag === tag && item.code === finding.code);
    if (exception === undefined) return true;
    used.push(exception);
    return false;
  });
  const ordered = kept.toSorted((a, b) => weight(a) - weight(b) || a.file.localeCompare(b.file) || a.line - b.line);
  return { located, findings: ordered, used };
}

/** The text the command prints for one piece. */
export function renderAudit({ located, findings, used }) {
  const violations = findings.filter((finding) => finding.severity === 'violation');
  const checks = findings.filter((finding) => finding.severity === 'check');
  const lines = [`${located.tag} (${located.kind}): ${violations.length} violation(s), ${checks.length} check(s).`];
  const section = (title, list) => {
    if (list.length === 0) return;
    lines.push('', `${title}:`, ...list.map((finding) => `  ${finding.file}:${finding.line}  ${finding.code}  ${finding.message}`));
  };
  section('Violations (the audit fails)', violations);
  section('Checks (judge them; the pattern cannot)', checks);
  if (used.length > 0) lines.push('', `Documented exception(s) applied: ${used.map((item) => `${item.code} (${item.reason})`).join('; ')}`);
  if (findings.length === 0) lines.push('', 'Nothing a pattern can see. The judgment part of the audit still applies.');
  return `${lines.join('\n')}\n`;
}
