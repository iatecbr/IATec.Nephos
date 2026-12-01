import * as api from './public-api';

describe('@iatec/nephos-angular', () => {
  it('runs in Chromium and exports nothing yet', () => {
    expect(navigator.userAgent).toContain('Chrome');
    expect(globalThis.customElements).toBeDefined();
    expect(Object.keys(api)).toEqual([]);
  });
});
