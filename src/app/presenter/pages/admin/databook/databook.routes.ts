import { Routes } from '@angular/router';
import { MyInformationComponent } from '@pages/admin/databook/my-information/my-information.component';
import { MyCoursesComponent } from '@pages/admin/databook/my-courses/my-courses.component';
import { MyCareerComponent } from '@pages/admin/databook/my-career/my-career.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'my-information',
            component: MyInformationComponent,
            data: {
              reuseComponent: true,
              title: "Mes informations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'my-career',
            component: MyCareerComponent,
            data: {
              reuseComponent: true,
              title: "Mon parcours - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          },
          {
            path: 'my-courses',
            component: MyCoursesComponent,
            data: {
              reuseComponent: true,
              title: "Mes formations - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
