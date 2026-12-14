/**
 * Tests of `nph-dashboard-with-cards-and-charts`, the Dashboard with cards and charts layout (DSA-200),
 * in a real browser (P21, item 5): the columns, the heights of a row, the width of a chart and the focus
 * order only exist where there is layout.
 *
 * They prove the contract accepted in Figma (documentation `3172:5704`, COMPONENT_SET `2823:22061`),
 * recorded as text in the evidence of the `figma-docs-accepted` gate of DSA-200: the order of the page, one
 * period selector for the whole page and the time of the last update, the two lists of cards named by the
 * page, the headings with no skipped level, the state of each card on its own with the header of the chart
 * card in view, the retry of one card only, the indicators in one row from 1024 px of container and in
 * pairs below it, the charts half and half and one below the other, the chart that follows the width of
 * its card, the table out of the phone, the focus ring room and the token contract.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-500.css';
import '@fontsource/noto-sans/latin-600.css';
import '../../tokens/generated/tokens.css';
import tokensCss from '../../tokens/generated/tokens.css?raw';
import componentCss from './nph-dashboard-with-cards-and-charts.css?raw';
import {
  NPH_DASHBOARD_INDICATOR_STATES,
  NPH_DASHBOARD_PERIOD_CHANGE_EVENT,
  NPH_DASHBOARD_PHONE_BELOW,
  NPH_DASHBOARD_RETRY_EVENT,
  NphDashboardWithCardsAndCharts,
} from './nph-dashboard-with-cards-and-charts';
import type { NphDashboardChart, NphDashboardIndicator, NphDashboardPeriodChangeDetail, NphDashboardRetryDetail } from './nph-dashboard-with-cards-and-charts';
import type { NphCard } from '../../components/nph-card/nph-card';
import type { NphChart } from '../../components/nph-chart/nph-chart';

beforeAll(async () => {
  await document.fonts.load('400 14px "Noto Sans"');
  await document.fonts.load('500 14px "Noto Sans"');
  await document.fonts.load('600 14px "Noto Sans"');
  await document.fonts.ready;
});

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-nph-color-scheme');
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const frame = (): Promise<void> => new Promise((resolve) => requestAnimationFrame(() => resolve()));

const indicator = (index: number, extra: Partial<NphDashboardIndicator> = {}): NphDashboardIndicator => ({
  id: `indicator-${index}`,
  title: `Indicator ${index}`,
  description: `Description ${index}`,
  value: `${index * 100}`,
  change: '12%',
  changeLabel: 'up 12% vs last month',
  direction: 'up',
  sense: 'positive',
  comparison: 'vs last month',
  ...extra,
});

const INDICATORS = [1, 2, 3, 4, 5].map((index) => indicator(index));

const chartCard = (id: string, type: 'stacked-vertical' | 'horizontal-bar', extra: Partial<NphDashboardChart> = {}): NphDashboardChart => ({
  id,
  title: `Chart ${id}`,
  description: `Description of ${id}`,
  type,
  categories: ['Jan', 'Feb', 'Mar'],
  series: type === 'horizontal-bar' ? [{ name: 'GB', values: [30, 20, 10] }] : [
    { name: 'Signed', values: [40, 50, 60] },
    { name: 'Pending', values: [10, 20, 5] },
  ],
  summary: `Summary of ${id}`,
  ...extra,
});

const CHARTS = [chartCard('packages', 'stacked-vertical'), chartCard('storage', 'horizontal-bar')];

const PERIODS = [
  { value: 'month', label: 'This month' },
  { value: 'quarter', label: 'This quarter' },
];

interface MountOptions {
  width?: number;
  props?: Partial<NphDashboardWithCardsAndCharts>;
  table?: boolean;
  header?: boolean;
}

async function mount({ width = 1280, props = {}, table = true, header = true }: MountOptions = {}): Promise<NphDashboardWithCardsAndCharts> {
  const holder = document.createElement('div');
  holder.style.inlineSize = `${width}px`;
  holder.id = 'holder';
  const page = document.createElement('nph-dashboard-with-cards-and-charts') as NphDashboardWithCardsAndCharts;
  page.setAttribute('period-label', 'Period');
  page.setAttribute('updated-text', 'Updated today, 08:00');
  page.setAttribute('indicators-label', 'Indicators');
  page.setAttribute('charts-label', 'Charts');
  page.setAttribute('loading-label', 'Loading the indicator');
  page.setAttribute('error-text', 'Could not load');
  page.setAttribute('retry-label', 'Try again');
  page.setAttribute('table-title', 'Packages of the period');
  page.setAttribute('table-description', 'Every package of the period');
  page.setAttribute('period', 'month');
  Object.assign(page, {
    periods: PERIODS,
    indicators: INDICATORS,
    charts: CHARTS,
    chartTexts: { retryLabel: 'Try again', errorMessage: 'Could not load the chart.', loadingLabel: 'Loading the chart.', viewTableLabel: 'View as table', viewChartLabel: 'View as chart' },
    ...props,
  });
  if (header) {
    const heading = document.createElement('nph-page-header');
    heading.slot = 'header';
    heading.textContent = 'Consumption report';
    page.append(heading);
  }
  if (table) {
    const block = document.createElement('div');
    block.slot = 'table';
    block.id = 'table-block';
    const button = document.createElement('button');
    button.textContent = 'Table action';
    block.append(button);
    page.append(block);
  }
  holder.append(page);
  document.body.append(holder);
  await settled(page);
  return page;
}

async function settled(page: NphDashboardWithCardsAndCharts): Promise<void> {
  for (let round = 0; round < 4; round += 1) {
    await page.updateComplete;
    await frame();
    const pieces = [...(page.shadowRoot?.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('nph-card, nph-chart, nph-select, nph-icon, nph-button') ?? [])];
    await Promise.all(pieces.map((piece) => piece.updateComplete));
  }
  await frame();
}

const root = (page: NphDashboardWithCardsAndCharts): ShadowRoot => page.shadowRoot as ShadowRoot;
const all = <T extends Element>(page: NphDashboardWithCardsAndCharts, selector: string): T[] => [...root(page).querySelectorAll<T>(selector)];
const one = <T extends Element>(page: NphDashboardWithCardsAndCharts, selector: string): T => {
  const found = root(page).querySelector<T>(selector);
  if (found === null) throw new Error(`no ${selector} in the shadow root`);
  return found;
};
const box = (element: Element): DOMRect => element.getBoundingClientRect();
const indicatorCards = (page: NphDashboardWithCardsAndCharts): NphCard[] => all<NphCard>(page, '.indicators nph-card');
const chartCards = (page: NphDashboardWithCardsAndCharts): NphCard[] => all<NphCard>(page, '.charts nph-card');
const charts = (page: NphDashboardWithCardsAndCharts): NphChart[] => all<NphChart>(page, 'nph-chart');
const status = (page: NphDashboardWithCardsAndCharts): string => (one<HTMLElement>(page, '[role="status"]').textContent ?? '').trim();

/** The distinct left edges of the cards of the first row of a list: the number of columns of the row. */
function firstRow(cards: HTMLElement[]): HTMLElement[] {
  const top = box(cards[0] as HTMLElement).top;
  return cards.filter((card) => Math.abs(box(card).top - top) < 1);
}

/** The width of the content of the chart card: the card box without its border and padding. */
function resize(width: number): Promise<void> {
  (document.getElementById('holder') as HTMLElement).style.inlineSize = `${width}px`;
  return frame();
}

describe('registration, defaults and invalid input', () => {
  it('is registered with the nph- prefix and a bare element draws nothing', async () => {
    expect(customElements.get('nph-dashboard-with-cards-and-charts')).toBe(NphDashboardWithCardsAndCharts);
    const bare = document.createElement('nph-dashboard-with-cards-and-charts') as NphDashboardWithCardsAndCharts;
    document.body.append(bare);
    await bare.updateComplete;
    expect(bare.indicators).toEqual([]);
    expect(bare.charts).toEqual([]);
    expect(bare.periods).toEqual([]);
    expect(bare.getAttribute('role')).toBeNull();
    expect(bare.hasAttribute('data-nph-rendered')).toBe(true);
    expect(root(bare).querySelectorAll('nph-card').length).toBe(0);
  });

  it('the states of an indicator are the three of the contract', () => {
    expect([...NPH_DASHBOARD_INDICATOR_STATES]).toEqual(['ready', 'loading', 'error']);
  });

  it('the public API is exactly the one the sheet declares', () => {
    const declared = [...(NphDashboardWithCardsAndCharts as unknown as { elementProperties: Map<string, unknown> }).elementProperties.keys()]
      .filter((name) => !['phone', 'hasTable', 'hasHeader', 'announced'].includes(name))
      .sort();
    expect(declared).toEqual(
      [
        'periods',
        'period',
        'periodLabel',
        'updatedText',
        'indicators',
        'charts',
        'chartTexts',
        'locale',
        'indicatorsLabel',
        'chartsLabel',
        'loadingLabel',
        'errorText',
        'retryLabel',
        'tableTitle',
        'tableDescription',
      ].sort(),
    );
  });

  it('a list that is not a list draws nothing and says so only in development', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const page = await mount({ props: { indicators: 'none' as unknown as NphDashboardIndicator[] } });
    expect(page.hasAttribute('data-nph-rendered')).toBe(false);
    expect(root(page).querySelectorAll('nph-card').length).toBe(0);
    expect(error).toHaveBeenCalledTimes(1);
  });

  it('an indicator state and a chart type outside the lists are left out, with a message', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const page = await mount({
      props: {
        indicators: [indicator(1), indicator(2, { state: 'broken' as never })],
        charts: [chartCard('a', 'stacked-vertical'), { ...chartCard('b', 'horizontal-bar'), type: 'pie' as never }],
      },
    });
    expect(indicatorCards(page).length).toBe(1);
    expect(chartCards(page).length).toBe(1);
    expect(error).toHaveBeenCalledTimes(2);
  });

  it('warns once about a repeated id, a period outside the list, a table with no title and a page with nothing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    await mount({ props: { indicators: [indicator(1), indicator(1)], period: 'decade', tableTitle: '' } });
    const messages = warn.mock.calls.map((call) => String(call[0]));
    expect(messages.some((message) => message.includes('"id" is repeated'))).toBe(true);
    expect(messages.some((message) => message.includes('period "decade"'))).toBe(true);
    expect(messages.some((message) => message.includes('"table-title" is empty'))).toBe(true);
    document.body.replaceChildren();
    warn.mockClear();
    await mount({ props: { indicators: [], charts: [] } });
    expect(warn.mock.calls.some((call) => String(call[0]).includes('no indicator and no chart'))).toBe(true);
  });
});

describe('order of the page and semantics', () => {
  it('goes from the header to the period, the indicators, the charts and the table', async () => {
    const page = await mount();
    const order = [one(page, '.header'), one(page, '.period'), one(page, '.indicators'), one(page, '.charts'), one(page, '.table')].map((element) => box(element).top);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(order).size).toBe(5);
  });

  it('the indicators and the charts are two named lists, one item per card', async () => {
    const page = await mount();
    const lists = all<HTMLElement>(page, 'ul.cards');
    expect(lists.map((list) => list.getAttribute('aria-label'))).toEqual(['Indicators', 'Charts']);
    expect(lists.map((list) => list.getAttribute('role'))).toEqual(['list', 'list']);
    expect(lists.map((list) => list.children.length)).toEqual([5, 2]);
    for (const list of lists) {
      for (const item of list.children) expect(item.localName).toBe('li');
    }
  });

  it('every card title is a heading of level 2, the table title is an h2, and the page header holds the only h1', async () => {
    const page = await mount();
    const cards = [...indicatorCards(page), ...chartCards(page)];
    expect(cards.length).toBe(7);
    for (const card of cards) {
      expect(card.headingLevel).toBe(2);
      const heading = card.shadowRoot?.querySelector('[role="heading"]');
      expect(heading?.getAttribute('aria-level')).toBe('2');
    }
    expect(one(page, 'h2.table-title').textContent).toBe('Packages of the period');
    expect(root(page).querySelectorAll('h1, h3').length).toBe(0);
  });

  it('the indicator takes no focus and the Tab order follows the page: the period, then the table', async () => {
    const page = await mount({ props: { indicators: [indicator(1), indicator(2)], charts: [] } });
    await userEvent.tab();
    const select = one<HTMLElement>(page, 'nph-select');
    expect(page.shadowRoot?.activeElement).toBe(select);
    await userEvent.tab();
    expect(document.activeElement?.textContent).toBe('Table action');
    for (const card of indicatorCards(page)) expect(card.matches(':focus-within')).toBe(false);
  });

  it('the period selector is named by period-label and there is only one on the page', async () => {
    const page = await mount();
    const selects = all<HTMLElement & { label: string }>(page, 'nph-select');
    expect(selects.length).toBe(1);
    expect(selects[0]?.label).toBe('Period');
    expect(selects[0]?.getAttribute('icon')).toBe('calendar');
    expect(selects[0]?.getAttribute('start')).toBe('icon');
  });

  it('the indicator reads the change as one sentence for a screen reader and hides the pieces', async () => {
    const page = await mount();
    const first = indicatorCards(page)[0] as NphCard;
    expect(first.querySelector('.sr')?.textContent).toBe('up 12% vs last month');
    expect(first.querySelector('.delta-number')?.getAttribute('aria-hidden')).toBe('true');
    expect(first.querySelector('.delta-comparison')?.getAttribute('aria-hidden')).toBe('true');
    expect(first.querySelector('nph-icon.delta')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('a steady change draws the minus and a downward one turns the arrow, with the sense on the host', async () => {
    const page = await mount({
      props: { indicators: [indicator(1, { direction: 'steady', sense: 'neutral' }), indicator(2, { direction: 'down', sense: 'negative' })] },
    });
    const [steady, down] = indicatorCards(page);
    expect(steady?.querySelector('nph-icon.delta')?.getAttribute('name')).toBe('minus');
    expect(down?.querySelector('nph-icon.delta')?.getAttribute('data-direction')).toBe('down');
    expect(down?.querySelector('.highlight')?.getAttribute('data-sense')).toBe('negative');
  });

  it('an indicator empty in the period shows the value and no change', async () => {
    const page = await mount({ props: { indicators: [indicator(1, { value: '0', change: '', changeLabel: '', comparison: '' })] } });
    const card = indicatorCards(page)[0] as NphCard;
    expect(card.querySelector('.highlight-value')?.textContent).toBe('0');
    expect(card.querySelector('.highlight-change')).toBeNull();
  });
});

describe('the period and the time of the last update', () => {
  it('shows the update text and keeps the status region empty on the first render', async () => {
    const page = await mount();
    expect(one(page, '.updated').textContent).toBe('Updated today, 08:00');
    expect(status(page)).toBe('');
    expect(one(page, '[role="status"]').getAttribute('aria-live')).toBeNull();
  });

  it('puts the period at the start of the row and the update text at the end, centered in height', async () => {
    const page = await mount();
    const select = box(one(page, 'nph-select'));
    const updated = box(one(page, '.updated'));
    const row = box(one(page, '.period'));
    expect(select.left).toBeCloseTo(row.left, 0);
    expect(updated.right).toBeCloseTo(row.right, 0);
    expect(select.top + select.height / 2).toBeCloseTo(updated.top + updated.height / 2, 0);
  });

  it('fires nph-period-change with the value, keeps the focus on the selector and does not fire input outside', async () => {
    const page = await mount();
    const events: NphDashboardPeriodChangeDetail[] = [];
    const inputs: Event[] = [];
    page.addEventListener(NPH_DASHBOARD_PERIOD_CHANGE_EVENT, (event) => events.push((event as CustomEvent<NphDashboardPeriodChangeDetail>).detail));
    page.addEventListener('input', (event) => inputs.push(event));
    const select = one<HTMLElement & { value: string }>(page, 'nph-select');
    select.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await settled(page);
    expect(events).toEqual([{ value: 'quarter' }]);
    expect(page.period).toBe('quarter');
    expect(inputs.length).toBe(0);
    expect(page.shadowRoot?.activeElement).toBe(select);
  });

  it('says only the new update time, once, after a period change, and not one sentence per card', async () => {
    const page = await mount();
    page.updatedText = 'Updated today, 09:15';
    await settled(page);
    expect(status(page)).toBe('Updated today, 09:15');
    expect(all(page, '[role="status"]').length).toBe(1);
  });

  it('a period change plays out as the consumer does: every chart goes to loading and back, and the cards stay', async () => {
    const page = await mount();
    page.addEventListener(NPH_DASHBOARD_PERIOD_CHANGE_EVENT, () => {
      page.charts = page.charts.map((item) => ({ ...item, state: 'loading' }));
    });
    const select = one<HTMLElement & { value: string }>(page, 'nph-select');
    select.focus();
    await userEvent.keyboard('{Enter}{ArrowDown}{Enter}');
    await settled(page);
    expect(charts(page).map((chart) => chart.state)).toEqual(['loading', 'loading']);
    expect(chartCards(page).map((card) => card.heading)).toEqual(['Chart packages', 'Chart storage']);
    page.charts = CHARTS;
    page.updatedText = 'Updated today, 09:15';
    await settled(page);
    expect(charts(page).map((chart) => chart.state)).toEqual(['default', 'default']);
    expect(status(page)).toBe('Updated today, 09:15');
  });

  it('on the phone the period is full width and large, with the update text below it', async () => {
    const page = await mount({ width: 343 });
    const select = one<HTMLElement>(page, 'nph-select');
    expect(select.getAttribute('size')).toBe('large');
    expect(box(select).width).toBeCloseTo(box(one(page, '.period')).width, 0);
    expect(box(one(page, '.updated')).top).toBeGreaterThanOrEqual(box(select).bottom - 1);
    expect(NPH_DASHBOARD_PHONE_BELOW).toBe(768);
  });

  it('on the wide and medium screens the select is the default size', async () => {
    for (const width of [1280, 768]) {
      document.body.replaceChildren();
      const page = await mount({ width });
      expect(one(page, 'nph-select').getAttribute('size'), `${width}`).toBe('default');
    }
  });
});

describe('each card on its own', () => {
  it('an indicator that loads uses the loading state of nph-card; the others stay', async () => {
    const page = await mount({ props: { indicators: [indicator(1), indicator(2, { state: 'loading' }), indicator(3)] } });
    const cards = indicatorCards(page);
    expect(cards.map((card) => card.loading)).toEqual([false, true, false]);
    expect(cards[1]?.shadowRoot?.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(cards[1]?.getAttribute('loading-label')).toBe('Loading the indicator');
    expect(cards[0]?.querySelector('.highlight-value')?.textContent).toBe('100');
  });

  it('an indicator with an error keeps its title and description and offers Try again for that card only', async () => {
    const page = await mount({ props: { indicators: [indicator(1), indicator(2, { state: 'error' }), indicator(3)] } });
    const failed = indicatorCards(page)[1] as NphCard;
    expect(failed.heading).toBe('Indicator 2');
    expect(failed.description).toBe('Description 2');
    expect(failed.querySelector('.error-message')?.textContent?.trim()).toBe('Could not load');
    expect(failed.querySelector('.highlight-value')).toBeNull();
    expect(failed.querySelector('nph-icon.error-icon')?.getAttribute('name')).toBe('triangle-exclamation');
    const retries: NphDashboardRetryDetail[] = [];
    page.addEventListener(NPH_DASHBOARD_RETRY_EVENT, (event) => retries.push((event as CustomEvent<NphDashboardRetryDetail>).detail));
    (failed.querySelector('nph-button') as HTMLElement).click();
    expect(retries).toEqual([{ kind: 'indicator', id: 'indicator-2' }]);
    expect(indicatorCards(page)[0]?.querySelector('.error-message')).toBeNull();
  });

  it('the header of a chart card stays in view in every state of its chart', async () => {
    for (const state of ['default', 'loading', 'empty', 'no-result', 'error'] as const) {
      document.body.replaceChildren();
      const page = await mount({
        props: {
          charts: [chartCard('packages', 'stacked-vertical', { state }), chartCard('storage', 'horizontal-bar', { state })],
          chartTexts: { emptyHeading: 'No data', noResultHeading: 'No result', errorMessage: 'Could not load the chart.', retryLabel: 'Try again', loadingLabel: 'Loading the chart.' },
        },
      });
      for (const card of chartCards(page)) {
        const heading = card.shadowRoot?.querySelector<HTMLElement>('[role="heading"]');
        expect(heading, state).not.toBeNull();
        expect(heading?.textContent?.trim(), state).toMatch(/^Chart /);
        const rect = box(heading as HTMLElement);
        expect(rect.height, state).toBeGreaterThan(0);
        expect(rect.top, state).toBeGreaterThanOrEqual(box(card).top);
        expect(card.getAttribute('description') ?? card.description, state).toMatch(/^Description of /);
      }
    }
  });

  it('one chart with an error leaves the other chart and the indicators untouched', async () => {
    const page = await mount({ props: { charts: [chartCard('packages', 'stacked-vertical'), chartCard('storage', 'horizontal-bar', { state: 'error' })] } });
    expect(charts(page).map((chart) => chart.state)).toEqual(['default', 'error']);
    expect(indicatorCards(page).every((card) => card.querySelector('.highlight-value') !== null)).toBe(true);
    const errorChart = charts(page)[1] as NphChart;
    expect(errorChart.shadowRoot?.querySelector('.error-message')).not.toBeNull();
    expect(charts(page)[0]?.shadowRoot?.querySelector('.error-message')).toBeNull();
  });

  it('Try again of a chart reaches the host once, with the kind and the id, and the chart event does not leak', async () => {
    const page = await mount({ props: { charts: [chartCard('packages', 'stacked-vertical'), chartCard('storage', 'horizontal-bar', { state: 'error' })] } });
    const retries: Array<{ detail: NphDashboardRetryDetail; target: EventTarget | null }> = [];
    document.addEventListener(NPH_DASHBOARD_RETRY_EVENT, (event) => retries.push({ detail: (event as CustomEvent<NphDashboardRetryDetail>).detail, target: event.target }));
    const button = charts(page)[1]?.shadowRoot?.querySelector('nph-button') as HTMLElement;
    button.click();
    expect(retries.length).toBe(1);
    expect(retries[0]?.detail).toEqual({ kind: 'chart', id: 'storage' });
    expect(retries[0]?.target).toBe(page);
  });

  it('the shared texts and the own view-table label reach each chart', async () => {
    const page = await mount({ props: { charts: [chartCard('packages', 'stacked-vertical', { viewTableLabel: 'View packages as table' }), chartCard('storage', 'horizontal-bar')] } });
    expect(charts(page).map((chart) => chart.viewTableLabel)).toEqual(['View packages as table', 'View as table']);
    expect(charts(page).map((chart) => chart.viewChartLabel)).toEqual(['View as chart', 'View as chart']);
    expect(charts(page).map((chart) => chart.summary)).toEqual(['Summary of packages', 'Summary of storage']);
  });
});

describe('screens, columns and heights', () => {
  it('wide, 1280 px: five indicators in one equal row and the charts half and half', async () => {
    const page = await mount({ width: 1280 });
    const cards = indicatorCards(page).map((card) => card.parentElement as HTMLElement);
    expect(firstRow(cards).length).toBe(5);
    const widths = cards.map((card) => Math.round(box(card).width));
    expect(new Set(widths).size).toBe(1);
    expect(widths[0]).toBeGreaterThanOrEqual(220);
    const [first, second] = chartCards(page).map((card) => box(card.parentElement as HTMLElement));
    expect(first?.top).toBeCloseTo(second?.top ?? -1, 0);
    expect(first?.width).toBeCloseTo(second?.width ?? -1, 0);
    expect(one<HTMLElement>(page, '.table').hidden).toBe(false);
  });

  it('wide: the cards of a row are the same height', async () => {
    const page = await mount({ width: 1280, props: { indicators: [indicator(1, { description: 'A much longer description that wraps on several lines inside the card of the first indicator' }), ...INDICATORS.slice(1)] } });
    const heights = indicatorCards(page).map((card) => Math.round(box(card).height));
    expect(new Set(heights).size).toBe(1);
    const chartHeights = chartCards(page).map((card) => Math.round(box(card).height));
    expect(new Set(chartHeights).size).toBe(1);
  });

  it('from 1024 px of container the indicators are in one row, wrapping what does not fit, with a 220 px minimum', async () => {
    const page = await mount({ width: 1024 });
    const cards = indicatorCards(page).map((card) => card.parentElement as HTMLElement);
    expect(firstRow(cards).length).toBe(4);
    for (const card of cards) expect(box(card).width).toBeGreaterThanOrEqual(220 - 1);
    expect(box(cards[4] as HTMLElement).width).toBeGreaterThan(box(cards[0] as HTMLElement).width * 3);
  });

  it('six indicators give five and one, and the sixth stretches across the row', async () => {
    const page = await mount({ width: 1280, props: { indicators: [1, 2, 3, 4, 5, 6].map((index) => indicator(index)) } });
    const cards = indicatorCards(page).map((card) => card.parentElement as HTMLElement);
    expect(firstRow(cards).length).toBe(5);
    expect(box(cards[5] as HTMLElement).width).toBeCloseTo(box(one(page, '.indicators')).width, 0);
  });

  it('the container decides, not the window: a 1023 px container is the medium screen', async () => {
    const page = await mount({ width: 1023 });
    const cards = indicatorCards(page).map((card) => card.parentElement as HTMLElement);
    expect(firstRow(cards).length).toBe(2);
    const [first, second] = chartCards(page).map((card) => box(card.parentElement as HTMLElement));
    expect(second?.top).toBeGreaterThan(first?.bottom ?? Infinity - 1);
  });

  it('medium, 768 px: two indicators per row with the last one full width, the charts one below the other', async () => {
    const page = await mount({ width: 768 });
    const cards = indicatorCards(page).map((card) => card.parentElement as HTMLElement);
    const list = box(one(page, '.indicators'));
    expect(firstRow(cards).length).toBe(2);
    expect(box(cards[4] as HTMLElement).width).toBeCloseTo(list.width, 0);
    expect(box(cards[4] as HTMLElement).top).toBeGreaterThan(box(cards[2] as HTMLElement).top);
    const [first, second] = chartCards(page).map((card) => box(card.parentElement as HTMLElement));
    expect(first?.width).toBeCloseTo(list.width, 0);
    expect(second?.top).toBeGreaterThanOrEqual(first?.bottom ?? Infinity);
    expect(one<HTMLElement>(page, '.table').hidden).toBe(false);
    expect(box(one(page, '.table')).height).toBeGreaterThan(0);
    expect(one<HTMLElement>(page, '.page').scrollWidth).toBeLessThanOrEqual(one<HTMLElement>(page, '.page').clientWidth);
  });

  it('phone, 343 px: the first indicator takes the row, the others are two per row, the charts are full width and the table is not drawn', async () => {
    const page = await mount({ width: 343 });
    const cards = indicatorCards(page).map((card) => card.parentElement as HTMLElement);
    const list = box(one(page, '.indicators'));
    expect(box(cards[0] as HTMLElement).width).toBeCloseTo(list.width, 0);
    expect(box(cards[1] as HTMLElement).top).toBeCloseTo(box(cards[2] as HTMLElement).top, 0);
    expect(box(cards[3] as HTMLElement).top).toBeCloseTo(box(cards[4] as HTMLElement).top, 0);
    expect(box(cards[1] as HTMLElement).top).toBeGreaterThan(box(cards[0] as HTMLElement).top);
    for (const card of chartCards(page)) expect(box(card.parentElement as HTMLElement).width).toBeCloseTo(list.width, 0);
    expect(box(one(page, '.table')).height).toBe(0);
    expect(getComputedStyle(one(page, '.table')).display).toBe('none');
    expect(one<HTMLElement>(page, '.page').scrollWidth).toBeLessThanOrEqual(one<HTMLElement>(page, '.page').clientWidth);
  });

  it('a chart card alone takes the full width on every screen', async () => {
    for (const width of [1280, 768, 343]) {
      document.body.replaceChildren();
      const page = await mount({ width, props: { charts: [CHARTS[0] as NphDashboardChart] } });
      const card = chartCards(page)[0] as NphCard;
      expect(box(card).width, `${width}`).toBeCloseTo(box(one(page, '.charts')).width, 0);
    }
  });

  it('the titles keep one line on the wide and medium screens and wrap on the phone', async () => {
    const long = 'A title so long that it needs more than one line when the card is narrow, as the phone is';
    for (const [width, wrap] of [[1280, false], [768, false], [343, true]] as const) {
      document.body.replaceChildren();
      const page = await mount({ width, props: { indicators: [indicator(1, { title: long })], charts: [chartCard('packages', 'stacked-vertical', { title: long })] } });
      expect(indicatorCards(page)[0]?.wrapHeading, `${width}`).toBe(wrap);
      expect(chartCards(page)[0]?.wrapHeading, `${width}`).toBe(wrap);
      expect(indicatorCards(page)[0]?.heading).toBe(long);
    }
  });

  it('without a header and without a table the page has no empty band', async () => {
    const page = await mount({ header: false, table: false });
    expect(one<HTMLElement>(page, '.header').hidden).toBe(true);
    expect(one<HTMLElement>(page, '.table').hidden).toBe(true);
    expect(box(one(page, '.period')).top).toBeCloseTo(box(one(page, '.page')).top + Number.parseFloat(getComputedStyle(one(page, '.page')).paddingTop), 0);
  });
});

describe('the chart follows the width of its card', () => {
  it('draws at the width of the card content, never of the window, and draws again when the card changes', async () => {
    const page = await mount({ width: 1280 });
    const chart = charts(page)[0] as NphChart;
    const card = chartCards(page)[0] as NphCard;
    const gap = (): number => box(card).width - box(chart).width;
    const wideWidth = box(chart).width;
    expect(wideWidth).toBeGreaterThan(0);
    expect(wideWidth).toBeLessThan(box(card).width);
    const padding = gap();
    await resize(768);
    await settled(page);
    expect(box(chart).width).toBeGreaterThan(wideWidth);
    expect(gap()).toBeCloseTo(padding, 0);
    const svg = chart.shadowRoot?.querySelector('svg') as SVGElement;
    expect(box(svg).width).toBeLessThanOrEqual(box(chart).width + 1);
    await resize(343);
    await settled(page);
    expect(box(chart).width).toBeLessThan(box(card).width);
    expect(box(chart).width).toBeLessThan(wideWidth);
    expect(box(svg).width).toBeLessThanOrEqual(box(chart).width + 1);
  });

  it('the two charts of the wide screen have the width of their own cards, not of the window', async () => {
    const page = await mount({ width: 1280 });
    const [a, b] = charts(page).map((chart) => box(chart).width);
    expect(a).toBeCloseTo(b ?? -1, 0);
    expect(a).toBeLessThan(box(one(page, '.charts')).width / 2);
  });
});

describe('focus ring room', () => {
  it('no card or list clips: the page takes back the room of the ring with a negative margin', async () => {
    const page = await mount();
    const style = getComputedStyle(one(page, '.page'));
    expect(style.paddingTop).not.toBe('0px');
    expect(style.paddingLeft).toBe(style.paddingRight);
    expect(Number.parseFloat(style.marginLeft)).toBeCloseTo(-Number.parseFloat(style.paddingLeft), 1);
    for (const element of [one<HTMLElement>(page, '.page'), ...all<HTMLElement>(page, '.cards, .cards > li, nph-card')]) {
      expect(getComputedStyle(element).overflow, element.localName).not.toBe('hidden');
    }
    expect(getComputedStyle(page).overflow).toBe('visible');
  });
});

describe('token contract of the CSS', () => {
  const cssWithoutComments = componentCss.replace(/\/\*[\s\S]*?\*\//g, '');

  it('reads only semantic tokens that exist in the generated CSS', () => {
    const used = new Set(cssWithoutComments.match(/--nph-[a-z0-9-]+/g));
    expect(used.size).toBeGreaterThan(0);
    for (const name of used) {
      expect(tokensCss, name).toContain(`${name}:`);
      expect(name, name).not.toMatch(/^--nph-(core|theme)-/);
    }
  });

  it('declares no public custom property and no token of its own: only one private one', () => {
    const declared = [...cssWithoutComments.matchAll(/^\s*(--[a-z0-9_-]+)\s*:/gm)].map((match) => match[1]);
    expect(declared).toEqual(['--_ring-room']);
  });

  it('has no literal design value but the two breakpoints and the half turn of the arrow', () => {
    expect(cssWithoutComments).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(cssWithoutComments).not.toMatch(/\b(rgb|rgba|hsl|hsla)\(/i);
    const withoutAllowed = cssWithoutComments
      .replace(/@container \(width [<>=]+ (48|64)rem\)/g, '')
      .replaceAll('0.5turn', '')
      .replaceAll('inset(50%)', '')
      .replaceAll('100%', '');
    expect(withoutAllowed).not.toMatch(/\d(px|rem|em|ms|s|deg|turn|%)/);
    expect(cssWithoutComments).not.toMatch(/\b(animation|transition|@keyframes|box-shadow|@media)\b/);
    expect([...cssWithoutComments.matchAll(/@container \(width [<>=]+ (\d+)rem\)/g)].map((match) => match[1]).sort()).toEqual(['48', '48', '64']);
  });

  it('takes the 220 px minimum of an indicator from dashboard/indicator-min-width', () => {
    expect(tokensCss).toContain('--nph-dashboard-indicator-min-width: var(--nph-core-layout-width-indicator-min)');
    expect(tokensCss).toContain('--nph-core-layout-width-indicator-min: 13.75rem');
    expect(cssWithoutComments).toContain('flex: 1 1 var(--nph-dashboard-indicator-min-width)');
    expect(cssWithoutComments).not.toContain('13.75rem');
  });
});
