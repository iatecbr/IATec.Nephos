import { inject, Injectable, InjectionToken, resource, signal } from '@angular/core';
import { answerAfter, SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import type { Activity, DashboardPeriod, DashboardSummary, Kpi, Revenue, RevenuePoint } from './dashboard.model';
/** Where the data comes from. The application answers from memory; a test gives its own answers. */
export interface DashboardSource {
  summary(): Promise<DashboardSummary>;
  revenue(period: DashboardPeriod): Promise<Revenue>;
}
/** The last day of the data. A fixed day keeps the data the same on every run. */
const LAST_DAY = Date.UTC(2026, 11, 1);
const DAY = 86_400_000;
const KPIS: readonly Kpi[] = [
  { id: 'revenue', format: 'currency', value: 184_320, change: 0.124, goal: 0.72 },
  { id: 'orders', format: 'number', value: 1_284, change: 0.057, goal: 0.86 },
  { id: 'customers', format: 'number', value: 412, change: 0, goal: 0.54 },
  { id: 'conversion', format: 'percent', value: 0.032, change: -0.018, goal: 0.4 },
];
const ACTIVITIES: readonly Activity[] = [
  { id: 'a1', kind: 'order-paid', reference: '#1042', actor: 'system', at: '2026-12-01T14:20:00Z' },
  { id: 'a2', kind: 'order-created', reference: '#1043', actor: 'ada', at: '2026-12-01T13:05:00Z' },
  { id: 'a3', kind: 'customer-registered', reference: 'Alan Turing', actor: 'system', at: '2026-12-01T11:40:00Z' },
  { id: 'a4', kind: 'order-shipped', reference: '#1038', actor: 'grace', at: '2026-11-30T18:15:00Z' },
  { id: 'a5', kind: 'refund-issued', reference: '#1031', actor: 'linus', at: '2026-11-30T15:00:00Z' },
  { id: 'a6', kind: 'order-canceled', reference: '#1029', actor: 'ada', at: '2026-11-29T10:30:00Z' },
];
const isoDay = (time: number): string => new Date(time).toISOString().slice(0, 10);
/** The amount of the point `index` of a series that starts at `base`: a slow rise with a fixed wobble, no random number. */
const amountAt = (base: number, step: number, index: number): number => base + step * index + ((index * 37) % 11) * (base / 20);
function dailyPoints(days: number, base: number, step: number): RevenuePoint[] {
  return Array.from({ length: days }, (_, index) => ({
    date: isoDay(LAST_DAY - (days - 1 - index) * DAY),
    amount: Math.round(amountAt(base, step, index)),
  }));
}
function monthlyPoints(): RevenuePoint[] {
  return Array.from({ length: 12 }, (_, index) => ({
    date: isoDay(Date.UTC(2026, index, 1)),
    amount: Math.round(amountAt(120_000, 6_000, index)),
  }));
}
const REVENUES: Readonly<Record<DashboardPeriod, Revenue>> = {
  '7d': { period: '7d', granularity: 'day', points: dailyPoints(7, 5_200, 150), previousTotal: 36_100 },
  '30d': { period: '30d', granularity: 'day', points: dailyPoints(30, 5_000, 90), previousTotal: 164_000 },
  '12m': { period: '12m', granularity: 'month', points: monthlyPoints(), previousTotal: 1_390_000 },
};
/** The data of the proof application: fixed values in memory that answer after `latency` milliseconds. */
export function createInMemorySource(latency: number): DashboardSource {
  return {
    summary: () => answerAfter(latency, () => ({ kpis: KPIS, activities: ACTIVITIES })),
    revenue: (period) => answerAfter(latency, () => REVENUES[period]),
  };
}
export const DASHBOARD_SOURCE = new InjectionToken<DashboardSource>('DASHBOARD_SOURCE', {
  providedIn: 'root',
  factory: () => createInMemorySource(inject(SIMULATED_LATENCY)),
});
/**
 * What the dashboard reads: the indicators and the activity once, the revenue again whenever the period changes. Each is a `resource()`,
 * so the page asks it for the loading, the error and the value, and `reload()` is the retry.
 */
@Injectable()
export class DashboardData {
  private readonly source = inject(DASHBOARD_SOURCE);
  readonly period = signal<DashboardPeriod>('30d');
  readonly summary = resource({ loader: () => this.source.summary() });
  readonly revenue = resource({ params: () => this.period(), loader: ({ params }) => this.source.revenue(params) });
}
