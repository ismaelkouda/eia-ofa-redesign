import { Routes } from '@angular/router';
import { AppreciationComponent } from '@pages/admin/assessment-referential/appreciation/ui/appreciation.component';
import { GridComponent } from '@pages/admin/assessment-referential/grid/ui/grid.component';
import { LevelsComponent } from '@pages/admin/assessment-referential/levels/ui/levels.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'appreciation',
            component: AppreciationComponent,
            data: {
              reuseComponent: true,
              title: "Appreciation - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'grid',
            component: GridComponent,
            data: {
              reuseComponent: true,
              title: "Grille - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'Niveaux',
            component: LevelsComponent,
            data: {
              reuseComponent: true,
              title: "Niveaux - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
