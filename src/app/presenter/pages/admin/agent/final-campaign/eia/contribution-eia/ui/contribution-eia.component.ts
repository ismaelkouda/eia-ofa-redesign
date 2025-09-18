import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';

@Component({
  selector: 'app-contribution-eia',
  standalone: true,
  imports: [CommonModule, GrafanaIframeComponent],
  template: `
    <app-grafana-iframe
      grafanaLinkKey="SuiviExecutionParAppreciation"
      title="Contribution EIA"
      headerColor="#28a745">
    </app-grafana-iframe>
  `
})
export class ContributionEiaComponent {}
