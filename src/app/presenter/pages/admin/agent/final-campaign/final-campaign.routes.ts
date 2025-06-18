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