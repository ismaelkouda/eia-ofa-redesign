import { Routes } from '@angular/router';
import { EiaContractComponent } from './eia-contract/ui/eia-contract.component';
import { ApiContractComponent } from '@pages/admin/contract/api-contract/ui/api-contract.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'eia',
            component: EiaContractComponent,
            data: {
              reuseComponent: true,
              title: "Contrat EIA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'api',
            component: ApiContractComponent,
            data: {
              reuseComponent: true,
              title: "Contrat API - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
