import { createRouter, createWebHistory } from 'vue-router';
/* One chunk per page, as the routes of the Angular application are lazy. */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: () => import('./core/layout/app-shell.vue'),
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', component: () => import('./features/dashboard/dashboard.vue') },
        { path: 'orders', component: () => import('./features/orders/orders-list.vue') },
        { path: 'settings', component: () => import('./features/settings/settings.vue') },
      ],
    },
  ],
});
