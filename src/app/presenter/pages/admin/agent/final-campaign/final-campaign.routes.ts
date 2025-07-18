import { Routes } from '@angular/router';

export const FINAL_CAMPAIGN_ROUTES: Routes = [
  // API Module Routes
  {
    path: 'api/auto-evaluation',
    loadComponent: () =>
      import('./api/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationFinalApiComponent
      ),
  },
  {
    path: 'api/employee/:type',
    loadComponent: () =>
      import('./api/employee/ui/employee-final.component').then(
        (m) => m.EmployeeFinalApiComponent
      ),
  },
  {
    path: 'api/employee/:type/details/:id',
    loadComponent: () =>
      import('./api/employee/ui/employee-final-details/employee-final-details.component').then(
        (m) => m.EmployeeFinalDetailsApiComponent
      ),
  },

  // EIA Module Routes
  {
    path: 'eia/auto-evaluation',
    loadComponent: () =>
      import('./eia/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationEiaFinalComponent
      ),
  },
  {
    path: 'eia/me',
    loadComponent: () =>
      import('./eia/me/ui/me-final.component').then(
        (m) => m.MeFinalEiaComponent
      ),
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
    path: 'eia/employee/:type',
    loadComponent: () =>
      import('./eia/employee/ui/employee-final.component').then(
        (m) => m.EmployeeFinalEiaComponent
      ),
  },
  {
    path: 'eia/employee/:type/details/:id',
    loadComponent: () =>
      import('./eia/employee/ui/employee-final-details/employee-final-details.component').then(
        (m) => m.EmployeeFinalDetailsEiaComponent
      ),
  },
]; 