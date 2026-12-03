/** The periods the revenue chart can show. The value names the period; the words come from the dictionary. */
export const DASHBOARD_PERIODS = ['7d', '30d', '12m'] as const;
export type DashboardPeriod = (typeof DASHBOARD_PERIODS)[number];
export type KpiId = 'revenue' | 'orders' | 'customers' | 'conversion';
export type KpiFormat = 'currency' | 'number' | 'percent';
/** One indicator. `change` and `goal` are fractions: `0.124` is 12.4%. A `percent` value is a fraction too. */
export interface Kpi {
  readonly id: KpiId;
  readonly format: KpiFormat;
  readonly value: number;
  /** The change against the previous period. */
  readonly change: number;
  /** How much of the goal of the period is reached, from 0 to 1. */
  readonly goal: number;
}
export type ActivityKind = 'order-created' | 'order-paid' | 'order-shipped' | 'order-canceled' | 'customer-registered' | 'refund-issued';
export type ActorId = 'ada' | 'grace' | 'linus' | 'system';
/** One event of the activity history. `at` is an ISO instant; the words of the event come from the dictionary. */
export interface Activity {
  readonly id: string;
  readonly kind: ActivityKind;
  /** What the event is about, such as the number of an order. */
  readonly reference: string;
  readonly actor: ActorId;
  readonly at: string;
}
/** The data of the indicators and of the activity: it does not depend on the period. */
export interface DashboardSummary {
  readonly kpis: readonly Kpi[];
  readonly activities: readonly Activity[];
}
/** One point of the revenue: a calendar day or the first day of a month, as `yyyy-MM-dd`. */
export interface RevenuePoint {
  readonly date: string;
  readonly amount: number;
}
export interface Revenue {
  readonly period: DashboardPeriod;
  /** Months for the `12m` period, days for the others. */
  readonly granularity: 'day' | 'month';
  readonly points: readonly RevenuePoint[];
  /** The total of the period before this one, to say how much the total changed. */
  readonly previousTotal: number;
}
