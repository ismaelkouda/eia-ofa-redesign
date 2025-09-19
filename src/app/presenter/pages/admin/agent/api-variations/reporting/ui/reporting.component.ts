import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { StorageService } from '@core/services/storage.service';
import { GrafanaIframeComponent } from '@shared/component/grafana-iframe/grafana-iframe.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { ReportingRepository } from '@domain/services/reporting/reporting.service';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { REPORTING_REPOSITORY, REPORTING_BASE_URL } from '@core/tokens/reporting-base-url.token';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-reporting',
  standalone: true,
  imports: [CommonModule, GrafanaIframeComponent],
  providers: [
    ApiVariationsUseCases,
    { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: REPORTING_BASE_URL, useValue: (window as any).env?.BASE_URL_REPORTING || environment.apiBaseUrl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl }
  ],
  templateUrl: './reporting.component.html',
  styleUrls: ['./reporting.component.scss']
})
export class ReportingComponent implements OnInit {
  selectedTab: string = 'direction';
  user: any = null;
  
  // URLs Grafana pour chaque onglet
  directionGrafanaUrl: string = '';
  entityGrafanaUrl: string = '';
  apiGrafanaUrl: string = '';

  // États de chargement pour les données de reporting
  isLoadingReportingData: boolean = false;
  reportingData: any = null;
  errorMessage: string = '';

  // Onglets disponibles (masqués si pas d'URL)
  availableTabs: string[] = [];

  constructor(
    private title: Title,
    private storageService: StorageService,
    private http: HttpClient,
    private apiVariationsUseCases: ApiVariationsUseCases,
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
  }

  private async loadUserInfo(): Promise<void> {
    this.user = await this.storageService.getData('user');
  }

  private loadGrafanaUrls(): void {
    // Appel API pour récupérer les variables de campagne avec la bonne base URL
    const fullUrl = `${environment.apiBaseUrl}campaign-and-base-settings/v1.0/variables`;
    console.log('🔍 Chargement des URLs Grafana depuis:', fullUrl);
    
    this.http.get(fullUrl).subscribe({
      next: (response: any) => {
        console.log('📊 Réponse API complète:', response);
        
        if (response?.data) {
          // Priorité aux propriétés attendues (quand elles seront ajoutées)
          this.directionGrafanaUrl = response.data.declinaisonsByDirection || 
                                   response.data.monitoringExecutionEmployee || '';
          this.entityGrafanaUrl = response.data.declinaisonsByEntity || 
                                 response.data.monitoringExecutionAdmin || '';
          this.apiGrafanaUrl = response.data.declinaisonsIPA || 
                              response.data.evaluationResultAdmin || '';
          
          console.log('✅ URLs Grafana chargées depuis l\'API:', {
            direction: this.directionGrafanaUrl,
            entity: this.entityGrafanaUrl,
            api: this.apiGrafanaUrl,
            declinaisonsByDirection: response.data.declinaisonsByDirection,
            declinaisonsByEntity: response.data.declinaisonsByEntity,
            declinaisonsIPA: response.data.declinaisonsIPA,
            fullResponse: response.data
          });
          
          // Déterminer les onglets disponibles
          this.updateAvailableTabs();
          
          // Vérifier si les URLs sont valides
          if (this.directionGrafanaUrl) {
            console.log('✅ URL Direction chargée:', this.directionGrafanaUrl);
          } else {
            console.warn('⚠️ URL Direction vide - onglet masqué');
          }
          
          if (this.entityGrafanaUrl) {
            console.log('✅ URL Entité chargée:', this.entityGrafanaUrl);
          } else {
            console.warn('⚠️ URL Entité vide - onglet masqué');
          }
          
          if (this.apiGrafanaUrl) {
            console.log('✅ URL API chargée:', this.apiGrafanaUrl);
          } else {
            console.warn('⚠️ URL API vide - onglet masqué');
          }
        } else {
          console.warn('⚠️ Aucune donnée trouvée dans la réponse API');
        }
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement des URLs Grafana depuis l\'API:', error);
        // Fallback vers les données utilisateur si l'API échoue
        this.loadGrafanaUrlsFromUser();
      }
    });
  }

  private async loadGrafanaUrlsFromUser(): Promise<void> {
    try {
      const user = await this.storageService.getData('user');
      
      if (user && user.grafanaLinks) {
        // Fallback avec priorité aux propriétés attendues
        this.directionGrafanaUrl = user.grafanaLinks.declinaisonsByDirection || 
                                 user.grafanaLinks.monitoringExecutionEmployee || '';
        this.entityGrafanaUrl = user.grafanaLinks.declinaisonsByEntity || 
                               user.grafanaLinks.monitoringExecutionAdmin || '';
        this.apiGrafanaUrl = user.grafanaLinks.declinaisonsIPA || 
                            user.grafanaLinks.evaluationResultAdmin || '';
        console.log('URLs Grafana chargées depuis les données utilisateur (fallback)');
        
        // Déterminer les onglets disponibles
        this.updateAvailableTabs();
      } else {
        console.warn('Grafana links not found in user data:', user);
      }
    } catch (error) {
      console.error('Erreur lors du chargement des URLs Grafana depuis les données utilisateur:', error);
    }
  }

  selectTab(tab: string): void {
    // Vérifier que l'onglet est disponible
    if (this.availableTabs.includes(tab)) {
      this.selectedTab = tab;
      // Recharger les données spécifiques à l'onglet sélectionné
      this.loadTabSpecificData(tab);
    } else {
      console.warn(`Onglet ${tab} non disponible`);
    }
  }

  /**
   * Met à jour la liste des onglets disponibles selon les URLs Grafana
   */
  private updateAvailableTabs(): void {
    this.availableTabs = [];
    
    if (this.directionGrafanaUrl && this.directionGrafanaUrl.trim() !== '') {
      this.availableTabs.push('direction');
    }
    
    if (this.entityGrafanaUrl && this.entityGrafanaUrl.trim() !== '') {
      this.availableTabs.push('entity');
    }
    
    if (this.apiGrafanaUrl && this.apiGrafanaUrl.trim() !== '') {
      this.availableTabs.push('api');
    }
    
    console.log('📋 Onglets disponibles:', this.availableTabs);
    
    // Si l'onglet actuellement sélectionné n'est plus disponible, sélectionner le premier disponible
    if (!this.availableTabs.includes(this.selectedTab)) {
      if (this.availableTabs.length > 0) {
        this.selectedTab = this.availableTabs[0];
        console.log('🔄 Changement d\'onglet vers:', this.selectedTab);
      } else {
        this.selectedTab = '';
        console.warn('⚠️ Aucun onglet disponible');
      }
    }
  }

  /**
   * Vérifie si un onglet est disponible
   */
  isTabAvailable(tab: string): boolean {
    return this.availableTabs.includes(tab);
  }

  getCurrentGrafanaUrl(): string {
    console.log('🔍 getCurrentGrafanaUrl appelé pour l\'onglet:', this.selectedTab);
    console.log('🔍 URLs disponibles:', {
      direction: this.directionGrafanaUrl,
      entity: this.entityGrafanaUrl,
      api: this.apiGrafanaUrl
    });
    
    let url = '';
    switch (this.selectedTab) {
      case 'direction':
        url = this.directionGrafanaUrl;
        break;
      case 'entity':
        url = this.entityGrafanaUrl;
        break;
      case 'api':
        url = this.apiGrafanaUrl;
        break;
      default:
        url = '';
    }
    
    console.log('🔍 URL retournée pour', this.selectedTab, ':', url);
    return url;
  }

  getCurrentTabTitle(): string {
    switch (this.selectedTab) {
      case 'direction':
        return 'Reporting Direction';
      case 'entity':
        return 'Reporting Entité';
      case 'api':
        return 'Reporting API';
      default:
        return 'Reporting';
    }
  }

  /**
   * Charge les données de reporting générales
   */
  private async loadReportingData(): Promise<void> {
    this.isLoadingReportingData = true;
    this.errorMessage = '';

    try {
      // Charger les données de synthèse globale des évaluations
      this.reportingRepository.getGlobalEvaluationsSynthesis().subscribe({
        next: (data) => {
          this.reportingData = data;
          console.log('Données de reporting chargées:', data);
          this.isLoadingReportingData = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des données de reporting:', error);
          this.errorMessage = 'Erreur lors du chargement des données de reporting';
          this.isLoadingReportingData = false;
        }
      });
    } catch (error) {
      console.error('Erreur lors du chargement des données de reporting:', error);
      this.errorMessage = 'Erreur lors du chargement des données de reporting';
      this.isLoadingReportingData = false;
    }
  }

  /**
   * Charge les données spécifiques à l'onglet sélectionné
   */
  private loadTabSpecificData(tab: string): void {
    switch (tab) {
      case 'direction':
        this.loadDirectionReportingData();
        break;
      case 'entity':
        this.loadEntityReportingData();
        break;
      case 'api':
        this.loadApiReportingData();
        break;
    }
  }

  /**
   * Charge les données de reporting pour la direction
   */
  private loadDirectionReportingData(): void {
    // Utiliser les données de synthèse globale pour la direction
    if (this.reportingData) {
      console.log('Données de reporting Direction:', this.reportingData);
    }
  }

  /**
   * Charge les données de reporting pour l'entité
   */
  private loadEntityReportingData(): void {
    // Utiliser les données de synthèse globale pour l'entité
    if (this.reportingData) {
      console.log('Données de reporting Entité:', this.reportingData);
    }
  }

  /**
   * Charge les données de reporting pour les API
   */
  private loadApiReportingData(): void {
    this.isLoadingReportingData = true;
    this.errorMessage = '';

    try {
      // Charger les données du dashboard des réalisations API
      this.reportingRepository.getApiAchievementsDashboard().subscribe({
        next: (data) => {
          console.log('Données de reporting API chargées:', data);
          this.isLoadingReportingData = false;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des données de reporting API:', error);
          this.errorMessage = 'Erreur lors du chargement des données de reporting API';
          this.isLoadingReportingData = false;
        }
      });
    } catch (error) {
      console.error('Erreur lors du chargement des données de reporting API:', error);
      this.errorMessage = 'Erreur lors du chargement des données de reporting API';
      this.isLoadingReportingData = false;
    }
  }

  /**
   * Recharge les données de reporting
   */
  public refreshReportingData(): void {
    this.loadReportingData();
    this.loadTabSpecificData(this.selectedTab);
  }

  /**
   * Vérifie si des données sont disponibles pour l'onglet actuel
   */
  public hasDataForCurrentTab(): boolean {
    return !this.isLoadingReportingData && !this.errorMessage && this.reportingData;
  }
}
