import { inject, InjectionToken } from '@angular/core';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { injectMessages } from '../../core/messages/messages';
import { createInMemoryFinance, type FinanceSource } from './finance-data';

/** Where the entries come from. The application reads the memory; a test provides its own source. */
export const FINANCE_SOURCE = new InjectionToken<FinanceSource>('FINANCE_SOURCE', {
  providedIn: 'root',
  factory: () => createInMemoryFinance(inject(SIMULATED_LATENCY), injectMessages().finance.seed),
});
