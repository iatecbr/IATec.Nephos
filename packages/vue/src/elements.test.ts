import { afterEach, describe, expect, it } from 'vitest';
import { createApp, defineComponent, h, nextTick, ref, type App, type ComponentPublicInstance } from 'vue';
import { NphCheckbox } from './elements/nph-checkbox/nph-checkbox';
import { NphButton } from './elements/nph-button/nph-button';
import { NphDatePicker } from './elements/nph-date-picker/nph-date-picker';
import { NphInput } from './elements/nph-input/nph-input';
import { NphMultiCombobox } from './elements/nph-multi-combobox/nph-multi-combobox';
import { NphRadio } from './elements/nph-radio/nph-radio';
import { NphSwitch } from './elements/nph-switch/nph-switch';
import { NphTabs } from './elements/nph-tabs/nph-tabs';
import { NphToggleGroup } from './elements/nph-toggle-group/nph-toggle-group';

let app: App | undefined;
let host: HTMLElement | undefined;

/** Mounts a component in the page and waits for the first render. */
async function mount(component: Parameters<typeof createApp>[0]): Promise<HTMLElement> {
  host = document.createElement('div');
  document.body.append(host);
  app = createApp(component);
  app.mount(host);
  await nextTick();
  return host;
}

afterEach(() => {
  app?.unmount();
  host?.remove();
  app = undefined;
  host = undefined;
});

type Writable = HTMLElement & Record<string, unknown>;
const query = (container: HTMLElement, tag: string): Writable => container.querySelector(tag) as unknown as Writable;

describe('the Vue wrappers (P151)', () => {
  it('register the element and set a prop as a property of the element', async () => {
    const container = await mount({ render: () => h(NphButton, { severity: 'primary', size: 'compact' }, () => 'Save') });
    const element = query(container, 'nph-button');
    expect(customElements.get('nph-button')).toBeDefined();
    expect(element.severity).toBe('primary');
    expect(element.size).toBe('compact');
    expect(element.textContent).toBe('Save');
  });

  it('turn a bare boolean attribute of a compiled template into true, and keep a kebab-case prop', async () => {
    const container = await mount(
      defineComponent({
        components: { NphButton, NphInput },
        template: `<div><nph-button disabled severity="primary">Go</nph-button><nph-input label="Name" icon-start="user" /></div>`,
      }),
    );
    expect(query(container, 'nph-button').disabled).toBe(true);
    expect(query(container, 'nph-input').iconStart).toBe('user');
  });

  it('give the element back its default when a prop goes to undefined', async () => {
    const size = ref<'compact' | undefined>('compact');
    const container = await mount({ render: () => h(NphButton, { size: size.value }) });
    const element = query(container, 'nph-button');
    const fallback = (document.createElement('nph-button') as unknown as Writable).size;
    expect(element.size).toBe('compact');
    size.value = undefined;
    await nextTick();
    expect(element.size).toBe(fallback);
  });

  it('give a template ref the component, and its $el the element', async () => {
    const instance = ref<ComponentPublicInstance | null>(null);
    await mount({ render: () => h(NphButton, { ref: instance }) });
    expect(instance.value?.$el).toBeInstanceOf(customElements.get('nph-button') as CustomElementConstructor);
  });

  it('turn an nph- event into a listener that receives the CustomEvent, from a template too', async () => {
    const received: Array<CustomEvent<unknown>> = [];
    const container = await mount(
      defineComponent({
        components: { NphTabs },
        setup: () => ({ onChange: (event: CustomEvent<unknown>) => received.push(event) }),
        template: `<nph-tabs @nph-tab-change="onChange" />`,
      }),
    );
    query(container, 'nph-tabs').dispatchEvent(new CustomEvent('nph-tab-change', { detail: { value: 'b' }, bubbles: true }));
    expect(received).toHaveLength(1);
    expect(received[0]?.detail).toEqual({ value: 'b' });
  });

  it('run a listener only for the event of the element itself, never for the same event of one inside it', async () => {
    const seen: string[] = [];
    const container = await mount({
      render: () =>
        h(NphTabs, { onNphTabChange: () => seen.push('tabs'), onInput: () => seen.push('input') }, () => h('span', { class: 'inner' })),
    });
    const element = query(container, 'nph-tabs');
    const inner = element.querySelector('.inner') as HTMLElement;
    inner.dispatchEvent(new CustomEvent('nph-tab-change', { bubbles: true }));
    inner.dispatchEvent(new Event('input', { bubbles: true }));
    expect(seen).toEqual([]);
    element.dispatchEvent(new CustomEvent('nph-tab-change', { bubbles: true }));
    element.dispatchEvent(new Event('input', { bubbles: true }));
    expect(seen).toEqual(['tabs', 'input']);
  });

  it('keep a native event the element does not own as a plain listener', async () => {
    let clicks = 0;
    const container = await mount({ render: () => h(NphButton, { onClick: () => (clicks += 1) }) });
    query(container, 'nph-button').dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(clicks).toBe(1);
  });

  it('pass class, style and aria attributes to the element', async () => {
    const container = await mount({ render: () => h(NphButton, { class: 'wide', style: { margin: '1px' }, 'aria-label': 'Go' }) });
    const element = query(container, 'nph-button');
    expect(element.classList.contains('wide')).toBe(true);
    expect(element.style.margin).toBe('1px');
    expect(element.getAttribute('aria-label')).toBe('Go');
  });

  it('check their props, events and models at compile time', () => {
    type ButtonProps = InstanceType<typeof NphButton>['$props'];
    type InputProps = InstanceType<typeof NphInput>['$props'];
    type TabsProps = InstanceType<typeof NphTabs>['$props'];
    const ok: ButtonProps = { severity: 'primary', size: 'compact', disabled: true, class: 'wide', onClick: () => undefined };
    // @ts-expect-error a prop the element does not have
    const unknown: ButtonProps = { nothing: true };
    // @ts-expect-error the size is one of the sizes of the element
    const size: ButtonProps = { size: 'huge' };
    // @ts-expect-error `modelValue` of nph-input is a string
    const model: InputProps = { modelValue: 3 };
    const update: InputProps = { modelValue: 'text', 'onUpdate:modelValue': (value) => value satisfies string };
    const event: TabsProps = { onNphTabChange: (event) => event.detail };
    // @ts-expect-error the detail of nph-tab-change is not a number
    const detail: TabsProps = { onNphTabChange: (event: CustomEvent<number>) => event.detail };
    expect([ok, unknown, size, model, update, event, detail]).toHaveLength(7);
  });
});

describe('v-model of the Vue wrappers (P151 item 5)', () => {
  it('update on input for a text control and write the model back as the property', async () => {
    const text = ref('Ada');
    const container = await mount({ render: () => h(NphInput, { label: 'Name', modelValue: text.value, 'onUpdate:modelValue': (value: string | undefined) => (text.value = value ?? '') }) });
    const element = query(container, 'nph-input');
    expect(element.value).toBe('Ada');
    element.value = 'Grace';
    element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    expect(text.value).toBe('Grace');
    text.value = 'Hopper';
    await nextTick();
    expect(element.value).toBe('Hopper');
  });

  it('run the listener of the application after the model was updated', async () => {
    const text = ref('');
    const order: string[] = [];
    const container = await mount({
      render: () =>
        h(NphInput, {
          modelValue: text.value,
          'onUpdate:modelValue': (value: string | undefined) => {
            text.value = value ?? '';
            order.push('model');
          },
          onInput: () => order.push(`listener:${text.value}`),
        }),
    });
    const element = query(container, 'nph-input');
    element.value = 'x';
    element.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    expect(order).toEqual(['model', 'listener:x']);
  });

  it('bind a boolean model to `checked`, on change', async () => {
    const on = ref(false);
    const container = await mount({
      render: () => h(NphCheckbox, { modelValue: on.value, 'onUpdate:modelValue': (value: boolean | undefined) => (on.value = value === true) }),
    });
    const element = query(container, 'nph-checkbox');
    expect(element.checked).toBe(false);
    element.checked = true;
    element.dispatchEvent(new Event('change', { bubbles: true }));
    expect(on.value).toBe(true);
    await nextTick();
    on.value = false;
    await nextTick();
    expect(element.checked).toBe(false);
  });

  it('bind the switch to `checked`', async () => {
    const on = ref(true);
    const container = await mount({
      render: () => h(NphSwitch, { modelValue: on.value, 'onUpdate:modelValue': (value: boolean | undefined) => (on.value = value === true) }),
    });
    const element = query(container, 'nph-switch');
    expect(element.checked).toBe(true);
    element.checked = false;
    element.dispatchEvent(new Event('change', { bubbles: true }));
    expect(on.value).toBe(false);
  });

  it('bind radios with one model to the value of the radio that is checked', async () => {
    const choice = ref('b');
    const container = await mount({
      render: () => {
        const bind = { modelValue: choice.value, 'onUpdate:modelValue': (value: string | undefined) => (choice.value = value ?? '') };
        return h('div', [h(NphRadio, { name: 'size', value: 'a', ...bind }), h(NphRadio, { name: 'size', value: 'b', ...bind })]);
      },
    });
    const [first, second] = [...container.querySelectorAll('nph-radio')] as unknown as Writable[];
    expect(first?.checked).toBe(false);
    expect(second?.checked).toBe(true);
    first!.checked = true;
    first!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(choice.value).toBe('a');
    await nextTick();
    expect(first?.checked).toBe(true);
    expect(second?.checked).toBe(false);
  });

  it('bind the range of a date picker to v-model:start and v-model:end, and the value to v-model', async () => {
    const range = ref({ start: '', end: '' });
    const container = await mount({
      render: () =>
        h(NphDatePicker, {
          mode: 'range',
          start: range.value.start,
          end: range.value.end,
          'onUpdate:start': (value: string | undefined) => (range.value = { ...range.value, start: value ?? '' }),
          'onUpdate:end': (value: string | undefined) => (range.value = { ...range.value, end: value ?? '' }),
        }),
    });
    const element = query(container, 'nph-date-picker');
    element.start = '2026-12-01';
    element.end = '2026-12-07';
    element.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    expect(range.value).toEqual({ start: '2026-12-01', end: '2026-12-07' });
  });

  it('compare a list model by its content, since the element returns a copy on every read', async () => {
    const updates: unknown[] = [];
    const items = ref<string[]>(['a']);
    const container = await mount({
      render: () => h(NphMultiCombobox, { modelValue: items.value as never, 'onUpdate:modelValue': (value: unknown) => updates.push(value) }),
    });
    const element = query(container, 'nph-multi-combobox');
    expect(element.value).toEqual(['a']);
    items.value = ['a'];
    await nextTick();
    items.value = ['a', 'b'];
    await nextTick();
    expect(element.value).toEqual(['a', 'b']);
    expect(updates).toEqual([]);
  });

  it('bind the toggle group to its own event', async () => {
    const value = ref('left');
    const container = await mount({
      render: () => h(NphToggleGroup, { modelValue: value.value as never, 'onUpdate:modelValue': (next: unknown) => (value.value = String(next)) }),
    });
    const element = query(container, 'nph-toggle-group');
    element.value = 'right';
    element.dispatchEvent(new CustomEvent('nph-value-change', { detail: { value: 'right' }, bubbles: true, composed: true }));
    expect(value.value).toBe('right');
  });
});
