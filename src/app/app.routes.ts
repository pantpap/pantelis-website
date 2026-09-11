import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Pantelis Papasavvas — Frontend Engineer',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: '**',
    title: 'Page not found — Pantelis Papasavvas',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
