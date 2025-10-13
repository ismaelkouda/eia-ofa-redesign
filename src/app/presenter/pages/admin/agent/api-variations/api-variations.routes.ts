import { Routes } from '@angular/router';
import { SirObjectivesComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/sir-objectives.component';
import { EmployeeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee.component';
import { SirObjectivesTitleResolver } from '@core/resolvers/sir-objectives-title.resolver';
import { EmployeeDetailsComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-details/employee-details.component';
import { ReportingComponent } from '@pages/admin/agent/api-variations/reporting/ui/reporting.component';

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
      },
      {
        path: 'employee/:type',
        component: EmployeeComponent,
      },
      {
        path: 'employee/:type/details/:matricule',
        component: EmployeeDetailsComponent,
      },
      {
        path: 'employee/:type/details/:matricule/:mode',
        component: EmployeeDetailsComponent,
      },
      {
        path: 'reporting',
        component: ReportingComponent,
        data: {
          reuseComponent: true,
          title: "Reporting - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        }
      },
      {
        path: 'reporting/:tab',
        component: ReportingComponent,
        data: {
          reuseComponent: true,
          title: "Reporting - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
        }
      },
    ],
  },
];
