import { Routes } from '@angular/router';
import { ExercisesComponent } from './exercises/exercises.component';
import { CampaignsListComponent } from './exercises/campaigns-list.component';
import { AgentsListComponent } from './exercises/agents-list.component';
import { UpdateAgentComponent } from './exercises/features/update-agent';

export const pages: Routes = [
  {
    path: '',
    redirectTo: 'exercises',
    pathMatch: 'full',
  },
  {
    path: 'exercises',
    children: [
      {
        path: '',
        component: ExercisesComponent,
        data: {
          title: 'Exercices - HrValue centralise la gestion des exercices et campagnes',
          breadcrumb: 'Exercices',
        },
      },
      {
        path: ':exerciseYear',
        children: [
          {
            path: '',
            component: CampaignsListComponent,
            data: {
              title: 'Campagnes - HrValue centralise la gestion des campagnes',
              breadcrumb: 'Campagnes',
            },
          },
          {
            path: ':campaignId',
            children: [
              {
                path: '',
                component: AgentsListComponent,
                data: {
                  title: 'Agents - HrValue centralise la gestion des agents',
                  breadcrumb: 'Agents',
                },
              },
              {
                path: ':agentId/edit',
                component: UpdateAgentComponent,
                data: {
                  title: 'Mise à jour d\'un Agent - HrValue',
                  breadcrumb: 'Mise à jour d\'un Agent',
                },
              },
              {
                path: ':agentId/view',
                component: UpdateAgentComponent,
                data: {
                  title: 'Details d\'un Agent - HrValue',
                  breadcrumb: 'Details d\'un Agent',
                },
              },
            ]
          },
        ]
      },
    ],
  },
];
