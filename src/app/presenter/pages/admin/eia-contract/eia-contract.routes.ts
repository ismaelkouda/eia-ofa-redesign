import { Routes } from '@angular/router';
import { EiaContractComponent } from './ui/eia-contract.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'eia-contract',
            component: EiaContractComponent,
            data: {
              reuseComponent: true,
              title: "Contrat EIA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
