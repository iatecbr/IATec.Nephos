import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideNephos, withLabels } from '@iatec/nephos-angular';
import { withDialogDefaults } from '@iatec/nephos-angular/dialog';
import { withRouterIntegration } from '@iatec/nephos-angular/router';
import { withToasts } from '@iatec/nephos-angular/toast';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideNephos(
      withLabels({ closeLabel: 'Close', toastRegionLabel: 'Notifications' }),
      withDialogDefaults({ size: 'md' }),
      withToasts(),
      withRouterIntegration(),
    ),
  ],
};
