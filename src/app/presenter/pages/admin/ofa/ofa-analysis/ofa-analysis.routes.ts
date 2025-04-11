import { Routes } from '@angular/router';
import { OfaAnalysisComponent } from './ui/ofa-analysis.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'ofa-analysis',
            component: OfaAnalysisComponent,
            data: {
              reuseComponent: true,
              title: "Analyse OFA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
