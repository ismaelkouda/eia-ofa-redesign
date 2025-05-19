import { Routes } from '@angular/router';
import { SirObjectivesComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/sir-objectives.component';
import { EmployeeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee.component';
import { EmployeeTitleResolver } from '@core/resolvers/employee-title.resolver';
import { SirObjectivesTitleResolver } from '@core/resolvers/sir-objectives-title.resolver';

export const pages: Routes = [
  {
    path: '',
    children: [
      {
        path: 'sir-objectives',
        component: SirObjectivesComponent,
        resolve: {
          dynamicTitle: SirObjectivesTitleResolver,
        },
        data: {
          reuseComponent: true,
        },
      },
      {
        path: 'employee/:type',
        component: EmployeeComponent,
        resolve: {
          dynamicTitle: EmployeeTitleResolver,
        },
        data: {
          reuseComponent: true,
        },
      },
    ],
  },
];
