import { Routes } from '@angular/router';
import { AgentsComponent } from '@pages/admin/human-capital/agents/agents.component';
import { ExitComponent } from '@pages/admin/human-capital/exit/exit.component';
import { MovementComponent } from '@pages/admin/human-capital/movement/movement.component';
import { RecruitmentComponent } from '@pages/admin/human-capital/recruitment/recruitment.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'agents',
            component: AgentsComponent,
            data: {
              reuseComponent: true,
              title: "Agents - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'exit',
            component: ExitComponent,
            data: {
              reuseComponent: true,
              title: "Sorties - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'movements',
            component: MovementComponent,
            data: {
              reuseComponent: true,
              title: "Mouvements - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'recruitment',
            component: RecruitmentComponent,
            data: {
              reuseComponent: true,
              title: "Recrutements - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
