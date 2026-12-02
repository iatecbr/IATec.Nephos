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
