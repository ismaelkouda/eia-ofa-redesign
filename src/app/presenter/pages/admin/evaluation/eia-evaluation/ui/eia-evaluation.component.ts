import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-eia-evaluation',
  standalone: true,
  templateUrl: './eia-evaluation.component.html',
  styleUrls: ['./eia-evaluation.component.scss']
})
export class EiaEvaluationComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Evaluation EIA - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
