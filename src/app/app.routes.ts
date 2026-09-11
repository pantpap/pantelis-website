import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Pantelis Papasavvas — Frontend Engineer',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'blog',
    title: 'Journal — Pantelis Papasavvas',
    loadComponent: () => import('./pages/blog-list/blog-list').then((m) => m.BlogList),
  },
  {
    path: 'blog/:slug',
    loadComponent: () => import('./pages/blog-detail/blog-detail').then((m) => m.BlogDetail),
  },
  {
    path: 'work/:slug',
    loadComponent: () => import('./pages/work-detail/work-detail').then((m) => m.WorkDetail),
  },
  {
    // Explicit path so the static build emits a 404 file a host can point at.
    path: '404',
    title: 'Page not found — Pantelis Papasavvas',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
  {
    path: '**',
    title: 'Page not found — Pantelis Papasavvas',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
