import { Routes } from '@angular/router';
import { ApiContractComponent } from './ui/api-contract.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'api-contract',
            component: ApiContractComponent,
            data: {
              reuseComponent: true,
              title: "Contrat API - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
