import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-api-evaluation',
  standalone: true,
  templateUrl: './api-evaluation.component.html',
  styleUrls: ['./api-evaluation.component.scss']
})
export class ApiEvaluationComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Evaluation API - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
