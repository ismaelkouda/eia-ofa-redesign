import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { MyEiaComponent } from 'src/app/shared/component/my-eia/my-eia.component';
import { fakeEvaluation } from 'src/app/shared/component/my-eia/evaluation-data';

@Component({
  selector: 'app-auto-evaluation-eia-final',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule, MyEiaComponent
  ],
  templateUrl: './auto-evaluation.component.html',
  styleUrl: './auto-evaluation.component.scss',
})
export class AutoEvaluationEiaFinalComponent implements OnInit {
  evaluations = fakeEvaluation;
  selectedEvaluation: any = null;

  constructor(private title: Title) {
    this.title.setTitle(
      'EIA Auto-Evaluation - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
  }


} 