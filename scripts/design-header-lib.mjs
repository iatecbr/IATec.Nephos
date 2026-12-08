/**
 * Reader of the YAML header of `design.md`.
 *
 * The header says, for each token, what it is for (`use`) and what it must not be used for (`nao_use`). The repository
 * has no YAML reader and adopting one would cost a new dependency, so this file reads only the SUBSET the header uses
 * and rejects, with the line number, everything else. Rejecting beats guessing: a wrongly read `use` becomes wrong
 * guidance for an agent, silently. Pure functions: nothing here reads or writes the disk.
 *
 * Accepted:
 *   - the first `---` pair of the file, with the first `---` on line 1;
 *   - blank lines and lines that are only a `# comment`;
 *   - a map by 2-space indentation; a key is plain text without spaces, `:`, quotes or brackets, or is quoted;
 *   - a scalar in double quotes (with `\"` and `\\`), in single quotes (with `''`) or plain;
 *     `true`, `false` and a decimal number become boolean and number, the rest stays text;
 *   - an inline list `[a, b]` and an inline map `{ k: v, k: "v" }`, both on one line;
 *   - a folded block `>-` or `|`, which becomes one line of text.
 * Rejected: a tab, a list with `- `, an anchor, a tag, a repeated key in the same map, `__proto__`, an odd indentation,
 * and a comment after a value.
 */
export class HeaderError extends Error {
  constructor(line, message) {
    super(message);
    this.line = line;
  }
}

const KEY = /^((?:'(?:[^']|'')*'|"(?:[^"\\]|\\.)*"|[^\s:'"{}[\],#][^\s:'"{}[\],]*)):(?:\s+(.*))?$/;

/** Splits the header out of a document. Returns the lines with their numbers, or `null` when there is none. */
export function extractHeader(text) {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n');
  if (lines[0] !== '---') return null;
  const end = lines.indexOf('---', 1);
  if (end === -1) throw new HeaderError(1, 'the header opens with `---` and does not close');
  return lines.slice(1, end).map((content, i) => ({ number: i + 2, content }));
}

function unquoteKey(raw, number) {
  if (raw.startsWith("'")) return raw.slice(1, -1).replace(/''/g, "'");
  if (raw.startsWith('"')) return unescapeDouble(raw.slice(1, -1), number);
  return raw;
}

function unescapeDouble(s, number) {
  return s.replace(/\\(.)/g, (_, c) => {
    if (c === '"' || c === '\\') return c;
    throw new HeaderError(number, `the escape \\${c} is not accepted`);
  });
}

/** Index of the quote that closes the one at `start`, or -1. */
function closingQuote(s, start) {
  const q = s[start];
  for (let i = start + 1; i < s.length; i++) {
    if (q === '"' && s[i] === '\\') i++;
    else if (s[i] === q) {
      if (q === "'" && s[i + 1] === "'") i++;
      else return i;
    }
  }
  return -1;
}

/** One scalar: quoted text, boolean, number or plain text. */
function scalar(raw, number) {
  const s = raw.trim();
  if (s === '') return '';
  if (s[0] === '"' || s[0] === "'") {
    const end = closingQuote(s, 0);
    if (end !== s.length - 1) throw new HeaderError(number, 'text after the closing quote or a quote that does not close');
    return s[0] === '"' ? unescapeDouble(s.slice(1, -1), number) : s.slice(1, -1).replace(/''/g, "'");
  }
  if (/^[&*!|>%@`]/.test(s) || s.startsWith('- ')) throw new HeaderError(number, `"${s[0]}" at the start of a value is not accepted`);
  if (/(^|\s)#/.test(s)) throw new HeaderError(number, 'a comment after a value is not accepted');
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(s)) return Number(s);
  return s;
}

/** Splits `a, b, "c, d"` at the commas outside quotes and brackets. */
function splitTop(s, number) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"' || c === "'") {
      const end = closingQuote(s, i);
      if (end === -1) throw new HeaderError(number, 'a quote that does not close');
      i = end;
    } else if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') depth--;
    else if (c === ',' && depth === 0) {
      out.push(s.slice(from, i));
      from = i + 1;
    }
  }
  const last = s.slice(from);
  if (last.trim() !== '') out.push(last);
  return out;
}

function inline(raw, number) {
  const s = raw.trim();
  if (s.startsWith('[')) {
    if (!s.endsWith(']')) throw new HeaderError(number, 'an inline list that does not close on the line');
    return splitTop(s.slice(1, -1), number).map((x) => value(x, number));
  }
  if (!s.endsWith('}')) throw new HeaderError(number, 'an inline map that does not close on the line');
  const map = Object.create(null);
  for (const part of splitTop(s.slice(1, -1), number)) {
    const m = KEY.exec(part.trim());
    if (!m) throw new HeaderError(number, `"${part.trim().slice(0, 40)}" is not a key and a value`);
    const key = unquoteKey(m[1], number);
    if (key === '__proto__') throw new HeaderError(number, 'the key __proto__ is not accepted');
    if (key in map) throw new HeaderError(number, `the key "${key}" is repeated`);
    map[key] = value(m[2] ?? '', number);
  }
  return map;
}

function value(raw, number) {
  const s = raw.trim();
  return s.startsWith('[') || s.startsWith('{') ? inline(s, number) : scalar(s, number);
}

/**
 * Reads the header into plain objects. A map has a null prototype, so a key such as `constructor` is just a key.
 * `lineOf` maps the dotted path of a key to its line, for the messages of whoever uses the data.
 */
export function readHeader(text) {
  const lines = extractHeader(text);
  if (lines === null) return null;
  const rows = [];
  for (const { number, content } of lines) {
    if (/\t/.test(content)) throw new HeaderError(number, 'a tab is not accepted');
    if (content.trim() === '' || /^\s*#/.test(content)) continue;
    const indent = content.length - content.trimStart().length;
    if (indent % 2 !== 0) throw new HeaderError(number, 'the indentation is not a multiple of 2');
    rows.push({ number, indent, text: content.trim() });
  }
  const lineOf = new Map();
  let at = 0;

  function readMap(indent, path) {
    const map = Object.create(null);
    while (at < rows.length && rows[at].indent === indent) {
      const row = rows[at];
      const m = KEY.exec(row.text);
      if (!m) throw new HeaderError(row.number, `"${row.text.slice(0, 40)}" is not a key and a value`);
      const key = unquoteKey(m[1], row.number);
      if (key === '__proto__') throw new HeaderError(row.number, 'the key __proto__ is not accepted');
      if (key in map) throw new HeaderError(row.number, `the key "${key}" is repeated`);
      lineOf.set([...path, key].join('\u0000'), row.number);
      at++;
      const rest = (m[2] ?? '').trim();
      if (rest === '') {
        if (at < rows.length && rows[at].indent > indent) {
          if (rows[at].indent !== indent + 2) throw new HeaderError(rows[at].number, 'the nested level is not 2 spaces deeper');
          map[key] = readMap(indent + 2, [...path, key]);
        } else map[key] = '';
      } else if (rest === '>-' || rest === '|' || rest === '>') {
        const parts = [];
        while (at < rows.length && rows[at].indent > indent) parts.push(rows[at++].text);
        map[key] = parts.join(' ');
      } else {
        map[key] = value(rest, row.number);
      }
    }
    if (at < rows.length && rows[at].indent > indent) throw new HeaderError(rows[at].number, 'the indentation is deeper than the line above allows');
    return map;
  }

  const data = readMap(0, []);
  if (at < rows.length) throw new HeaderError(rows[at].number, 'the indentation does not match any level above');
  return { data, lineOf };
}
