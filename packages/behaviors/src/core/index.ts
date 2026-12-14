/**
 * The pure core of the Nephos behaviors (P145): no DOM, no clock, no global. Keys come as data
 * (`KeyInput`), items as counts or labels, and timers as parameters.
 */
export { findArrowOffset, type ArrowAlignment, type ArrowOffsetInput, type ArrowSide } from './arrow';
export { hasCommandModifier, type KeyInput } from './keys';
export { LISTBOX_PAGE_STEP, stepIndex } from './listbox';
export { findDropIndex, findMoveTarget, reorder, type ReorderMove } from './reorder';
export { createPending, type Pending } from './pending';
export { nextIndex, pickTabStop, type NextIndexOptions, type Orientation } from './roving';
export {
  TYPEAHEAD_TIMEOUT,
  createTypeahead,
  findTypeahead,
  type Cancel,
  type FindTypeaheadOptions,
  type Schedule,
  type Typeahead,
  type TypeaheadOptions,
  type TypeaheadStart,
} from './typeahead';
