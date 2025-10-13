import { Routes } from '@angular/router';

export const FINAL_CAMPAIGN_ROUTES: Routes = [
  // API Module Routes
  {
    path: 'api/auto-evaluation',
    loadComponent: () =>
      import('./api/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationFinalApiComponent
      ),
    data: {
      reuseComponent: true,
      title: "Auto-Evaluation - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'api/employee/me',
    loadComponent: () =>
      import('./api/employee/ui/employee-final.component').then(
        (m) => m.EmployeeFinalApiComponent
      ),
    data: {
      reuseComponent: true,
      title: "API Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'api/employee',
    loadChildren: () =>
      import('./api/employee/employee-final-routing.module').then(
        (m) => m.EmployeeFinalRoutingModule
      ),
  },
  {
    path: 'api/employee/:type/details/:id',
    loadComponent: () =>
      import('./api/employee/ui/employee-final-details/employee-final-details.component').then(
        (m) => m.EmployeeFinalDetailsApiComponent
      ),
    data: {
      reuseComponent: true,
      title: "Détails API Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'api/employee/:type/details/:id/:mode',
    loadComponent: () =>
      import('./api/employee/ui/employee-final-details/employee-final-details.component').then(
        (m) => m.EmployeeFinalDetailsApiComponent
      ),
    data: {
      reuseComponent: true,
      title: "Détails API Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },

  // EIA Module Routes
  {
    path: 'eia/auto-evaluation',
    loadComponent: () =>
      import('./eia/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationEiaFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Auto-Evaluation EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/me',
    loadComponent: () =>
      import('./eia/me/ui/me-final.component').then(
        (m) => m.MeFinalEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "Mon EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/me/view/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Visualisation Fiche EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  // Garder l'ancienne route pour la compatibilité (depuis les pages employee)
  {
    path: 'eia/view/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Visualisation Fiche EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  // Nouvelles routes avec contexte pour l'évaluation
  {
    path: 'eia/employee/n1/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/n2/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/all-my-collaborators/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/my-structure/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewFinalComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Finale - Ma Structure - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/:type',
    loadComponent: () =>
      import('./eia/employee/ui/employee-final.component').then(
        (m) => m.EmployeeFinalEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/my-structure',
    loadComponent: () =>
      import('./eia/employee/ui/employee-final.component').then(
        (m) => m.EmployeeFinalEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "EIA Finale - Ma Structure - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/:type/details/:id',
    loadComponent: () =>
      import('./eia/employee/ui/employee-final-details/employee-final-details.component').then(
        (m) => m.EmployeeFinalDetailsEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "Détails EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  // Grafana Modules Routes
  {
    path: 'eia/suivi-evaluation',
    loadComponent: () =>
      import('./eia/suivi-evaluation/ui/suivi-evaluation.component').then(
        (m) => m.SuiviEvaluationComponent
      ),
    data: {
      reuseComponent: true,
      title: "Suivi Evaluation EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/contribution-eia',
    loadComponent: () =>
      import('./eia/contribution-eia/ui/contribution-eia.component').then(
        (m) => m.ContributionEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "Contribution EIA Finale - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
<<<<<<< HEAD
=======
  // Reporting Routes
  {
    path: 'reporting',
    loadComponent: () =>
      import('./reporting/ui/reporting.component').then(
        (m) => m.FinalCampaignReportingComponent
      ),
    data: {
      reuseComponent: true,
      title: "Reporting EIA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'reporting/:tab',
    loadComponent: () =>
      import('./reporting/ui/reporting.component').then(
        (m) => m.FinalCampaignReportingComponent
      ),
    data: {
      reuseComponent: true,
      title: "Reporting EIA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
]; 