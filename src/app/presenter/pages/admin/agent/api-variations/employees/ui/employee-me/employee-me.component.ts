import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-employee-me',
  standalone: true,
  imports: [],
  templateUrl: './employee-me.component.html',
  styleUrl: './employee-me.component.scss',
})
export class EmployeeMeComponent {
  constructor(private title: Title) {
    this.title.setTitle(
      "Moi - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }
}
