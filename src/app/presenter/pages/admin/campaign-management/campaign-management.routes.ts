import { Routes } from '@angular/router';
import { CampaignManagementComponent } from './ui/campaign-management.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'campaign-management',
            component: CampaignManagementComponent,
            data: {
              reuseComponent: true,
              title: "Gestion des campagnes - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
