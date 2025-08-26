import { Routes } from '@angular/router';
import { ObjectivesDeclinationComponent } from './objectives-declination.component';

export const pages: Routes = [
  {
    path: '',
    component: ObjectivesDeclinationComponent,
    data: {
      title: 'Niveau de déclinaison des objectifs - HrValue centralise la déclinaison des objectifs',
      breadcrumb: 'Niveau de déclinaison des objectifs',
    },
  },
];
