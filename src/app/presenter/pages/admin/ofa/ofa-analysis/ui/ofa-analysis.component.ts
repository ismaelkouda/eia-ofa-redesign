import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-ofa-analysis',
  standalone: true,
  templateUrl: './ofa-analysis.component.html',
  styleUrls: ['./ofa-analysis.component.scss']
})
export class OfaAnalysisComponent implements OnInit {

  constructor(private title: Title) { }

  ngOnInit() {
    this.title.setTitle('Analyse OFA - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
  }

}
