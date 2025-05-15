import { Routes } from '@angular/router';
import { ContentComponent } from './shared/component/layout/content/content.component';
import { dashData } from './shared/routes/routes';
import { FullComponent } from './shared/component/layout/full/full.component';
import { fullRoutes } from './shared/routes/full-routes';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/auth/sign-in',
    pathMatch: 'full',
  },
  {
    path: '',
    component: ContentComponent,
    children: dashData,
  },
  {
    path: '**',
    redirectTo: 'error/404',
  },
  {
    path: '',
    component: FullComponent,
    children: fullRoutes,
  },
];
