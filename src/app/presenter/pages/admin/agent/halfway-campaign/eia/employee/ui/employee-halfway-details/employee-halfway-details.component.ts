import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-employee-halfway-details-eia',
  standalone: true,
  imports: [TranslateModule, CommonModule],
  templateUrl: './employee-halfway-details.component.html',
  styleUrl: './employee-halfway-details.component.scss',
})
export class EmployeeHalfwayDetailsEiaComponent implements OnInit {
  employeeId: string = '';
  employeeData: any = null;
  isLoading = true;

  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {
    this.title.setTitle(
      'Détails Employé EIA Mi-Parcours - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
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
        evaluationStatus: 'In Progress',
        goals: [
          { id: 1, title: 'Complete Project A', status: 'Completed', progress: 100 },
          { id: 2, title: 'Learn New Technology', status: 'In Progress', progress: 75 },
          { id: 3, title: 'Improve Team Collaboration', status: 'Not Started', progress: 0 },
        ],
      };
      this.isLoading = false;
    }, 1000);
  }
} 