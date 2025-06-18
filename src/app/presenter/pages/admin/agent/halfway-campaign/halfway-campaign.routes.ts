import { Routes } from '@angular/router';

export const HALFWAY_CAMPAIGN_ROUTES: Routes = [
  // API Module Routes
  {
    path: 'api/auto-evaluation',
    loadComponent: () =>
      import('./api/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationComponent
      ),
  },
  {
    path: 'api/employee/:type',
    loadComponent: () =>
      import('./api/employee/ui/employee-halfway.component').then(
        (m) => m.EmployeeHalfwayComponent
      ),
  },
  {
    path: 'api/employee/:type/details/:id',
    loadComponent: () =>
      import('./api/employee/ui/employee-halfway-details/employee-halfway-details.component').then(
        (m) => m.EmployeeHalfwayDetailsComponent
      ),
  },

  // EIA Module Routes
  {
    path: 'eia/auto-evaluation',
    loadComponent: () =>
      import('./eia/auto-evaluation/ui/auto-evaluation.component').then(
        (m) => m.AutoEvaluationEiaComponent
      ),
  },
  {
    path: 'eia/me',
    loadComponent: () =>
      import('./eia/me/ui/me-halfway.component').then(
        (m) => m.MeHalfwayEiaComponent
      ),
  },
  {
    path: 'eia/employee/:type',
    loadComponent: () =>
      import('./eia/employee/ui/employee-halfway.component').then(
        (m) => m.EmployeeHalfwayEiaComponent
      ),
  },
  {
    path: 'eia/employee/:type/details/:id',
    loadComponent: () =>
      import('./eia/employee/ui/employee-halfway-details/employee-halfway-details.component').then(
        (m) => m.EmployeeHalfwayDetailsEiaComponent
      ),
  },
]; 