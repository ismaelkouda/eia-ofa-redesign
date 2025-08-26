import { Routes } from '@angular/router';
import { AgentsComponent } from './agents.component';

export const pages: Routes = [
  {
    path: '',
    component: AgentsComponent,
    data: {
      title: 'Agents - HrValue centralise la gestion des agents et du capital humain',
      breadcrumb: 'Agents',
    },
  },
];
