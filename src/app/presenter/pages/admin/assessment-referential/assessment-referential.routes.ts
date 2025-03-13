import { Routes } from '@angular/router';
import { AssessmentReferentialComponent } from './ui/assessment-referential.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'assessment-referential',
            component: AssessmentReferentialComponent,
            data: {
              reuseComponent: true,
              title: "Referentiel d'évaluations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
