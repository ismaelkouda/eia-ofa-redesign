import { Routes } from '@angular/router';

export const MONITORING_ACHIEVEMENTS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'overview',
    pathMatch: 'full'
  },
  {
    path: 'overview',
    loadComponent: () =>
      import('./ui/monitoring-achievements.component').then(
        (m) => m.MonitoringAchievementsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Vue d'ensemble - Suivi des réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Vue d\'ensemble'
    }
  },
  {
    path: 'q1',
    loadComponent: () =>
      import('./ui/monitoring-achievements.component').then(
        (m) => m.MonitoringAchievementsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Réalisations Q1 - Suivi des réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Réalisations Q1',
      quarter: 'Q1'
    }
  },
  {
    path: 'q2',
    loadComponent: () =>
      import('./ui/monitoring-achievements.component').then(
        (m) => m.MonitoringAchievementsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Réalisations Q2 - Suivi des réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Réalisations Q2',
      quarter: 'Q2'
    }
  },
  {
    path: 'q3',
    loadComponent: () =>
      import('./ui/monitoring-achievements.component').then(
        (m) => m.MonitoringAchievementsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Réalisations Q3 - Suivi des réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Réalisations Q3',
      quarter: 'Q3'
    }
  },
  {
    path: 'q4',
    loadComponent: () =>
      import('./ui/monitoring-achievements.component').then(
        (m) => m.MonitoringAchievementsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Réalisations Q4 - Suivi des réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Réalisations Q4',
      quarter: 'Q4'
    }
  },
  {
    path: 'annual',
    loadComponent: () =>
      import('./ui/monitoring-achievements.component').then(
        (m) => m.MonitoringAchievementsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Synthèse annuelle - Suivi des réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Synthèse annuelle',
      quarter: 'ANNUAL'
    }
  },
];
