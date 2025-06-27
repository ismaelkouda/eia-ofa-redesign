import { Routes } from '@angular/router';

export const fullRoutes: Routes = [
  {
    path: 'auth',
    loadChildren: () =>
      import('@pages/authentication/authentication.routes').then((r) => r.AuthenticationRoutes),
  },
  {
    path: 'dashboard',
    loadChildren: () =>
      import('@pages/admin/dashboard/dashboard.routes').then((r) => r.pages),
  },
  {
    path: 'error',
    loadChildren: () => import('@pages/error/error.routes').then((r) => r.ErrorRoutes),
  },
];
