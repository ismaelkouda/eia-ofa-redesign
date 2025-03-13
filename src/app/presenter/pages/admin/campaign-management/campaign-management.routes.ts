import { Routes } from '@angular/router';
import { AnnualComponent } from '@pages/admin/campaign-management/annual/ui/annual.component';
import { MidYearComponent } from '@pages/admin/campaign-management/mid-year/ui/mid-year.component';
import { ObjectivesComponent } from '@pages/admin/campaign-management/objectives/ui/objectives.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'annual',
            component: AnnualComponent,
            data: {
              reuseComponent: true,
              title: "Campagnes annuelles - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'mid-year',
            component: MidYearComponent,
            data: {
              reuseComponent: true,
              title: "Campagnes Mi-Parcours - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'objectives',
            component: ObjectivesComponent,
            data: {
              reuseComponent: true,
              title: "Campagnes Objectives - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
    }
]
