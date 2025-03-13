import { Routes } from '@angular/router';
import { SkillsReferentialComponent } from '@pages/admin/skills-referential/ui/skills-referential.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'skills-referential',
            component: SkillsReferentialComponent,
            data: {
              reuseComponent: true,
              title: "Referentiel de competences - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
