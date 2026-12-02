import { inject, InjectionToken } from '@angular/core';

/** Every text of the interface. The names are English; the words are in the dictionary of the language, `messages.pt-BR.ts`. */
export interface Messages {
  readonly app: {
    readonly name: string;
  };
  readonly navigation: {
    readonly mainMenu: string;
    readonly home: string;
    readonly dashboard: string;
    readonly orders: string;
    readonly settings: string;
    readonly collapse: string;
    readonly expand: string;
    readonly closeMenu: string;
  };
  readonly header: {
    readonly openMenu: string;
    readonly openCommand: string;
    readonly userMenu: string;
  };
  readonly breadcrumb: {
    readonly label: string;
    readonly ellipsis: string;
  };
  readonly command: {
    readonly label: string;
    readonly placeholder: string;
    readonly goTo: string;
    readonly emptyHeading: string;
    readonly emptyDescription: string;
    readonly results: string;
    readonly hintNavigate: string;
    readonly hintOpen: string;
    readonly hintClose: string;
  };
  readonly user: {
    readonly name: string;
    readonly status: string;
    readonly profile: string;
    readonly signOut: string;
    readonly signedOut: string;
  };
  readonly labels: {
    readonly close: string;
    readonly toastRegion: string;
  };
  readonly states: {
    readonly comingSoonHeading: string;
    readonly comingSoonDescription: string;
    readonly errorHeading: string;
    readonly errorDescription: string;
    readonly retry: string;
  };
  readonly dashboard: {
    /** The accessible name of the page while it loads. */
    readonly loading: string;
    readonly comparison: string;
    readonly goalLabel: string;
    readonly kpis: {
      readonly revenue: string;
      readonly orders: string;
      readonly customers: string;
      readonly conversion: string;
    };
    readonly periods: {
      readonly label: string;
      readonly '7d': string;
      readonly '30d': string;
      readonly '12m': string;
    };
    readonly revenue: {
      readonly heading: string;
      readonly description: string;
      readonly seriesName: string;
      /** The summary of the chart. `{period}`, `{total}` and `{change}` are replaced. */
      readonly summary: string;
      readonly comparison: string;
      readonly changeSentence: string;
      readonly typeLabel: string;
      readonly totalLabel: string;
      readonly noDataLabel: string;
      readonly noValueLabel: string;
      readonly categoryLabel: string;
      readonly valueLabel: string;
      readonly differenceLabel: string;
      readonly viewTableLabel: string;
      readonly viewChartLabel: string;
      readonly retryLabel: string;
      readonly errorMessage: string;
      readonly loadingLabel: string;
      readonly emptyHeading: string;
      readonly emptyDescription: string;
      readonly failedHeading: string;
      readonly failedDescription: string;
    };
    readonly activity: {
      readonly heading: string;
      readonly description: string;
      readonly label: string;
      readonly completedLabel: string;
      readonly currentLabel: string;
      readonly pendingLabel: string;
      readonly errorLabel: string;
      readonly warningLabel: string;
      readonly loadingLabel: string;
      readonly emptyHeading: string;
      readonly emptyDescription: string;
      /** The event, with `{reference}` replaced by what it is about. */
      readonly kinds: {
        readonly 'order-created': string;
        readonly 'order-paid': string;
        readonly 'order-shipped': string;
        readonly 'order-canceled': string;
        readonly 'customer-registered': string;
        readonly 'refund-issued': string;
      };
      readonly actors: {
        readonly ada: string;
        readonly grace: string;
        readonly linus: string;
        readonly system: string;
      };
    };
    readonly emptyHeading: string;
    readonly emptyDescription: string;
  };
  readonly pages: {
    readonly dashboardDescription: string;
    readonly ordersDescription: string;
    readonly settingsDescription: string;
  };
}

/** The dictionary in use. `app.config.ts` provides it. */
export const MESSAGES = new InjectionToken<Messages>('MESSAGES');

/** The texts of the interface, in an injection context. */
export function injectMessages(): Messages {
  return inject(MESSAGES);
}
/** Writes `values` into the `{name}` marks of a text of the dictionary. A mark with no value stays as it is. */
export function fillMessage(text: string, values: Readonly<Record<string, string>>): string {
  return text.replace(/\{(\w+)\}/g, (mark, name: string) => values[name] ?? mark);
}
