import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-auto-evaluation-final-eia',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './auto-evaluation.component.html',
  styleUrl: './auto-evaluation.component.scss',
})
export class AutoEvaluationFinalEiaComponent implements OnInit {
  constructor(private title: Title) {
    this.title.setTitle(
      'EIA Final Evaluation - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    // Initialization logic for EIA final evaluation
  }
} 