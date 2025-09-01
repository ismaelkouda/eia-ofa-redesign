import { Routes } from '@angular/router';
import { ExercisesComponent } from './exercises/exercises.component';
import { CampaignsListComponent } from './exercises/campaigns-list.component';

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
        path: ':exerciseId/campaigns',
        component: CampaignsListComponent,
        data: {
          title: 'Campagnes - HrValue centralise la gestion des campagnes',
          breadcrumb: 'Campagnes',
        },
      },
    ],
  },
];
