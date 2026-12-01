/**
 * A key as data: the `key` of a keyboard event and its modifiers. A `KeyboardEvent` already has
 * this shape, so a component passes the event itself, and the core never names a DOM type.
 */
export interface KeyInput {
  readonly key: string;
  readonly altKey?: boolean;
  readonly ctrlKey?: boolean;
  readonly metaKey?: boolean;
  readonly shiftKey?: boolean;
}

/** Alt, Control or Meta is held: the key belongs to a shortcut, not to the navigation. */
export function hasCommandModifier(input: KeyInput): boolean {
  return input.altKey === true || input.ctrlKey === true || input.metaKey === true;
}
