import { Routes } from '@angular/router';
import { ApiEvaluationComponent } from './ui/api-evaluation.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'api-evaluation',
            component: ApiEvaluationComponent,
            data: {
              reuseComponent: true,
              title: "Evaluation API - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
