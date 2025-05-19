import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-employee-n2',
  standalone: true,
  imports: [],
  templateUrl: './employee-n2.component.html',
  styleUrl: './employee-n2.component.scss',
})
export class EmployeeN2Component {
  constructor(private title: Title) {
    this.title.setTitle(
      "Mes N-2 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }
}
