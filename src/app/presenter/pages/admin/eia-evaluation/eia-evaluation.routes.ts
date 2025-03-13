import { Routes } from '@angular/router';
import { EiaEvaluationComponent } from './ui/eia-evaluation.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'eia-evaluation',
            component: EiaEvaluationComponent,
            data: {
              reuseComponent: true,
              title: "Evaluation EIA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
