import { Routes } from '@angular/router';
import { OrganizationalStructureComponent } from './ui/organizational-structure.component';

export const pages: Routes = [
    {
        path: '',
        children: [
          {
            path: 'organizational-structure',
            component: OrganizationalStructureComponent,
            data: {
              reuseComponent: true,
              title: "Structure organisationnelle - HR-Perf centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
            }
          }
        ]
      }
]
