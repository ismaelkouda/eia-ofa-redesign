import { Routes } from '@angular/router';

export const pages: Routes = [
  {
    path: 'objective',
    loadComponent: () => import('./objective/objective.component').then(m => m.SynthesisEiaObjectiveComponent)
  },
  {
    path: 'know-being',
    loadComponent: () => import('./know-being/know-being.component').then(m => m.SynthesisEiaKnowBeingComponent)
  },
  {
    path: 'know-doing',
    loadComponent: () => import('./know-doing/know-doing.component').then(m => m.SynthesisEiaKnowDoingComponent)
  },
  {
    path: 'global-appreciation',
    loadComponent: () => import('./global-appreciation/global-appreciation.component').then(m => m.SynthesisEiaGlobalAppreciationComponent)
  },
  {
    path: 'realization',
    loadComponent: () => import('./realization/realization.component').then(m => m.SynthesisEiaRealizationComponent)
  },
  {
    path: '',
    redirectTo: 'objective',
    pathMatch: 'full'
  }
]; 