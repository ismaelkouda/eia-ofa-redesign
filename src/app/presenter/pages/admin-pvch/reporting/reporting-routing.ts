import { Routes } from '@angular/router';

export const pages: Routes = [
  {
    path: 'execution-rate',
    loadComponent: () => import('./execution-rate/execution-rate.component').then(m => m.ExecutionRateComponent)
  },
  {
    path: 'agent-performance',
    loadComponent: () => import('./agent-performance/agent-performance.component').then(m => m.AgentPerformanceComponent)
  },
  {
    path: 'structure-performance',
    loadComponent: () => import('./structure-performance/structure-performance.component').then(m => m.StructurePerformanceComponent)
  },
  {
    path: 'execution-deadline',
    loadComponent: () => import('./execution-deadline/execution-deadline.component').then(m => m.ExecutionDeadlineComponent)
  },
  {
    path: 'eia-analysis',
    loadComponent: () => import('./eia-analysis/eia-analysis.component').then(m => m.EiaAnalysisComponent)
  },
  {
    path: 'exceptional-agents',
    loadComponent: () => import('./exceptional-agents/exceptional-agents.component').then(m => m.ExceptionalAgentsComponent)
  },
  {
    path: 'evaluation-result-tb',
    loadComponent: () => import('./evaluation-result-tb/evaluation-result-tb.component').then(m => m.EvaluationResultTbComponent)
  },
  {
    path: 'evaluation-tracking-tb',
    loadComponent: () => import('./evaluation-tracking-tb/evaluation-tracking-tb.component').then(m => m.EvaluationTrackingTbComponent)
  },
  {
    path: 'triennial-analysis',
    loadComponent: () => import('./triennial-analysis/triennial-analysis.component').then(m => m.TriennialAnalysisComponent)
  },
  {
    path: 'agent-skills',
    loadComponent: () => import('./agent-skills/agent-skills.component').then(m => m.AgentSkillsComponent)
  },
  {
    path: 'top-flop',
    loadComponent: () => import('./top-flop/top-flop.component').then(m => m.TopFlopComponent)
  },
  {
    path: 'formations',
    loadComponent: () => import('./formations/formations.component').then(m => m.FormationsComponent)
  },
  {
    path: '',
    redirectTo: 'execution-rate',
    pathMatch: 'full'
  }
]; 