import { Routes } from '@angular/router';
import { OfaProposalComponent } from './ui/ofa-proposal.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'ofa-proposal',
            component: OfaProposalComponent,
            data: {
              reuseComponent: true,
              title: "Proposition OFA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
