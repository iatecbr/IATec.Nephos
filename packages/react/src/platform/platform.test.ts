import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { NPH_BREAKPOINTS } from './breakpoints';
import { NPH_COMPACT_QUERY, nphAtLeastQuery, useNphAtLeast, useNphCompact } from './platform';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('the platform hooks (P147)', () => {
  it('write the queries the components write in their CSS', () => {
    expect(NPH_COMPACT_QUERY).toBe(`(width < ${NPH_BREAKPOINTS.md})`);
    expect(nphAtLeastQuery('md')).toBe(`(width >= ${NPH_BREAKPOINTS.md})`);
  });

  it('read the viewport of the browser', async () => {
    const seen: Record<string, boolean> = {};
    const Probe = () => {
      seen.compact = useNphCompact();
      seen.atLeastMd = useNphAtLeast('md');
      return null;
    };
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => root.render(createElement(Probe)));
    expect(seen.compact).toBe(window.matchMedia(NPH_COMPACT_QUERY).matches);
    expect(seen.atLeastMd).toBe(!seen.compact);
    await act(async () => root.unmount());
    host.remove();
  });

  it('add one listener per query, however many components read it, and remove it with the last one', async () => {
    const add = vi.spyOn(MediaQueryList.prototype, 'addEventListener');
    const remove = vi.spyOn(MediaQueryList.prototype, 'removeEventListener');
    const Probe = () => {
      useNphCompact();
      useNphCompact();
      return null;
    };
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => root.render(createElement('div', null, createElement(Probe), createElement(Probe), createElement(Probe))));
    expect(add.mock.calls.filter(([name]) => name === 'change')).toHaveLength(1);
    await act(async () => root.unmount());
    expect(remove.mock.calls.filter(([name]) => name === 'change')).toHaveLength(1);
    host.remove();
    vi.restoreAllMocks();
  });
});
