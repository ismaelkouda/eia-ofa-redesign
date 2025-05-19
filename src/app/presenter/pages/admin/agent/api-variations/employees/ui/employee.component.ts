import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeMeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-me/employee-me.component';
import { EmployeeN1Component } from '@pages/admin/agent/api-variations/employees/ui/employee-n1/employee-n1.component';
import { EmployeeN2Component } from '@pages/admin/agent/api-variations/employees/ui/employee-n2/employee-n2.component';
import { EmployeeCollaboratorsComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-collaborators/employee-collaborators.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee',
  standalone: true,
  templateUrl: './employee.component.html',
  styleUrls: ['./employee.component.scss'],
  imports: [
    TranslateModule,
    CommonModule,
    RouterModule,
    EmployeeMeComponent,
    EmployeeN1Component,
    EmployeeN2Component,
    EmployeeCollaboratorsComponent,
  ],
})
export class EmployeeComponent implements OnInit {
  public sectionTitle: any;
  public type: any;
  public componentToRender: any = null;
  constructor(
    private route: ActivatedRoute,
    private titleService: Title,
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const type = params.get('type');
      this.type = type;
      this.sectionTitle = this.mapTitle(type);
      this.componentToRender = this.mapComponent(type);
    });
  }

  public mapTitle(type: string | null): string {
    switch (type) {
      case 'me':
        return 'Moi';
      case 'n1':
        return 'Mes N-1';
      case 'n2':
        return 'Mes N-2';
      case 'all-my-collaborators':
        return 'Tous mes collaborateurs';
      default:
        return 'Pas défini';
    }
  }

  public mapComponent(type: string | null): any {
    switch (type) {
      case 'me':
        return EmployeeMeComponent;
      case 'n1':
        return EmployeeN1Component;
      case 'n2':
        return EmployeeN2Component;
      case 'all-my-collaborators':
        return EmployeeCollaboratorsComponent;
      default:
        return null;
    }
  }
}
