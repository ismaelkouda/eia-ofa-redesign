import { Routes } from '@angular/router';
import { SignInComponent } from '@pages/authentication/sign-in/sign-in.component';
import { ResetPasswordComponent } from '@pages/authentication/reset-password/reset-password.component';
import { ForgotPasswordComponent } from '@pages/authentication/forgot-password/forgot-password.component';

export const AuthenticationRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'sign-in',
        component: SignInComponent,
        data: {
          title:
            "Connexion - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
      {
        path: 'reset-password/:token',
        component: ResetPasswordComponent,
        data: {
          title:
            "Réinitialiser mot de passe - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
      {
        path: 'forgot-password',
        component: ForgotPasswordComponent,
        data: {
          title:
            "Mot de passe oublié - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
    ],
  },
];
