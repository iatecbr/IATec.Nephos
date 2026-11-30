/**
 * Tests of the value module of `nph-rich-text-editor` (DSA-105): the clean HTML, the sanitizer and the link
 * address rule. They run without an editor: it is plain DOM and strings.
 */
import { describe, expect, it } from 'vitest';
import { graphemeLength, isEmptyValue, normalizeLinkAddress, sanitizeHtml, visibleText } from './nph-rich-text-editor.value';

describe('sanitizeHtml: only the allowed marks', () => {
  it('keeps the allowed marks as they are', () => {
    const html = '<h1>A</h1><h2>B</h2><h3>C</h3><p><strong>b</strong><em>i</em><u>u</u><s>s</s><br></p><ul><li>x</li></ul><ol><li>y</li></ol><blockquote>q</blockquote><p><a href="https://example.com/a">l</a></p>';
    expect(sanitizeHtml(html)).toBe(html);
  });

  it('maps the other names of a mark to the allowed one', () => {
    expect(sanitizeHtml('<p><b>a</b><i>b</i><strike>c</strike><del>d</del></p>')).toBe('<p><strong>a</strong><em>b</em><s>c</s><s>d</s></p>');
    expect(sanitizeHtml('<h4>a</h4><h6>b</h6>')).toBe('<h3>a</h3><h3>b</h3>');
  });

  it('drops script, style, image, table markup and inline style, and keeps the text', () => {
    const html = '<p style="color: red" class="x" onclick="steal()">a<script>alert(1)</script><style>p{}</style><img src="x" onerror="steal()"></p><table><tr><td>cell</td></tr></table><span style="font-family: x">b</span>';
    const clean = sanitizeHtml(html);
    expect(clean).toBe('<p>a</p><p>cell</p>b');
    expect(clean).not.toMatch(/script|style|onclick|onerror|img|table|class/i);
  });

  it('turns a div with text into a paragraph and unwraps a div that holds blocks', () => {
    expect(sanitizeHtml('<div>a</div><div><p>b</p></div>')).toBe('<p>a</p><p>b</p>');
  });

  it('keeps a link only with an allowed address, as a[href] alone', () => {
    expect(sanitizeHtml('<a href="https://a.com" target="_blank" rel="x" onclick="y">t</a>')).toBe('<a href="https://a.com">t</a>');
    expect(sanitizeHtml('<a href="javascript:alert(1)">t</a>')).toBe('t');
    expect(sanitizeHtml('<a href="data:text/html,x">t</a>')).toBe('t');
    expect(sanitizeHtml('<a>t</a>')).toBe('t');
    expect(sanitizeHtml('<a href="mailto:a@b.com">t</a>')).toBe('<a href="mailto:a@b.com">t</a>');
  });

  it('escapes text, so a typed < never becomes markup', () => {
    expect(sanitizeHtml('<p>1 &lt; 2 &amp; 3</p>')).toBe('<p>1 &lt; 2 &amp; 3</p>');
  });

  it('is empty for nothing', () => {
    expect(sanitizeHtml('')).toBe('');
  });
});

describe('normalizeLinkAddress: https, http and mailto', () => {
  it('keeps the three protocols', () => {
    expect(normalizeLinkAddress('https://example.com')).toBe('https://example.com');
    expect(normalizeLinkAddress('http://example.com/a?b=1#c')).toBe('http://example.com/a?b=1#c');
    expect(normalizeLinkAddress('mailto:a@b.com')).toBe('mailto:a@b.com');
  });

  it('gives an address with no protocol https://', () => {
    expect(normalizeLinkAddress('example.com')).toBe('https://example.com');
    expect(normalizeLinkAddress('example.com:8080/path')).toBe('https://example.com:8080/path');
    expect(normalizeLinkAddress('//example.com')).toBe('https://example.com');
  });

  it('refuses any other protocol and anything that is not an address', () => {
    for (const bad of ['javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,x', 'vbscript:x', 'file:///etc/passwd', 'ftp://a.com', '', '   ', 'a b', 'https://']) {
      expect(normalizeLinkAddress(bad), bad).toBeNull();
    }
  });
});

describe('the visible text', () => {
  it('has no markup, and an empty value is one with no visible text', () => {
    expect(visibleText('<p><strong>a</strong> b</p>')).toBe('a b');
    expect(isEmptyValue('')).toBe(true);
    expect(isEmptyValue('<p></p><p><br></p>')).toBe(true);
    expect(isEmptyValue('<p>   </p>')).toBe(true);
    expect(isEmptyValue('<p>a</p>')).toBe(false);
  });

  it('counts by grapheme', () => {
    expect(graphemeLength('abc')).toBe(3);
    expect(graphemeLength('e\u0301')).toBe(1);
    expect(graphemeLength('👩‍👩‍👧')).toBe(1);
  });
});
