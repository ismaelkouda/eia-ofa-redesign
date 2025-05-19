import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-employee-n1',
  standalone: true,
  imports: [],
  templateUrl: './employee-n1.component.html',
  styleUrl: './employee-n1.component.scss',
})
export class EmployeeN1Component {
  constructor(private title: Title) {
    this.title.setTitle(
      "Mes N-1 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }
}
