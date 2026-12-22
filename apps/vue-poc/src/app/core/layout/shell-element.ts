import { inject, shallowRef, type InjectionKey, type Ref } from 'vue';

/**
 * The `nph-shell` element of the frame. A page puts its `nph-footer-action-bar` in the `actions` slot of the Shell with a `Teleport` to it,
 * so the bar stays at the bottom of the content column while the page scrolls.
 */
export const SHELL_ELEMENT: InjectionKey<Readonly<Ref<HTMLElement | null>>> = Symbol('shell-element');

/** The element of the Shell, or `null` before it mounts and outside the frame, as in a test. */
export function useShellElement(): Readonly<Ref<HTMLElement | null>> {
  return inject(SHELL_ELEMENT, shallowRef(null));
}
