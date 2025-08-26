import { Routes } from '@angular/router';
import { AgentsComponent } from './agents/agents.component';
import { AgentsEntitiesComponent } from './agents-entities/agents-entities.component';

export const pages: Routes = [
  {
    path: '',
    redirectTo: 'agents',
    pathMatch: 'full',
  },
  {
    path: 'agents',
    component: AgentsComponent,
    data: {
      title: 'Agents - HrValue centralise la gestion des agents et du capital humain',
      breadcrumb: 'Agents',
    },
  },
  {
    path: 'agents-entities',
    component: AgentsEntitiesComponent,
    data: {
      title: 'Lien Agents–Entités - HrValue centralise les liens entre agents et entités',
      breadcrumb: 'Lien Agents–Entités',
    },
  },
];
