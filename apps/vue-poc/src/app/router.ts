import { createRouter, createWebHistory } from 'vue-router';
import type { NAVIGATION_ITEMS } from './core/navigation/navigation-items';

declare module 'vue-router' {
  interface RouteMeta {
    /** The page of the menu: its label is the title of the page and the last level of the breadcrumb. */
    readonly page?: (typeof NAVIGATION_ITEMS)[number]['id'];
  }
}

/* One chunk per page, as the routes of the Angular application are lazy. */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('./core/layout/app-shell.vue'),
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', meta: { page: 'dashboard' }, component: () => import('./features/dashboard/dashboard.vue') },
        { path: 'orders', meta: { page: 'orders' }, component: () => import('./features/orders/orders-list.vue') },
        { path: 'finance', meta: { page: 'finance' }, component: () => import('./features/finance/finance.vue') },
        { path: 'settings', meta: { page: 'settings' }, component: () => import('./features/settings/settings.vue') },
        { path: ':unknown(.*)*', redirect: '/dashboard' },
      ],
    },
  ],
});
