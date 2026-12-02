import * as api from './public-api';

describe('@iatec/nephos-angular', () => {
  it('runs in Chromium', () => {
    expect(navigator.userAgent).toContain('Chrome');
    expect(globalThis.customElements).toBeDefined();
  });

  it('exports the configuration and the platform', () => {
    expect(Object.keys(api).sort()).toEqual([
      'NPH_BREAKPOINTS',
      'NPH_COMPACT_QUERY',
      'NPH_LABELS',
      'NphPlatform',
      'injectLabel',
      'makeNephosFeature',
      'mergeDefaults',
      'provideNephos',
      'readLabel',
      'withLabels',
    ]);
  });
});
