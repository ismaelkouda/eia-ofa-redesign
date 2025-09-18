import { Routes } from '@angular/router';

export const HALFWAY_CAMPAIGN_ROUTES: Routes = [
  // API Module Routes
  {
    path: 'api/auto-evaluation',
    loadComponent: () =>
      import('./api/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationComponent
      ),
    data: {
      reuseComponent: true,
      title: "API Réalisations - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'api/employee/me',
    loadComponent: () =>
      import('./api/employee/ui/employee-halfway.component').then(
        (m) => m.EmployeeHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "API Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'api/employee',
    loadChildren: () =>
      import('./api/employee/employee-halfway-routing.module').then(
        (m) => m.EmployeeHalfwayRoutingModule
      ),
  },
  {
    path: 'api/employee/:type/details/:id',
    loadComponent: () =>
      import('./api/employee/ui/employee-halfway-details/employee-halfway-details.component').then(
        (m) => m.EmployeeHalfwayDetailsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Détails API Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'api/employee/:type/details/:id/:mode',
    loadComponent: () =>
      import('./api/employee/ui/employee-halfway-details/employee-halfway-details.component').then(
        (m) => m.EmployeeHalfwayDetailsComponent
      ),
    data: {
      reuseComponent: true,
      title: "Détails API Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },

  // EIA Module Routes
  {
    path: 'eia/auto-evaluation',
    loadComponent: () =>
      import('./eia/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "Auto-Evaluation EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/me',
    loadComponent: () =>
      import('./eia/me/ui/me-halfway.component').then(
        (m) => m.MeHalfwayEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "Mon EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/me/view/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Visualisation Fiche EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/view/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Visualisation Fiche EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  // Nouvelles routes avec contexte pour l'évaluation
  {
    path: 'eia/employee/n1/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/n2/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/all-my-collaborators/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/my-structure/evaluation/:eiaNumber',
    loadComponent: () =>
      import('./eia/view/ui/eia-view.component').then(
        (m) => m.EiaViewHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Évaluation Fiche EIA Mi-Parcours - Ma Structure - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/:type',
    loadComponent: () =>
      import('./eia/employee/ui/employee-halfway.component').then(
        (m) => m.EmployeeHalfwayEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/my-structure',
    loadComponent: () =>
      import('./eia/employee/ui/employee-halfway.component').then(
        (m) => m.EmployeeHalfwayEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "EIA Mi-Parcours - Ma Structure - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/employee/:type/details/:id',
    loadComponent: () =>
      import('./eia/employee/ui/employee-halfway-details/employee-halfway-details.component').then(
        (m) => m.EmployeeHalfwayDetailsEiaComponent
      ),
    data: {
      reuseComponent: true,
      title: "Détails EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  // Grafana Modules Routes
  {
    path: 'eia/suivi-evaluation',
    loadComponent: () =>
      import('./eia/suivi-evaluation/ui/suivi-evaluation.component').then(
        (m) => m.SuiviEvaluationHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Suivi Evaluation EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
  {
    path: 'eia/contribution-eia',
    loadComponent: () =>
      import('./eia/contribution-eia/ui/contribution-eia.component').then(
        (m) => m.ContributionEiaHalfwayComponent
      ),
    data: {
      reuseComponent: true,
      title: "Contribution EIA Mi-Parcours - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    }
  },
]; 