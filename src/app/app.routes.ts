import { Routes } from '@angular/router';
import { ContentComponent } from './shared/component/layout/content/content.component';
import { dashData } from './shared/routes/routes'
import { SignInComponent } from './presenter/pages/authentication/sign-in/sign-in.component';
import { DashboardComponent } from '@presenter/pages/admin/dashboard/ui/dashboard.component';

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
    {
        path: 'auth/sign-in',
        component: SignInComponent,
        data: {
            title: "Connexion - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        }
    },
    {
        path: 'dashboard',
        component: DashboardComponent,
        data: {
            title: "Mon espace - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        }
    }
];
