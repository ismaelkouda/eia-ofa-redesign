import { Routes } from '@angular/router';
import { SirObjectivesComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/sir-objectives.component';
import { EmployeeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee.component';

export const pages: Routes = [
  {
    path: '',
    children: [
      {
        path: 'sir-objectives',
        component: SirObjectivesComponent,
        data: {
          reuseComponent: true,
          title:
            "Objectifs SIR - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
      {
        path: 'employee/:type',
        component: EmployeeComponent,
        data: {
          reuseComponent: true,
          title:
            "Employee - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        },
      },
    ],
  },
];
