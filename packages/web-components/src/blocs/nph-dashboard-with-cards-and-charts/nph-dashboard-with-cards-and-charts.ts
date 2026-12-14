/**
 * `nph-dashboard-with-cards-and-charts` — the Dashboard with cards and charts layout: the report page that
 * sums up one period. It holds the Page header block, one period selector for the whole page with the
 * time of the last update, the indicator cards, the chart cards and the Paginated table block of the
 * period, and each card loads, stays empty and fails on its own.
 *
 * It is the first layout of the repository (DSA-200). A layout is a Web Component like any other, so the
 * element carries the `nph-` prefix and lives among the blocks, in `src/blocs/` (PC-PD8, provisional); only
 * its spec and its task name it without the prefix (`blocos/dashboard-with-cards-and-charts`,
 * `fichas/blocos/dashboard-with-cards-and-charts.md`).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `2:11`, Root `2820:14414`,
 * Documentation `3172:5704`, Annex `3174:14659`, COMPONENT_SET `2823:22061`), recorded as text in the
 * evidence of the `figma-docs-accepted` gate of DSA-200, and the spec
 * `fichas/blocos/dashboard-with-cards-and-charts.md`. The interface is the code owner's (PC-PD8); the
 * choices below follow the recommendation of each pending decision:
 * - the layout writes the order of the page and nothing else. The Page header block goes in the slot
 *   `header` (its `h1` is the one title of the page) and the Paginated table block in the slot `table`;
 *   the block never rewrites them. The period, the indicators and the charts are properties, as in the
 *   App grid: `periods` (`{ value, label }`) and `period` (the chosen value), `indicators` and `charts`;
 * - the period (Figma `nph-select` with the calendar icon) is one for the whole page, at the start of the
 *   row, and `updated-text` is the update text at the end of the row, already localized, with the time and
 *   the closing rule of the period. The block fires `nph-period-change` (`{ value }`) and does nothing
 *   else: the page sets every chart `state` to `loading`, gives the data back and sets the new
 *   `updated-text`. The focus stays on the selector. One `role="status"` region, always mounted and
 *   visually hidden, says only the new `updated-text`, once, and never one sentence per card (PC-PD4). The
 *   first render leaves it empty. Putting the period in the address of the page is the page's job;
 * - an indicator is `{ id, title, description?, value, change?, changeLabel?, direction?, sense?,
 *   comparison?, state? }`: an outlined, compact `nph-card` with the value, the arrow, the change and the
 *   comparison base below the title. `nph-chart` has no highlight-only use (PC-PD9), so the layout draws the
 *   highlight with the `chart/highlight-gap` and `chart/delta-*` tokens, as `nph-chart` does. `state` is
 *   `ready` (default), `loading` (the `nph-card` loading state, which draws no title) or `error` (PC-PD2: in
 *   place of the value, an error icon, `error-text` and `retry-label`; the title and the description stay;
 *   no new variant in `nph-card`). An indicator empty in the period is `ready` with the value zero and no
 *   `change`;
 * - a chart card is `{ id, title, description?, state?, type, categories, series, summary, goal?,
 *   goalLabel?, showValues?, unit?, typeLabel?, viewTableLabel? }`: an outlined `nph-card` with an
 *   `nph-chart` that takes the width of its card, never of the window (PC-PD1). The card header stays in
 *   every state of the chart, because the chart draws its own loading, empty, no result and error
 *   (`state`: `default`, `loading`, `empty`, `no-result`, `error`). The texts shared by every chart are
 *   `chart-texts` and `locale`; `viewTableLabel` of a card names its own `Ver como tabela` (finding 3);
 * - `Try again` of an indicator or of a chart is `nph-retry` on the host, with `{ kind, id }`: it loads only
 *   that card again. The `nph-retry` of the chart does not leave the shadow root with no `id`;
 * - the screen is not a property: it follows the width of the block, never of the window (PC-PD7). From
 *   1024 px (`lg`) the indicators split the row into equal cards with a 220 px minimum, wrapping what does
 *   not fit, and the charts go half and half. From 768 to 1023 px the indicators are two per row and the one
 *   left over takes the row, and the charts one below the other. Below 768 px (the phone) the first
 *   indicator takes the row and the others are two per row, the period is full width and large, the titles
 *   wrap up to the end (`wrap-heading`) and the table section is not drawn (PC-PD3). A chart card alone
 *   takes the full width;
 * - semantics: the indicators and the charts are two lists, one `li` per card, named by `indicators-label`
 *   and `charts-label`. Every card title is a heading of level 2 (`heading-level` 2 of `nph-card`), as is
 *   the title of the table section, one level below the `h1` of the page, with no skipped level (PC-PD5).
 *   The indicator takes no focus. The select is named by `period-label`. The table section is named by
 *   `table-title`, a heading written here, with `table-description` below it;
 * - the layout has no color, no space and no radius of its own: the spaces are `space/section` between the
 *   bands and `space/stack` between the cards, and every other value comes from the pieces. It creates no
 *   token, no `::part` and no slot besides `header` and `table`;
 * - invalid input: `indicators`, `charts` or `periods` that is not a list draws nothing and emits
 *   `console.error` only in development (the rule of P21). An indicator or a chart card with a state or a
 *   type outside its list is not drawn, with the same message. Development warnings, once each: an `id`
 *   repeated, a `period` that is not in `periods`, a `table-title` that is empty with a table given, and a
 *   page with no indicator and no chart.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-card/nph-card';
import '../../components/nph-chart/nph-chart';
import '../../components/nph-icon/nph-icon';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import { NPH_CHART_DIRECTIONS, NPH_CHART_SENSES, NPH_CHART_STATES, NPH_CHART_TYPES } from '../../components/nph-chart/nph-chart.model';
import type { NphChartDirection, NphChartSense, NphChartSeries, NphChartState, NphChartType } from '../../components/nph-chart/nph-chart';
import dashboardCss from './nph-dashboard-with-cards-and-charts.css?inline';

const TAG = 'nph-dashboard-with-cards-and-charts';

/** Internal mark, not API: present only while the input is valid. */
const RENDERED_ATTRIBUTE = 'data-nph-rendered';

/** Below this width of the block, in px, the screen is the phone one: the 768 px `md` of `design.md`. */
export const NPH_DASHBOARD_PHONE_BELOW = 768;

/** The states of an indicator: the content, the `nph-card` loading state, and the error of PC-PD2. */
export const NPH_DASHBOARD_INDICATOR_STATES = ['ready', 'loading', 'error'] as const;
export type NphDashboardIndicatorState = (typeof NPH_DASHBOARD_INDICATOR_STATES)[number];

export const NPH_DASHBOARD_PERIOD_CHANGE_EVENT = 'nph-period-change';
export const NPH_DASHBOARD_RETRY_EVENT = 'nph-retry';

/** What `nph-period-change` carries: the value of the period the person chose. */
export interface NphDashboardPeriodChangeDetail {
  readonly value: string;
}

/** What `nph-retry` carries: which kind of card asked to load again, and its `id`. */
export interface NphDashboardRetryDetail {
  readonly kind: 'indicator' | 'chart';
  readonly id: string;
}

/** One option of the period selector. */
export interface NphDashboardPeriod {
  readonly value: string;
  readonly label: string;
}

/** One indicator card: a title, a value and, when there is a comparison base, the change. */
export interface NphDashboardIndicator {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  /** The value, already formatted and localized. */
  readonly value: string;
  /** The change, already formatted: `12%`. Empty or missing in an indicator with no change. */
  readonly change?: string;
  /** The whole change as a sentence for a screen reader, such as "up 12% vs last month". */
  readonly changeLabel?: string;
  readonly direction?: NphChartDirection;
  /** The sense is declared by the screen, never guessed from the direction. */
  readonly sense?: NphChartSense;
  /** The comparison base: `vs last month`. */
  readonly comparison?: string;
  readonly state?: NphDashboardIndicatorState;
}

/** One chart card: the header and the data of an `nph-chart` that takes the width of the card. */
export interface NphDashboardChart {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly state?: NphChartState;
  readonly type: NphChartType;
  readonly categories: readonly string[];
  readonly series: readonly NphChartSeries[];
  /** What the data means: the accessible name of the area of the chart. */
  readonly summary: string;
  readonly goal?: number | null;
  readonly goalLabel?: string;
  readonly showValues?: boolean;
  readonly unit?: string;
  /** The name of the chart type in the table alternative, already localized. */
  readonly typeLabel?: string;
  /** The name of `Ver como tabela` of this card, which should include the title (WCAG 2.4.6). */
  readonly viewTableLabel?: string;
}

/** The visible texts every chart of the page shares, already localized: the strings of `nph-chart`. */
export interface NphDashboardChartTexts {
  readonly othersLabel?: string;
  readonly seriesLabel?: string;
  readonly totalLabel?: string;
  readonly noDataLabel?: string;
  readonly noValueLabel?: string;
  readonly categoryLabel?: string;
  readonly valueLabel?: string;
  readonly differenceLabel?: string;
  readonly viewTableLabel?: string;
  readonly viewChartLabel?: string;
  readonly retryLabel?: string;
  readonly errorMessage?: string;
  readonly loadingLabel?: string;
  readonly emptyHeading?: string;
  readonly emptyDescription?: string;
  readonly noResultHeading?: string;
  readonly noResultDescription?: string;
  readonly noSeriesHeading?: string;
  readonly noSeriesDescription?: string;
}

/** Development messages; outside a bundler with `import.meta.env`, they stay silent. */
function devMessage(kind: 'error' | 'warn', message: string): void {
  if (import.meta.env?.DEV) {
    console[kind](`[${TAG}] ${message}`);
  }
}

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && (list as readonly string[]).includes(value);
}

/** The text with the spaces at both ends removed; anything that is not text becomes empty. */
function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** The `nph-select` fields the block reads: the value the person chose. */
interface SelectElement extends HTMLElement {
  value: string;
}

export class NphDashboardWithCardsAndCharts extends LitElement {
  static override styles = unsafeCSS(dashboardCss);

  static override properties = {
    periods: { attribute: false },
    period: { type: String },
    periodLabel: { type: String, attribute: 'period-label' },
    updatedText: { type: String, attribute: 'updated-text' },
    indicators: { attribute: false },
    charts: { attribute: false },
    chartTexts: { attribute: false },
    locale: { type: String },
    indicatorsLabel: { type: String, attribute: 'indicators-label' },
    chartsLabel: { type: String, attribute: 'charts-label' },
    loadingLabel: { type: String, attribute: 'loading-label' },
    errorText: { type: String, attribute: 'error-text' },
    retryLabel: { type: String, attribute: 'retry-label' },
    tableTitle: { type: String, attribute: 'table-title' },
    tableDescription: { type: String, attribute: 'table-description' },
    phone: { state: true },
    hasTable: { state: true },
    hasHeader: { state: true },
    announced: { state: true },
  };

  /** The options of the period selector. */
  declare periods: readonly NphDashboardPeriod[];
  /** The value of the chosen period. */
  declare period: string;
  /** The accessible name of the period selector, which has no visible label: `Período`. */
  declare periodLabel: string;
  /** The update text, with the time and the closing rule of the period: `Atualizado hoje, 08:00`. */
  declare updatedText: string;
  declare indicators: readonly NphDashboardIndicator[];
  declare charts: readonly NphDashboardChart[];
  /** The visible texts every chart shares. */
  declare chartTexts: NphDashboardChartTexts;
  /** The locale of the numbers of the charts. Empty takes the one of the browser. */
  declare locale: string;
  /** The name of the list of indicators. */
  declare indicatorsLabel: string;
  /** The name of the list of charts. */
  declare chartsLabel: string;
  /** The hidden word of an indicator that loads. */
  declare loadingLabel: string;
  /** The sentence of an indicator with an error. */
  declare errorText: string;
  /** `Tentar de novo`, the action of an indicator with an error. */
  declare retryLabel: string;
  /** The title of the table section, an `h2`; also the name to give the Paginated table block. */
  declare tableTitle: string;
  declare tableDescription: string;
  private declare phone: boolean;
  private declare hasTable: boolean;
  private declare hasHeader: boolean;
  private declare announced: string;

  private resizeObserver: ResizeObserver | undefined;
  private reported = new Set<string>();

  constructor() {
    super();
    this.periods = [];
    this.period = '';
    this.periodLabel = '';
    this.updatedText = '';
    this.indicators = [];
    this.charts = [];
    this.chartTexts = {};
    this.locale = '';
    this.indicatorsLabel = '';
    this.chartsLabel = '';
    this.loadingLabel = '';
    this.errorText = '';
    this.retryLabel = '';
    this.tableTitle = '';
    this.tableDescription = '';
    this.phone = false;
    this.hasTable = false;
    this.hasHeader = false;
    this.announced = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[entries.length - 1];
        if (entry !== undefined) this.phone = entry.contentRect.width < NPH_DASHBOARD_PHONE_BELOW;
      });
      this.resizeObserver.observe(this);
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
  }

  /* ----- validation -------------------------------------------------------------------------------- */

  private report(kind: 'error' | 'warn', message: string): void {
    if (this.reported.has(message)) return;
    this.reported.add(message);
    devMessage(kind, message);
  }

  private periodList(): readonly NphDashboardPeriod[] {
    return Array.isArray(this.periods) ? this.periods : [];
  }

  /** The indicators the block draws: one with a state outside the list is left out, with its message. */
  private shownIndicators(): NphDashboardIndicator[] {
    const list = Array.isArray(this.indicators) ? this.indicators : [];
    return list.filter((item) => {
      const state = item.state ?? 'ready';
      if (isOneOf(NPH_DASHBOARD_INDICATOR_STATES, state)) return true;
      this.report('error', `indicator "${item.id}": state "${String(state)}" does not exist. Use ${NPH_DASHBOARD_INDICATOR_STATES.map((value) => `"${value}"`).join(', ')}.`);
      return false;
    });
  }

  /** The chart cards the block draws: one with a type or a state outside the list is left out. */
  private shownCharts(): NphDashboardChart[] {
    const list = Array.isArray(this.charts) ? this.charts : [];
    return list.filter((item) => {
      if (!isOneOf(NPH_CHART_TYPES, item.type)) {
        this.report('error', `chart "${item.id}": type "${String(item.type)}" does not exist. Use ${NPH_CHART_TYPES.join(', ')}.`);
        return false;
      }
      const state = item.state ?? 'default';
      if (!isOneOf(NPH_CHART_STATES, state)) {
        this.report('error', `chart "${item.id}": state "${String(state)}" does not exist. Use ${NPH_CHART_STATES.join(', ')}.`);
        return false;
      }
      return true;
    });
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const listsValid = Array.isArray(this.indicators) && Array.isArray(this.charts) && Array.isArray(this.periods);
    if (!listsValid) {
      this.report('error', '"indicators", "charts" and "periods" must be lists. The layout draws nothing.');
    }
    this.toggleAttribute(RENDERED_ATTRIBUTE, listsValid);
    if (!listsValid) return;
    if (changed.has('updatedText') && this.hasUpdated) {
      this.announced = trimmed(this.updatedText);
    }
    const indicators = this.shownIndicators();
    const charts = this.shownCharts();
    if (indicators.length === 0 && charts.length === 0) {
      this.report('warn', 'no indicator and no chart: the page has nothing to show. Give at least one indicator and one chart card.');
    }
    const ids = [...indicators.map((item) => `indicator:${item.id}`), ...charts.map((item) => `chart:${item.id}`)];
    if (new Set(ids).size !== ids.length) {
      this.report('warn', 'an "id" is repeated among the indicators or among the charts: `nph-retry` cannot tell the cards apart.');
    }
    const periods = this.periodList();
    if (this.period !== '' && periods.length > 0 && !periods.some((item) => item.value === this.period)) {
      this.report('warn', `period "${this.period}" is not one of "periods".`);
    }
    if (this.hasTable && trimmed(this.tableTitle) === '') {
      this.report('warn', '"table-title" is empty with a table given: the table section has no heading and the table no name.');
    }
  }

  /* ----- drawing ----------------------------------------------------------------------------------- */

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hasAttribute(RENDERED_ATTRIBUTE)) return nothing;
    const indicators = this.shownIndicators();
    const charts = this.shownCharts();
    return html`
      <div class="page">
        <div class="header" ?hidden=${!this.hasHeader}><slot name="header" @slotchange=${this.onHeaderChange}></slot></div>
        ${this.renderPeriod()}
        ${indicators.length === 0
          ? nothing
          : html`<ul class="cards indicators" role="list" aria-label=${trimmed(this.indicatorsLabel) || nothing}>
              ${indicators.map((item) => html`<li>${this.renderIndicator(item)}</li>`)}
            </ul>`}
        ${charts.length === 0
          ? nothing
          : html`<ul class="cards charts" role="list" aria-label=${trimmed(this.chartsLabel) || nothing}>
              ${charts.map((item) => html`<li>${this.renderChart(item)}</li>`)}
            </ul>`}
        <div class="table" ?hidden=${!this.hasTable}>
          ${trimmed(this.tableTitle) === '' && trimmed(this.tableDescription) === ''
            ? nothing
            : html`<div class="table-header">
                ${trimmed(this.tableTitle) === '' ? nothing : html`<h2 class="table-title">${trimmed(this.tableTitle)}</h2>`}
                ${trimmed(this.tableDescription) === '' ? nothing : html`<p class="table-description">${trimmed(this.tableDescription)}</p>`}
              </div>`}
          <slot name="table" @slotchange=${this.onTableChange}></slot>
        </div>
      </div>
    `;
  }

  private renderPeriod(): TemplateResult | typeof nothing {
    const periods = this.periodList();
    const updated = trimmed(this.updatedText);
    if (periods.length === 0 && updated === '') return nothing;
    return html`<div class="period">
      ${periods.length === 0
        ? nothing
        : html`<nph-select
            class="period-select"
            start="icon"
            icon="calendar"
            size=${this.phone ? 'large' : 'default'}
            label=${trimmed(this.periodLabel)}
            .value=${this.period}
            @change=${this.onPeriodChange}
            @input=${(event: Event) => event.stopPropagation()}
          >
            ${periods.map((item) => html`<nph-option value=${item.value}>${item.label}</nph-option>`)}
          </nph-select>`}
      ${updated === '' ? nothing : html`<p class="updated">${updated}</p>`}
      <div class="status" role="status">${this.announced}</div>
    </div>`;
  }

  private renderIndicator(item: NphDashboardIndicator): TemplateResult {
    const state = item.state ?? 'ready';
    return html`<nph-card
      class="indicator"
      type="base"
      surface="outlined"
      density="compact"
      .headingLevel=${2}
      heading=${item.title}
      description=${item.description ?? ''}
      ?wrap-heading=${this.phone}
      ?loading=${state === 'loading'}
      loading-label=${trimmed(this.loadingLabel)}
      data-indicator=${item.id}
    >
      ${state === 'error' ? this.renderIndicatorError(item) : state === 'ready' ? this.renderHighlight(item) : nothing}
    </nph-card>`;
  }

  private renderHighlight(item: NphDashboardIndicator): TemplateResult {
    const change = trimmed(item.change);
    const comparison = trimmed(item.comparison);
    const label = trimmed(item.changeLabel);
    const direction = isOneOf(NPH_CHART_DIRECTIONS, item.direction) ? item.direction : 'up';
    const sense = isOneOf(NPH_CHART_SENSES, item.sense) ? item.sense : 'neutral';
    if (item.direction !== undefined && direction !== item.direction) {
      this.report('error', `indicator "${item.id}": direction "${String(item.direction)}" does not exist. Use ${NPH_CHART_DIRECTIONS.join(', ')}.`);
    }
    if (item.sense !== undefined && sense !== item.sense) {
      this.report('error', `indicator "${item.id}": sense "${String(item.sense)}" does not exist. Use ${NPH_CHART_SENSES.join(', ')}.`);
    }
    return html`<div class="highlight" data-sense=${sense}>
      <p class="highlight-value">${item.value}</p>
      ${change === '' && comparison === ''
        ? nothing
        : html`<p class="highlight-change">
            ${label === '' ? nothing : html`<span class="sr">${label}</span>`}
            <nph-icon class="delta" data-direction=${direction} name=${direction === 'steady' ? 'minus' : 'arrow-up'} size="sm" aria-hidden="true"></nph-icon>
            <span class="delta-number" aria-hidden=${label === '' ? nothing : 'true'}>${change}</span>
            ${comparison === '' ? nothing : html`<span class="delta-comparison" aria-hidden=${label === '' ? nothing : 'true'}>${comparison}</span>`}
          </p>`}
    </div>`;
  }

  private renderIndicatorError(item: NphDashboardIndicator): TemplateResult {
    return html`<div class="indicator-error">
      <p class="error-message">
        <nph-icon class="error-icon" name="triangle-exclamation" size="sm" aria-hidden="true"></nph-icon>${trimmed(this.errorText)}
      </p>
      <nph-button severity="secondary" emphasis="ghost" size="compact" @click=${() => this.fireRetry('indicator', item.id)}>${trimmed(this.retryLabel)}</nph-button>
    </div>`;
  }

  private renderChart(item: NphDashboardChart): TemplateResult {
    const texts = this.chartTexts ?? {};
    return html`<nph-card
      class="chart-card"
      type="base"
      surface="outlined"
      .headingLevel=${2}
      heading=${item.title}
      description=${item.description ?? ''}
      ?wrap-heading=${this.phone}
      data-chart=${item.id}
    >
      <nph-chart
        .type=${item.type}
        .state=${item.state ?? 'default'}
        .categories=${item.categories}
        .series=${item.series}
        .goal=${item.goal ?? null}
        .showValues=${item.showValues === true}
        .goalLabel=${item.goalLabel ?? ''}
        .unit=${item.unit ?? ''}
        .summary=${item.summary}
        .locale=${this.locale}
        .typeLabel=${item.typeLabel ?? ''}
        .othersLabel=${texts.othersLabel ?? ''}
        .seriesLabel=${texts.seriesLabel ?? ''}
        .totalLabel=${texts.totalLabel ?? ''}
        .noDataLabel=${texts.noDataLabel ?? ''}
        .noValueLabel=${texts.noValueLabel ?? ''}
        .categoryLabel=${texts.categoryLabel ?? ''}
        .valueLabel=${texts.valueLabel ?? ''}
        .differenceLabel=${texts.differenceLabel ?? ''}
        .viewTableLabel=${item.viewTableLabel ?? texts.viewTableLabel ?? ''}
        .viewChartLabel=${texts.viewChartLabel ?? ''}
        .retryLabel=${texts.retryLabel ?? ''}
        .errorMessage=${texts.errorMessage ?? ''}
        .loadingLabel=${texts.loadingLabel ?? ''}
        .emptyHeading=${texts.emptyHeading ?? ''}
        .emptyDescription=${texts.emptyDescription ?? ''}
        .noResultHeading=${texts.noResultHeading ?? ''}
        .noResultDescription=${texts.noResultDescription ?? ''}
        .noSeriesHeading=${texts.noSeriesHeading ?? ''}
        .noSeriesDescription=${texts.noSeriesDescription ?? ''}
        @nph-retry=${(event: Event) => {
          event.stopPropagation();
          this.fireRetry('chart', item.id);
        }}
      ></nph-chart>
    </nph-card>`;
  }

  /* ----- events ------------------------------------------------------------------------------------ */

  private onPeriodChange = (event: Event): void => {
    const value = (event.target as SelectElement).value;
    this.period = value;
    this.dispatchEvent(
      new CustomEvent<NphDashboardPeriodChangeDetail>(NPH_DASHBOARD_PERIOD_CHANGE_EVENT, { detail: { value }, bubbles: true, composed: true }),
    );
  };

  private fireRetry(kind: NphDashboardRetryDetail['kind'], id: string): void {
    this.dispatchEvent(new CustomEvent<NphDashboardRetryDetail>(NPH_DASHBOARD_RETRY_EVENT, { detail: { kind, id }, bubbles: true, composed: true }));
  }

  private onHeaderChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.hasHeader = slot.assignedNodes({ flatten: true }).some((node) => node.nodeType === Node.ELEMENT_NODE);
  };

  private onTableChange = (event: Event): void => {
    const slot = event.target as HTMLSlotElement;
    this.hasTable = slot.assignedNodes({ flatten: true }).some((node) => node.nodeType === Node.ELEMENT_NODE);
  };
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphDashboardWithCardsAndCharts);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-dashboard-with-cards-and-charts': NphDashboardWithCardsAndCharts;
  }
  interface HTMLElementEventMap {
    'nph-period-change': CustomEvent<NphDashboardPeriodChangeDetail>;
  }
}
