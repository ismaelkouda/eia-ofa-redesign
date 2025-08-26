import { Routes } from '@angular/router';

export const pages: Routes = [
  {
    path: 'campaign-execution',
    data: {
      title: 'Suivi exécution par rapport aux campagnes - HrValue centralise le suivi d\'exécution',
      breadcrumb: 'Suivi exécution par rapport aux campagnes',
    },
    loadChildren: () =>
      import('./campaign-execution/campaign-execution-routing').then((r) => r.pages),
  },
  {
    path: 'objectives-declination',
    data: {
      title: 'Niveau de déclinaison des objectifs - HrValue centralise la déclinaison des objectifs',
      breadcrumb: 'Niveau de déclinaison des objectifs',
    },
    loadChildren: () =>
      import('./objectives-declination/objectives-declination-routing').then((r) => r.pages),
  },
  {
    path: 'contributive',
    data: {
      title: 'Reporting Contributif (EIA/API) - HrValue centralise le reporting contributif',
      breadcrumb: 'Reporting Contributif (EIA/API)',
    },
    loadChildren: () =>
      import('./contributive/contributive-routing').then((r) => r.pages),
  },
  {
    path: 'execution',
    data: {
      title: 'Reporting Exécution - HrValue centralise le reporting d\'exécution',
      breadcrumb: 'Reporting Exécution',
    },
    loadChildren: () =>
      import('./execution/execution-routing').then((r) => r.pages),
  },
  {
    path: 'reminders',
    data: {
      title: 'Suivi de relances - HrValue centralise le suivi des relances',
      breadcrumb: 'Suivi de relances',
    },
    loadChildren: () =>
      import('./reminders/reminders-routing').then((r) => r.pages),
  },
]; 