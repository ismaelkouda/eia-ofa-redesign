import { Routes } from '@angular/router';
import { ExecutionComponent } from './execution.component';

export const pages: Routes = [
  {
    path: '',
    component: ExecutionComponent,
    data: {
      title: 'Reporting Exécution - HrValue centralise le reporting d\'exécution',
      breadcrumb: 'Reporting Exécution',
    },
  },
];
