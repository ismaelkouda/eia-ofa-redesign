import { Routes } from '@angular/router';

export const dashData: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'statistics',
    data: {
      title:
        "Statistics - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Statistics',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/statistics/statistics.routes').then(
        (r) => r.pages,
      ),
  },
  {
    path: 'api-variations',
    data: {
      title:
        "Déclinaisons API - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Déclinaisons API',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/agent/api-variations/api-variations.routes').then(
        (r) => r.pages,
      ),
  },
  {
    path: 'monitoring-achievements',
    data: {
      title:
        "Suivi des réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Suivi des réalisations',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/agent/monitoring-achievements/monitoring-achievements.routes').then(
        (r) => r.MONITORING_ACHIEVEMENTS_ROUTES,
      ),
  },
  {
    path: 'halfway-campaign',
    data: {
      title:
        "Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Mi-Parcours',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/agent/halfway-campaign/halfway-campaign.routes').then(
        (r) => r.HALFWAY_CAMPAIGN_ROUTES,
      ),
  },
  {
    path: 'final-campaign',
    data: {
      title:
        "Evaluation Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Evaluation Finale',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/agent/final-campaign/final-campaign.routes').then(
        (r) => r.FINAL_CAMPAIGN_ROUTES,
      ),
  },
  {
    path: 'databook',
    data: {
      title:
        "DataBook - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'DataBook',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/databook/databook.routes').then((r) => r.pages),
  },
  {
    path: 'history',
    data: {
      title: 'Historique - HrValue centralise l\'historique des agents',
      breadcrumb: 'Historique',
    },
    loadChildren: () =>
      import('@presenter/pages/admin-pvch/history/history-routing').then((r) => r.pages),
  },
  {
    path: 'history/eia',
    data: {
      title: 'Historique EIA - HrValue centralise l\'historique des évaluations individuelles annuelles',
      breadcrumb: 'Historique EIA',
    },
    loadComponent: () =>
      import('@presenter/pages/admin/dashboard/features/eia-history/eia-history.component').then((r) => r.EiaHistoryComponent),
  },
  {
    path: 'history/api',
    data: {
      title: 'Historique API - HrValue centralise l\'historique des accords de performance individuels',
      breadcrumb: 'Historique API',
    },
    loadComponent: () =>
      import('@presenter/pages/admin/dashboard/features/api-history/api-history.component').then((r) => r.ApiHistoryComponent),
  },
  {
    path: 'fixation-campaign',
    data: {
      title:
        "Campagnes - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Campagnes',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/fixation-campaign/fixation-campaign.routes').then(
        (r) => r.pages,
      ),
  },
  {
    path: 'campaign-management',
    data: {
      title:
        "Gestion des campagnes - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Gestion des campagnes',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/campaign-management/campaign-management.routes').then(
        (r) => r.pages,
      ),
  },
  {
    path: 'evaluation',
    data: {
      title:
        "Evaluations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Evaluations',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/evaluation/evaluation.routes').then((r) => r.pages),
  },
  {
    path: 'initialization',
    data: {
      title: 'Initialisation - HrValue centralise l\'initialisation des référentiels RH',
      breadcrumb: 'Initialisation',
    },
    loadChildren: () =>
      import('@presenter/pages/admin-pvch/initialization/initialization-route').then((r) => r.pages),
  },
  {
    path: 'reporting',
    data: {
      title: 'Reporting - HrValue centralise les rapports et analyses RH',
      breadcrumb: 'Reporting',
    },
    loadChildren: () =>
      import('@presenter/pages/admin-pvch/reporting/reporting-routing').then((r) => r.pages),
  },
  {
    path: 'extractions',
    data: {
      title: 'Extractions - HrValue centralise les extractions de données RH',
      breadcrumb: 'Extractions',
    },
    loadChildren: () =>
      import('@presenter/pages/admin-pvch/extractions/extractions-routing').then((r) => r.pages),
  },
  {
    path: 'synthesis-eia',
    data: {
      title: 'Synthèse EIA - HrValue centralise la synthèse des évaluations individuelles annuelles',
      breadcrumb: 'Synthèse EIA',
    },
    loadChildren: () =>
      import('@presenter/pages/admin-pvch/synthesis-eia/synthesis-eia-routing').then((r) => r.pages),
  },
  {
    path: 'agent-repository',
    data: {
      title: 'Référentiel Agents - HrValue centralise la gestion des agents et du capital humain',
      breadcrumb: 'Référentiel Agents',
    },
    loadChildren: () =>
      import('../../presenter/pages/admin-pvch/agent-repository/agent-repository-routing').then((r) => r.pages),
  },
  {
    path: 'campaign',
    data: {
      title: 'Référentiel Campagne - HrValue centralise la gestion des campagnes',
      breadcrumb: 'Référentiel Campagne',
    },
    loadChildren: () =>
      import('../../presenter/pages/admin-pvch/campaign/campaign-routing').then((r) => r.pages),
  },
  {
    path: 'positions',
    data: {
      title: 'Postes & Compétences - HrValue centralise la gestion des postes et compétences',
      breadcrumb: 'Postes & Compétences',
    },
    loadChildren: () =>
      import('../../presenter/pages/admin-pvch/positions/positions-routing').then((r) => r.pages),
  },
  {
    path: 'skills',
    data: {
      title: 'Compétences - HrValue centralise la gestion des compétences',
      breadcrumb: 'Compétences',
    },
    loadChildren: () =>
      import('../../presenter/pages/admin-pvch/skills/skills-routing').then((r) => r.pages),
  },
  {
    path: 'entites-organisationnelles',
    data: {
      title: 'Entités Organisationnelles - HrValue centralise la gestion des entités',
      breadcrumb: 'Entités Organisationnelles',
    },
    loadChildren: () =>
      import('../../presenter/pages/admin-pvch/entities/entities-routing').then((r) => r.pages),
  },
  {
    path: 'parametres-securite',
    data: {
      title: 'Paramètres & Sécurité - HrValue centralise la sécurité et les paramètres',
      breadcrumb: 'Paramètres & Sécurité',
    },
    loadChildren: () =>
      import('../../presenter/pages/admin-pvch/security/security-routing').then((r) => r.pages),
  },
];
