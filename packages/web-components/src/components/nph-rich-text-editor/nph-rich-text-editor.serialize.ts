/**
 * From the Lexical state to the value of `nph-rich-text-editor` (DSA-105).
 *
 * It does not use `$generateHtmlFromNodes`: that one writes classes, styles and `b` with `strong` inside, and
 * the value is clean HTML with only the allowed marks (`nph-rich-text-editor.value.ts`). The walk writes
 * those marks and nothing else, whatever the editor state holds.
 *
 * It must run inside `editorState.read()` or `editor.read()`.
 */
import { $getRoot, $isElementNode, $isLineBreakNode, $isTextNode } from 'lexical';
import type { LexicalNode } from 'lexical';
import { $isHeadingNode, $isQuoteNode } from '@lexical/rich-text';
import { $isListItemNode, $isListNode } from '@lexical/list';
import { $isLinkNode } from '@lexical/link';

import { escapeAttribute, escapeText, isEmptyValue, normalizeLinkAddress } from './nph-rich-text-editor.value';

function children(node: LexicalNode): string {
  return $isElementNode(node) ? node.getChildren().map(block).join('') : '';
}

/** Text with its marks, always in the same order, so the same text gives the same markup. */
function text(node: LexicalNode): string {
  if (!$isTextNode(node)) {
    return '';
  }
  let out = escapeText(node.getTextContent());
  if (out === '') {
    return '';
  }
  if (node.hasFormat('strikethrough')) out = `<s>${out}</s>`;
  if (node.hasFormat('underline')) out = `<u>${out}</u>`;
  if (node.hasFormat('italic')) out = `<em>${out}</em>`;
  if (node.hasFormat('bold')) out = `<strong>${out}</strong>`;
  return out;
}

function block(node: LexicalNode): string {
  if ($isTextNode(node)) {
    return text(node);
  }
  if ($isLineBreakNode(node)) {
    return '<br>';
  }
  if ($isLinkNode(node)) {
    const address = normalizeLinkAddress(node.getURL());
    const inner = children(node);
    return address === null ? inner : `<a href="${escapeAttribute(address)}">${inner}</a>`;
  }
  if ($isHeadingNode(node)) {
    const level = Math.min(Number(node.getTag().slice(1)), 3);
    return `<h${level}>${children(node)}</h${level}>`;
  }
  if ($isQuoteNode(node)) {
    return `<blockquote>${children(node)}</blockquote>`;
  }
  if ($isListNode(node)) {
    const tag = node.getListType() === 'number' ? 'ol' : 'ul';
    return `<${tag}>${children(node)}</${tag}>`;
  }
  if ($isListItemNode(node)) {
    return `<li>${children(node)}</li>`;
  }
  if ($isElementNode(node)) {
    return `<p>${children(node)}</p>`;
  }
  return '';
}

/** The value of the editor now: `''` when there is no visible text, as an empty native field. */
export function $serializeRoot(): string {
  const html = $getRoot().getChildren().map(block).join('');
  return isEmptyValue(html) ? '' : html;
}
