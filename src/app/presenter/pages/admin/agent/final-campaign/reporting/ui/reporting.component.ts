import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { StorageService } from '@core/services/storage.service';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';
import { ReportingRepository } from '@domain/services/reporting/reporting.service';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { REPORTING_REPOSITORY, REPORTING_BASE_URL } from '@core/tokens/reporting-base-url.token';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';

import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-final-campaign-reporting',
  standalone: true,
  imports: [CommonModule, GrafanaIframeComponent],
  providers: [
    { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
    { provide: REPORTING_BASE_URL, useValue: (window as any).env?.BASE_URL_REPORTING || environment.apiBaseUrl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl }
  ],
  templateUrl: './reporting.component.html',
  styleUrls: ['./reporting.component.scss']
})
export class FinalCampaignReportingComponent implements OnInit, OnDestroy {
  selectedTab: string = 'direction';
  user: any = null;
  
  // URLs Grafana pour chaque onglet
  directionGrafanaUrl: string = '';
  entityGrafanaUrl: string = '';
  eiaGrafanaUrl: string = '';

  // États de chargement pour les données de reporting
  isLoadingReportingData: boolean = false;
  reportingData: any = null;
  errorMessage: string = '';

  // Onglets disponibles (masqués si pas d'URL)
  availableTabs: string[] = [];
  
  // Mapping des identifiants d'onglets vers les noms d'URL
  private tabUrlMapping: { [key: string]: string } = {
    'direction': 'direction',
    'entity': 'entity',
    'eia': 'api'  // L'onglet 'eia' utilise 'api' dans l'URL
  };

  // Subscription pour éviter les fuites mémoire
  private routeParamsSubscription: Subscription | null = null;

  constructor(
    private title: Title,
    private storageService: StorageService,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    @Inject(REPORTING_REPOSITORY) private reportingRepository: ReportingRepository
  ) {
    this.title.setTitle(
      "Reporting - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques."
    );
  }

  async ngOnInit(): Promise<void> {
    await this.loadUserInfo();
    await this.loadGrafanaUrls();
    await this.loadReportingData();
    
    // Initialiser l'onglet selon l'URL actuelle
    this.initializeTabFromUrl();
    
    // Écouter les changements de paramètres d'URL
    this.routeParamsSubscription = this.route.params.subscribe(params => {
      console.log(`🌐 Changement d'URL détecté - Nouveau paramètre: ${params['tab']}`);
      this.handleTabChange(params['tab']);
    });
  }

  private async loadUserInfo(): Promise<void> {
    this.user = await this.storageService.getData('user');
  }

  private loadGrafanaUrls(): void {
    // Appel API pour récupérer les variables de campagne avec la bonne base URL
    const fullUrl = `${environment.apiBaseUrl}campaign-and-base-settings/v1.0/variables`;
    this.http.get(fullUrl).subscribe({
      next: (response: any) => {
        if (response?.data) {
          // Mapping correct des propriétés pour le reporting
          this.directionGrafanaUrl = response.data.evaluationIPAByDirection || '';
          this.entityGrafanaUrl = response.data.evaluationIPAByEntity || '';
          this.eiaGrafanaUrl = response.data.evaluationIPA || '';
          // Déterminer les onglets disponibles
          this.updateAvailableTabs();
          
          console.log('📊 URLs Grafana chargées:', {
            direction: this.directionGrafanaUrl,
            entity: this.entityGrafanaUrl,
            eia: this.eiaGrafanaUrl
          });
        } else {
          console.warn('⚠️ Aucune donnée dans la réponse des variables de campagne');
          this.updateAvailableTabs();
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des URLs Grafana:', error);
        this.updateAvailableTabs();
      }
    });
  }

  private updateAvailableTabs(): void {
    this.availableTabs = [];
    if (this.directionGrafanaUrl) this.availableTabs.push('direction');
    if (this.entityGrafanaUrl) this.availableTabs.push('entity');
    if (this.eiaGrafanaUrl) this.availableTabs.push('eia');
    
    console.log('📋 Onglets disponibles:', this.availableTabs);
  }

  private initializeTabFromUrl(): void {
    const urlTab = this.route.snapshot.params['tab'];
    
    // Mapping inverse : de l'URL vers l'identifiant d'onglet
    const tabFromUrl = this.getTabFromUrl(urlTab);
    
    if (tabFromUrl && this.availableTabs.includes(tabFromUrl)) {
      this.selectedTab = tabFromUrl;
      console.log(`🎯 Onglet initialisé depuis l'URL: ${this.selectedTab}`);
    } else if (this.availableTabs.length > 0) {
      this.selectedTab = this.availableTabs[0];
      console.log(`🎯 Premier onglet disponible sélectionné: ${this.selectedTab}`);
    }
  }
  
  private getTabFromUrl(urlTab: string): string | null {
    // Mapping inverse : 'api' dans l'URL correspond à 'eia' dans le code
    if (urlTab === 'api') return 'eia';
    if (urlTab === 'direction') return 'direction';
    if (urlTab === 'entity') return 'entity';
    return urlTab;
  }

  private handleTabChange(tab: string): void {
    // Mapping inverse : de l'URL vers l'identifiant d'onglet
    const tabFromUrl = this.getTabFromUrl(tab);
    
    if (tabFromUrl && this.availableTabs.includes(tabFromUrl)) {
      this.selectedTab = tabFromUrl;
      this.loadReportingData();
    }
  }

  private async loadReportingData(): Promise<void> {
    console.log(`📈 Chargement des données de reporting pour l'onglet: ${this.selectedTab}`);
    
    this.isLoadingReportingData = true;
    this.errorMessage = '';

    try {
      // Charger les données du dashboard des réalisations API
      this.reportingRepository.getApiAchievementsDashboard().subscribe({
        next: (data) => {
          console.log(`✅ Données chargées avec succès:`, data);
          this.reportingData = data;
          this.isLoadingReportingData = false;
        },
        error: (error) => {
          console.error(`❌ Erreur lors du chargement des données:`, error);
          this.errorMessage = 'Erreur lors du chargement des données de reporting';
          this.isLoadingReportingData = false;
        }
      });
    } catch (error) {
      console.error(`❌ Erreur lors du chargement des données:`, error);
      this.errorMessage = 'Erreur lors du chargement des données de reporting';
      this.isLoadingReportingData = false;
    }
  }

  public refreshReportingData(): void {
    console.log('🔄 === RECHARGEMENT COMPLET des données de reporting ===');
    this.loadReportingData();
  }

  public selectTab(tab: string): void {
    if (this.selectedTab === tab) return;
    
    console.log(`🔄 Changement d'onglet: ${this.selectedTab} → ${tab}`);
    this.selectedTab = tab;
    
    // Utiliser le mapping d'URL pour l'onglet API
    const urlTab = this.tabUrlMapping[tab] || tab;
    
    // Mettre à jour l'URL sans recharger la page
    this.router.navigate(['/final-campaign/reporting', urlTab], { replaceUrl: true });
    
    // Recharger les données pour le nouvel onglet
    this.loadReportingData();
  }

  public isTabAvailable(tab: string): boolean {
    return this.availableTabs.includes(tab);
  }

  public getCurrentGrafanaUrl(): string {
    switch (this.selectedTab) {
      case 'direction':
        return this.directionGrafanaUrl;
      case 'entity':
        return this.entityGrafanaUrl;
      case 'eia':
        return this.eiaGrafanaUrl;
      default:
        return this.directionGrafanaUrl;
    }
  }

  public getCurrentTabTitle(): string {
    switch (this.selectedTab) {
      case 'direction':
        return 'Direction';
      case 'entity':
        return 'Entité';
      case 'eia':
        return 'API';
      default:
        return 'Direction';
    }
  }

  public hasDataForCurrentTab(): boolean {
    return !!this.getCurrentGrafanaUrl();
  }

  ngOnDestroy(): void {
    if (this.routeParamsSubscription) {
      this.routeParamsSubscription.unsubscribe();
    }
  }
}
