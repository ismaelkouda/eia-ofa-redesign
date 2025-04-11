import { Routes } from '@angular/router';
import { EiaEvaluationComponent } from './eia-evaluation/ui/eia-evaluation.component';
import { ApiEvaluationComponent } from '@pages/admin/evaluation/api-evaluation/ui/api-evaluation.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'eia',
            component: EiaEvaluationComponent,
            data: {
              reuseComponent: true,
              title: "Evaluation EIA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'api',
            component: ApiEvaluationComponent,
            data: {
              reuseComponent: true,
              title: "Evaluation API - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
