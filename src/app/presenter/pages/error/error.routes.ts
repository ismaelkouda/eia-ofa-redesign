import { Routes } from '@angular/router';
import { MobileNotSupportedComponent } from '@pages/error/mobile-not-supported.component';
import { Error404Component } from '@pages/error/error-404.component';
import { Error500Component } from '@pages/error/error-500.component';

export const ErrorRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'mobile-not-supported',
        component: MobileNotSupportedComponent,
        data: {
          title:
            "Alerte affichage - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
      {
        path: 'error-404',
        component: Error404Component,
        data: {
          title:
            "Erreur 404 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
      {
        path: 'error-500',
        component: Error500Component,
        data: {
          title:
            "Erreur 500 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
    ],
  },
];
