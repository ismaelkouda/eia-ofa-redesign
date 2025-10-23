import { Routes } from '@angular/router';
import { EntitiesListComponent } from './entities-list/entities-list.component';
import { AddEntityComponent } from './entities-list/add-entity';
import { OrganigrammeComponent } from './organigramme/ui/organigramme.component';
// import { CampaignsListComponent } from './exercises/campaigns-list.component';
// import { AgentsListComponent } from './exercises/agents-list.component';
// import { UpdateAgentComponent } from './exercises/features/update-agent';

export const pages: Routes = [
  {
    path: '',
    redirectTo: 'list',
    pathMatch: 'full',
  },
  {
    path: 'list',
    children: [
      {
        path: '',
        component: EntitiesListComponent,
        data: {
          title: 'Exercices - HrValue centralise la gestion des exercices et campagnes',
          breadcrumb: 'Exercices',
        },
      },
      {
        path: 'add',
        component: AddEntityComponent,
        data: {
          title: 'Ajouter une antitée - HrValue',
          breadcrumb: 'Ajouter une antitée',
        },
      },
      {
        path: 'edit/:id',
        component: AddEntityComponent,
        data: {
          title: 'Modifier une antitée - HrValue',
          breadcrumb: 'Modifier une antitée',
        },
      },
      {
        path: 'view/:id',
        component: AddEntityComponent,
        data: {
          title: 'Visualiser une antitée - HrValue',
          breadcrumb: 'Visualiser une antitée',
        },
      },
    ],
  },
  {
    path: 'org-chart',
    component: OrganigrammeComponent,
    data: {
      title: 'Organigramme - HrValue',
      breadcrumb: 'Organigramme',
    },
  }
];
