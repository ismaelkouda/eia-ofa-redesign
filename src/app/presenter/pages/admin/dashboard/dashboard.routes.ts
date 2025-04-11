import { Routes } from '@angular/router';
import { DashboardComponent } from './ui/dashboard.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'dashboard',
            component: DashboardComponent,
            data: {
              title: "Tableau de bord - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
