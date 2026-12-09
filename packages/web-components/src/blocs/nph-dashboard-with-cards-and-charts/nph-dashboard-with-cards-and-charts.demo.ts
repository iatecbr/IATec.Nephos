/**
 * Demonstration frame of the `nph-dashboard-with-cards-and-charts` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The scenery
 * here — the framed figure and the width of the frame — is NOT a precedent for component CSS: the layout
 * takes its measures from its own tokens and measures the width of its container, so the frame is the
 * screen: 1280, 768 and 343 px, as drawn in Figma.
 *
 * The example is the consumption report of the accepted documentation: packages per month beside storage
 * per folder, five indicators and the table of the period. The demonstration plays the consumer: when the
 * person changes the period it sets every card to loading and gives the data back with the new update text,
 * because the layout itself never loads anything. The functions take the visible text as arguments: this
 * file holds none, because every visible text comes from the language dictionary of the page that calls it.
 * The numbers are invented and carry no real data.
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { ref } from 'lit/directives/ref.js';
import '../../components/nph-button/nph-button';
import '../nph-page-header/nph-page-header';
import './nph-dashboard-with-cards-and-charts';
import { paginatedTable } from '../nph-paginated-table/nph-paginated-table.demo';
import type { PaginatedTableText } from '../nph-paginated-table/nph-paginated-table.demo';
import type { NphChartState } from '../../components/nph-chart/nph-chart';
import type {
  NphDashboardChart,
  NphDashboardChartTexts,
  NphDashboardIndicator,
  NphDashboardIndicatorState,
  NphDashboardWithCardsAndCharts,
} from './nph-dashboard-with-cards-and-charts';

export type Scheme = 'light' | 'dark';

/** The screens of the set `2823:22061`: the width of the layout, as drawn in Figma. */
export type DashboardScreen = 'wide' | 'medium' | 'phone';

/** What the example shows in the cards: the content, or one of the states of the matrix `2824:3343`. */
export type DashboardCase =
  | 'default'
  | 'loading'
  | 'empty'
  | 'no-result'
  | 'error-chart'
  | 'error-indicator'
  | 'minimum'
  | 'six-indicators'
  | 'seven-series'
  | 'long-titles';

const WIDTH: Record<DashboardScreen, string> = { wide: '1280px', medium: '768px', phone: '343px' };

/** The texts of the demonstration, from the dictionary (`dashboardValidation`). */
export interface DashboardTexts {
  lightCaption: string;
  darkCaption: string;
  title: string;
  description: string;
  export: string;
  periodLabel: string;
  periods: [string, string, string];
  updated: string;
  updatedAfter: string;
  indicatorsLabel: string;
  chartsLabel: string;
  loadingLabel: string;
  errorText: string;
  retryLabel: string;
  indicatorTitles: string[];
  indicatorDescriptions: string[];
  indicatorValues: string[];
  indicatorChanges: string[];
  indicatorChangeLabels: string[];
  comparison: string;
  longIndicatorTitle: string;
  months: string[];
  packagesTitle: string;
  packagesDescription: string;
  packagesSummary: string;
  packagesViewTable: string;
  longChartTitle: string;
  signed: string;
  pending: string;
  canceled: string;
  extraSeries: string[];
  storageTitle: string;
  storageDescription: string;
  storageSummary: string;
  storageViewTable: string;
  folders: string[];
  unitPackages: string;
  unitGigabytes: string;
  typeStacked: string;
  typeBar: string;
  chart: Required<NphDashboardChartTexts>;
  tableTitle: string;
  tableDescription: string;
  table: PaginatedTableText;
  wideCaption: string;
  mediumCaption: string;
  phoneCaption: string;
  loadingCaption: string;
  emptyCaption: string;
  noResultCaption: string;
  chartErrorCaption: string;
  indicatorErrorCaption: string;
  phoneLoadingCaption: string;
  minimumCaption: string;
  minimumMediumCaption: string;
  sixCaption: string;
  sevenCaption: string;
  longCaption: string;
  longPhoneCaption: string;
  example1: string;
  example2: string;
  example3: string;
}

const PACKAGES = {
  signed: [42, 51, 47, 60, 58, 66],
  pending: [12, 9, 14, 8, 11, 7],
  canceled: [3, 2, 4, 1, 2, 2],
};
const STORAGE = [38, 27, 19, 12, 6];

/** The five indicators of the example, in order of importance; the first one is read first. */
export function indicatorsOf(t: DashboardTexts, count = 5, state: NphDashboardIndicatorState = 'ready'): NphDashboardIndicator[] {
  const senses = ['positive', 'negative', 'neutral', 'positive', 'positive'] as const;
  const directions = ['up', 'down', 'steady', 'up', 'up'] as const;
  return Array.from({ length: count }, (_, index) => {
    const at = index % t.indicatorTitles.length;
    return {
      id: `indicator-${index + 1}`,
      title: t.indicatorTitles[at] as string,
      description: t.indicatorDescriptions[at] as string,
      value: t.indicatorValues[at] as string,
      change: t.indicatorChanges[at] as string,
      changeLabel: t.indicatorChangeLabels[at] as string,
      direction: directions[at] as 'up' | 'down' | 'steady',
      sense: senses[at] as 'neutral' | 'positive' | 'negative',
      comparison: t.comparison,
      state,
    };
  });
}

/** The two chart cards: the stacked vertical chart of packages and the horizontal bar chart of storage. */
export function chartsOf(t: DashboardTexts, state: NphChartState = 'default', seven = false): NphDashboardChart[] {
  const extra = seven ? t.extraSeries : [];
  return [
    {
      id: 'packages',
      title: t.packagesTitle,
      description: t.packagesDescription,
      state,
      type: 'stacked-vertical',
      categories: t.months,
      series: [
        { name: t.signed, values: PACKAGES.signed },
        { name: t.pending, values: PACKAGES.pending },
        { name: t.canceled, values: PACKAGES.canceled },
        ...extra.map((name, index) => ({ name, values: PACKAGES.canceled.map((value) => value + index) })),
      ],
      summary: t.packagesSummary,
      unit: t.unitPackages,
      typeLabel: t.typeStacked,
      viewTableLabel: t.packagesViewTable,
    },
    {
      id: 'storage',
      title: t.storageTitle,
      description: t.storageDescription,
      state,
      type: 'horizontal-bar',
      categories: t.folders,
      series: [{ name: t.unitGigabytes, values: STORAGE }],
      summary: t.storageSummary,
      unit: t.unitGigabytes,
      typeLabel: t.typeBar,
      viewTableLabel: t.storageViewTable,
      showValues: true,
    },
  ];
}

/** The Page header block of the page: the title, the description and `Exportar`. */
function header(t: DashboardTexts): TemplateResult {
  return html`<nph-page-header slot="header">
    ${t.title}
    <span slot="subtitle">${t.description}</span>
    <nph-button slot="actions" severity="secondary" emphasis="ghost">${t.export}</nph-button>
  </nph-page-header>`;
}

/** The Paginated table block, with no caption and named by the title of the section (the spec, accessibility). */
function table(t: DashboardTexts): TemplateResult {
  return html`<div
    slot="table"
    ${ref((holder?: Element) => {
      const block = holder?.querySelector('nph-paginated-table');
      if (block === null || block === undefined) return;
      block.caption = '';
      block.description = '';
      block.label = t.tableTitle;
    })}
  >
    ${paginatedTable(t.table, { structure: 'without-bar' })}
  </div>`;
}

/**
 * The consumer's part: the person changes the period, the page sets every card to loading and, a moment
 * later, gives the data back with the new update text. The layout fires the event and loads nothing.
 */
function onPeriodChange(t: DashboardTexts, initial: () => { indicators: NphDashboardIndicator[]; charts: NphDashboardChart[] }) {
  return (event: Event): void => {
    const dashboard = event.currentTarget as NphDashboardWithCardsAndCharts;
    dashboard.indicators = dashboard.indicators.map((item) => ({ ...item, state: 'loading' }));
    dashboard.charts = dashboard.charts.map((item) => ({ ...item, state: 'loading' }));
    setTimeout(() => {
      const data = initial();
      dashboard.indicators = data.indicators;
      dashboard.charts = data.charts;
      dashboard.updatedText = t.updatedAfter;
    }, 800);
  };
}

/** Which cards of the example are in the case, and how many. */
function dataOf(t: DashboardTexts, content: DashboardCase): { indicators: NphDashboardIndicator[]; charts: NphDashboardChart[] } {
  switch (content) {
    case 'loading':
      return { indicators: indicatorsOf(t, 5, 'loading'), charts: chartsOf(t, 'loading') };
    case 'empty':
      return {
        indicators: indicatorsOf(t).map((item) => ({ ...item, value: '0', change: '', changeLabel: '', comparison: '' })),
        charts: chartsOf(t, 'empty'),
      };
    case 'no-result':
      return { indicators: indicatorsOf(t), charts: chartsOf(t, 'no-result') };
    case 'error-chart': {
      const charts = chartsOf(t);
      return { indicators: indicatorsOf(t), charts: charts.map((item, index) => (index === 1 ? { ...item, state: 'error' as const } : item)) };
    }
    case 'error-indicator':
      return { indicators: indicatorsOf(t).map((item, index) => (index === 2 ? { ...item, state: 'error' as const } : item)), charts: chartsOf(t) };
    case 'minimum':
      return { indicators: indicatorsOf(t, 1), charts: chartsOf(t).slice(0, 1) };
    case 'six-indicators':
      return { indicators: indicatorsOf(t, 6), charts: chartsOf(t) };
    case 'seven-series':
      return { indicators: indicatorsOf(t), charts: chartsOf(t, 'default', true) };
    case 'long-titles':
      return {
        indicators: indicatorsOf(t).map((item) => ({ ...item, title: t.longIndicatorTitle })),
        charts: chartsOf(t).map((item) => ({ ...item, title: t.longChartTitle })),
      };
    default:
      return { indicators: indicatorsOf(t), charts: chartsOf(t) };
  }
}

export interface DashboardOptions {
  texts: DashboardTexts;
  content?: DashboardCase;
  /** Without the table section: the layout allows it. */
  withTable?: boolean;
}

/** One layout with the cards of the case. The width of the frame is the container the layout measures. */
export function dashboard({ texts, content = 'default', withTable = true }: DashboardOptions): TemplateResult {
  const { indicators, charts } = dataOf(texts, content);
  const periods = [
    { value: 'month', label: texts.periods[0] },
    { value: 'quarter', label: texts.periods[1] },
    { value: 'year', label: texts.periods[2] },
  ];
  return html`<nph-dashboard-with-cards-and-charts
    .periods=${periods}
    period="month"
    period-label=${texts.periodLabel}
    updated-text=${texts.updated}
    .indicators=${indicators}
    .charts=${charts}
    .chartTexts=${texts.chart}
    indicators-label=${texts.indicatorsLabel}
    charts-label=${texts.chartsLabel}
    loading-label=${texts.loadingLabel}
    error-text=${texts.errorText}
    retry-label=${texts.retryLabel}
    table-title=${texts.tableTitle}
    table-description=${texts.tableDescription}
    @nph-period-change=${onPeriodChange(texts, () => dataOf(texts, 'default'))}
  >
    ${header(texts)} ${withTable ? table(texts) : nothing}
  </nph-dashboard-with-cards-and-charts>`;
}

/** The same example in a color scheme of its own, on the element that resolves the tokens (P67). */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, screen: DashboardScreen = 'wide'): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: calc(${WIDTH[screen]} + 2 * var(--nph-space-section)); max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}

/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, screen: DashboardScreen = 'wide'): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), screen)} ${inScheme('dark', captions.dark, content(), screen)}
  </div>`;
}

/** The caption above an example. */
export function caption(text: string): TemplateResult | typeof nothing {
  return text === ''
    ? nothing
    : html`<p style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);">${text}</p>`;
}
