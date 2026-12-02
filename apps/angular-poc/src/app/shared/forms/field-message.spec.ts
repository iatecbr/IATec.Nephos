/** The message of a field: the first error, but only once the person left the field or tried to submit. */
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, required, submit, validate } from '@angular/forms/signals';
import { fieldMessage } from './field-message';

function create() {
  const model = signal({ name: '', code: 'x' });
  return TestBed.runInInjectionContext(() =>
    form(model, (path) => {
      required(path.name, { message: 'Name is required' });
      validate(path.name, ({ value }) => (value() === 'bad' ? { kind: 'other', message: 'Another problem' } : undefined));
      validate(path.code, ({ value }) => (value() === 'x' ? { kind: 'code' } : undefined));
    }),
  );
}

describe('the message of a field', () => {
  it('is empty before the field was touched, even when the field is invalid', () => {
    const tree = create();
    expect(tree.name().invalid()).toBe(true);
    expect(fieldMessage(tree.name)).toBe('');
  });

  it('is the first message once the field was touched', () => {
    const tree = create();
    tree.name().markAsTouched();
    expect(fieldMessage(tree.name)).toBe('Name is required');
  });

  it('is empty for a touched field that is valid', () => {
    const tree = create();
    tree.name().value.set('Ada');
    tree.name().markAsTouched();
    expect(tree.name().invalid()).toBe(false);
    expect(fieldMessage(tree.name)).toBe('');
  });

  it('follows the field when its error changes', () => {
    const tree = create();
    tree.name().markAsTouched();
    tree.name().value.set('bad');
    expect(fieldMessage(tree.name)).toBe('Another problem');
  });

  it('is empty when the error has no message', () => {
    const tree = create();
    tree.code().markAsTouched();
    expect(tree.code().invalid()).toBe(true);
    expect(fieldMessage(tree.code)).toBe('');
  });

  it('shows the messages of every field once a submit was tried', async () => {
    const tree = create();
    await submit(tree, async () => undefined);
    expect(fieldMessage(tree.name)).toBe('Name is required');
  });
});
