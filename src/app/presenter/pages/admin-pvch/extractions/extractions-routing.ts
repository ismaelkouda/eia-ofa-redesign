import { Routes } from '@angular/router';

export const pages: Routes = [
  {
    path: 'competences',
    loadComponent: () => import('./competences/competences.component').then(m => m.ExtractionsCompetencesComponent)
  },
  {
    path: 'formations',
    loadComponent: () => import('./formations/formations.component').then(m => m.ExtractionsFormationsComponent)
  },
  {
    path: 'analyses',
    loadComponent: () => import('./analyses/analyses.component').then(m => m.ExtractionsAnalysesComponent)
  },
  {
    path: '',
    redirectTo: 'competences',
    pathMatch: 'full'
  }
]; 