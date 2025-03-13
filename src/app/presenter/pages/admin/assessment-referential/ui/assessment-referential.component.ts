import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-assessment-referential',
  standalone: true,
  templateUrl: './assessment-referential.component.html',
  styleUrls: ['./assessment-referential.component.scss']
})
export class AssessmentReferentialComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Réferentiel d\'évaluations - HR-Perf centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
