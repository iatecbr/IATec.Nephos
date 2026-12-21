import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import { MESSAGES } from './core/messages/messages';

/** The pages load on demand. The `title` of each one is the label of the menu and the last level of the breadcrumb. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: () => inject(MESSAGES).navigation.dashboard,
    loadChildren: () => import('./features/dashboard/dashboard.routes'),
  },
  {
    path: 'orders',
    title: () => inject(MESSAGES).navigation.orders,
    loadChildren: () => import('./features/orders/orders.routes'),
  },
  {
    path: 'finance',
    title: () => inject(MESSAGES).navigation.finance,
    loadChildren: () => import('./features/finance/finance.routes'),
  },
  {
    path: 'settings',
    title: () => inject(MESSAGES).navigation.settings,
    loadChildren: () => import('./features/settings/settings.routes'),
  },
  { path: '**', redirectTo: 'dashboard' },
];
