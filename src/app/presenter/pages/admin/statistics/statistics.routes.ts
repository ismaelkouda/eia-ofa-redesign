import { Routes } from '@angular/router';
import { StatisticsComponent } from './ui/statistics.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'statistics',
            component: StatisticsComponent,
            data: {
                reuseComponent: true,
              title: "Tableau de bord - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
