import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { MyEiaComponent } from 'src/app/presenter/pages/admin/fixation-campaign/my-eia/my-eia.component';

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
  evaluations: any[] = [];
  selectedEvaluation: any = null;

  constructor(private title: Title) {
    this.title.setTitle(
      'EIA Auto-Evaluation - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
  }


} 