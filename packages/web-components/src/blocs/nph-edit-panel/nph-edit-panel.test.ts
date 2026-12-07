/**
 * Tests of `nph-edit-panel`, the Edit panel block (DSA-170), in a real browser (P21, item 5): the
 * modal dialog, the focus, the width by the window and the scroll only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `2317:15120`, COMPONENT_SET `2306:9124`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-170, and the decisions
 * EP-PD1 to EP-PD10: the dialog and its name, the page made inert, the initial focus chain and the
 * focus while loading, Esc, Cancel and close asking to close, a click on the scrim not closing, Save
 * with and without changes, the loading and the saving states, the save error moving the focus to
 * the first invalid control, the focus returning to the trigger, the header parts, the narrow
 * width, only the body scrolling, the danger focus hook and the token contract of the CSS.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cdp, page, userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-edit-panel.css?raw';
import './nph-edit-panel';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import type { NphEditPanel, NphEditPanelState } from './nph-edit-panel';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});
afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  document.documentElement.style.removeProperty('overflow');
  vi.restoreAllMocks();
});

const WIDE_VIEWPORT = 1280;
const NARROW_VIEWPORT = 375;

interface MountOptions {
  state?: NphEditPanelState;
  open?: boolean;
  dirty?: boolean;
  back?: boolean;
  badge?: string;
  headerSeparator?: boolean;
  tertiary?: string;
  danger?: boolean;
  omit?: readonly string[];
  body?: string;
}

const FIELDS = `
  <nph-field label="Folder name"><nph-input value="Contracts"></nph-input></nph-field>
  <nph-field label="Owner"><nph-input value="Ana Souza"></nph-input></nph-field>`;

/** One panel, with a trigger button before it. The two fields stand in for the body of the consumer. */
async function mount({
  state = 'rest',
  open = true,
  dirty = true,
  back = false,
  badge = '',
  headerSeparator = false,
  tertiary = 'Disable',
  danger = false,
  omit = [],
  body = FIELDS,
}: MountOptions = {}): Promise<NphEditPanel> {
  const trigger = document.createElement('button');
  trigger.id = 'trigger';
  trigger.textContent = 'Edit';
  const panel = document.createElement('nph-edit-panel');
  const attributes: Record<string, string> = {
    heading: 'Folder permissions',
    description: 'Contracts · applies to 128 documents',
    'close-label': 'Close',
    'back-label': 'Back',
    'cancel-label': 'Cancel',
    'save-label': 'Save permissions',
    'tertiary-label': tertiary,
    'badge-text': badge,
    'loading-label': 'Loading data',
    'error-text': 'Could not save. Fix the marked field and try again.',
  };
  for (const [name, value] of Object.entries(attributes)) {
    if (!omit.includes(name)) panel.setAttribute(name, value);
  }
  panel.setAttribute('state', state);
  panel.dirty = dirty;
  panel.back = back;
  panel.headerSeparator = headerSeparator;
  panel.tertiaryDanger = danger;
  panel.innerHTML = body;
  document.body.append(trigger, panel);
  trigger.focus();
  await panel.updateComplete;
  if (open) {
    panel.open = true;
    await panel.updateComplete;
  }
  await settle(panel);
  return panel;
}

/** Waits for the pieces inside the panel to finish rendering and for the entry to end. */
async function settle(panel: NphEditPanel): Promise<void> {
  await panel.updateComplete;
  const inside = [...(panel.shadowRoot?.querySelectorAll('*') ?? []), ...panel.querySelectorAll('*')].filter((node) =>
    node.localName.startsWith('nph-'),
  );
  await Promise.all(inside.map((node) => (node as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  await new Promise((resolve) => setTimeout(resolve, 400));
}

function root(panel: NphEditPanel): ShadowRoot {
  return panel.shadowRoot as ShadowRoot;
}
function dialog(panel: NphEditPanel): HTMLDialogElement {
  return root(panel).querySelector('dialog.panel') as HTMLDialogElement;
}
function part<T extends HTMLElement = HTMLElement>(panel: NphEditPanel, selector: string): T {
  return root(panel).querySelector(selector) as T;
}
function listen(panel: NphEditPanel, name: string): CustomEvent[] {
  const seen: CustomEvent[] = [];
  panel.addEventListener(name, (event) => seen.push(event as CustomEvent));
  return seen;
}
/** The element that has the focus, inside shadow roots too. */
function deepActive(): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active;
}
function hostOfFocus(): Element | null {
  const active = deepActive();
  let node: Node | null = active;
  while (node !== null) {
    if (node instanceof Element && node.localName.startsWith('nph-') && node.parentElement?.localName === 'nph-edit-panel') return node;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return null;
}
function focusIsIn(panel: NphEditPanel, selector: string): boolean {
  const target = part(panel, selector);
  let node: Node | null = deepActive();
  while (node !== null) {
    if (node === target) return true;
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return false;
}
async function closed(panel: NphEditPanel): Promise<void> {
  await panel.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 500));
}

describe('nph-edit-panel: API and invalid input', () => {
  it('draws nothing and reports in development when a required text is missing', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const panel = await mount({ omit: ['heading', 'save-label'] });
    expect(panel.hasAttribute('data-nph-rendered')).toBe(false);
    expect(root(panel).querySelector('dialog')).toBeNull();
    expect(error).toHaveBeenCalled();
    expect(String(error.mock.calls[0]?.[0])).toContain('heading, save-label are required');
  });

  it('draws nothing for a state outside the four', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const panel = await mount({ state: 'idle' as NphEditPanelState });
    expect(panel.hasAttribute('data-nph-rendered')).toBe(false);
    expect(error).toHaveBeenCalled();
  });

  it('stays closed until open is set, and takes nothing from the page', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ open: false });
    expect(dialog(panel).open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });
});

describe('nph-edit-panel: the modal dialog', () => {
  it('is a modal dialog named by the title and described by the subtitle, with close named', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const shell = dialog(panel);
    expect(shell.open).toBe(true);
    expect(shell.matches(':modal')).toBe(true);
    expect(shell.getAttribute('aria-modal')).toBe('true');
    expect(shell.matches('dialog')).toBe(true);
    const title = part(panel, '#title');
    expect(title.localName).toBe('h2');
    expect(shell.getAttribute('aria-labelledby')).toBe('title');
    expect(title.textContent?.trim()).toBe('Folder permissions');
    expect(shell.getAttribute('aria-describedby')).toBe('description');
    expect(part(panel, '#description').textContent?.trim()).toBe('Contracts · applies to 128 documents');
    expect((part(panel, '.close') as HTMLElement & { label: string }).label).toBe('Close');
  });

  it('leaves out the description reference when there is no subtitle', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ open: false });
    panel.description = '';
    panel.open = true;
    await settle(panel);
    expect(dialog(panel).hasAttribute('aria-describedby')).toBe(false);
  });

  it('makes the page behind inert, locks its scroll and gives both back on close', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const trigger = document.getElementById('trigger') as HTMLButtonElement;
    const rect = trigger.getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + 2, rect.top + 2);
    expect(hit).toBe(panel);
    expect(document.documentElement.style.overflow).toBe('hidden');
    panel.open = false;
    await closed(panel);
    expect(dialog(panel).open).toBe(false);
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('sits flush to the right, as high as the window, one default width wide, with the corner on the left only', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const box = dialog(panel).getBoundingClientRect();
    expect(Math.round(box.right)).toBe(window.innerWidth);
    expect(Math.round(box.height)).toBe(window.innerHeight);
    const styles = getComputedStyle(dialog(panel));
    expect(styles.borderTopLeftRadius).not.toBe('0px');
    expect(styles.borderTopRightRadius).toBe('0px');
    const width = parseFloat(styles.width);
    const probe = document.createElement('div');
    probe.style.inlineSize = 'var(--nph-layout-dialog-md)';
    document.body.append(probe);
    expect(width).toBeCloseTo(probe.getBoundingClientRect().width, 0);
  });

  it('does not close on a click on the scrim', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const seen = listen(panel, 'nph-close');
    dialog(panel).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
    await userEvent.click(document.documentElement, { position: { x: 5, y: 5 } });
    await closed(panel);
    expect(seen).toHaveLength(0);
    expect(panel.open).toBe(true);
    expect(dialog(panel).open).toBe(true);
  });
});

describe('nph-edit-panel: the header', () => {
  it('shows Back, the badge and the header divider only when asked, and nothing else changes', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const plain = await mount();
    expect(root(plain).querySelector('.back')).toBeNull();
    expect(root(plain).querySelector('.badge')).toBeNull();
    expect(root(plain).querySelector('.header-separator')).toBeNull();
    document.body.replaceChildren();
    const full = await mount({ back: true, badge: 'Incomplete rule', headerSeparator: true });
    expect((part(full, '.back') as HTMLElement & { label: string }).label).toBe('Back');
    const badge = part(full, '.badge') as HTMLElement & { text: string; severity: string; emphasis: string };
    expect([badge.text, badge.severity, badge.emphasis]).toEqual(['Incomplete rule', 'warn', 'light']);
    expect(root(full).querySelector('.header-separator')).not.toBeNull();
  });

  it('fires nph-back when Back is pressed', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ back: true });
    const seen = listen(panel, 'nph-back');
    part(panel, '.back').click();
    expect(seen).toHaveLength(1);
  });

  it('wraps a long title with no space inside the panel and never scrolls sideways', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ badge: 'Incomplete rule' });
    panel.heading = 'Permissions'.repeat(20);
    await settle(panel);
    const shell = dialog(panel);
    expect(shell.scrollWidth).toBeLessThanOrEqual(shell.clientWidth);
    expect(part(panel, '.title').getBoundingClientRect().right).toBeLessThanOrEqual(shell.getBoundingClientRect().right);
  });
});

describe('nph-edit-panel: the footer', () => {
  it('has the tertiary action at the start, then Cancel and Save at the end, in the default width', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const [tertiary, cancel, save] = ['.tertiary', '.cancel', '.save'].map((selector) => part(panel, selector).getBoundingClientRect());
    expect(tertiary?.left).toBeLessThan(cancel?.left ?? 0);
    expect(cancel?.right).toBeLessThan(save?.left ?? 0);
    expect(Math.round(save?.right ?? 0) + parseFloat(getComputedStyle(part(panel, '.footer')).paddingRight)).toBe(window.innerWidth);
    expect((part(panel, '.cancel') as HTMLElement & { emphasis: string }).emphasis).toBe('outline');
    expect((part(panel, '.save') as HTMLElement & { severity: string }).severity).toBe('primary');
    expect(root(panel).querySelector('.footer-separator')).not.toBeNull();
  });

  it('drops the tertiary action when it has no label', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ tertiary: '' });
    expect(root(panel).querySelector('.tertiary')).toBeNull();
  });

  it('fires nph-tertiary from the tertiary action, secondary ghost, or danger when it deletes', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const seen = listen(panel, 'nph-tertiary');
    const button = part(panel, '.tertiary') as HTMLElement & { severity: string; emphasis: string };
    expect([button.severity, button.emphasis]).toEqual(['secondary', 'ghost']);
    button.click();
    expect(seen).toHaveLength(1);
    panel.tertiaryDanger = true;
    await settle(panel);
    expect((part(panel, '.tertiary') as HTMLElement & { severity: string }).severity).toBe('danger');
  });

  it('takes the focus border of the danger tertiary action from focus/border, on that button only', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ danger: true });
    const hook = (selector: string) => getComputedStyle(part(panel, selector)).getPropertyValue('--nph-button-focus-border').trim();
    expect(hook('.tertiary')).toBe(getComputedStyle(panel).getPropertyValue('--nph-focus-border').trim());
    expect(hook('.tertiary')).not.toBe('');
    expect(hook('.cancel')).toBe('');
    expect(hook('.save')).toBe('');
    expect(hook('.footer')).toBe('');
  });
});

describe('nph-edit-panel: asking to close', () => {
  it('fires nph-close with the source for Cancel and close, and closes', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const seen = listen(panel, 'nph-close');
    part(panel, '.cancel').click();
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'cancel' }]);
    expect(panel.open).toBe(false);
    await closed(panel);
    expect(dialog(panel).open).toBe(false);
  });

  it('closes by the close button with no confirmation, even with changes (EP-PD2)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ dirty: true });
    const seen = listen(panel, 'nph-close');
    part(panel, '.close').click();
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'close-button' }]);
    expect(panel.open).toBe(false);
  });

  it('asks to close on Esc, and the page can cancel it', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    panel.addEventListener('nph-close', (event) => event.preventDefault());
    const seen = listen(panel, 'nph-close');
    await userEvent.keyboard('{Escape}');
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'escape' }]);
    expect(panel.open).toBe(true);
    await closed(panel);
    expect(dialog(panel).open).toBe(true);
  });

  it('closes an open list inside the panel first, and the panel on the next Esc', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({
      body: `<nph-field label="Profile"><nph-select placeholder="Choose">
        <nph-option value="1">Reader</nph-option><nph-option value="2">Editor</nph-option></nph-select></nph-field>`,
    });
    const select = panel.querySelector('nph-select') as HTMLElement & { open: boolean; updateComplete: Promise<unknown> };
    await select.updateComplete;
    select.focus();
    select.open = true;
    await select.updateComplete;
    expect(select.open).toBe(true);
    const seen = listen(panel, 'nph-close');
    await userEvent.keyboard('{Escape}');
    expect(select.open).toBe(false);
    expect(seen).toHaveLength(0);
    expect(panel.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'escape' }]);
  });

  it('closes on Esc and gives the focus back to the trigger', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    await userEvent.keyboard('{Escape}');
    expect(panel.open).toBe(false);
    await closed(panel);
    expect(document.activeElement).toBe(document.getElementById('trigger'));
  });

  it('gives the focus back to the trigger after Cancel too', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    part(panel, '.cancel').click();
    await closed(panel);
    expect(document.activeElement).toBe(document.getElementById('trigger'));
  });
});

describe('nph-edit-panel: Save', () => {
  it('fires nph-save when there are changes and leaves the panel open for the page', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ dirty: true });
    const saves = listen(panel, 'nph-save');
    const closes = listen(panel, 'nph-close');
    part(panel, '.save').click();
    expect(saves).toHaveLength(1);
    expect(closes).toHaveLength(0);
    expect(panel.open).toBe(true);
  });

  it('closes without sending when there are no changes (EP-PD7)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ dirty: false });
    const saves = listen(panel, 'nph-save');
    const closes = listen(panel, 'nph-close');
    part(panel, '.save').click();
    expect(saves).toHaveLength(0);
    expect(closes.map((event) => event.detail)).toEqual([{ source: 'save' }]);
    expect(panel.open).toBe(false);
  });

  it('is enabled while editing, with the verb of the task', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const save = part(panel, '.save') as HTMLElement & { disabled: boolean; loading: boolean };
    expect(save.disabled).toBe(false);
    expect(save.loading).toBe(false);
    expect(save.textContent?.trim()).toBe('Save permissions');
  });
});

describe('nph-edit-panel: loading on open', () => {
  it('shows the Empty and loading states block in loading-unknown in place of the body, with Save disabled', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'loading' });
    const block = part(panel, 'nph-empty-and-loading-states') as HTMLElement & { state: string; loadingLabel: string };
    expect([block.state, block.loadingLabel]).toEqual(['loading-unknown', 'Loading data']);
    expect(part(panel, '.fields').hidden).toBe(true);
    expect((part(panel, '.save') as HTMLElement & { disabled: boolean }).disabled).toBe(true);
    expect(part(panel, '#title').getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it('puts aria-busy on the block only, not on the panel', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'loading' });
    expect(part(panel, 'nph-empty-and-loading-states').getAttribute('aria-busy')).toBe('true');
    expect(dialog(panel).hasAttribute('aria-busy')).toBe(false);
    expect(panel.hasAttribute('aria-busy')).toBe(false);
  });

  it('opens with the focus on close, never on the tertiary action (EP-PD10)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'loading' });
    expect(focusIsIn(panel, '.close')).toBe(true);
  });

  it('does not move the focus when loading ends, and Tab from close reaches the first field', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'loading' });
    panel.state = 'rest';
    await settle(panel);
    expect(focusIsIn(panel, '.close')).toBe(true);
    await userEvent.tab();
    expect(hostOfFocus()?.localName).toBe('nph-field');
  });
});

describe('nph-edit-panel: the initial focus chain', () => {
  it('goes to the first field of the body', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    expect(hostOfFocus()).toBe(panel.querySelector('nph-field'));
  });

  it('goes to the control with autofocus before the first one', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({
      body: `<nph-field label="Folder name"><nph-input></nph-input></nph-field>
             <nph-field label="Owner"><nph-input autofocus></nph-input></nph-field>`,
    });
    expect(hostOfFocus()).toBe(panel.querySelectorAll('nph-field')[1]);
  });

  it('skips a static text at the top of a long body (EP-PD4)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({
      body: `<p>${'A long text. '.repeat(80)}</p><nph-field label="Folder name"><nph-input></nph-input></nph-field>`,
    });
    expect(hostOfFocus()).toBe(panel.querySelector('nph-field'));
  });

  it('goes to Cancel or Save when the body has nothing to focus, never the tertiary action', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ body: '<p>Only text.</p>', danger: true });
    expect(focusIsIn(panel, '.tertiary')).toBe(false);
    expect(focusIsIn(panel, '.save') || focusIsIn(panel, '.cancel')).toBe(true);
  });

  it('runs again when the body is swapped and the focus is lost, and never lands on the tertiary action', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    panel.replaceChildren();
    panel.insertAdjacentHTML('beforeend', '<nph-field label="Second level"><nph-input></nph-input></nph-field>');
    await settle(panel);
    expect(hostOfFocus()).toBe(panel.querySelector('nph-field'));
  });

  it('keeps Tab and Shift+Tab inside the panel: the page behind is inert and never takes the focus', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ back: true });
    const trigger = document.getElementById('trigger');
    const visited = new Set<string>();
    for (let press = 0; press < 14; press += 1) {
      await userEvent.tab();
      const active = deepActive();
      expect(active, `Tab ${press}`).not.toBe(trigger);
      /* Past the last element the browser may rest the focus on its own interface, outside the page. */
      if (active !== null && active !== document.body) {
        let inside = false;
        let node: Node | null = active;
        while (node !== null) {
          if (node === panel) inside = true;
          node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
        }
        expect(inside, `Tab ${press}`).toBe(true);
        visited.add(active.localName + (active.getAttribute('aria-label') ?? ''));
      }
    }
    expect(visited.size).toBeGreaterThan(3);
    await userEvent.tab({ shift: true });
    expect(deepActive()).not.toBe(trigger);
  });

  it('orders the footer for Tab as the tertiary action, Cancel and Save, in the default width', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const order = [...root(panel).querySelectorAll('.footer nph-button')].map((button) => button.className);
    expect(order).toEqual(['tertiary', 'cancel', 'save']);
  });
});

describe('nph-edit-panel: a second level and Back (EP-PD10)', () => {
  it('returns the focus to the control that opened the second level when the page puts the body back', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({
      back: false,
      body: '<button id="open-rule" type="button">Open rule</button>',
    });
    const first = panel.querySelector('#open-rule') as HTMLButtonElement;
    first.focus();
    expect(document.activeElement).toBe(first);
    panel.back = true;
    first.remove();
    panel.insertAdjacentHTML('beforeend', '<nph-field label="Rule"><nph-input></nph-input></nph-field>');
    await settle(panel);
    expect(hostOfFocus()).toBe(panel.querySelector('nph-field'));
    part(panel, '.back').click();
    panel.replaceChildren(first);
    await settle(panel);
    expect(document.activeElement).toBe(first);
  });

  it('runs the focus chain instead when the opener is gone', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ body: '<button id="open-rule" type="button">Open rule</button>' });
    (panel.querySelector('#open-rule') as HTMLButtonElement).focus();
    panel.back = true;
    panel.replaceChildren();
    panel.insertAdjacentHTML('beforeend', '<nph-field label="Rule"><nph-input></nph-input></nph-field>');
    await settle(panel);
    part(panel, '.back').click();
    panel.replaceChildren();
    panel.insertAdjacentHTML('beforeend', '<nph-field label="Name"><nph-input></nph-input></nph-field>');
    await settle(panel);
    expect(hostOfFocus()).toBe(panel.querySelector('nph-field'));
  });
});

describe('nph-edit-panel: the tooltip of close', () => {
  it('closes the tooltip on the first Esc and the panel on the next', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'loading' });
    const close = part(panel, '.close');
    const tooltip = (close.shadowRoot as ShadowRoot).querySelector('nph-tooltip') as HTMLElement;
    const shown = (): boolean => tooltip.shadowRoot?.querySelector('.bubble')?.matches(':popover-open') ?? false;
    const focusFromKeyboard = async (): Promise<void> => {
      (document.getElementById('trigger') as HTMLElement).focus();
      close.focus();
    };
    await focusFromKeyboard();
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await new Promise((resolve) => setTimeout(resolve, 800));
    expect(shown()).toBe(true);
    const seen = listen(panel, 'nph-close');
    await userEvent.keyboard('{Escape}');
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(shown()).toBe(false);
    expect(seen).toHaveLength(0);
    expect(panel.open).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(seen.map((event) => event.detail)).toEqual([{ source: 'escape' }]);
  });
});

describe('nph-edit-panel: saving', () => {
  it('shows Save loading with its text, busy, and ignores a second click', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'saving' });
    const save = part(panel, '.save') as HTMLElement & { loading: boolean };
    expect(save.loading).toBe(true);
    expect(save.textContent?.trim()).toBe('Save permissions');
    const control = (save.shadowRoot as ShadowRoot).querySelector('.control') as HTMLElement;
    expect(control.getAttribute('aria-busy')).toBe('true');
    expect(control.getAttribute('aria-disabled')).toBe('true');
    const saves = listen(panel, 'nph-save');
    save.click();
    save.click();
    expect(saves).toHaveLength(0);
  });

  it('keeps Cancel, close and Esc enabled, closing even with changes (EP-PD3)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'saving', dirty: true });
    for (const selector of ['.cancel', '.close']) {
      expect((part(panel, selector) as HTMLElement & { disabled: boolean }).disabled, selector).toBe(false);
    }
    await userEvent.keyboard('{Escape}');
    expect(panel.open).toBe(false);
  });

  it('keeps the fields as they are, not locked', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'saving' });
    const input = panel.querySelector('nph-input') as HTMLElement & { disabled: boolean; readOnly: boolean; value: string };
    expect(input.disabled).toBeFalsy();
    expect(input.readOnly).toBeFalsy();
    expect(input.value).toBe('Contracts');
  });
});

describe('nph-edit-panel: save error', () => {
  it('shows the inline error notice at the top of the body with the text the page gave', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'save-error' });
    const notice = part(panel, 'nph-notification.error') as HTMLElement & { severity: string; placement: string; description: string };
    expect([notice.severity, notice.placement]).toEqual(['error', 'inline']);
    expect(notice.description).toBe('Could not save. Fix the marked field and try again.');
    const body = part(panel, '.body').getBoundingClientRect();
    expect(notice.getBoundingClientRect().top - body.top).toBeLessThan(body.height / 2);
    expect(notice.getBoundingClientRect().bottom).toBeLessThanOrEqual(part(panel, '.fields').getBoundingClientRect().top + 1);
  });

  it('has no notice at rest and keeps the data on error', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount({ state: 'rest' });
    expect(root(panel).querySelector('nph-notification')).toBeNull();
    panel.state = 'save-error';
    await settle(panel);
    expect((panel.querySelector('nph-input') as HTMLElement & { value: string }).value).toBe('Contracts');
  });

  it('moves the focus to the first control marked invalid', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    const [first, second] = [...panel.querySelectorAll<HTMLElement & { updateComplete: Promise<unknown> }>('nph-field')];
    expect(hostOfFocus()).toBe(first);
    (second?.querySelector('nph-input') as HTMLElement & { invalid: boolean }).invalid = true;
    panel.state = 'save-error';
    await settle(panel);
    expect(hostOfFocus()).toBe(second);
  });
});

describe('nph-edit-panel: the narrow width, below 768 px', () => {
  it('is the full screen, with no corner, and its own buttons large', async () => {
    await page.viewport(NARROW_VIEWPORT, 700);
    const panel = await mount({ back: true });
    const box = dialog(panel).getBoundingClientRect();
    expect(Math.round(box.width)).toBe(window.innerWidth);
    expect(getComputedStyle(dialog(panel)).borderTopLeftRadius).toBe('0px');
    for (const selector of ['.close', '.back', '.cancel', '.save', '.tertiary']) {
      expect((part(panel, selector) as HTMLElement & { size: string }).size, selector).toBe('large');
    }
  });

  it('stacks the footer with Save on top, then Cancel, then the tertiary action, in that Tab order too', async () => {
    await page.viewport(NARROW_VIEWPORT, 700);
    const panel = await mount();
    const [save, cancel, tertiary] = ['.save', '.cancel', '.tertiary'].map((selector) => part(panel, selector).getBoundingClientRect());
    expect(save?.bottom).toBeLessThanOrEqual((cancel?.top ?? 0) + 1);
    expect(cancel?.bottom).toBeLessThanOrEqual((tertiary?.top ?? 0) + 1);
    const order = [...root(panel).querySelectorAll('.footer nph-button')].map((button) => button.className);
    expect(order).toEqual(['save', 'cancel', 'tertiary']);
  });

  it('switches by the width of the window, with no property', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    expect(dialog(panel).dataset['width']).toBe('default');
    await page.viewport(NARROW_VIEWPORT, 700);
    await settle(panel);
    expect(dialog(panel).dataset['width']).toBe('narrow');
  });

  it('uses size large on a wide screen when asked (touch)', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    panel.size = 'large';
    await settle(panel);
    for (const selector of ['.close', '.cancel', '.save']) {
      expect((part(panel, selector) as HTMLElement & { size: string }).size, selector).toBe('large');
    }
  });
});

describe('nph-edit-panel: the body scrolls, the header and the footer stay', () => {
  it('scrolls only the body, never sideways', async () => {
    await page.viewport(WIDE_VIEWPORT, 700);
    const rows = Array.from({ length: 30 }, (_, row) => `<nph-field label="Field ${row}"><nph-input></nph-input></nph-field>`).join('');
    const panel = await mount({ body: rows });
    const body = part(panel, '.body');
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth);
    expect(dialog(panel).scrollHeight).toBeLessThanOrEqual(dialog(panel).clientHeight + 1);
    const headerTop = part(panel, '.header').getBoundingClientRect().top;
    const footerBottom = part(panel, '.footer').getBoundingClientRect().bottom;
    body.scrollTop = body.scrollHeight;
    expect(part(panel, '.header').getBoundingClientRect().top).toBe(headerTop);
    expect(part(panel, '.footer').getBoundingClientRect().bottom).toBe(footerBottom);
  });
});

describe('nph-edit-panel: motion', () => {
  it('slides in on the enter role and keeps a reduced-motion rule with no slide', () => {
    const withoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(withoutComments).toContain('var(--nph-motion-enter-duration)');
    expect(withoutComments).toContain('var(--nph-motion-exit-duration)');
    expect(withoutComments).toMatch(/prefers-reduced-motion: reduce[\s\S]*transform: none[\s\S]*var\(--nph-motion-reduced-duration\)/);
  });

  it('enters with the panel at the right edge once shown', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const panel = await mount();
    expect(dialog(panel).hasAttribute('data-open')).toBe(true);
    expect(getComputedStyle(dialog(panel)).transform).toBe('none');
    panel.open = false;
    await panel.updateComplete;
    expect(dialog(panel).hasAttribute('data-open')).toBe(false);
  });
});

describe('nph-edit-panel: reduced motion and the danger focus in dark', () => {
  it('with reduced motion, the panel and the scrim use motion/reduced-duration and do not slide', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const session = cdp();
    try {
      await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      const panel = await mount();
      const probe = document.createElement('div');
      probe.style.setProperty('transition-duration', 'var(--nph-motion-reduced-duration)');
      document.body.append(probe);
      const reduced = getComputedStyle(probe).transitionDuration;
      probe.remove();
      expect(getComputedStyle(dialog(panel)).transitionDuration).toBe(reduced);
      expect(getComputedStyle(dialog(panel), '::backdrop').transitionDuration).toBe(reduced);
      panel.open = false;
      await panel.updateComplete;
      expect(getComputedStyle(dialog(panel)).transform).toBe('none');
    } finally {
      await session.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    }
  });

  it('keeps the danger focus border at 3:1 or more over the panel in dark, and in light', async () => {
    await page.viewport(WIDE_VIEWPORT, 800);
    const rgb = (token: string, scope: Element): [number, number, number] => {
      const probe = document.createElement('div');
      probe.style.setProperty('color', `var(${token})`);
      scope.append(probe);
      const match = getComputedStyle(probe).color.match(/[\d.]+/g) ?? ['0', '0', '0'];
      probe.remove();
      return [Number(match[0]), Number(match[1]), Number(match[2])];
    };
    const luminance = ([r, g, b]: [number, number, number]): number => {
      const channel = (value: number): number => {
        const v = value / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
    };
    const contrast = (a: [number, number, number], b: [number, number, number]): number => {
      const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
      return (high + 0.05) / (low + 0.05);
    };
    for (const scheme of ['light', 'dark']) {
      document.documentElement.setAttribute('data-nph-color-scheme', scheme);
      const panel = await mount({ danger: true });
      const hook = getComputedStyle(part(panel, '.tertiary')).getPropertyValue('--nph-button-focus-border').trim();
      expect(hook, scheme).not.toBe('');
      const ratio = contrast(rgb('--nph-focus-border', panel), rgb('--nph-color-dialog', panel));
      expect(ratio, scheme).toBeGreaterThanOrEqual(3);
      document.body.replaceChildren();
    }
  });
});

describe('nph-edit-panel: token contract of the CSS', () => {
  it('uses only existing semantic tokens and no literal color, spacing or length', () => {
    const used = [...componentCss.matchAll(/var\((--nph-[a-z0-9-]+)/g)].map((match) => match[1] as string);
    expect(used.length).toBeGreaterThan(0);
    for (const token of new Set(used)) {
      expect(tokensCss, token).toContain(`${token}:`);
      expect(token.startsWith('--nph-core-'), token).toBe(false);
      expect(token.startsWith('--nph-theme-'), token).toBe(false);
    }
    const withoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(withoutComments).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(withoutComments).not.toMatch(/\b\d+(\.\d+)?(px|em|rem|ms|s)\b/);
    expect(withoutComments).not.toMatch(/(rgb|hsl)a?\(/);
  });

  it('exposes no ::part and declares no custom property but the focus hook of the danger tertiary action', () => {
    const withoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');
    expect(withoutComments).not.toContain('::part');
    const declared = [...withoutComments.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--nph-button-focus-border']);
  });

  it('does not use the dialog separator token, which belongs to nph-dialog', () => {
    expect(componentCss).not.toContain('--nph-color-dialog-separator');
  });
});
