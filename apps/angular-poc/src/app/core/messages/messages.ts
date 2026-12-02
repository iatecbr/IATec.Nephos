import { inject, InjectionToken } from '@angular/core';
import type { NphDatePickerLabels } from '@iatec/nephos/nph-date-picker';
import type { NphRichTextEditorTexts } from '@iatec/nephos/nph-rich-text-editor';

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
  readonly datePicker: NphDatePickerLabels;
  readonly orders: {
    /** The accessible name of the page while it loads. */
    readonly loading: string;
    readonly columns: {
      readonly number: string;
      readonly customer: string;
      readonly status: string;
      readonly total: string;
      readonly createdAt: string;
    };
    readonly statuses: {
      readonly pending: string;
      readonly paid: string;
      readonly shipped: string;
      readonly canceled: string;
    };
    readonly filters: {
      readonly label: string;
      readonly search: string;
      readonly searchPlaceholder: string;
      readonly status: string;
      readonly statusAll: string;
      readonly from: string;
    };
    readonly table: {
      readonly label: string;
      readonly noValue: string;
      readonly selectAll: string;
      /** With `{name}`, the customer of the row. */
      readonly select: string;
      /** With `{count}` and `{total}`. */
      readonly selected: string;
      /** With `{name}`. */
      readonly actions: string;
      readonly toolbar: string;
      readonly bulkToolbar: string;
      readonly clearSelection: string;
      readonly emptyHeading: string;
      readonly emptyDescription: string;
      readonly noResultsHeading: string;
      readonly noResultsDescription: string;
      readonly clearFilters: string;
      readonly pagination: string;
      /** With `{page}`. */
      readonly page: string;
      readonly first: string;
      readonly previous: string;
      readonly next: string;
      readonly last: string;
      /** With `{start}`, `{end}` and `{total}`. */
      readonly position: string;
      readonly pageSize: string;
    };
    readonly actions: {
      readonly create: string;
      readonly edit: string;
      readonly trash: string;
    };
    readonly trash: {
      readonly headingOne: string;
      /** With `{count}`. */
      readonly headingMany: string;
      readonly description: string;
      readonly confirm: string;
      readonly cancel: string;
    };
    readonly form: {
      readonly createHeading: string;
      /** With `{number}`. */
      readonly editHeading: string;
      readonly createDescription: string;
      readonly editDescription: string;
      readonly statusLabel: string;
      readonly customer: string;
      readonly status: string;
      readonly statusPlaceholder: string;
      readonly total: string;
      /** The currency written before the value of the total. */
      readonly totalPrefix: string;
      readonly createdAt: string;
      readonly customerRequired: string;
      readonly customerShort: string;
      readonly statusRequired: string;
      readonly totalInvalid: string;
      readonly createdAtRequired: string;
      readonly save: string;
      readonly cancel: string;
    };
    readonly toasts: {
      /** With `{number}`. */
      readonly created: string;
      /** With `{number}`. */
      readonly updated: string;
      readonly trashedOne: string;
      /** With `{count}`. */
      readonly trashedMany: string;
      readonly createFailed: string;
      readonly updateFailed: string;
      readonly trashFailed: string;
    };
  };
  readonly richTextEditor: NphRichTextEditorTexts;
  readonly settings: {
    /** The accessible name of the page while it loads. */
    readonly loading: string;
    readonly profile: {
      readonly heading: string;
      readonly description: string;
      readonly name: string;
      readonly email: string;
      readonly phone: string;
      readonly phoneHelp: string;
      readonly bio: string;
      readonly bioLoading: string;
      readonly nameRequired: string;
      readonly nameShort: string;
      readonly emailRequired: string;
      readonly emailInvalid: string;
      readonly phoneInvalid: string;
      readonly bioLong: string;
    };
    readonly notifications: {
      readonly heading: string;
      readonly description: string;
      readonly email: string;
      readonly push: string;
      readonly switches: string;
      readonly digest: string;
      readonly digestHelp: string;
      readonly digests: {
        readonly daily: string;
        readonly weekly: string;
        readonly never: string;
      };
      readonly topics: string;
      readonly mentions: string;
      readonly reports: string;
      readonly dailyLimit: string;
      /** With `{count}`. */
      readonly dailyLimitHelp: string;
      readonly digestRequired: string;
      readonly dailyLimitMin: string;
      readonly dailyLimitMax: string;
    };
    readonly appearance: {
      readonly heading: string;
      readonly description: string;
      readonly brand: string;
      readonly brandPlaceholder: string;
      readonly brands: {
        readonly sistemas: string;
        readonly gerencial: string;
        readonly educacao: string;
        readonly comercial: string;
        readonly financeiro: string;
        readonly igrejas: string;
        readonly rh: string;
      };
      readonly colorScheme: string;
      readonly schemes: {
        readonly light: string;
        readonly dark: string;
      };
      readonly brandRequired: string;
      readonly colorSchemeRequired: string;
    };
    readonly actions: {
      readonly save: string;
      readonly reset: string;
    };
    readonly toasts: {
      readonly saved: string;
      readonly failed: string;
    };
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
