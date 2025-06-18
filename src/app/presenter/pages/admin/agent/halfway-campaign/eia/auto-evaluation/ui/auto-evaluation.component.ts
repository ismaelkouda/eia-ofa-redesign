import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-auto-evaluation-eia',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './auto-evaluation.component.html',
  styleUrl: './auto-evaluation.component.scss',
})
export class AutoEvaluationEiaComponent implements OnInit {
  constructor(private title: Title) {
    this.title.setTitle(
      'EIA Auto-Evaluation - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    // Initialization logic for EIA auto-evaluation
  }
} 