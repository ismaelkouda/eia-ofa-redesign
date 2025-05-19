import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-employee-collaborators',
  standalone: true,
  imports: [],
  templateUrl: './employee-collaborators.component.html',
  styleUrl: './employee-collaborators.component.scss',
})
export class EmployeeCollaboratorsComponent {
  constructor(private title: Title) {
    this.title.setTitle(
      "Tous mes collaborateurs - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }
}
