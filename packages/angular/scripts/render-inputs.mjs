/**
 * What the generator of the Angular components and the one of the form controls share: the error of the generator and the way an input
 * is written. They live apart so that `generate.mjs` and `form-control-render.mjs` do not import each other.
 */
import { createGenerateError } from '../../../scripts/wrapper-read-lib.mjs';

/** Thrown for every input the generator cannot resolve; the message names the element. */
export const GenerateError = createGenerateError('angular');

/** The declaration of one input, with its type written out so the declaration file keeps the name (`NphX['y']`). */
export function inputDeclaration(element, field) {
  return field.boolean
    ? `  readonly ${field.name}: InputSignalWithTransform<${element}['${field.name}'] | undefined, unknown> = input<${element}['${field.name}'] | undefined, unknown>(undefined, { transform: booleanAttribute });`
    : `  readonly ${field.name}: InputSignal<${element}['${field.name}'] | undefined> = input<${element}['${field.name}']>();`;
}

/**
 * One input of a component, written as a setter that puts the value on the property of the element, and a getter that reads it back.
 * No signal and no `effect`: the value reaches the element when Angular binds it. A value that is `undefined` writes nothing, so an
 * input that is bound to `undefined` leaves the default of the element as an input that is not bound does. A boolean input is the
 * attribute `<nph-button disabled>` read as `true`, as `booleanAttribute` does.
 */
export function inputSetter(element, field) {
  return [
    field.boolean ? '  @Input({ transform: booleanAttribute })' : '  @Input()',
    `  set ${field.name}(value: ${element}['${field.name}'] | undefined) { if (value !== undefined) this.element.${field.name} = value; }`,
    `  get ${field.name}(): ${element}['${field.name}'] { return this.element.${field.name}; }`,
  ];
}
