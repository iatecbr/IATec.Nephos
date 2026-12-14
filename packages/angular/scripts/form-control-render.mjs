/**
 * The form controls of the Angular package (DSA-148, P146 item 10 and its amendment of 01/12/2026).
 *
 * For each element of `scripts/form-controls.json` whose kind is not `none`, the generator writes, in the entry point of the
 * element, a directive beside the plain component: the control. It is a directive whose `value` (or `checked`) is a `model()`,
 * with a `touch` output and the inputs of the field it takes, so `[formField]`, `formControl`, `formControlName` and `ngModel`
 * find it with no `ControlValueAccessor`.
 *
 * - The control applies only when a forms directive is on the element, as the value accessors of Angular do; the plain
 *   component of the element takes the complement of that selector, so the two never sit on one host (they would both declare
 *   `value`, and the field would be typed against both).
 * - The control keeps as signals only the inputs the form writes (`disabled`, `name`, `min` and `max`, see RECEIVED_FIELD_NAMES): Angular
 *   Forms sets them through the signal. Every other input of the element is a setter, as in the plain component.
 * - The control never declares `invalid`, `required`, `errors`, `touched` or `dirty`: Angular writes every input a control
 *   declares, and a declared `invalid` marks the control with no message, which `nph-field` forbids.
 * - The value rises on `input` when the element fires it and on `change` otherwise.
 * - Each file is self-contained: an entry point imports its own `@iatec/nephos/<tag>` and nothing else of the library (DSA-149).
 */
import { GenerateError, inputDeclaration, inputSetter } from './render-inputs.mjs';

/** The forms directives a control answers to, in the order of the selector. */
export const FORM_DIRECTIVES = ['formField', 'formControl', 'formControlName', 'ngModel'];

/**
 * The names Angular Forms owns on a host that uses `[formField]` (NG8022). A control declares only the ones it needs to
 * receive: the other ones are dropped from its inputs.
 */
export const FIELD_NAMES = new Set([
  'errors',
  'dirty',
  'disabled',
  'disabledReasons',
  'hidden',
  'invalid',
  'name',
  'pending',
  'readonly',
  'touched',
  'max',
  'maxLength',
  'min',
  'minLength',
  'pattern',
  'required',
  'value',
  'checked',
]);

/** The field names a control receives from the form. */
export const RECEIVED_FIELD_NAMES = new Set(['disabled', 'name', 'min', 'max']);

const pascal = (tag) =>
  tag
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

/** The selector of the control of an element: the element with one of the forms directives. */
export function controlSelector(tag) {
  return FORM_DIRECTIVES.map((directive) => `${tag}[${directive}]`).join(', ');
}

/** The selector of the plain component of a form control: the element with none of the forms directives. */
export function plainSelector(tag) {
  return `${tag}${FORM_DIRECTIVES.map((directive) => `:not([${directive}])`).join('')}`;
}

/**
 * How the control binds: `text` (a string), `list` (a list of strings), `checked` (a boolean, the `value` of the element is
 * what it submits), `range` (one value, or `{ start, end }` in range mode), `tree` (one id, or the list of ids in multiple mode)
 * or `group` (the radios inside a container).
 */
export function controlShape(tag, entry, declaration) {
  if (entry.kind === 'group') return 'group';
  if (entry.kind === 'checked') return 'checked';
  const properties = entry.properties.join(',');
  const type = declaration.members?.find((member) => member.kind === 'field' && member.name === 'value')?.type?.text;
  if (properties === 'value' && type === 'string') return 'text';
  if (properties === 'value' && type === 'string[]') return 'list';
  if (properties === 'value,start,end' && (type === 'string' || type === 'number')) return 'range';
  if (properties === 'value,values') return 'tree';
  throw new GenerateError(
    tag,
    `scripts/form-controls.json has no binding for kind ${entry.kind} with the properties ${properties} (value is ${type}).`,
  );
}

/** The event the value rises on: `input` when the element fires it, `change` otherwise. */
export function riseEvent(entry) {
  return entry.events.includes('input') ? 'input' : 'change';
}

/** The inputs of the control: those of the plain directive, without the names the field owns and the ones the model replaces. */
export function controlInputs(inputs, shape) {
  const replaced = new Set({ text: ['value'], list: ['value'], checked: ['value', 'checked'], range: ['value', 'start', 'end'], tree: ['value', 'values'], group: [] }[shape]);
  return inputs.filter((field) => !replaced.has(field.name) && (!FIELD_NAMES.has(field.name) || RECEIVED_FIELD_NAMES.has(field.name)));
}

const FIELD_IMPORT = "import { FormField } from '@angular/forms/signals';";
/**
 * The inputs of the control, in two lists: the ones the form writes, which stay signals (`signals`), and the other ones, which are
 * setters as in the plain component (`setters`).
 */
export function splitControlInputs(inputs, shape) {
  const received = controlInputs(inputs, shape);
  return {
    signals: received.filter((field) => RECEIVED_FIELD_NAMES.has(field.name)),
    setters: received.filter((field) => !RECEIVED_FIELD_NAMES.has(field.name)),
  };
}
/** Lines that write one input of the element when it is bound, as the plain component does. */
function inputEffect(field) {
  return [
    '    effect(() => {',
    `      const value = this.${field.name}();`,
    '      if (value !== undefined) {',
    `        element.${field.name} = value;`,
    '      }',
    '    });',
  ];
}
/**
 * The symbols of Angular the control uses beside the ones its model, outputs and listeners use: `Directive` and `effect` (the model
 * is written by an effect), the signals of the inputs the form writes and the types they are declared with, and the setters.
 */
export function controlAngularSymbols(shape, inputs) {
  const symbols = ['Directive', 'effect'];
  if (shape === 'group') return [...symbols, 'input', 'InputSignalWithTransform', 'booleanAttribute'];
  const { signals, setters } = splitControlInputs(inputs, shape);
  const rangeBound = (field) => shape === 'range' && (field.name === 'min' || field.name === 'max');
  if (shape === 'checked' || signals.length > 0) symbols.push('input');
  if (shape === 'checked' || signals.some((field) => !field.boolean && !rangeBound(field))) symbols.push('InputSignal');
  if (signals.some((field) => field.boolean || rangeBound(field))) symbols.push('InputSignalWithTransform');
  if (setters.length > 0) symbols.push('Input');
  if (signals.some((field) => field.boolean) || setters.some((field) => field.boolean)) symbols.push('booleanAttribute');
  return symbols;
}
/** The module-level helpers a shape needs. */
function helpers(shape, element) {
  const lines = [];
  if (shape === 'list' || shape === 'tree') {
    lines.push(
      '/** Two lists with the same items in the same order: the element returns a new copy on every read. */',
      'function sameList(a: readonly string[], b: readonly string[]): boolean {',
      '  return a.length === b.length && a.every((item, index) => item === b[index]);',
      '}',
      '',
    );
  }
  if (shape === 'range') {
    lines.push(
      `/** The value of the control: one value, or the two ends in range mode. */`,
      `export type ${element}Value = ${element}['value'] | { readonly start: ${element}['start']; readonly end: ${element}['end'] };`,
      '',
      `function sameValue(a: ${element}Value | null | undefined, b: ${element}Value | null | undefined): boolean {`,
      "  if (typeof a === 'object' && a !== null && typeof b === 'object' && b !== null) return a.start === b.start && a.end === b.end;",
      '  return a === b;',
      '}',
      '',
    );
  }
  if (shape === 'tree') {
    lines.push(
      `/** The value of the control: one id, or the ids in multiple mode. */`,
      `export type ${element}Value = ${element}['value'] | ${element}['values'];`,
      '',
    );
  }
  return lines;
}

/** The effect that writes what the form holds to the element, and the function that reads it back, by shape. */
function modelCode(shape, element, valueType) {
  const empty = valueType === 'string' ? "''" : '0';
  switch (shape) {
    case 'text':
      return {
        declaration: `  readonly value: ModelSignal<${element}['value']> = model<${element}['value']>('');`,
        write: ['      const next = this.value() ?? \'\';', '      if (element.value !== next) element.value = next;'],
        read: ['      const next = element.value;', '      if (next !== this.value()) this.value.set(next);'],
        property: 'value',
      };
    case 'list':
      return {
        declaration: `  readonly value: ModelSignal<${element}['value']> = model<${element}['value']>([]);`,
        write: ['      const next = this.value() ?? [];', '      if (!sameList(element.value, next)) element.value = [...next];'],
        read: ['      const next = element.value;', '      if (!sameList(next, this.value() ?? [])) this.value.set(next);'],
        property: 'value',
      };
    case 'checked':
      return {
        declaration: `  readonly checked: ModelSignal<${element}['checked']> = model<${element}['checked']>(false);`,
        write: ['      const next = this.checked() === true;', '      if (element.checked !== next) element.checked = next;'],
        read: ['      const next = element.checked;', '      if (next !== this.checked()) this.checked.set(next);'],
        property: 'checked',
      };
    case 'range':
      return {
        declaration: `  readonly value: ModelSignal<${element}Value | null> = model<${element}Value | null>(null);`,
        write: [
          '      const next = this.value();',
          "      if (typeof next === 'object' && next !== null) {",
          '        if (element.start !== next.start) element.start = next.start;',
          '        if (element.end !== next.end) element.end = next.end;',
          ...(valueType === 'string'
            ? [
                '      } else if (next === null || next === undefined) {',
                "        if (element.mode === 'range') {",
                "          element.start = '';",
                "          element.end = '';",
                "        } else if (element.value !== '') {",
                "          element.value = '';",
                '        }',
              ]
            : []),
          '      } else if (next !== null && next !== undefined && element.value !== next) {',
          '        element.value = next;',
          '      }',
        ],
        read: [
          "      const next = element.mode === 'range' ? { start: element.start, end: element.end } : element.value;",
          '      if (!sameValue(next, this.value())) this.value.set(next);',
        ],
        property: 'value',
        empty,
      };
    case 'tree':
      return {
        declaration: `  readonly value: ModelSignal<${element}Value | null> = model<${element}Value | null>(null);`,
        write: [
          '      const next = this.value();',
          '      if (Array.isArray(next)) {',
          '        if (!sameList(element.values, next)) element.values = [...next];',
          "      } else if (element.mode === 'multiple') {",
          '        if (next === null || next === undefined) {',
          '          if (element.values.length > 0) element.values = [];',
          '        }',
          '      } else if (element.value !== (next ?? \'\')) {',
          "        element.value = next ?? '';",
          '      }',
        ],
        read: [
          "      const next = element.mode === 'multiple' ? element.values : element.value;",
          '      const current = this.value();',
          '      if (Array.isArray(next) ? !Array.isArray(current) || !sameList(next, current) : next !== current) this.value.set(next);',
        ],
        property: 'value',
      };
    default:
      throw new GenerateError(element, `the shape ${shape} has no model.`);
  }
}

/** Common constructor code: the rise of the value, `touch` and the follow-up of the native reset of the form. */
function listenerCode(event) {
  return [
    '    /* The value rises when the element fires its own event: the same event bubbling from an element inside it is not its own. */',
    `    element.addEventListener('${event}', (event) => {`,
    '      if (event.target === element) read();',
    '    });',
    "    element.addEventListener('focusout', () => this.touch.emit());",
    '    /*',
    '     * `[formField]` is not told when the form of the element is reset natively: the element goes back to its default and the',
    '     * field keeps what was typed. The element is read again once the reset has ended, which is a task later. `ngModel` and',
    '     * `formGroup` follow the reset through `NgForm` and `FormGroupDirective`, so they are left to Angular.',
    '     */',
    '    const destroyRef = inject(DestroyRef);',
    '    if (inject(FormField, { optional: true, self: true }) !== null) {',
    '      afterNextRender(() => {',
    "        const owner = element.closest('form');",
    '        if (owner === null) return;',
    '        let timer: ReturnType<typeof setTimeout> | undefined;',
    "        const onReset = () => { clearTimeout(timer); timer = setTimeout(read, 0); };",
    "        owner.addEventListener('reset', onReset);",
    '        destroyRef.onDestroy(() => {',
    '          clearTimeout(timer);',
    "          owner.removeEventListener('reset', onReset);",
    '        });',
    '      });',
    '    }',
  ];
}

/**
 * The text of the control of one element, without imports: the class, its inputs, its outputs and its constructor.
 * `element` is the class name of the element (`NphInput`).
 */
export function renderControlClass({ tag, inputs, events, entry, shape, valueType, outputName }) {
  const element = pascal(tag);
  const directive = `${element}ControlDirective`;
  const model = modelCode(shape, element, valueType);
  const { signals, setters } = splitControlInputs(inputs, shape);
  const lines = [
    '/**',
    ` * \`<${tag}>\` as a form control (\`[formField]\`, \`formControl\`, \`formControlName\` and \`ngModel\`). It replaces the plain`,
    ' * component on an element that has one of them. It declares no `invalid` and no `required`: `nph-field` owns them.',
    ' */',
    '@Directive({',
    `  selector: '${controlSelector(tag)}',`,
    `  exportAs: '${outputName(tag)}',`,
    '})',
    `export class ${directive} {`,
    `  /** The \`${tag}\` element of this directive. */`,
    `  readonly element: ${element} = inject<ElementRef<${element}>>(ElementRef).nativeElement;`,
    '',
    '  /** What the form holds: the form writes it, and reads it back when the element fires its event. */',
    model.declaration,
    '  /** The person left the element: the form marks it touched. */',
    '  readonly touch: OutputEmitterRef<void> = output<void>();',
  ];
  if (shape === 'checked') {
    lines.push(
      "  /** What the element submits when it is checked: `value` is a name the form owns on a `[formField]` host (NG8022). */",
      `  readonly submitValue: InputSignal<${element}['value'] | undefined> = input<${element}['value']>();`,
    );
  }
  for (const field of signals) {
    /*
     * A range control holds `{ start, end }`, and Angular types the `min` and `max` of the field with the type of the whole value:
     * an input that wrote only the type of its own bound would make `[formField]` fail on a field of `{ start, end }`. The write
     * type is `unknown`, and a value that is not the type of the bound is ignored.
     */
    if (shape === 'range' && (field.name === 'min' || field.name === 'max')) {
      lines.push(
        `  readonly ${field.name}: InputSignalWithTransform<${element}['${field.name}'] | undefined, unknown> = input<${element}['${field.name}'] | undefined, unknown>(undefined, {`,
        `    transform: (value) => (typeof value === '${valueType}' ? (value as ${element}['${field.name}']) : undefined),`,
        '  });',
      );
    } else {
      lines.push(inputDeclaration(element, field));
    }
  }
  for (const field of setters) lines.push(...inputSetter(element, field));
  for (const event of events) {
    lines.push(`  readonly ${outputName(event.name)}: OutputEmitterRef<CustomEvent<${event.detail ?? 'null'}>> = output<CustomEvent<${event.detail ?? 'null'}>>();`);
  }
  lines.push('', '  constructor() {', '    const element = this.element;');
  for (const field of signals) lines.push(...inputEffect(field));
  if (shape === 'checked') {
    lines.push(
      '    effect(() => {',
      '      const value = this.submitValue();',
      '      if (value !== undefined) {',
      '        element.value = value;',
      '      }',
      '    });',
    );
  }
  /* The value is written last: the mode, the bounds and the options come first, so the element does not clamp or drop it. */
  lines.push('    effect(() => {', ...model.write, '    });');
  lines.push('    const read = () => {', ...model.read, '    };');
  lines.push(...listenerCode(riseEvent(entry)));
  if (events.length > 0) {
    lines.push('    /* Only the events of this element: the same event bubbling from an element inside it is not its own. */');
    lines.push('    const listeners: Array<[string, (event: Event) => void]> = [');
    for (const event of events) {
      lines.push(
        `      ['${event.name}', (event) => event.target === element && this.${outputName(event.name)}.emit(event as CustomEvent<${event.detail ?? 'null'}>)],`,
      );
    }
    lines.push(
      '    ];',
      '    for (const [name, listener] of listeners) {',
      '      element.addEventListener(name, listener);',
      '    }',
      '    inject(DestroyRef).onDestroy(() => {',
      '      for (const [name, listener] of listeners) {',
      '        element.removeEventListener(name, listener);',
      '      }',
      '    });',
    );
  }
  lines.push('  }', '}', '');
  return [...helpers(shape, element), ...lines];
}

/**
 * The group of radios (`nph-radio`): a directive on the container, not on an element, because the group is not an element
 * (P146 item 9). Its value is the `value` of the checked radio; the radios stay plain elements with the same `name`. The
 * cards of `nph-rich-option` with `control="radio"` are radios of the group too.
 */
export function renderRadioGroupClass({ tag }) {
  const element = pascal(tag);
  const selector = FORM_DIRECTIVES.map((directive) => `[nphRadioGroup][${directive}]`).join(', ');
  return [
    '/** The radios of a group: `nph-radio`, and the cards of `nph-rich-option` with `control="radio"`. */',
    "const RADIOS = 'nph-radio, nph-rich-option[control=\"radio\"]';",
    '',
    'type Radio = HTMLElement & { checked: boolean; disabled: boolean; value: string };',
    '',
    '/**',
    ' * The radios inside a container, as one form control: `<div nphRadioGroup [formField]="payment.method">`. The value is the',
    ' * `value` of the checked radio, and `disabled` reaches every radio. It declares no `invalid`: the radios take it from `nph-field`.',
    ' */',
    '@Directive({',
    `  selector: '${selector}',`,
    "  exportAs: 'nphRadioGroup',",
    '})',
    `export class ${element}GroupDirective {`,
    '  /** The container of the radios. */',
    '  readonly element: HTMLElement = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;',
    '',
    '  /** The `value` of the checked radio, and an empty string when none is checked. */',
    "  readonly value: ModelSignal<string> = model<string>('');",
    '  /** The person left the group: the form marks it touched. */',
    '  readonly touch: OutputEmitterRef<void> = output<void>();',
    '  readonly disabled: InputSignalWithTransform<boolean | undefined, unknown> = input<boolean | undefined, unknown>(undefined, { transform: booleanAttribute });',
    '',
    '  constructor() {',
    '    const element = this.element;',
    '    const radios = () => [...element.querySelectorAll<Radio>(RADIOS)];',
    '    const apply = () => {',
    '      const value = this.value() ?? \'\';',
    '      const disabled = this.disabled();',
    '      for (const radio of radios()) {',
    '        const checked = value !== \'\' && radio.value === value;',
    '        if (radio.checked !== checked) radio.checked = checked;',
    '        if (disabled !== undefined && radio.disabled !== disabled) radio.disabled = disabled;',
    '      }',
    '    };',
    '    effect(apply);',
    '    const read = () => {',
    '      const next = radios().find((radio) => radio.checked)?.value ?? \'\';',
    '      if (next !== this.value()) this.value.set(next);',
    '    };',
    "    element.addEventListener('change', (event) => {",
    '      const radio = event.target as Radio;',
    '      if (radio !== element && radio.matches?.(RADIOS) && radio.checked) read();',
    '    });',
    "    element.addEventListener('focusout', () => this.touch.emit());",
    '    const destroyRef = inject(DestroyRef);',
    '    /* A radio added or removed later takes the value the form holds. */',
    '    if (typeof MutationObserver !== \'undefined\') {',
    '      const observer = new MutationObserver(apply);',
    '      observer.observe(element, { childList: true, subtree: true });',
    '      destroyRef.onDestroy(() => observer.disconnect());',
    '    }',
    '    if (inject(FormField, { optional: true, self: true }) !== null) {',
    '      afterNextRender(() => {',
    "        const owner = element.closest('form');",
    '        if (owner === null) return;',
    '        let timer: ReturnType<typeof setTimeout> | undefined;',
    "        const onReset = () => { clearTimeout(timer); timer = setTimeout(read, 0); };",
    "        owner.addEventListener('reset', onReset);",
    '        destroyRef.onDestroy(() => {',
    '          clearTimeout(timer);',
    "          owner.removeEventListener('reset', onReset);",
    '        });',
    '      });',
    '    }',
    '  }',
    '}',
    '',
  ];
}

export { FIELD_IMPORT };

/* ----- the test of every control (DSA-148) ------------------------------------------------------------------------ */

/**
 * What the generated spec needs to know about each control, and the table cannot say: a value to start from (`a`), another one
 * the person picks (`b`), the value the validator of the spec calls empty, the type of the model, the attributes and the content
 * the element needs to take those values, and the directives of the other elements the template uses. The spec fails when an
 * element of the table has no entry here.
 */
export const CASE_PROFILES = {
  'nph-checkbox': { type: 'boolean', a: 'true', b: 'false', empty: 'false', attributes: 'text="Accept"' },
  'nph-combobox': { type: 'string', a: "'Ada'", b: "'Grace'", empty: "''" },
  'nph-date-picker': { type: 'string', a: "'2026-10-20'", b: "'2026-11-03'", empty: "''" },
  'nph-input': { type: 'string', a: "'Ada'", b: "'Grace'", empty: "''" },
  'nph-input-otp': { type: 'string', a: "'1234'", b: "'5678'", empty: "''" },
  'nph-multi-combobox': {
    type: 'string[]',
    a: "['ada']",
    b: "['ada', 'grace']",
    empty: '[]',
    attributes: `[options]="[{ value: 'ada', text: 'Ada' }, { value: 'grace', text: 'Grace' }]"`,
  },
  'nph-radio': {
    type: 'string',
    a: "'card'",
    b: "'pix'",
    empty: "''",
    container: true,
    children: '<nph-radio name="method" value="card" text="Card" /><nph-radio name="method" value="pix" text="Pix" />',
  },
  'nph-rich-option': {
    type: 'boolean',
    a: 'true',
    b: 'false',
    empty: 'false',
    attributes: 'control="checkbox" submitValue="annual" text="Annual"',
  },
  'nph-rich-text-editor': { type: 'string', a: "'<p>Ada</p>'", b: "'<p>Grace</p>'", empty: "''" },
  'nph-select': {
    type: 'string',
    a: "'ada'",
    b: "'grace'",
    empty: "''",
    children: '<nph-option value="ada">Ada</nph-option><nph-option value="grace">Grace</nph-option>',
    imports: [['NphOptionComponent', 'nph-option']],
  },
  'nph-slider': { type: 'number', a: '20', b: '70', empty: '0' },
  'nph-textarea': { type: 'string', a: "'Ada'", b: "'Grace'", empty: "''" },
  'nph-tree-select': {
    type: 'string',
    a: "'ada'",
    b: "'grace'",
    empty: "''",
    attributes: `[items]="[{ id: 'ada', label: 'Ada' }, { id: 'grace', label: 'Grace' }]"`,
  },
};

/** The forms APIs the spike accepted, and the attribute each one puts on the host. */
const API_BINDINGS = {
  formField: (bound) => `[formField]="profile.value"${bound}`,
  formControl: (bound) => `[formControl]="control"${bound}`,
  ngModel: (bound) => `[(ngModel)]="bound"${bound}`,
};

function hostTemplate(tag, api, profile) {
  const attributes = profile.attributes === undefined ? '' : ` ${profile.attributes}`;
  const children = profile.children ?? '';
  const open = profile.container ? `<div nphRadioGroup role="radiogroup" ${API_BINDINGS[api](attributes)}>` : `<${tag} ${API_BINDINGS[api](attributes)}>`;
  const close = profile.container ? '</div>' : `</${tag}>`;
  return `@if (shown()) { ${open}${children}${close} }`;
}

/** The spec that drives every control of the table through the three forms APIs. */
export function renderFormControlsSpec(entries, notice) {
  const cases = entries.map(({ tag, entry }) => {
    const profile = CASE_PROFILES[tag];
    if (profile === undefined) {
      throw new GenerateError(tag, 'the generator has no test profile for this control: add it to CASE_PROFILES in scripts/form-control-render.mjs.');
    }
    return { tag, entry, profile, element: pascal(tag), group: entry.kind === 'group' };
  });
  const directiveOf = ({ element, group }) => (group ? `${element}GroupDirective` : `${element}ControlDirective`);
  const lines = [
    notice,
    "import { Component, Directive, signal, viewChild, type Type, type WritableSignal } from '@angular/core';",
    "import { type ComponentFixture, TestBed } from '@angular/core/testing';",
    "import { FormControl, FormsModule, NgModel, ReactiveFormsModule } from '@angular/forms';",
    "import { disabled, form, FormField, validate } from '@angular/forms/signals';",
  ];
  for (const item of cases) {
    const names = [directiveOf(item)];
    if (item.group) names.push(`${item.element}Component`);
    for (const [name, module] of item.profile.imports ?? []) {
      if (module !== item.tag) lines.push(`import { ${name} } from '../${module}/${module}.component';`);
    }
    lines.push(`import { ${names.sort().join(', ')} } from '../${item.tag}/${item.tag}.component';`);
  }
  lines.push(
    '',
    '/** What a test needs of a form, whichever API holds the value. */',
    'interface FormHost {',
    '  readonly shown: WritableSignal<boolean>;',
    '  get(): unknown;',
    '  set(value: unknown): void;',
    '  disable(off: boolean): void;',
    '  touched(): boolean;',
    '  /** Whether the form calls the value invalid, or `null` when the API has no validator in this spec. */',
    '  invalid(): boolean | null;',
    '  reset(): void;',
    '}',
    '',
    'const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);',
    '',
    '/** The part of a field the base host uses: the value, `touched`, `invalid` and `reset`. */',
    'interface FieldLike {',
    '  (): {',
    '    readonly value: { (): unknown; set(value: never): void };',
    '    touched(): boolean;',
    '    invalid(): boolean;',
    '    reset(value?: never): void;',
    '  };',
    '}',
    '',
    '/** Signal Forms: a field whose validator calls `empty` invalid, and that the test can disable. */',
    'abstract class FieldHost implements FormHost {',
    '  readonly shown = signal(true);',
    '  readonly off = signal(false);',
    '  protected abstract readonly leaf: FieldLike;',
    '  protected constructor(private readonly initial: unknown) {}',
    '  get(): unknown {',
    '    return this.leaf().value();',
    '  }',
    '  set(value: unknown): void {',
    '    this.leaf().value.set(value as never);',
    '  }',
    '  disable(off: boolean): void {',
    '    this.off.set(off);',
    '  }',
    '  touched(): boolean {',
    '    return this.leaf().touched();',
    '  }',
    '  invalid(): boolean {',
    '    return this.leaf().invalid();',
    '  }',
    '  reset(): void {',
    '    this.leaf().reset(this.initial as never);',
    '  }',
    '}',
    '',
    '/** Reactive forms: a non-nullable control, so `reset()` returns to the initial value. */',
    'abstract class ReactiveHost<T> implements FormHost {',
    '  readonly shown = signal(true);',
    '  readonly control: FormControl<T>;',
    '  protected constructor(initial: T, empty: T) {',
    '    this.control = new FormControl<T>(initial, {',
    '      nonNullable: true,',
    '      validators: [(control) => (same(control.value, empty) ? { empty: true } : null)],',
    '    });',
    '  }',
    '  get(): unknown {',
    '    return this.control.value;',
    '  }',
    '  set(value: unknown): void {',
    '    this.control.setValue(value as T);',
    '  }',
    '  disable(off: boolean): void {',
    '    if (off) this.control.disable();',
    '    else this.control.enable();',
    '  }',
    '  touched(): boolean {',
    '    return this.control.touched;',
    '  }',
    '  invalid(): boolean {',
    '    return this.control.invalid;',
    '  }',
    '  reset(): void {',
    '    this.control.reset();',
    '  }',
    '}',
    '',
    '/** Template-driven forms: `ngModel`, whose control the test reaches through the query. */',
    '@Directive()',
    'abstract class TemplateHost<T> implements FormHost {',
    '  readonly shown = signal(true);',
    '  readonly ngModel = viewChild(NgModel);',
    '  readonly bound: WritableSignal<T>;',
    '  protected constructor(private readonly initial: T) {',
    '    this.bound = signal(initial);',
    '  }',
    '  get(): unknown {',
    '    return this.ngModel()?.control.value ?? this.bound();',
    '  }',
    '  set(value: unknown): void {',
    '    this.bound.set(value as T);',
    '  }',
    '  disable(off: boolean): void {',
    '    if (off) this.ngModel()?.control.disable();',
    '    else this.ngModel()?.control.enable();',
    '  }',
    '  touched(): boolean {',
    '    return this.ngModel()?.control.touched ?? false;',
    '  }',
    '  invalid(): null {',
    '    return null;',
    '  }',
    '  reset(): void {',
    '    this.ngModel()?.control.reset(this.initial);',
    '  }',
    '}',
    '',
  );
  for (const item of cases) {
    const { tag, profile, element } = item;
    const directives = [directiveOf(item), ...(item.group ? [`${element}Component`] : []), ...(profile.imports ?? []).map(([name]) => name)];
    const hostImports = (api) => {
      const imports = [...directives];
      if (api === 'formField') imports.push('FormField');
      if (api === 'formControl') imports.push('ReactiveFormsModule');
      if (api === 'ngModel') imports.push('FormsModule');
      return imports.join(', ');
    };
    const bases = { formField: 'FieldHost', formControl: 'ReactiveHost', ngModel: 'TemplateHost' };
    for (const api of ['formField', 'formControl', 'ngModel']) {
      const hostClass = `${element}${api.charAt(0).toUpperCase()}${api.slice(1)}Host`;
      const body =
        api === 'formField'
          ? [
              `  readonly model = signal({ value: ${profile.a} });`,
              '  readonly profile = form(this.model, (path) => {',
              '    disabled(path.value, () => this.off());',
              `    validate(path.value, ({ value }) => (same(value(), ${profile.empty}) ? { kind: 'empty' } : undefined));`,
              '  });',
              '  protected readonly leaf = this.profile.value;',
              '  constructor() {',
              `    super(${profile.a});`,
              '  }',
            ]
          : [
              '  constructor() {',
              api === 'ngModel' ? `    super(${profile.a});` : `    super(${profile.a}, ${profile.empty});`,
              '  }',
            ];
      lines.push(
        '@Component({',
        `  imports: [${hostImports(api)}],`,
        `  template: \`${hostTemplate(tag, api, profile)}\`,`,
        '})',
        api === 'formField' ? `class ${hostClass} extends FieldHost {` : `class ${hostClass} extends ${bases[api]}<${profile.type}> {`,
        ...body,
        '}',
        '',
      );
    }
  }
  lines.push(
    'type Api = \'formField\' | \'formControl\' | \'ngModel\';',
    "const APIS: readonly Api[] = ['formField', 'formControl', 'ngModel'];",
    '',
    'interface FormCase {',
    '  readonly tag: string;',
    '  /** The property the control holds: `checked` for a checkbox, `value` for the others. */',
    "  readonly prop: 'value' | 'checked';",
    '  /** The event the value rises on: `input` when the element fires it, `change` otherwise. */',
    "  readonly event: 'input' | 'change';",
    '  /** The `input` event comes from the native control inside the element: the person types there. */',
    '  readonly native: boolean;',
    '  /** A group of radios: the host of the control is the container, and the person picks a radio. */',
    '  readonly group: boolean;',
    '  readonly a: unknown;',
    '  readonly b: unknown;',
    '  readonly empty: unknown;',
    '  readonly hosts: Record<Api, Type<FormHost>>;',
    '}',
    '',
    'const CASES: readonly FormCase[] = [',
  );
  for (const { tag, entry, profile, element, group } of cases) {
    lines.push(
      '  {',
      `    tag: '${tag}',`,
      `    prop: '${entry.kind === 'checked' ? 'checked' : 'value'}',`,
      `    event: '${riseEvent(entry)}',`,
      `    native: ${(entry.native ?? []).includes(riseEvent(entry))},`,
      `    group: ${group},`,
      `    a: ${profile.a},`,
      `    b: ${profile.b},`,
      `    empty: ${profile.empty},`,
      `    hosts: { formField: ${element}FormFieldHost, formControl: ${element}FormControlHost, ngModel: ${element}NgModelHost },`,
      '  },',
    );
  }
  lines.push(
    '];',
    '',
    'const RADIOS = \'nph-radio\';',
    'type Radio = HTMLElement & { checked: boolean; disabled: boolean; invalid: boolean; value: string };',
    '',
    '/** The element the form is bound to: the container for a group of radios, the element itself for the others. */',
    'function target(c: FormCase, root: HTMLElement): HTMLElement | null {',
    "  return root.querySelector<HTMLElement>(c.group ? '[nphRadioGroup]' : c.tag);",
    '}',
    '',
    'function current(c: FormCase, element: HTMLElement): unknown {',
    '  if (c.group) return [...element.querySelectorAll<Radio>(RADIOS)].find((radio) => radio.checked)?.value ?? \'\';',
    '  return (element as unknown as Record<string, unknown>)[c.prop];',
    '}',
    '',
    '/** The person changes the element: a radio is picked, a text is typed in the native control, the others take the value. */',
    'function change(c: FormCase, element: HTMLElement, value: unknown): void {',
    '  if (c.group) {',
    '    element.querySelector<Radio>(`${RADIOS}[value="${String(value)}"]`)?.click();',
    '    return;',
    '  }',
    '  if (c.native) {',
    "    const inner = element.shadowRoot?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea');",
    '    if (inner == null) throw new Error(`${c.tag} drew no native control`);',
    '    inner.value = String(value);',
    '    inner.dispatchEvent(new Event(c.event, { bubbles: true, composed: true }));',
    '    return;',
    '  }',
    '  (element as unknown as Record<string, unknown>)[c.prop] = value;',
    '  element.dispatchEvent(new Event(c.event, { bubbles: true, composed: true }));',
    '}',
    '',
    'function isDisabled(c: FormCase, element: HTMLElement): boolean {',
    '  if (c.group) return [...element.querySelectorAll<Radio>(RADIOS)].every((radio) => radio.disabled);',
    '  return (element as unknown as { disabled: boolean }).disabled;',
    '}',
    '',
    'function isMarkedInvalid(c: FormCase, element: HTMLElement): boolean {',
    '  if (c.group) return [...element.querySelectorAll<Radio>(RADIOS)].some((radio) => radio.invalid);',
    '  return (element as unknown as { invalid?: boolean }).invalid === true;',
    '}',
    '',
    'async function settle(fixture: ComponentFixture<unknown>): Promise<void> {',
    '  await fixture.whenStable();',
    '  await Promise.resolve();',
    '  await fixture.whenStable();',
    '}',
    '',
    'async function open(c: FormCase, api: Api) {',
    '  const fixture = TestBed.createComponent(c.hosts[api]);',
    '  await settle(fixture);',
    '  const find = (): HTMLElement | null => target(c, fixture.nativeElement as HTMLElement);',
    '  const element = find();',
    '  if (element === null) throw new Error(`${c.tag} was not rendered`);',
    '  return { fixture, host: fixture.componentInstance, element, find };',
    '}',
    '',
    "describe.each(CASES)('$tag as a form control', (c) => {",
    "  describe.each(APIS)('with %s', (api) => {",
    "    it('shows the value the form holds, and follows it', async () => {",
    '      const { fixture, host, element } = await open(c, api);',
    '      expect(current(c, element)).toEqual(c.a);',
    '      host.set(c.b);',
    '      await settle(fixture);',
    '      expect(current(c, element)).toEqual(c.b);',
    '    });',
    '',
    "    it('rises the value to the form when the person changes it', async () => {",
    '      const { fixture, host, element } = await open(c, api);',
    '      change(c, element, c.b);',
    '      await settle(fixture);',
    '      expect(host.get()).toEqual(c.b);',
    '    });',
    '',
    "    it('is disabled by the form, and enabled again', async () => {",
    '      const { fixture, host, element } = await open(c, api);',
    '      expect(isDisabled(c, element)).toBe(false);',
    '      host.disable(true);',
    '      await settle(fixture);',
    '      expect(isDisabled(c, element)).toBe(true);',
    '      host.disable(false);',
    '      await settle(fixture);',
    '      expect(isDisabled(c, element)).toBe(false);',
    '    });',
    '',
    "    it('is touched when the focus leaves it', async () => {",
    '      const { fixture, host, element } = await open(c, api);',
    '      expect(host.touched()).toBe(false);',
    "      element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));",
    '      await settle(fixture);',
    '      expect(host.touched()).toBe(true);',
    '    });',
    '',
    "    it('goes back to the initial value when the form is reset', async () => {",
    '      const { fixture, host, element } = await open(c, api);',
    '      change(c, element, c.b);',
    '      await settle(fixture);',
    '      expect(current(c, element)).toEqual(c.b);',
    '      host.reset();',
    '      await settle(fixture);',
    '      expect(current(c, element)).toEqual(c.a);',
    '    });',
    '',
    "    it('shows the state of the form again when the element is created again', async () => {",
    '      const { fixture, host, element, find } = await open(c, api);',
    '      change(c, element, c.b);',
    '      await settle(fixture);',
    '      host.shown.set(false);',
    '      await settle(fixture);',
    '      expect(find()).toBeNull();',
    '      host.shown.set(true);',
    '      await settle(fixture);',
    '      const again = find();',
    '      expect(again).not.toBeNull();',
    '      expect(current(c, again as HTMLElement)).toEqual(c.b);',
    '    });',
    '',
    "    it('never writes invalid on the element, whatever the form says of the value', async () => {",
    '      const { fixture, host, element } = await open(c, api);',
    '      /* The template-driven host has no validator in this spec. */',
    '      if (host.invalid() === null) return;',
    '      host.set(c.empty);',
    "      element.dispatchEvent(new FocusEvent('focusout', { bubbles: true, composed: true }));",
    '      await settle(fixture);',
    '      expect(host.invalid()).toBe(true);',
    '      expect(isMarkedInvalid(c, element)).toBe(false);',
    '    });',
    '  });',
    '});',
    '',
  );
  return lines.join('\n');
}
