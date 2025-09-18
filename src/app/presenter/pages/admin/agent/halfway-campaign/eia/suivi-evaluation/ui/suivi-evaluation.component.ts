import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';

@Component({
  selector: 'app-suivi-evaluation-halfway',
  standalone: true,
  imports: [CommonModule, GrafanaIframeComponent],
  template: `
    <app-grafana-iframe
      grafanaLinkKey="SuiviExecution"
      title="Suivi Evaluation (Mi-parcours)"
      headerColor="#ffc107">
    </app-grafana-iframe>
  `
})
export class SuiviEvaluationHalfwayComponent {}
