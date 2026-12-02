import type { FieldTree } from '@angular/forms/signals';

/**
 * The error a field shows in `nph-field`: its first message, once the person has left the field or tried to submit. Before that the
 * form says nothing. This is a choice of the application and not a rule of the library: `nph-field` draws whatever `error` it is given.
 */
export function fieldMessage<T>(field: FieldTree<T>): string {
  const state = field();
  return state.touched() && state.invalid() ? (state.errors()[0]?.message ?? '') : '';
}
