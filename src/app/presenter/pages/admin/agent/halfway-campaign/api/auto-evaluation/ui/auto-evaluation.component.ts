import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-auto-evaluation',
  templateUrl: './auto-evaluation.component.html',
  standalone: true,
  imports: [],
  styleUrls: ['./auto-evaluation.component.scss'],
})
export class AutoEvaluationComponent implements OnInit {
  constructor(
    private title: Title,
    private route: ActivatedRoute,
  ) {}

  ngOnInit() {
    this.title.setTitle('Auto-Evaluation - EIA Mi-Parcours - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.');
  }
} 