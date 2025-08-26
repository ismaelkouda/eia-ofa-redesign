import { Routes } from '@angular/router';
import { ContributiveComponent } from './contributive.component';

export const pages: Routes = [
  {
    path: '',
    component: ContributiveComponent,
    data: {
      title: 'Reporting Contributif (EIA/API) - HrValue centralise le reporting contributif',
      breadcrumb: 'Reporting Contributif (EIA/API)',
    },
  },
];
