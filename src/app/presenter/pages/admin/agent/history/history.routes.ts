import { Routes } from '@angular/router';
import { HistoryEiaComponent } from '@pages/admin/agent/history/history-eia/history-eia.component';
import { HistoryApiComponent } from '@pages/admin/agent/history/history-api/history-api.component';
import { HistoryOfaComponent } from '@pages/admin/agent/history/history-ofa/history-ofa.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'eia',
            component: HistoryEiaComponent,
            data: {
              reuseComponent: true,
              title: "Historique EIA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'api',
            component: HistoryApiComponent,
            data: {
              reuseComponent: true,
              title: "Historique API - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'ofa',
            component: HistoryOfaComponent,
            data: {
              reuseComponent: true,
              title: "Historique OFA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
