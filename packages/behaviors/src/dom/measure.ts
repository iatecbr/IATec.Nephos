/**
 * A token that is a length, in pixels, as it computes inside `parent`: a hidden probe takes it as its
 * inline size for one measure and leaves. The tokens are in `rem`, so the probe gives them back in
 * the pixels the browser uses.
 */
export function measureLength(parent: Element | DocumentFragment, token: string): number {
  const probe = document.createElement('span');
  probe.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${token});`;
  parent.append(probe);
  const value = probe.getBoundingClientRect().width;
  probe.remove();
  return value;
}
