import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';

@Component({
  selector: 'app-organigramme',
  standalone: true,
  imports: [CommonModule, GrafanaIframeComponent],
  template: `
    <app-grafana-iframe
      [grafanaLinkKey]="'https://hr-value-saas-organization-chart.paas.imako.digital/'"
      title="Organigramme"
      headerColor="#fd7e14">
    </app-grafana-iframe>
  `
})
export class OrganigrammeComponent { }
