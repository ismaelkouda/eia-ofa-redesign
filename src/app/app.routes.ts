import { Routes } from '@angular/router';
import { ContentComponent } from './shared/component/layout/content/content.component';
import { dashData } from './shared/routes/routes';
import { SignInComponent } from '@pages/authentication/sign-in/sign-in.component';
import { MobileNotSupportedComponent } from '@pages/error/mobile-not-supported.component';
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
    path: 'auth/sign-in',
    component: SignInComponent,
    data: {
      title:
        "Connexion - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    },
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
