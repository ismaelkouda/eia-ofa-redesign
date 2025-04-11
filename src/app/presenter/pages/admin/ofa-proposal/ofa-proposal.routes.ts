import { Routes } from '@angular/router';
import { MyInformationComponent } from '@pages/admin/databook/my-information/my-information.component';
import { MyCoursesComponent } from '@pages/admin/databook/my-courses/my-courses.component';
import { MyCareerComponent } from '@pages/admin/databook/my-career/my-career.component';
import { MyProposalsComponent } from '@pages/admin/ofa-proposal/my-proposals/my-proposals.component';
import {
  ArbitrationManagerComponent
} from '@pages/admin/ofa-proposal/arbitration-manager/arbitration-manager.component';
import { BoardDirectionComponent } from '@pages/admin/ofa-proposal/board-direction/board-direction.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'my-proposals',
            component: MyProposalsComponent,
            data: {
              reuseComponent: true,
              title: "Mes propositions - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'arbitration-manager',
            component: ArbitrationManagerComponent,
            data: {
              reuseComponent: true,
              title: "Arbitrage Directeur - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'board-direction',
            component: BoardDirectionComponent,
            data: {
              reuseComponent: true,
              title: "Conseil Direction - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
