import { describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, ref } from 'vue';
import { NPH_BREAKPOINTS } from './breakpoints';
import { NPH_COMPACT_QUERY, nphAtLeastQuery, useNphAtLeast, useNphCompact, useNphMediaQuery } from './platform';

describe('the platform composables (P151)', () => {
  it('write the queries the components write in their CSS', () => {
    expect(NPH_COMPACT_QUERY).toBe(`(width < ${NPH_BREAKPOINTS.md})`);
    expect(nphAtLeastQuery('md')).toBe(`(width >= ${NPH_BREAKPOINTS.md})`);
  });

  it('read the viewport of the browser', async () => {
    const seen: Record<string, boolean> = {};
    const Probe = defineComponent({
      setup() {
        const compact = useNphCompact();
        const atLeastMd = useNphAtLeast('md');
        return () => {
          seen.compact = compact.value;
          seen.atLeastMd = atLeastMd.value;
          return null;
        };
      },
    });
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp(Probe);
    app.mount(host);
    await nextTick();
    expect(seen.compact).toBe(window.matchMedia(NPH_COMPACT_QUERY).matches);
    expect(seen.atLeastMd).toBe(!seen.compact);
    app.unmount();
    host.remove();
  });

  it('follow a query that is a ref', async () => {
    const query = ref('(width >= 0px)');
    let matches!: ReturnType<typeof useNphMediaQuery>;
    const Probe = defineComponent({
      setup() {
        matches = useNphMediaQuery(query);
        return () => null;
      },
    });
    const host = document.createElement('div');
    const app = createApp(Probe);
    app.mount(host);
    expect(matches.value).toBe(true);
    query.value = '(width < 1px)';
    await nextTick();
    expect(matches.value).toBe(false);
    app.unmount();
  });

  it('add one listener per query, however many components read it, and remove it with the last one', async () => {
    const add = vi.spyOn(MediaQueryList.prototype, 'addEventListener');
    const remove = vi.spyOn(MediaQueryList.prototype, 'removeEventListener');
    const Probe = defineComponent({
      setup() {
        useNphCompact();
        useNphCompact();
        return () => null;
      },
    });
    const host = document.createElement('div');
    document.body.append(host);
    const app = createApp({ render: () => h('div', [h(Probe), h(Probe), h(Probe)]) });
    app.mount(host);
    await nextTick();
    expect(add.mock.calls.filter(([name]) => name === 'change')).toHaveLength(1);
    app.unmount();
    expect(remove.mock.calls.filter(([name]) => name === 'change')).toHaveLength(1);
    host.remove();
    vi.restoreAllMocks();
  });
});
