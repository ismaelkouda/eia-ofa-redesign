import { Routes } from '@angular/router';

export const fullRoutes: Routes = [
  {
    path: 'error',
    loadChildren: () => import('@pages/error/error.routes').then((r) => r.ErrorRoutes),
  },
];
