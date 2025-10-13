import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';

@Component({
  selector: 'app-suivi-evaluation',
  standalone: true,
  imports: [CommonModule, GrafanaIframeComponent],
  template: `
    <app-grafana-iframe
      grafanaLinkKey="SuiviExecution"
      title="Suivi Evaluation"
      headerColor="#007bff">
    </app-grafana-iframe>
  `
})
export class SuiviEvaluationComponent {}
