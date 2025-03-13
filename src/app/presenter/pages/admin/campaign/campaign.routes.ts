import { Routes } from '@angular/router';
import { CampaignEiaComponent } from '@pages/admin/campaign/campaign-eia/campaign-eia.component';
import { CampaignApiComponent } from '@pages/admin/campaign/campaign-api/campaign-api.component';
import { CampaignOfaComponent } from '@pages/admin/campaign/campaign-ofa/campaign-ofa.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'eia',
            component: CampaignEiaComponent,
            data: {
              reuseComponent: true,
              title: "Campagne EIA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'api',
            component: CampaignApiComponent,
            data: {
              reuseComponent: true,
              title: "Campagne API - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'ofa',
            component: CampaignOfaComponent,
            data: {
              reuseComponent: true,
              title: "Campagne OFA - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
