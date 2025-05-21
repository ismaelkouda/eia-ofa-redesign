import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EmployeeListComponent } from './employee-list/employee-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeMeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-me/employee-me.component';
import { EvaluationStepperComponent } from '@pages/admin/agent/api-variations/employees/ui/evaluation-stepper/evaluation-stepper.component';

@Component({
  selector: 'app-employee',
  standalone: true,
  templateUrl: './employee.component.html',
  styleUrls: ['./employee.component.scss'],
  imports: [
    CommonModule,
    TranslateModule,
    EmployeeListComponent,
    EmployeeMeComponent,
    EvaluationStepperComponent,
  ],
})
export class EmployeeComponent implements OnInit {
  public type: string;
  public sectionTitle: string;
  currentStep: string = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.type = params.get('type') || '';
      this.sectionTitle = this.mapTitle(this.type);
    });

    if (this.type === 'me') {
      this.currentStep = 'revu';
    }
  }

  private mapTitle(type: string): string {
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
        return 'Employés';
    }
  }
}
