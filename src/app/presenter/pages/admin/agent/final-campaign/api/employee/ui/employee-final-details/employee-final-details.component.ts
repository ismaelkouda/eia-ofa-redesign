import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-employee-final-details-api',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './employee-final-details.component.html',
  styleUrl: './employee-final-details.component.scss',
})
export class EmployeeFinalDetailsApiComponent implements OnInit {
  employeeId: string = '';
  employeeData: any = null;
  isLoading = true;

  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {
    this.title.setTitle(
      'API Employee Final Details - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.employeeId = params['id'];
      this.loadEmployeeDetails();
    });
  }

  loadEmployeeDetails() {
    // Simulate loading employee details
    setTimeout(() => {
      this.employeeData = {
        id: this.employeeId,
        fullName: 'John Doe',
        position: 'Software Engineer',
        department: 'IT',
        evaluationStatus: 'Completed',
        finalScore: 85,
        goals: [
          { id: 1, title: 'Complete Project A', status: 'Completed', progress: 100, score: 90 },
          { id: 2, title: 'Learn New Technology', status: 'Completed', progress: 100, score: 85 },
          { id: 3, title: 'Improve Team Collaboration', status: 'Completed', progress: 100, score: 80 },
        ],
      };
      this.isLoading = false;
    }, 1000);
  }
} 