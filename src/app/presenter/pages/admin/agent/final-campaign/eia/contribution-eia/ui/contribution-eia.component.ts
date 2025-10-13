<<<<<<< HEAD
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';
=======
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';
import { environment } from 'src/environments/environment';
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a

@Component({
  selector: 'app-contribution-eia',
  standalone: true,
  imports: [CommonModule, GrafanaIframeComponent],
  template: `
    <app-grafana-iframe
<<<<<<< HEAD
      grafanaLinkKey="SuiviExecutionParAppreciation"
      title="Contribution EIA"
      headerColor="#28a745">
    </app-grafana-iframe>
  `
})
export class ContributionEiaComponent {}
=======
      *ngIf="grafanaUrl"
      [grafanaLinkKey]="grafanaUrl"
      title="Contribution EIA"
      headerColor="#28a745">
    </app-grafana-iframe>
    <div *ngIf="!grafanaUrl" class="d-flex justify-content-center align-items-center" style="height: 50vh;">
      <div class="text-center">
        <div class="spinner-border text-success" role="status" style="width: 3rem; height: 3rem;">
          <span class="sr-only">Chargement...</span>
        </div>
        <p class="mt-3 h5">Chargement du lien Grafana...</p>
      </div>
    </div>
  `
})
export class ContributionEiaComponent implements OnInit {
  grafanaUrl: string = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadGrafanaUrls();
  }

  private loadGrafanaUrls(): void {
    // Appel API pour récupérer les variables de campagne
    const fullUrl = `${environment.apiBaseUrl}campaign-and-base-settings/v1.0/variables`;
    this.http.get(fullUrl).subscribe({
      next: (response: any) => {
        console.log('🔍 Réponse API variables:', response);
        if (response?.data) {
          // Binder la propriété monitoringExecutionEmployeeByAppreciation
          this.grafanaUrl = response.data.monitoringExecutionEmployeeByAppreciation || '';
          console.log('✅ URL Grafana chargée:', this.grafanaUrl);
        } else {
          console.warn('⚠️ Aucune donnée dans la réponse des variables de campagne');
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des URLs Grafana:', error);
      }
    });
  }
}
>>>>>>> 66fd092f22533f5d81f4ea5a5bfc077004d40c2a
