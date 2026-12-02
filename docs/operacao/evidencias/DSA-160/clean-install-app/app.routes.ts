import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', loadComponent: () => import('./home').then((m) => m.Home), title: 'Home' },
  { path: 'about', loadComponent: () => import('./about').then((m) => m.About), title: 'About' },
];
