import { Routes } from '@angular/router';

export const pages: Routes = [
  {
    path: 'agents',
    loadComponent: () => import('./agents/agents.component').then(m => m.HistoryAgentsComponent)
  },
  {
    path: '',
    redirectTo: 'agents',
    pathMatch: 'full'
  }
]; 