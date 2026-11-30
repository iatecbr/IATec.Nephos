/**
 * The value of `nph-rich-text-editor` (DSA-105): clean HTML with only the allowed marks, the
 * sanitizer that cleans HTML coming in, the link address rule and the visible length.
 *
 * The allowed marks are the contract of the value: `p`, `h1` to `h3`, `strong`, `em`, `u`, `s`, `ul`,
 * `ol`, `li`, `blockquote`, `a[href]` and `br`. The editor never emits anything else, and it cleans HTML
 * that arrives by `value` through the same list, so a color, a font, a table, an image or an inline style
 * never enters. The server that receives the value sanitizes it too: this is not the only line of defense.
 *
 * Everything here is plain DOM and strings, with no editing library, so it is tested without an editor.
 */

/** The elements the value can hold, besides text. */
export const NPH_RICH_TEXT_ALLOWED_TAGS = ['p', 'h1', 'h2', 'h3', 'strong', 'em', 'u', 's', 'ul', 'ol', 'li', 'blockquote', 'a', 'br'] as const;

/** The protocols a link address can have. */
export const NPH_RICH_TEXT_LINK_PROTOCOLS = ['https:', 'http:', 'mailto:'] as const;

/** Elements whose content is not text the person wrote: they leave with their children. */
const DROPPED = new Set(['script', 'style', 'template', 'noscript', 'iframe', 'object', 'embed', 'svg', 'math', 'head', 'title', 'meta', 'link']);

/** Other names of an allowed element. */
const ALIASES: Readonly<Record<string, string>> = {
  b: 'strong',
  i: 'em',
  strike: 's',
  del: 's',
  h4: 'h3',
  h5: 'h3',
  h6: 'h3',
};

/** Blocks that are not allowed, and become a paragraph: a pasted `div` is a paragraph. */
const PARAGRAPH_LIKE = new Set(['div', 'section', 'article', 'header', 'footer', 'main', 'aside', 'pre', 'tr', 'dd', 'dt', 'figure', 'figcaption']);

/**
 * The address of a link as the editor keeps it, or `null` when it cannot be a link. An address with no
 * protocol gets `https://`; `https:`, `http:` and `mailto:` stay; any other protocol, `javascript:` and
 * `data:` included, is refused.
 */
export function normalizeLinkAddress(address: string): string | null {
  const text = (address ?? '').trim();
  if (text === '' || /\s/.test(text)) {
    return null;
  }
  /* A scheme is a letter and then letters, digits, `+`, `-` or `.`, before a colon that is not a port. */
  const scheme = /^([a-z][a-z0-9+.-]*):(?!\d+(?:[/?#]|$))/i.exec(text);
  if (scheme === null) {
    /* No protocol: a leading `//` or a bare host takes `https:`. */
    const withProtocol = text.startsWith('//') ? `https:${text}` : `https://${text}`;
    return parseAddress(withProtocol);
  }
  const protocol = `${(scheme[1] ?? '').toLowerCase()}:`;
  if (!(NPH_RICH_TEXT_LINK_PROTOCOLS as readonly string[]).includes(protocol)) {
    return null;
  }
  return parseAddress(text);
}

function parseAddress(text: string): string | null {
  try {
    const url = new URL(text);
    if (!(NPH_RICH_TEXT_LINK_PROTOCOLS as readonly string[]).includes(url.protocol)) {
      return null;
    }
    if (url.protocol !== 'mailto:' && url.hostname === '') {
      return null;
    }
    return text;
  } catch {
    return null;
  }
}

/** Escapes text for an HTML text node. */
export function escapeText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Escapes text for a double-quoted attribute. */
export function escapeAttribute(text: string): string {
  return escapeText(text).replace(/"/g, '&quot;');
}

/**
 * Cleans HTML to the allowed marks. It parses in an inert document (no script runs, no image loads),
 * keeps the text of everything it drops except what is not text (script, style and the like), and keeps an
 * `a` only with an allowed address, as `a[href]` alone. Returns the clean markup.
 */
export function sanitizeHtml(html: string): string {
  const source = new DOMParser().parseFromString(`<body>${html ?? ''}</body>`, 'text/html').body;
  const out: string[] = [];
  walkChildren(source, out);
  return out.join('');
}

function walkChildren(parent: Node, out: string[]): void {
  for (const child of parent.childNodes) {
    walk(child, out);
  }
}

function walk(node: Node, out: string[]): void {
  if (node.nodeType === Node.TEXT_NODE) {
    out.push(escapeText(node.nodeValue ?? ''));
    return;
  }
  if (!(node instanceof Element)) {
    return;
  }
  const name = node.localName.toLowerCase();
  if (DROPPED.has(name)) {
    return;
  }
  const tag = ALIASES[name] ?? name;
  if (tag === 'br') {
    out.push('<br>');
    return;
  }
  if (tag === 'a') {
    const address = normalizeLinkAddress(node.getAttribute('href') ?? '');
    if (address === null) {
      walkChildren(node, out);
      return;
    }
    out.push(`<a href="${escapeAttribute(address)}">`);
    walkChildren(node, out);
    out.push('</a>');
    return;
  }
  if ((NPH_RICH_TEXT_ALLOWED_TAGS as readonly string[]).includes(tag)) {
    out.push(`<${tag}>`);
    walkChildren(node, out);
    out.push(`</${tag}>`);
    return;
  }
  if (PARAGRAPH_LIKE.has(name)) {
    /* A block that is not allowed keeps its text as a paragraph, unless it already holds blocks. */
    const holdsBlocks = [...node.children].some((child) => isBlock(child.localName.toLowerCase()));
    if (holdsBlocks) {
      walkChildren(node, out);
    } else {
      out.push('<p>');
      walkChildren(node, out);
      out.push('</p>');
    }
    return;
  }
  /* Anything else (span, font, table, img...) is unwrapped: its text stays, its markup goes. */
  walkChildren(node, out);
}

function isBlock(name: string): boolean {
  const tag = ALIASES[name] ?? name;
  return ['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'blockquote'].includes(tag) || PARAGRAPH_LIKE.has(name);
}

/** The text a clean value shows, with no markup. */
export function visibleText(html: string): string {
  return new DOMParser().parseFromString(`<body>${html ?? ''}</body>`, 'text/html').body.textContent ?? '';
}

/** Whether a value has no visible text: only empty blocks, line breaks or spaces. */
export function isEmptyValue(html: string): boolean {
  return visibleText(html).replace(/[\s\u200b]/g, '') === '';
}

/** The length of a text in graphemes, so an emoji or an accented letter counts as one. */
export function graphemeLength(text: string): number {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    let count = 0;
    for (const _ of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) {
      count += 1;
    }
    return count;
  }
  return [...text].length;
}
