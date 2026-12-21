import { createContext, useContext } from 'react';
/**
 * The `nph-shell` element of the frame. A page puts its `nph-footer-action-bar` in the `actions` slot of the Shell with a portal to it, so the
 * bar stays at the bottom of the content column while the page scrolls.
 */
export const ShellElementContext = createContext<HTMLElement | null>(null);
/** The element of the Shell, or `null` before it mounts and outside the frame, as in a test. */
export function useShellElement(): HTMLElement | null {
  return useContext(ShellElementContext);
}
