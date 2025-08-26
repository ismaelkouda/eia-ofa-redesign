import { Routes } from '@angular/router';
import { AgentsEntitiesComponent } from './agents-entities.component';

export const pages: Routes = [
  {
    path: '',
    component: AgentsEntitiesComponent,
    data: {
      title: 'Lien Agents–Entités - HrValue centralise les liens entre agents et entités',
      breadcrumb: 'Lien Agents–Entités',
    },
  },
];
