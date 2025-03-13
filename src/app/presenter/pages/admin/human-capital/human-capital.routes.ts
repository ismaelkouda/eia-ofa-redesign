import { Routes } from '@angular/router';
import { HumanCapitalComponent } from './ui/human-capital.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'human-capital',
            component: HumanCapitalComponent,
            data: {
              reuseComponent: true,
              title: "Capital Humain - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
