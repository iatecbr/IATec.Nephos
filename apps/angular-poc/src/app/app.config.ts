import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import { LOCALE_ID, type ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideNephos, withLabels } from '@iatec/nephos-angular';
import { withDialogDefaults } from '@iatec/nephos-angular/dialog';
import { withRouterIntegration } from '@iatec/nephos-angular/router';
import { withToasts } from '@iatec/nephos-angular/toast';
import { routes } from './app.routes';
import { MESSAGES } from './core/messages/messages';
import { messagesPtBr } from './core/messages/messages.pt-BR';

registerLocaleData(localePt);

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: MESSAGES, useValue: messagesPtBr },
    { provide: LOCALE_ID, useValue: 'pt-BR' },
    provideRouter(routes),
    provideNephos(
      withLabels({ closeLabel: messagesPtBr.labels.close, toastRegionLabel: messagesPtBr.labels.toastRegion }),
      withDialogDefaults({ size: 'md' }),
      withToasts(),
      withRouterIntegration(),
    ),
  ],
};
