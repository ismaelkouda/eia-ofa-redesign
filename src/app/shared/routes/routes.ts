import { Routes } from '@angular/router';

export const dashData: Routes = [
  {
    path: '',
    data: {
      title:
        "Tableau de bord - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Tableau de bord',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/statistics/statistics.routes').then((r) => r.pages),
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
    path: 'organizational-structure',
    data: {
      title:
        "Structure organisationnelle - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Structure organisationnelle',
    },
    loadChildren: () =>
      import(
        '@presenter/pages/admin/organizational-structure/organizational-structure.routes'
      ).then((r) => r.pages),
  },
  {
    path: 'skills-referential',
    data: {
      title:
        "Réferentiel de compétences - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Réferentiel de compétences',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/skills-referential/skills-referential.routes').then(
        (r) => r.pages,
      ),
  },
  {
    path: 'assessment-referential',
    data: {
      title:
        "Réferentiel d'évaluations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: "Réferentiel d'évaluations",
    },
    loadChildren: () =>
      import('@presenter/pages/admin/assessment-referential/assessment-referential.routes').then(
        (r) => r.pages,
      ),
  },
  {
    path: 'human-capital',
    data: {
      title:
        "Capital Humain - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Capital Humain',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/human-capital/human-capital.routes').then((r) => r.pages),
  },
  {
    path: 'human-capital',
    data: {
      title:
        "Capital Humain - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Capital Humain',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/human-capital/human-capital.routes').then((r) => r.pages),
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
      title:
        "Historique - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Historique',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/agent/history/history.routes').then((r) => r.pages),
  },
  {
    path: 'ofa-proposal',
    data: {
      title:
        "Propositions OFA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Propositions OFA',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/ofa-proposal/ofa-proposal.routes').then((r) => r.pages),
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
    path: 'ofa',
    data: {
      title:
        "OFA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'OFA',
    },
    loadChildren: () => import('@presenter/pages/admin/ofa/ofa.routes').then((r) => r.pages),
  },
  {
    path: 'settings-security',
    data: {
      title:
        "Paramètres - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
      breadcrumb: 'Paramètres',
    },
    loadChildren: () =>
      import('@presenter/pages/admin/settings-security/settings-security.routes').then(
        (r) => r.pages,
      ),
  },
];
