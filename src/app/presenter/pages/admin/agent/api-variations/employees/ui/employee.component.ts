import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EmployeeListComponent } from './employee-list/employee-list.component';
import { TranslateModule } from '@ngx-translate/core';
import { EmployeeMeComponent } from '@pages/admin/agent/api-variations/employees/ui/employee-me/employee-me.component';
import { EvaluationStepperComponent } from '@pages/admin/agent/api-variations/employees/ui/evaluation-stepper/evaluation-stepper.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';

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
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
})
export class EmployeeComponent implements OnInit {
  public type: string;
  public sectionTitle: string;
  currentStep: string = '';
  currentStatus: string = '';

  constructor(
    private route: ActivatedRoute,
    private apiVariations: ApiVariationsUseCases
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      this.type = params.get('type') || '';
      this.sectionTitle = this.mapTitle(this.type);
      
      if (this.type === 'me') {
        this.getCurrentStatus();
      }
    });
  }

  private getCurrentStatus(): void {
    this.apiVariations.getMyApiStatus().subscribe({
      next: (res) => {
        this.currentStatus = res?.data?.status || '';
        this.currentStep = this.currentStatus;
      }
    });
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
