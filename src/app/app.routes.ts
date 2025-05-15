import { Routes } from '@angular/router';
import { ContentComponent } from './shared/component/layout/content/content.component';
import { dashData } from './shared/routes/routes'
import { SignInComponent } from '@pages/authentication/sign-in/sign-in.component';
import { MobileNotSupportedComponent } from '@pages/mobile-not-supported/mobile-not-supported.component';

export const routes: Routes = [
    {
        path: '',
        redirectTo: '/auth/sign-in',
        pathMatch: 'full'
    },
    {
        path: '',
        component: ContentComponent,
        children: dashData,
    },
    { path: 'mobile-not-supported', component: MobileNotSupportedComponent },
  {
        path: 'auth/sign-in',
        component: SignInComponent,
        data: {
            title: "Connexion - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        }
    }
];
