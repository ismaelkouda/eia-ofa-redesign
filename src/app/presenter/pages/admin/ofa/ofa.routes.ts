import { Routes } from '@angular/router';
import { OfaProposalComponent } from './ofa-proposal/ui/ofa-proposal.component';
import { OfaAnalysisComponent } from '@pages/admin/ofa/ofa-analysis/ui/ofa-analysis.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'proposal',
            component: OfaProposalComponent,
            data: {
              reuseComponent: true,
              title: "Proposition OFA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'analysis',
            component: OfaAnalysisComponent,
            data: {
              reuseComponent: true,
              title: "Analyse OFA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
