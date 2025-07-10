import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee-final-details-eia',
  standalone: true,
  imports: [TranslateModule, CommonModule],
  templateUrl: './employee-final-details.component.html',
  styleUrl: './employee-final-details.component.scss',
})
export class EmployeeFinalDetailsEiaComponent implements OnInit {
  employeeId: string = '';
  employeeData: any = null;
  isLoading = true;

  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {
    this.title.setTitle(
      'Détails Employé EIA Finale - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    this.employeeId = this.route.snapshot.params['id'];
    this.loadEmployeeDetails();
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
        finalScore: 88,
        goals: [
          { id: 1, title: 'Complete Project A', status: 'Completed', progress: 100, score: 92 },
          { id: 2, title: 'Learn New Technology', status: 'Completed', progress: 100, score: 87 },
          { id: 3, title: 'Improve Team Collaboration', status: 'Completed', progress: 100, score: 85 },
        ],
      };
      this.isLoading = false;
    }, 1000);
  }
} 