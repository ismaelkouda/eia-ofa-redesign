import { Component, OnInit, OnDestroy, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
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
export class ReportingComponent implements OnInit, OnDestroy {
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

  // Subscription pour éviter les fuites mémoire
  private routeParamsSubscription: Subscription | null = null;

  constructor(
    private title: Title,
    private storageService: StorageService,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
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
          // Priorité aux propriétés attendues (quand elles seront ajoutées)
          this.directionGrafanaUrl = response.data.declinaisonsByDirection || 
                                   response.data.monitoringExecutionEmployee || '';
          this.entityGrafanaUrl = response.data.declinaisonsByEntity || 
                                 response.data.monitoringExecutionAdmin || '';
          this.apiGrafanaUrl = response.data.declinaisonsIPA || 
                              response.data.evaluationResultAdmin || '';
          // Déterminer les onglets disponibles
          this.updateAvailableTabs();
          
          // Vérifier si les URLs sont valides
          if (this.directionGrafanaUrl) {
          } else {
            console.warn('⚠️ URL Direction vide - onglet masqué');
          }
          
          if (this.entityGrafanaUrl) {
          } else {
            console.warn('⚠️ URL Entité vide - onglet masqué');
          }
          
          if (this.apiGrafanaUrl) {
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
      console.log(`🖱️ Clic sur l'onglet: ${tab} (onglet actuel: ${this.selectedTab})`);
      
      // Toujours mettre à jour l'onglet sélectionné et recharger les données
      this.selectedTab = tab;
      
      // Naviguer vers l'URL avec le paramètre d'onglet
      this.router.navigate(['../reporting', tab], { relativeTo: this.route });
      
      // TOUJOURS recharger les données spécifiques à l'onglet sélectionné
      console.log(`🔄 Rechargement forcé des données pour l'onglet: ${tab}`);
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
    
    // Si l'onglet actuellement sélectionné n'est plus disponible, sélectionner le premier disponible
    if (!this.availableTabs.includes(this.selectedTab)) {
      if (this.availableTabs.length > 0) {
        this.selectedTab = this.availableTabs[0];
        // Recharger les données pour le nouvel onglet
        this.loadTabSpecificData(this.selectedTab);
      } else {
        this.selectedTab = '';
        console.warn('⚠️ Aucun onglet disponible');
      }
    }
    
    // Réinitialiser l'onglet selon l'URL après avoir mis à jour les onglets disponibles
    this.initializeTabFromUrl();
  }

  /**
   * Vérifie si un onglet est disponible
   */
  isTabAvailable(tab: string): boolean {
    return this.availableTabs.includes(tab);
  }

  /**
   * Vérifie si un onglet est valide
   */
  private isValidTab(tab: string): boolean {
    return ['direction', 'entity', 'api'].includes(tab);
  }

  /**
   * Initialise l'onglet selon l'URL actuelle
   */
  private initializeTabFromUrl(): void {
    const tabParam = this.route.snapshot.params['tab'];
    this.handleTabChange(tabParam);
  }

  /**
   * Gère le changement d'onglet selon le paramètre URL
   */
  private handleTabChange(tabParam: string): void {
    console.log(`🔍 Gestion du changement d'onglet - Paramètre: ${tabParam}, Onglet actuel: ${this.selectedTab}`);
    
    if (tabParam && this.isValidTab(tabParam)) {
      // Si un paramètre valide est fourni, l'utiliser
      console.log(`📝 Mise à jour de l'onglet vers: ${tabParam}`);
      this.selectedTab = tabParam;
      // TOUJOURS recharger les données pour s'assurer qu'elles sont à jour
      console.log(`🔄 Rechargement des données pour l'onglet: ${tabParam}`);
      this.loadTabSpecificData(tabParam);
    } else if (tabParam && !this.isValidTab(tabParam)) {
      // Rediriger vers l'onglet par défaut si le paramètre n'est pas valide
      console.log(`❌ Paramètre d'onglet invalide: ${tabParam}, redirection vers l'onglet par défaut`);
      this.router.navigate(['../reporting'], { relativeTo: this.route });
    } else {
      // Si aucun paramètre n'est fourni, utiliser l'onglet par défaut
      const defaultTab = this.getDefaultTab();
      console.log(`📝 Initialisation avec onglet par défaut: ${defaultTab}`);
      this.selectedTab = defaultTab;
      // TOUJOURS recharger les données pour l'onglet par défaut
      console.log(`🔄 Rechargement des données pour l'onglet par défaut: ${defaultTab}`);
      this.loadTabSpecificData(defaultTab);
    }
  }

  /**
   * Retourne l'onglet par défaut (premier onglet disponible)
   */
  private getDefaultTab(): string {
    if (this.availableTabs.length > 0) {
      return this.availableTabs[0];
    }
    return 'direction'; // Fallback
  }

  getCurrentGrafanaUrl(): string {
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
      this.reportingRepository.getGlobalEvaluationsSynthesis({evaluationType: 'normal'}).subscribe({
        next: (data) => {
          this.reportingData = data;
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
    console.log(`🔄 === DÉBUT du chargement des données pour l'onglet: ${tab} ===`);
    console.log(`📊 État actuel - isLoadingReportingData: ${this.isLoadingReportingData}, errorMessage: ${this.errorMessage}`);
    
    // Réinitialiser l'état d'erreur pour le nouvel onglet
    this.errorMessage = '';
    
    switch (tab) {
      case 'direction':
        console.log(`🎯 Chargement des données Direction...`);
        this.loadDirectionReportingData();
        break;
      case 'entity':
        console.log(`🎯 Chargement des données Entité...`);
        this.loadEntityReportingData();
        break;
      case 'api':
        console.log(`🎯 Chargement des données API...`);
        this.loadApiReportingData();
        break;
      default:
        console.warn(`⚠️ Onglet non reconnu: ${tab}`);
    }
    
    console.log(`✅ === FIN du chargement des données pour l'onglet: ${tab} ===`);
  }

  /**
   * Charge les données de reporting pour la direction
   */
  private loadDirectionReportingData(): void {
    console.log(`📈 Chargement des données Direction - URL Grafana: ${this.directionGrafanaUrl}`);
    
    // Forcer le rechargement des données de synthèse globale pour la direction
    this.isLoadingReportingData = true;
    this.errorMessage = '';
    
    // Recharger les données de synthèse globale
    this.reportingRepository.getGlobalEvaluationsSynthesis({evaluationType: 'normal'}).subscribe({
      next: (data) => {
        console.log(`✅ Données Direction chargées avec succès:`, data);
        this.reportingData = data;
        this.isLoadingReportingData = false;
      },
      error: (error) => {
        console.error(`❌ Erreur lors du chargement des données Direction:`, error);
        this.errorMessage = 'Erreur lors du chargement des données de reporting Direction';
        this.isLoadingReportingData = false;
      }
    });
  }

  /**
   * Charge les données de reporting pour l'entité
   */
  private loadEntityReportingData(): void {
    console.log(`📈 Chargement des données Entité - URL Grafana: ${this.entityGrafanaUrl}`);
    
    // Forcer le rechargement des données de synthèse globale pour l'entité
    this.isLoadingReportingData = true;
    this.errorMessage = '';
    
    // Recharger les données de synthèse globale
    this.reportingRepository.getGlobalEvaluationsSynthesis({evaluationType: 'normal'}).subscribe({
      next: (data) => {
        console.log(`✅ Données Entité chargées avec succès:`, data);
        this.reportingData = data;
        this.isLoadingReportingData = false;
      },
      error: (error) => {
        console.error(`❌ Erreur lors du chargement des données Entité:`, error);
        this.errorMessage = 'Erreur lors du chargement des données de reporting Entité';
        this.isLoadingReportingData = false;
      }
    });
  }

  /**
   * Charge les données de reporting pour les API
   */
  private loadApiReportingData(): void {
    console.log(`📈 Chargement des données API - URL Grafana: ${this.apiGrafanaUrl}`);
    
    this.isLoadingReportingData = true;
    this.errorMessage = '';

    try {
      // Charger les données du dashboard des réalisations API
      this.reportingRepository.getApiAchievementsDashboard().subscribe({
        next: (data) => {
          console.log(`✅ Données API chargées avec succès:`, data);
          this.reportingData = data;
          this.isLoadingReportingData = false;
        },
        error: (error) => {
          console.error(`❌ Erreur lors du chargement des données API:`, error);
          this.errorMessage = 'Erreur lors du chargement des données de reporting API';
          this.isLoadingReportingData = false;
        }
      });
    } catch (error) {
      console.error(`❌ Erreur lors du chargement des données API:`, error);
      this.errorMessage = 'Erreur lors du chargement des données de reporting API';
      this.isLoadingReportingData = false;
    }
  }

  /**
   * Recharge les données de reporting
   */
  public refreshReportingData(): void {
    console.log('🔄 === RECHARGEMENT COMPLET des données de reporting ===');
    console.log(`📊 Onglet actuel: ${this.selectedTab}`);
    
    // Recharger les données générales
    this.loadReportingData();
    
    // Recharger les données spécifiques à l'onglet actuel
    this.loadTabSpecificData(this.selectedTab);
    
    console.log('✅ === FIN du rechargement complet ===');
  }

  /**
   * Force le rechargement des données pour l'onglet actuel
   */
  public forceReloadCurrentTab(): void {
    console.log(`🔄 === RECHARGEMENT FORCÉ pour l'onglet: ${this.selectedTab} ===`);
    this.loadTabSpecificData(this.selectedTab);
    console.log(`✅ === FIN du rechargement forcé ===`);
  }

  /**
   * Force le rechargement complet du composant (URLs + données)
   */
  public forceReloadComponent(): void {
    console.log('🔄 === RECHARGEMENT COMPLET DU COMPOSANT ===');
    
    // Recharger les URLs Grafana
    this.loadGrafanaUrls();
    
    // Recharger les données générales
    this.loadReportingData();
    
    // Recharger les données spécifiques à l'onglet actuel
    this.loadTabSpecificData(this.selectedTab);
    
    console.log('✅ === FIN du rechargement complet du composant ===');
  }

  /**
   * Vérifie si des données sont disponibles pour l'onglet actuel
   */
  public hasDataForCurrentTab(): boolean {
    return !this.isLoadingReportingData && !this.errorMessage && this.reportingData;
  }

  /**
   * Nettoyage des subscriptions lors de la destruction du composant
   */
  ngOnDestroy(): void {
    if (this.routeParamsSubscription) {
      this.routeParamsSubscription.unsubscribe();
    }
  }
}
