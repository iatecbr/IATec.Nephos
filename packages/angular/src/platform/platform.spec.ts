import { TestBed } from '@angular/core/testing';
import { page } from 'vitest/browser';
import { NPH_BREAKPOINTS } from './breakpoints';
import { NPH_COMPACT_QUERY, NphPlatform } from './platform';

/** Waits until the signal holds the value: the media query reports the new viewport on its change event. */
async function until(read: () => boolean, value: boolean): Promise<void> {
  await expect.poll(read, { timeout: 2000 }).toBe(value);
}

describe('NphPlatform', () => {
  afterEach(async () => {
    await page.viewport(1024, 768);
  });

  it('uses the query of the compact screen of the components', () => {
    expect(NPH_COMPACT_QUERY).toBe('(width < 48rem)');
    expect(NPH_BREAKPOINTS.md).toBe('48rem');
  });

  it('changes compact when the window crosses 48rem', async () => {
    await page.viewport(1024, 768);
    const platform = TestBed.inject(NphPlatform);
    await until(() => platform.compact(), false);

    await page.viewport(767, 768);
    await until(() => platform.compact(), true);

    await page.viewport(768, 768);
    await until(() => platform.compact(), false);
  });

  it('answers atLeast with the breakpoints of design.md', async () => {
    await page.viewport(1100, 768);
    const platform = TestBed.inject(NphPlatform);
    const md = platform.atLeast('md');
    const lg = platform.atLeast('lg');
    const xl = platform.atLeast('xl');
    await until(() => lg(), true);
    expect(md()).toBe(true);
    expect(xl()).toBe(false);

    await page.viewport(1000, 768);
    await until(() => lg(), false);
    expect(md()).toBe(true);
  });

  it('gives one signal per query', () => {
    const platform = TestBed.inject(NphPlatform);
    expect(platform.matches('(width >= 64rem)')).toBe(platform.atLeast('lg'));
    expect(platform.matches(NPH_COMPACT_QUERY)).toBe(platform.compact);
  });
});
