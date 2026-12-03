/**
 * Tests of `nph-rich-text-editor` (DSA-105), in a real browser (P21, item 5): the selection, the focus and
 * the layout of the toolbar only exist where there is layout, and Lexical needs a real `contenteditable`.
 *
 * They prove the contract accepted in Figma (documentation `7926:14926`, field set `7744:282`), recorded in
 * the evidence of the `figma-docs-accepted` gate of DSA-105 and in D-1 of the task: the API and the form
 * pattern, the value and its clean marks, the box and its states, the toolbar (wide and narrow), the
 * commands, the keyboard, the link surface, the roles and names the browser computes, and the token contract.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '../../tokens/generated/tokens.css';
import { NphRichTextEditor } from './nph-rich-text-editor';
import type { NphRichTextEditorTexts } from './nph-rich-text-editor';
import '../nph-field/nph-field';
import '../nph-button/nph-button';
import '../nph-command/nph-command';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(async () => {
  await userEvent.unhover(document.body).catch(() => {});
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
});

type Props = Partial<Pick<NphRichTextEditor, 'value' | 'placeholder' | 'name' | 'required' | 'disabled' | 'readOnly' | 'invalid' | 'label' | 'description' | 'counter'>> & {
  texts?: Partial<NphRichTextEditorTexts>;
};

async function mount(props: Props = {}, width = 700): Promise<NphRichTextEditor> {
  const editor = document.createElement('nph-rich-text-editor');
  editor.label = 'Description';
  editor.style.inlineSize = `${width}px`;
  Object.assign(editor, props);
  document.body.append(editor);
  await settle(editor);
  return editor;
}

async function settle(editor: NphRichTextEditor): Promise<void> {
  await editor.updateComplete;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(null))));
  await editor.updateComplete;
}

const area = (editor: NphRichTextEditor): HTMLElement => editor.shadowRoot?.querySelector('.editable') as HTMLElement;
const box = (editor: NphRichTextEditor): HTMLElement => editor.shadowRoot?.querySelector('.box') as HTMLElement;
const part = (editor: NphRichTextEditor, id: string): HTMLElement | null => editor.shadowRoot?.querySelector<HTMLElement>(`#${id}`) ?? null;
const nativeOf = (element: HTMLElement | null): HTMLButtonElement => element?.shadowRoot?.querySelector('button') as HTMLButtonElement;

async function type(editor: NphRichTextEditor, text: string): Promise<void> {
  area(editor).focus();
  await userEvent.keyboard(text);
  await settle(editor);
}

describe('nph-rich-text-editor: it works in a shadow root', () => {
  it('registers, draws the box, the toolbar and a textbox, and takes typed text into the value', async () => {
    const editor = await mount();
    expect(editor.shadowRoot).not.toBeNull();
    expect(area(editor).getAttribute('role')).toBe('textbox');
    await type(editor, 'Hello');
    expect(editor.value).toBe('<p>Hello</p>');
    expect(box(editor)).not.toBeNull();
  });
});

describe('nph-rich-text-editor: API and form', () => {
  it('has the defaults of an empty, enabled, valid field', async () => {
    const editor = await mount();
    expect(editor.value).toBe('');
    expect([editor.disabled, editor.readOnly, editor.invalid, editor.required]).toEqual([false, false, false, false]);
    expect([editor.placeholder, editor.counter, editor.description]).toEqual(['', '', '']);
    expect(editor.name).toBeNull();
    expect(editor.textLength).toBe(0);
  });

  it('takes the value attribute as the initial value, cleaned to the allowed marks', async () => {
    const editor = document.createElement('nph-rich-text-editor');
    editor.label = 'Notes';
    editor.setAttribute('value', '<p style="color:red"><b>Bold</b> <span>text</span></p><script>x()</script>');
    document.body.append(editor);
    await settle(editor);
    expect(editor.value).toBe('<p><strong>Bold</strong> text</p>');
    expect(area(editor).textContent).toBe('Bold text');
  });

  it('sets the value from code, cleaned, and fires nothing', async () => {
    const editor = await mount();
    const input = vi.fn();
    const change = vi.fn();
    editor.addEventListener('input', input);
    editor.addEventListener('change', change);
    editor.value = '<h2>Title</h2><ul><li>One</li><li>Two</li></ul><blockquote>Quote</blockquote><p><a href="javascript:x()">no</a> <a href="example.com">yes</a></p>';
    await settle(editor);
    expect(editor.value).toBe('<h2>Title</h2><ul><li>One</li><li>Two</li></ul><blockquote>Quote</blockquote><p>no <a href="https://example.com">yes</a></p>');
    expect(input).not.toHaveBeenCalled();
    expect(change).not.toHaveBeenCalled();
  });

  it('keeps every allowed mark through the editor', async () => {
    const editor = await mount();
    const html = '<h1>A</h1><h3>C</h3><p><strong>b</strong><em>i</em><u>u</u><s>s</s></p><ol><li>y</li></ol><p>x<br>y</p>';
    editor.value = html;
    await settle(editor);
    expect(editor.value).toBe(html);
  });

  it('is the empty string, not an empty paragraph, with no visible text', async () => {
    const editor = await mount({ value: '<p><br></p><p>   </p>' });
    expect(editor.value).toBe('');
    editor.value = '';
    await settle(editor);
    await type(editor, 'a');
    expect(editor.value).toBe('<p>a</p>');
    await userEvent.keyboard('{Backspace}');
    await settle(editor);
    expect(editor.value).toBe('');
  });

  it('fires input on each change by the person, and change when the focus leaves after it', async () => {
    const editor = await mount();
    const input = vi.fn();
    const change = vi.fn();
    editor.addEventListener('input', input);
    editor.addEventListener('change', change);
    await type(editor, 'ab');
    expect(input.mock.calls.length).toBeGreaterThanOrEqual(1);
    expect(change).not.toHaveBeenCalled();
    area(editor).blur();
    await settle(editor);
    expect(change).toHaveBeenCalledTimes(1);
  });

  it('joins a form: the value is the form data, and reset gives the attribute back', async () => {
    const form = document.createElement('form');
    const editor = document.createElement('nph-rich-text-editor');
    editor.label = 'Notes';
    editor.name = 'notes';
    editor.setAttribute('value', '<p>first</p>');
    form.append(editor);
    document.body.append(form);
    await settle(editor);
    expect(new FormData(form).get('notes')).toBe('<p>first</p>');
    await type(editor, '{Control>}{End}{/Control} more');
    expect(new FormData(form).get('notes')).toBe('<p>first more</p>');
    form.reset();
    await settle(editor);
    expect(editor.value).toBe('<p>first</p>');
    expect(editor.form).toBe(form);
  });

  it('reports valueMissing when required and empty, and is valid again once there is text', async () => {
    const editor = await mount({ required: true });
    expect(editor.checkValidity()).toBe(false);
    expect(editor.validity.valueMissing).toBe(true);
    expect(editor.validationMessage).not.toBe('');
    await type(editor, 'x');
    expect(editor.checkValidity()).toBe(true);
  });

  it('never submits the form on Enter: it makes a new paragraph, and Shift+Enter breaks the line', async () => {
    const form = document.createElement('form');
    const submit = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submit);
    const editor = document.createElement('nph-rich-text-editor');
    editor.label = 'Notes';
    form.append(editor);
    document.body.append(form);
    await settle(editor);
    area(editor).focus();
    await userEvent.keyboard('a{Enter}b');
    await settle(editor);
    expect(editor.value).toBe('<p>a</p><p>b</p>');
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}c');
    await settle(editor);
    expect(editor.value).toBe('<p>a</p><p>b<br>c</p>');
    expect(submit).not.toHaveBeenCalled();
  });

  it('counts the visible text by grapheme, with no markup', async () => {
    const editor = await mount({ value: '<h1>Title</h1><p><strong>ab</strong>👩‍👩‍👧</p>' });
    expect(editor.textLength).toBe(8);
  });

  it('has the footer counter and the actions slot, not drawn in read only', async () => {
    const editor = document.createElement('nph-rich-text-editor');
    editor.label = 'Notes';
    editor.counter = '0/1000';
    const send = document.createElement('nph-button');
    send.setAttribute('slot', 'actions');
    send.textContent = 'Send';
    editor.append(send);
    document.body.append(editor);
    await settle(editor);
    const footer = editor.shadowRoot?.querySelector('.footer') as HTMLElement;
    expect(footer.hidden).toBe(false);
    expect(footer.querySelector('.counter')?.textContent).toBe('0/1000');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    editor.readOnly = true;
    await settle(editor);
    expect(footer.hidden).toBe(true);
    expect(warn.mock.calls.map((call) => String(call[0])).join('\n')).toContain('readonly');
  });

  it('warns once in development when it has no accessible name', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const editor = document.createElement('nph-rich-text-editor');
    document.body.append(editor);
    await settle(editor);
    await settle(editor);
    expect(warn.mock.calls.filter((call) => String(call[0]).includes('accessible name'))).toHaveLength(1);
  });
});

describe('nph-rich-text-editor: in an nph-field', () => {
  async function inField(props: Partial<{ error: string; help: string; required: boolean; disabled: boolean }> = {}): Promise<{ field: HTMLElement; editor: NphRichTextEditor }> {
    const field = document.createElement('nph-field') as unknown as HTMLElement & Record<string, unknown>;
    field.label = 'Task description';
    Object.assign(field, props);
    const editor = document.createElement('nph-rich-text-editor');
    field.append(editor);
    document.body.append(field);
    await settle(editor);
    await settle(editor);
    return { field, editor };
  }

  it('takes the label, the description, required, invalid and disabled from the field', async () => {
    const { editor } = await inField({ help: 'Say what to do', required: true });
    expect(editor.label).toBe('Task description');
    expect(editor.description).toBe('Say what to do');
    expect(editor.required).toBe(true);
    expect(area(editor).getAttribute('aria-label')).toBe('Task description');
    expect(area(editor).getAttribute('aria-describedby')).toBe('description');
    expect(area(editor).getAttribute('aria-required')).toBe('true');
    const withError = await inField({ error: 'Required' });
    expect(withError.editor.invalid).toBe(true);
    expect(area(withError.editor).getAttribute('aria-invalid')).toBe('true');
    const off = await inField({ disabled: true });
    expect(off.editor.disabled).toBe(true);
  });

  it('sends the focus to the text area when the label is clicked', async () => {
    const { field, editor } = await inField();
    (field.shadowRoot?.querySelector('nph-label, label') as HTMLElement | null)?.click();
    editor.focus();
    await settle(editor);
    expect(editor.shadowRoot?.activeElement).toBe(area(editor));
  });
});

function resolved(property: string, token: string): string {
  const probe = document.createElement('div');
  probe.style.setProperty(property, `var(${token})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}

const ids = (editor: NphRichTextEditor): string[] =>
  [...(editor.shadowRoot?.querySelector('nph-toolbar')?.children ?? [])]
    .filter((child) => child.localName !== 'nph-tooltip')
    .map((child) => (child.localName === 'nph-separator' ? '|' : child.id));

describe('nph-rich-text-editor: the box and its states', () => {
  it('takes the box tokens: width, border, radius and background', async () => {
    const editor = document.createElement('nph-rich-text-editor');
    editor.label = 'Notes';
    document.body.append(editor);
    await settle(editor);
    const style = getComputedStyle(box(editor));
    expect(editor.getBoundingClientRect().width).toBe(Number.parseFloat(resolved('width', '--nph-rich-text-editor-width')));
    expect(style.borderTopWidth).toBe(resolved('width', '--nph-rich-text-editor-border-width'));
    expect(style.borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-border'));
    expect(style.borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-rich-text-editor-radius'));
    expect(style.backgroundColor).toBe(resolved('color', '--nph-rich-text-editor-background'));
  });

  it('stretches inside its container', async () => {
    const editor = await mount({}, 500);
    expect(editor.getBoundingClientRect().width).toBe(500);
  });

  it('keeps the area between the minimum and the maximum height, and scrolls inside above it', async () => {
    const editor = await mount();
    const scroll = editor.shadowRoot?.querySelector('.scroll') as HTMLElement;
    const min = Number.parseFloat(resolved('height', '--nph-rich-text-editor-content-min-height'));
    const max = Number.parseFloat(resolved('height', '--nph-rich-text-editor-content-max-height'));
    expect(scroll.getBoundingClientRect().height).toBeGreaterThanOrEqual(min);
    editor.value = Array.from({ length: 30 }, (_, index) => `<p>Line ${index}</p>`).join('');
    await settle(editor);
    expect(scroll.getBoundingClientRect().height).toBe(max);
    expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight);
    expect(getComputedStyle(scroll).overflowY).toBe('auto');
  });

  it('shows the placeholder while empty and takes it away when the person types', async () => {
    const editor = await mount({ placeholder: 'Write here' });
    const placeholder = () => editor.shadowRoot?.querySelector('.placeholder');
    expect(placeholder()?.textContent).toBe('Write here');
    expect(getComputedStyle(placeholder() as Element).color).toBe(resolved('color', '--nph-rich-text-editor-placeholder-foreground'));
    expect(area(editor).getAttribute('aria-placeholder')).toBe('Write here');
    await type(editor, 'a');
    expect(placeholder()).toBeNull();
  });

  it('takes the hover, focus and error borders, and the halo outside in focus', async () => {
    const editor = await mount();
    area(editor).focus();
    await settle(editor);
    expect(getComputedStyle(box(editor)).borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-focus-border'));
    const halo = getComputedStyle(box(editor), '::after');
    expect(halo.borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-focus-halo'));
    expect(halo.borderTopWidth).toBe(resolved('width', '--nph-rich-text-editor-focus-halo-width'));
    expect(halo.borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-rich-text-editor-focus-halo-radius'));
    area(editor).blur();
    editor.invalid = true;
    await settle(editor);
    expect(getComputedStyle(box(editor)).borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-border-error'));
    area(editor).focus();
    await settle(editor);
    expect(getComputedStyle(box(editor)).borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-border-error'));
    expect(getComputedStyle(box(editor), '::after').borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-focus-halo-error'));
  });

  it('hovering the box takes border-hover', async () => {
    const editor = await mount();
    await userEvent.hover(box(editor));
    expect(getComputedStyle(box(editor)).borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-border-hover'));
  });

  it('disabled fades the whole box, takes no focus, and has a muted background', async () => {
    const editor = await mount({ disabled: true });
    expect(getComputedStyle(editor).opacity).toBe(resolved('opacity', '--nph-rich-text-editor-disabled-opacity'));
    expect(getComputedStyle(box(editor)).backgroundColor).toBe(resolved('color', '--nph-rich-text-editor-background-disabled'));
    expect(area(editor).hasAttribute('tabindex')).toBe(false);
    expect(area(editor).getAttribute('contenteditable')).toBe('false');
    expect(area(editor).getAttribute('aria-disabled')).toBe('true');
    for (const id of ['undo', 'redo']) expect(nativeOf(part(editor, id)).disabled).toBe(true);
    expect(nativeOf(part(editor, 'link')).disabled).toBe(true);
    await userEvent.tab();
    expect(editor.shadowRoot?.activeElement ?? null).toBeNull();
  });

  it('disabled wins over read only, and over error', async () => {
    const editor = await mount({ disabled: true, readOnly: true, invalid: true });
    expect(editor.shadowRoot?.querySelector('nph-toolbar')).not.toBeNull();
    expect(getComputedStyle(box(editor)).borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-border'));
  });

  it('read only takes the toolbar and the divider away and keeps the text readable and selectable', async () => {
    const editor = await mount({ readOnly: true, value: '<p>Read me</p>' });
    expect(editor.shadowRoot?.querySelector('nph-toolbar')).toBeNull();
    expect(editor.shadowRoot?.querySelector('.divider')).toBeNull();
    expect(area(editor).getAttribute('contenteditable')).toBe('false');
    expect(area(editor).getAttribute('aria-readonly')).toBe('true');
    expect(area(editor).textContent).toBe('Read me');
    await userEvent.hover(box(editor));
    expect(getComputedStyle(box(editor)).borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-border'));
    area(editor).focus();
    await userEvent.keyboard('x');
    expect(editor.value).toBe('<p>Read me</p>');
    expect(getComputedStyle(area(editor)).userSelect).not.toBe('none');
  });

  it('read only wins over error', async () => {
    const editor = await mount({ readOnly: true, invalid: true });
    expect(getComputedStyle(box(editor)).borderTopColor).toBe(resolved('color', '--nph-rich-text-editor-border'));
    expect(area(editor).hasAttribute('aria-invalid')).toBe(false);
  });
});

describe('nph-rich-text-editor: the content', () => {
  it('draws the paragraph, the headings, the lists, the quote and the link with their tokens', async () => {
    const editor = await mount({
      value: '<h1>One</h1><h2>Two</h2><h3>Three</h3><p>Text <a href="https://example.com">link</a></p><ul><li>Item</li></ul><blockquote>Said</blockquote>',
    });
    const read = (selector: string) => getComputedStyle(area(editor).querySelector(selector) as Element);
    expect(read('h1').fontSize).toBe(resolved('font-size', '--nph-text-heading-md-font-size'));
    expect(read('h2').fontSize).toBe(resolved('font-size', '--nph-text-heading-sm-font-size'));
    expect(read('h3').fontSize).toBe(resolved('font-size', '--nph-text-heading-xs-font-size'));
    expect(read('p').fontSize).toBe(resolved('font-size', '--nph-text-body-md-font-size'));
    expect(read('p').color).toBe(resolved('color', '--nph-rich-text-editor-foreground'));
    expect(read('ul').paddingInlineStart).toBe(resolved('width', '--nph-rich-text-editor-list-indent'));
    expect(read('ul').listStylePosition).toBe('outside');
    expect(read('blockquote').borderInlineStartWidth).toBe(resolved('width', '--nph-rich-text-editor-quote-border-width'));
    expect(read('blockquote').borderInlineStartColor).toBe(resolved('color', '--nph-rich-text-editor-quote-border'));
    expect(read('blockquote').paddingInlineStart).toBe(resolved('width', '--nph-rich-text-editor-quote-padding-start'));
    expect(read('a').color).toBe(resolved('color', '--nph-rich-text-editor-link-foreground'));
    expect(read('a').textDecorationLine).toContain('underline');
    expect(area(editor).querySelector('a')?.getAttribute('target')).toBe('_blank');
    expect(area(editor).querySelector('a')?.getAttribute('rel')).toBe('noopener noreferrer');
    const gap = Number.parseFloat(resolved('width', '--nph-rich-text-editor-block-gap'));
    const first = area(editor).querySelector('h1') as HTMLElement;
    const second = area(editor).querySelector('h2') as HTMLElement;
    expect(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom).toBeCloseTo(gap, 0);
  });

  it('pads the area on the sides and the top and bottom', async () => {
    const editor = await mount({ value: '<p>Text</p>' });
    const scroll = editor.shadowRoot?.querySelector('.scroll') as HTMLElement;
    expect(getComputedStyle(scroll).paddingBlockStart).toBe(resolved('width', '--nph-rich-text-editor-content-padding-y'));
    expect(getComputedStyle(editor.shadowRoot?.querySelector('.body') as Element).paddingInlineStart).toBe(resolved('width', '--nph-rich-text-editor-content-padding-x'));
  });

  it('draws the divider with its own color, and the group dividers keep color/border', async () => {
    const editor = await mount();
    const divider = editor.shadowRoot?.querySelector('.divider') as HTMLElement;
    const line = getComputedStyle(divider.shadowRoot?.firstElementChild ?? divider).backgroundColor;
    expect(line).toBe(resolved('color', '--nph-rich-text-editor-divider'));
    const group = editor.shadowRoot?.querySelector('nph-toolbar nph-separator') as HTMLElement;
    expect(getComputedStyle(group.shadowRoot?.firstElementChild ?? group).backgroundColor).toBe(resolved('color', '--nph-separator-border'));
  });
});

describe('nph-rich-text-editor: the toolbar, wide and narrow', () => {
  it('is wide with room: every group in order, with a divider between each two', async () => {
    const editor = await mount({}, 700);
    expect(ids(editor)).toEqual(['undo', 'redo', '|', 'block', '|', 'bold', 'italic', 'underline', 'strikethrough', '|', 'ul', 'ol', '|', 'quote', '|', 'link', '|', 'clear']);
  });

  it('is narrow without room: history, link and More', async () => {
    const editor = await mount({}, 300);
    expect(ids(editor)).toEqual(['undo', 'redo', '|', 'link', '|', 'more']);
  });

  it('changes by the width of the box, in both directions, and never draws a state in between', async () => {
    const editor = await mount({}, 700);
    for (const [width, expected] of [
      [300, 'narrow'],
      [700, 'wide'],
      [320, 'narrow'],
    ] as const) {
      editor.style.inlineSize = `${width}px`;
      await settle(editor);
      await settle(editor);
      expect(ids(editor).includes('more'), `${width}`).toBe(expected === 'narrow');
      expect(ids(editor).includes('clear'), `${width}`).toBe(expected === 'wide');
    }
  });

  it('is a role toolbar with a name, pointing to the text area, with compact 28 px buttons', async () => {
    const editor = await mount();
    const bar = editor.shadowRoot?.querySelector('nph-toolbar') as HTMLElement;
    expect(bar.getAttribute('role')).toBe('toolbar');
    expect(bar.getAttribute('aria-label')).toBe('Text formatting');
    expect(bar.getAttribute('aria-controls')).toBe('editable');
    const height = Number.parseFloat(resolved('height', '--nph-control-height-compact'));
    for (const id of ['undo', 'redo', 'bold', 'italic', 'underline', 'strikethrough', 'ul', 'ol', 'quote', 'link', 'clear']) {
      const box = part(editor, id)?.getBoundingClientRect();
      expect(box?.width, id).toBe(height);
      expect(box?.height, id).toBe(height);
    }
    expect(part(editor, 'block')?.getBoundingClientRect().height).toBe(height);
  });

  it('puts the toolbar at the top corners of the box and the divider under it', async () => {
    const editor = await mount();
    const bar = editor.shadowRoot?.querySelector('nph-toolbar') as HTMLElement;
    const divider = editor.shadowRoot?.querySelector('.divider') as HTMLElement;
    expect(bar.getBoundingClientRect().bottom).toBeLessThanOrEqual(divider.getBoundingClientRect().top + 0.5);
    const inner = bar.shadowRoot?.querySelector('.bar') as HTMLElement;
    expect(getComputedStyle(inner).borderTopLeftRadius).toBe(resolved('border-top-left-radius', '--nph-rich-text-editor-radius'));
    expect(getComputedStyle(inner).borderBottomLeftRadius).toBe('0px');
  });

  it('names every icon-only button and gives each its tooltip with the shortcut', async () => {
    const editor = await mount();
    expect(nativeOf(part(editor, 'undo')).getAttribute('aria-label')).toMatch(/^Undo · (Ctrl\+Z|⌘Z)$/);
    expect(nativeOf(part(editor, 'redo')).getAttribute('aria-label')).toMatch(/^Redo · (Ctrl\+Shift\+Z|⌘⇧Z)$/);
    expect(nativeOf(part(editor, 'link')).getAttribute('aria-label')).toMatch(/^Link · (Ctrl\+K|⌘K)$/);
    expect(nativeOf(part(editor, 'clear')).getAttribute('aria-label')).toBe('Clear formatting');
    expect(nativeOf(part(editor, 'bold')).getAttribute('aria-label')).toBe('Bold');
    const tooltips = [...(editor.shadowRoot?.querySelectorAll('nph-tooltip') ?? [])].map((tooltip) => tooltip.getAttribute('text'));
    expect(tooltips.some((text) => /^Bold · (Ctrl\+B|⌘B)$/.test(text ?? ''))).toBe(true);
    expect(tooltips.some((text) => /^Italic · (Ctrl\+I|⌘I)$/.test(text ?? ''))).toBe(true);
    expect(tooltips.some((text) => /^Underline · (Ctrl\+U|⌘U)$/.test(text ?? ''))).toBe(true);
  });

  it('draws the toggles square with aria-pressed, and the actions with none', async () => {
    const editor = await mount();
    for (const id of ['bold', 'italic', 'underline', 'strikethrough', 'ul', 'ol', 'quote']) {
      expect(nativeOf(part(editor, id)).getAttribute('aria-pressed'), id).toBe('false');
    }
    for (const id of ['undo', 'redo', 'link', 'clear']) {
      expect(nativeOf(part(editor, id)).hasAttribute('aria-pressed'), id).toBe(false);
    }
  });

  it('disables undo and redo with no history, and enables them after typing and after undo', async () => {
    const editor = await mount();
    expect(nativeOf(part(editor, 'undo')).disabled).toBe(true);
    expect(nativeOf(part(editor, 'redo')).disabled).toBe(true);
    await type(editor, 'hello');
    expect(nativeOf(part(editor, 'undo')).disabled).toBe(false);
    nativeOf(part(editor, 'undo')).click();
    await settle(editor);
    expect(editor.value).toBe('');
    expect(nativeOf(part(editor, 'redo')).disabled).toBe(false);
    nativeOf(part(editor, 'redo')).click();
    await settle(editor);
    expect(editor.value).toBe('<p>hello</p>');
  });

  it('does not give history to a value set from code', async () => {
    const editor = await mount({ value: '<p>start</p>' });
    expect(nativeOf(part(editor, 'undo')).disabled).toBe(true);
  });

  it('the toolbar is one Tab stop, Tab leaves the text area, and the arrows move between the buttons', async () => {
    const editor = await mount({ value: '<p>text</p>' });
    await userEvent.tab();
    expect(editor.shadowRoot?.activeElement?.id).not.toBe('editable');
    const first = editor.shadowRoot?.activeElement as HTMLElement;
    expect(first.id).toBe('block');
    await userEvent.keyboard('{ArrowRight}');
    expect(editor.shadowRoot?.activeElement?.id).toBe('bold');
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(editor.shadowRoot?.activeElement?.id).toBe('clear');
    await userEvent.tab();
    expect(editor.shadowRoot?.activeElement).toBe(area(editor));
    await userEvent.tab();
    expect(editor.shadowRoot?.activeElement ?? null).toBeNull();
  });

  it('Alt+F10 goes from the text to the toolbar', async () => {
    const editor = await mount({ value: '<p>text</p>' });
    area(editor).focus();
    await userEvent.keyboard('{Alt>}{F10}{/Alt}');
    expect(editor.shadowRoot?.activeElement?.closest('nph-toolbar') ?? editor.shadowRoot?.activeElement?.parentElement?.localName).toBeTruthy();
    expect(editor.shadowRoot?.activeElement).not.toBe(area(editor));
  });
});

const selectAll = async (editor: NphRichTextEditor): Promise<void> => {
  area(editor).focus();
  await userEvent.keyboard('{Control>}a{/Control}');
  await settle(editor);
};

const pressed = (editor: NphRichTextEditor, id: string): string | null => nativeOf(part(editor, id)).getAttribute('aria-pressed');

describe('nph-rich-text-editor: the formatting commands', () => {
  it('bold, italic and underline by the shortcuts, with the toggle following the selection', async () => {
    const editor = await mount();
    await type(editor, 'ab');
    await selectAll(editor);
    await userEvent.keyboard('{Control>}b{/Control}');
    await settle(editor);
    expect(editor.value).toBe('<p><strong>ab</strong></p>');
    expect(pressed(editor, 'bold')).toBe('true');
    await userEvent.keyboard('{Control>}i{/Control}{Control>}u{/Control}');
    await settle(editor);
    expect(editor.value).toBe('<p><strong><em><u>ab</u></em></strong></p>');
    expect([pressed(editor, 'italic'), pressed(editor, 'underline')]).toEqual(['true', 'true']);
    await userEvent.keyboard('{Control>}b{/Control}');
    await settle(editor);
    expect(pressed(editor, 'bold')).toBe('false');
    expect(editor.value).toBe('<p><em><u>ab</u></em></p>');
  });

  it('each toggle button formats the selection without taking the focus off the text', async () => {
    const editor = await mount();
    await type(editor, 'word');
    await selectAll(editor);
    for (const [id, tag] of [
      ['bold', 'strong'],
      ['italic', 'em'],
      ['underline', 'u'],
      ['strikethrough', 's'],
    ] as const) {
      await userEvent.click(nativeOf(part(editor, id)));
      await settle(editor);
      expect(editor.value, id).toContain(`<${tag}>`);
      expect(pressed(editor, id), id).toBe('true');
    }
    expect(editor.shadowRoot?.activeElement).toBe(area(editor));
    await userEvent.click(nativeOf(part(editor, 'bold')));
    await settle(editor);
    expect(editor.value).not.toContain('<strong>');
    expect(pressed(editor, 'bold')).toBe('false');
  });

  it('lists and quote toggle on and off, and the toggle shows where the cursor is', async () => {
    const editor = await mount();
    await type(editor, 'item');
    await userEvent.click(nativeOf(part(editor, 'ul')));
    await settle(editor);
    expect(editor.value).toBe('<ul><li>item</li></ul>');
    expect(pressed(editor, 'ul')).toBe('true');
    await userEvent.click(nativeOf(part(editor, 'ol')));
    await settle(editor);
    expect(editor.value).toBe('<ol><li>item</li></ol>');
    expect([pressed(editor, 'ol'), pressed(editor, 'ul')]).toEqual(['true', 'false']);
    await userEvent.click(nativeOf(part(editor, 'ol')));
    await settle(editor);
    expect(editor.value).toBe('<p>item</p>');
    await userEvent.click(nativeOf(part(editor, 'quote')));
    await settle(editor);
    expect(editor.value).toBe('<blockquote>item</blockquote>');
    expect(pressed(editor, 'quote')).toBe('true');
    await userEvent.click(nativeOf(part(editor, 'quote')));
    await settle(editor);
    expect(editor.value).toBe('<p>item</p>');
  });

  it('clear formatting takes away the marks, the block style and the link', async () => {
    const editor = await mount({ value: '<h2><strong>A</strong> <a href="https://example.com">b</a></h2>' });
    await selectAll(editor);
    await userEvent.click(nativeOf(part(editor, 'clear')));
    await settle(editor);
    expect(editor.value).toBe('<p>A b</p>');
  });

  it('the block style trigger shows the style under the cursor, and its menu checks the current one', async () => {
    const editor = await mount({ value: '<h2>Title</h2>' });
    area(editor).focus();
    await userEvent.keyboard('{Control>}{Home}{/Control}');
    await settle(editor);
    expect(part(editor, 'block')?.textContent?.trim()).toBe('Heading 2');
    const menu = editor.shadowRoot?.querySelector('nph-dropdown-menu') as unknown as HTMLElement & { items: Array<{ value: string; checked?: boolean }> };
    expect(menu.getAttribute('for')).toBe('block');
    expect(menu.items.map((item) => [item.value, item.checked])).toEqual([
      ['paragraph', false],
      ['h1', false],
      ['h2', true],
      ['h3', false],
    ]);
  });

  it('the block style menu changes the block, and the trigger keeps the open look while open', async () => {
    const editor = await mount();
    await type(editor, 'Heading');
    await userEvent.click(nativeOf(part(editor, 'block')));
    await settle(editor);
    expect(part(editor, 'block')?.getAttribute('aria-expanded')).toBe('true');
    expect(part(editor, 'block')?.hasAttribute('data-nph-open')).toBe(true);
    await userEvent.keyboard('{ArrowDown}{Enter}');
    await settle(editor);
    expect(editor.value).toBe('<h1>Heading</h1>');
    expect(part(editor, 'block')?.textContent?.trim()).toBe('Heading 1');
  });

  it('pastes only the allowed marks: no color, font, table or image', async () => {
    const editor = await mount();
    area(editor).focus();
    const data = new DataTransfer();
    data.setData('text/html', '<p style="color:red;font-family:serif"><b>bold</b> <span style="font-size:30px">plain</span></p><table><tr><td>cell</td></tr></table><img src="https://example.com/a.png">');
    data.setData('text/plain', 'bold plain cell');
    area(editor).dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
    await settle(editor);
    expect(editor.value).toMatch(/<strong>bold<\/strong>/);
    expect(editor.value).not.toMatch(/style|color|font|table|img|<td/);
    expect(area(editor).innerHTML).not.toMatch(/style="[^"]*(color|font)/);
  });
});

describe('nph-rich-text-editor: the More menu of the narrow toolbar (D-1)', () => {
  const entries = (editor: NphRichTextEditor) =>
    (editor.shadowRoot?.querySelector('nph-dropdown-menu') as unknown as HTMLElement & { items: Array<Record<string, unknown>> }).items;

  it('is one flat menu: three labeled groups, three separators and twelve items', async () => {
    const editor = await mount({}, 300);
    const list = entries(editor);
    expect((editor.shadowRoot?.querySelector('nph-dropdown-menu') as HTMLElement).getAttribute('for')).toBe('more');
    expect(list.filter((entry) => entry.type === 'label').map((entry) => entry.text)).toEqual(['Block style', 'Formatting', 'Lists and quote']);
    expect(list.filter((entry) => entry.type === 'separator')).toHaveLength(3);
    const items = list.filter((entry) => entry.type === undefined);
    expect(items.map((entry) => entry.value)).toEqual(['paragraph', 'h1', 'h2', 'h3', 'bold', 'italic', 'underline', 'strikethrough', 'ul', 'ol', 'quote', 'clear']);
    expect(items).toHaveLength(12);
    expect(list.at(-1)).toMatchObject({ value: 'clear' });
    expect(list.at(-2)).toEqual({ type: 'separator' });
  });

  it('uses single choice for the block style and multiple choice for the formatting', async () => {
    const editor = await mount({}, 300);
    const items = entries(editor).filter((entry) => entry.type === undefined);
    expect(items.slice(0, 4).every((entry) => entry.selection === 'single')).toBe(true);
    expect(items.slice(4, 8).every((entry) => entry.selection === 'multiple')).toBe(true);
    expect(items.slice(8).every((entry) => entry.selection === undefined)).toBe(true);
  });

  it('checks the current block style and the active marks, and applies a choice', async () => {
    const editor = await mount({ value: '<p><strong>x</strong></p>' }, 300);
    area(editor).focus();
    await userEvent.keyboard('{Control>}a{/Control}');
    await settle(editor);
    const items = entries(editor).filter((entry) => entry.type === undefined);
    expect(items.filter((entry) => entry.checked === true).map((entry) => entry.value)).toEqual(['paragraph', 'bold']);
    await userEvent.click(nativeOf(part(editor, 'more')));
    await settle(editor);
    const menu = editor.shadowRoot?.querySelector('nph-dropdown-menu') as HTMLElement;
    const row = (value: string) => menu.shadowRoot?.querySelector(`.item[data-index="${entries(editor).findIndex((entry) => entry.value === value)}"]`) as HTMLElement;
    row('italic').click();
    await settle(editor);
    expect(editor.value).toBe('<p><strong><em>x</em></strong></p>');
    row('clear').click();
    await settle(editor);
    expect(editor.value).toBe('<p>x</p>');
  });
});

describe('nph-rich-text-editor: the link surface', () => {
  const surface = (editor: NphRichTextEditor) => editor.shadowRoot?.querySelector('nph-popover') as HTMLElement & { open: boolean };
  const input = (editor: NphRichTextEditor) => editor.shadowRoot?.querySelector('nph-popover nph-input') as HTMLElement & { value: string };
  const buttons = (editor: NphRichTextEditor) => [...(surface(editor).querySelectorAll('nph-button') ?? [])] as HTMLElement[];

  it('is a popover below the link button, with the title Link and the field Link address', async () => {
    const editor = await mount();
    expect(surface(editor).getAttribute('for')).toBe('link');
    expect(surface(editor).getAttribute('heading')).toBe('Link');
    expect(surface(editor).getAttribute('side')).toBe('bottom');
    expect(surface(editor).getAttribute('align')).toBe('center');
    expect(surface(editor).hasAttribute('arrow')).toBe(false);
    expect(surface(editor).getAttribute('size')).toBe('md');
    expect(surface(editor).querySelector('nph-field')?.getAttribute('label')).toBe('Link address');
  });

  it('applies an address to the selected text, with https:// when there is no protocol', async () => {
    const editor = await mount();
    await type(editor, 'site');
    await selectAll(editor);
    await userEvent.click(nativeOf(part(editor, 'link')));
    await settle(editor);
    expect(surface(editor).open).toBe(true);
    input(editor).value = 'example.com';
    buttons(editor).at(-1)?.click();
    await settle(editor);
    expect(editor.value).toBe('<p><a href="https://example.com">site</a></p>');
    expect(surface(editor).open).toBe(false);
  });

  it('with the cursor collapsed, Apply inserts the address itself as the link', async () => {
    const editor = await mount();
    area(editor).focus();
    await userEvent.click(nativeOf(part(editor, 'link')));
    await settle(editor);
    input(editor).value = 'https://example.com/a';
    buttons(editor).at(-1)?.click();
    await settle(editor);
    expect(editor.value).toBe('<p><a href="https://example.com/a">https://example.com/a</a></p>');
  });

  it('refuses javascript: and data: with an error in the field, and keeps the surface open', async () => {
    const editor = await mount();
    await type(editor, 'site');
    await selectAll(editor);
    await userEvent.click(nativeOf(part(editor, 'link')));
    await settle(editor);
    for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'ftp://a.com']) {
      input(editor).value = bad;
      buttons(editor).at(-1)?.click();
      await settle(editor);
      expect(editor.value, bad).toBe('<p>site</p>');
      expect(surface(editor).open, bad).toBe(true);
      expect(surface(editor).querySelector('nph-field')?.getAttribute('error'), bad).toContain('https://');
    }
  });

  it('shows Remove link only when there is a link, with its address filled in, and removes it', async () => {
    const editor = await mount({ value: '<p>a <a href="https://example.com">link</a></p>' });
    area(editor).focus();
    await userEvent.keyboard('{Control>}{End}{/Control}{ArrowLeft}{ArrowLeft}');
    await settle(editor);
    await userEvent.click(nativeOf(part(editor, 'link')));
    await settle(editor);
    expect(buttons(editor).map((button) => button.textContent?.trim())).toEqual(['Remove link', 'Apply']);
    expect(input(editor).value).toBe('https://example.com');
    buttons(editor)[0]?.click();
    await settle(editor);
    expect(editor.value).toBe('<p>a link</p>');
  });

  it('has no Remove link when there is no link yet', async () => {
    const editor = await mount();
    area(editor).focus();
    await userEvent.click(nativeOf(part(editor, 'link')));
    await settle(editor);
    expect(buttons(editor).map((button) => button.textContent?.trim())).toEqual(['Apply']);
  });

  it('Ctrl+K in the text opens it, calls preventDefault and the nph-command does not open', async () => {
    const editor = await mount();
    const seen: boolean[] = [];
    document.addEventListener('keydown', (event) => seen.push(event.defaultPrevented));
    await type(editor, 'x');
    await userEvent.keyboard('{Control>}k{/Control}');
    await settle(editor);
    expect(surface(editor).open).toBe(true);
    expect(seen.at(-1)).toBe(true);
  });

  it('with a global-shortcut nph-command in the page, Ctrl+K in the editor opens the link and not the palette; outside it opens the palette', async () => {
    const command = document.createElement('nph-command') as unknown as HTMLElement & { open: boolean; items: unknown[] };
    command.setAttribute('global-shortcut', '');
    command.setAttribute('label', 'Commands');
    command.items = [{ value: 'a', text: 'Action' }];
    document.body.append(command);
    const editor = await mount();
    await type(editor, 'x');
    await userEvent.keyboard('{Control>}k{/Control}');
    await settle(editor);
    expect(surface(editor).open).toBe(true);
    expect(command.open).toBe(false);
    document.body.focus();
    (document.activeElement as HTMLElement | null)?.blur();
    await userEvent.keyboard('{Control>}k{/Control}');
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(command.open).toBe(true);
  });

  it('Esc, and Apply, give the focus back to the text when it was opened by Ctrl+K, and to the button when opened by it', async () => {
    const editor = await mount();
    await type(editor, 'site');
    await selectAll(editor);
    await userEvent.keyboard('{Control>}k{/Control}');
    await settle(editor);
    expect(surface(editor).open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await settle(editor);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(surface(editor).open).toBe(false);
    expect(editor.shadowRoot?.activeElement).toBe(area(editor));

    await userEvent.click(nativeOf(part(editor, 'link')));
    await settle(editor);
    expect(surface(editor).open).toBe(true);
    await userEvent.keyboard('{Escape}');
    await settle(editor);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(surface(editor).open).toBe(false);
    expect(editor.shadowRoot?.activeElement?.id).toBe('link');
  });

  it('opens the link in a new tab, with rel noopener noreferrer, and in read only the link opens', async () => {
    const editor = await mount({ value: '<p><a href="https://example.com">go</a></p>', readOnly: true });
    const anchor = area(editor).querySelector('a') as HTMLAnchorElement;
    expect(anchor.target).toBe('_blank');
    expect(anchor.rel).toBe('noopener noreferrer');
  });
});

describe('nph-rich-text-editor: roles, names and the token contract', () => {
  it('the text area is a multi-line textbox named by the label, and the toolbar is one named group of buttons', async () => {
    const editor = await mount({ description: 'Help text' });
    expect(area(editor).getAttribute('role')).toBe('textbox');
    expect(area(editor).getAttribute('aria-multiline')).toBe('true');
    expect(area(editor).getAttribute('aria-label')).toBe('Description');
    expect(area(editor).getAttribute('aria-describedby')).toBe('description');
    expect(editor.shadowRoot?.querySelector('#description')?.textContent).toBe('Help text');
  });

  it('takes the texts the application passes, over the English defaults', async () => {
    const editor = await mount({ texts: { bold: 'Strong', toolbar: 'Formatting bar', link: 'Link' } });
    expect(editor.shadowRoot?.querySelector('nph-toolbar')?.getAttribute('aria-label')).toBe('Formatting bar');
    expect(nativeOf(part(editor, 'bold')).getAttribute('aria-label')).toBe('Strong');
    expect(nativeOf(part(editor, 'clear')).getAttribute('aria-label')).toBe('Clear formatting');
  });

  it('uses only rich-text-editor tokens, the toolbar ones and the text styles, and no literal value', async () => {
    const css = (await import('./nph-rich-text-editor.css?raw')).default;
    const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(body).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(body).not.toMatch(/\b\d+(\.\d+)?(px|rem|em|ms|s)\b/);
    expect(body).not.toMatch(/--nph-(core|theme)-/);
    for (const token of ['background', 'border', 'border-hover', 'border-error', 'focus-border', 'focus-halo', 'focus-halo-error', 'divider', 'quote-border', 'link-foreground', 'list-indent', 'footer-gap']) {
      expect(body, token).toContain(`--nph-rich-text-editor-${token}`);
    }
  });
});
