import { Routes } from '@angular/router';
import { MyChallengesComponent } from './my-challenges/my-challenges.component';
import { MyEiaComponent } from './my-eia/my-eia.component';
import { MyApiComponent } from './my-api/my-api.component';
import { ObjectivesComponent } from './objectives/objectives.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'my-challenges',
            component: MyChallengesComponent,
            data: {
              reuseComponent: true,
              title: "Mes challenges - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'objectives',
            component: ObjectivesComponent,
            data: {
              reuseComponent: true,
              title: "Objectifs - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'my-eia',
            component: MyEiaComponent,
            data: {
              reuseComponent: true,
              title: "Mon EIA - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'my-api',
            component: MyApiComponent,
            data: {
              reuseComponent: true,
              title: "Mon API - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
