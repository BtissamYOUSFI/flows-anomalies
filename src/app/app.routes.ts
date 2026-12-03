import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'FLOWS — Anomalies',
    loadComponent: () =>
      import('./features/anomalies/anomalies-page').then((m) => m.AnomaliesPage),
  },
  { path: '**', redirectTo: '' },
];
