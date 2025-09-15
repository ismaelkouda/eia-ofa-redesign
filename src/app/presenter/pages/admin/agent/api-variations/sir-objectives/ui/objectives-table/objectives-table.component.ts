import { Component, Input, OnInit, Injector, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { Status } from '@core/constants/status.enum';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';
import { DialogModule } from 'primeng/dialog';
import { ObjectiveDetailModalComponent } from '@components/objective-detail/objective-detail-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { StorageService } from '@core/services/storage.service';
import { PdfFicheService } from 'src/app/shared/services/pdf-fiche.service';
import { NotificationService } from '@core/services/notification.service';
import { ModalConfirmComponent } from '@components/modals/confirm/modal-confirm.component';
import { ObjectiveJournalModalComponent } from './objective-journal-modal.component';
import { ReportingUseCases } from 'src/app/application/use-cases/modules/reporting/reporting.usecases';
import { ReportingRepositoryImpl } from 'src/app/data/repositories/modules/reporting/reporting.repository.impl';
import { REPORTING_REPOSITORY } from '@core/tokens/reporting-base-url.token';
import { ComponentCacheService } from '@shared/services/component-cache.service';
// import { DefineAchievementsModalComponent } from '../../../../monitoring-achievements/ui/define-achievements-modal.component';

export interface Objectif {
  id: number;
  reference: string;
  description: string;
  cible: string;
  indicateur: string;
  objectiveCode: string; 
  date: string;
  statut: Status;
}

@Component({
  selector: 'app-objectives-table',
  standalone: true,
  imports: [
    ActionButtonsComponent, 
    SearchComponent, 
    TableComponent, 
    TranslateModule, 
    DialogModule,
    ModalConfirmComponent,
    ObjectiveJournalModalComponent
  ],
  providers: [
    ApiVariationsUseCases,
    FinalCampaignUseCases,
    HalfwayCampaignUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
    { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl }
  ],
  templateUrl: './objectives-table.component.html',
  styleUrl: './objectives-table.component.scss',
})
export class ObjectivesTableComponent implements OnInit, OnChanges  {
  @Input() title: string = 'Liste de mes objectifs';
  @Input() employee: any;
  @Input() tab: string;
  @Input() selectedCategory: any;
  @Input() hidePlannedLegend: boolean = false;
  @Input() currentStatus: string = '';
  @Input() isSimulationMode: boolean = false;
  @Input() currentMode: string = 'view';
  @Input() contextType: 'evaluation' | 'declination' = 'declination';
  @Output() objectivesUpdated = new EventEmitter<any[]>();
  context: any;
  objectives: any[] = [];
  pdfObjectives: any[] = [];
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at'];
  categories: any;
  searchTerm: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  actionButtons: ActionButton[];

  selectedObjective: Objectif | null = null;
  showJournalModal: boolean = false;
  journalEntries: any[] = [];
  isLoadingObjectives = false;
  loadingObjectiveCode: string | null = null;
  loadingJournalCode: string | null = null;
  isLoadingCategories = false;
  initialCategorySet = false;


  connectedAgent: any = null;

  isExportingPdf = false;

  selectedObjectiveForAction: any = null;

  isBulkAcceptLoading = false;
  isBulkApproveLoading = false;
  isBulkValidateReviewLoading = false;

  baseUrlReporting = (window as any).env?.BASE_URL_REPORTING || '';

  // Variables pour la prévention des appels multiples
  private isDataLoading = false;
  private lastLoadedTab: string | null = null;
  private lastLoadedCategory: any = null;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private exportService: ExportService,
    private modalService: NgbModal,
    private apiVariations: ApiVariationsUseCases,
    private finalCampaignUseCases: FinalCampaignUseCases,
    private halfwayCampaignUseCases: HalfwayCampaignUseCases,
    private actionResolver: ActionResolverService,
    private storageService: StorageService,
    private pdfFicheService: PdfFicheService,
    private notificationService: NotificationService,
    private reportingUseCases: ReportingUseCases,
    private cacheService: ComponentCacheService
  ) {
  }

  async ngOnInit(): Promise<void> {
    console.log('[ObjectivesTableComponent] ngOnInit', { tab: this.tab, selectedCategory: this.selectedCategory });
    
    // Détecter le mode depuis l'URL si isSimulationMode n'est pas défini
    if (this.isSimulationMode === false) {
      const routeMode = this.activatedRoute.snapshot.paramMap.get('mode');
      console.log('Route mode detected in ObjectivesTableComponent:', routeMode);
      this.isSimulationMode = routeMode === 'simulate';
    }
    
    await this.loadConnectedAgent();
    this.columns = this.initColumns();
    this.initGlobalFilterFields();
    this.actionButtons = this.initActionButtons();
    this.initContext();
    this.loadCategories();
  }

  ngOnChanges(changes: SimpleChanges): void {
    console.log('[ObjectivesTableComponent] ngOnChanges', changes);
    if (changes['tab'] && !changes['tab'].firstChange) {
      // Réinitialiser les variables de suivi pour forcer le rechargement
      this.lastLoadedTab = null;
      this.lastLoadedCategory = null;
      this.cacheService.clearCacheByType(`objectives-${this.tab}`);
      
      // Recalculer les colonnes et filtres pour le nouvel onglet
      this.columns = this.initColumns();
      this.initGlobalFilterFields();
      
      this.loadObjectivesByTab();
      this.updateTitle();
      this.initContext(); // Mettre à jour le contexte avec le nouveau tab
    }
  
    if (changes['selectedCategory'] && !changes['selectedCategory'].firstChange) {
      this.cacheService.clearCacheByType(`objectives-${this.tab}`);
      this.loadObjectivesByTab();
    }

    if (changes['currentMode'] && !changes['currentMode'].firstChange) {
      this.initContext(); // Mettre à jour le contexte avec le nouveau mode
      this.actionButtons = this.initActionButtons(); // Mettre à jour les boutons d'action
    }
  }
  

  private updateTitle(): void {
    const titles: Record<string, string> = {
      direction: 'Objectifs de la Direction',
      structure: 'Objectifs de l\'entité',
      me: 'Mes Objectifs',
      api: 'Objectifs API',
      sir: 'Liste des objectifs SIR 2025',
    };
    this.title = titles[this.tab] || 'Liste de mes objectifs';
  }

  private initContext(): void {
    this.context = {
      tab: this.tab,
      loadingObjectiveCode: this.loadingObjectiveCode,
      loadingJournalCode: this.loadingJournalCode,
    };

    // Toujours ajouter onViewObjective et onViewJournal (pour les modals)
    this.context = {
      ...this.context,
      onViewObjective: (row: any) => this.onViewObjective(row),
      onViewJournal: (row: any) => this.onViewJournal(row),
    };

    // En mode view, ne pas ajouter les autres actions
    if (this.currentMode !== 'view') {
      this.context = {
        ...this.context,
        onEditObjective: (row: any) => this.onEditObjective(row),
        onEvaluateObjective: (row: any) => this.onEvaluateObjective(row),
        onAcceptObjective: (row: any) => this.onAcceptObjective(row),
        onValidateObjective: (row: any) => this.onValidateObjective(row),
        onApproveObjective: (row: any) => this.onApproveObjective(row),
        onValidateReviewObjective: (row: any) => this.onValidateReviewObjective(row),
        onDefineAchievements: (row: any) => this.onDefineAchievements(row),
        onValidateReviewObjectives: () => this.onValidateReviewObjectives(),
        onApproveAllObjectivesWithComment: (canClose: boolean = false) => this.onApproveAllObjectivesWithComment(canClose),
        onValidateAllObjectivesWithComment: (canClose: boolean = false) => this.onValidateAllObjectivesWithComment(canClose),
      };
    }
  }

  private detectContext(): 'evaluation' | 'declination' {
    // Utiliser le contextType passé en paramètre si disponible, sinon détecter depuis l'URL
    console.log('🔍 detectContext called with contextType:', this.contextType);
    if (this.contextType) {
      console.log('🎯 Using passed contextType:', this.contextType);
      return this.contextType;
    }
    
    const currentPath = window.location.pathname;
    let context: 'evaluation' | 'declination' = 'declination'; // Par défaut déclinaison
    
    console.log('🔍 Context Detection Debug:', {
      currentPath,
      includesFinalCampaign: currentPath.includes('final-campaign'),
      includesHalfwayCampaign: currentPath.includes('halfway-campaign'),
      includesApiVariations: currentPath.includes('api-variations'),
      includesEia: currentPath.includes('/eia/'),
      includesApi: currentPath.includes('/api/')
    });
    
    // Logique plus spécifique pour déterminer le contexte
    if (currentPath.includes('/eia/')) {
      // Si l'URL contient '/eia/', c'est le contexte évaluation
      context = 'evaluation';
    } else if (currentPath.includes('api-variations')) {
      // Si l'URL contient 'api-variations', c'est toujours le contexte déclinaison
      context = 'declination';
    } else if (currentPath.includes('final-campaign') || currentPath.includes('halfway-campaign')) {
      // Pour les campagnes (final-campaign ou halfway-campaign), 
      // le contexte est toujours "evaluation"
      context = 'evaluation';
    } else if (currentPath.includes('/api/')) {
      // Pour les autres cas avec /api/, déterminer selon le mode dans l'URL
      if (currentPath.includes('/evaluate') || currentPath.includes('/simulate')) {
        context = 'evaluation';
      } else {
        context = 'declination';
      }
    }
    
    console.log('🎯 Final Context:', context);
    return context;
  }

  private mapApiStatusToEnum(apiStatus: string): Status {
    // Mapper les statuts de l'API vers l'énumération Status
    const statusMap: Record<string, Status> = {
      'completed': Status.TERMINE,
      'initialized': Status.INITIALISE,
      'fixed': Status.FIXE,
      'planned': Status.PLANIFIE,
      'submitted': Status.SOUMIS,
      'reviewed': Status.REVU,
      'accepted': Status.ACCEPTE_OBJECTIF,
      'validated': Status.VALIDE,
      'approved': Status.APPROUVE,
      'pending': Status.PENDING,
      'active': Status.ACTIVE,
      'closed': Status.CLOSED,
      'in_progress': Status.IN_PROGRESS,
      'in-progress': Status.IN_PROGRESS_DASH,
      'cancelled': Status.CANCELLED,
      'waiting': Status.WAITING,
    };
    
    return statusMap[apiStatus] || Status.INCONNU;
  }

  private getObjectiveActionsForMonitoring(item: any): any[] {
    const currentPath = window.location.pathname;
    const isMonitoringAchievements = currentPath.includes('/monitoring-achievements/');
    
    if (isMonitoringAchievements) {
      // Pour monitoring-achievements, logique basée sur hasOKR (API retourne "hasOKR" avec K majuscule)
      if (item.hasOKR === true) {
        // Si hasOKR est true, afficher seulement le bouton "Définir les réalisations"
        return [
          {
            label: 'Définir les réalisations',
            tooltipLabel: 'Définir les réalisations',
            icon: 'pi pi-check-circle',
            styleClass: 'btn btn-success',
            action: 'define-achievements',
            disabled: false,
            callback: (row: any) => this.onDefineAchievements(row)
          }
        ];
      } else {
        // Si hasOKR est false, undefined ou toute autre valeur, afficher les boutons d'actions normaux
        const actions = this.actionResolver.getObjectiveActions(item, this, this.isSimulationMode);
        // Filtrer pour supprimer le bouton "Définir les réalisations" quand hasOKR est false
        const filteredActions = actions.filter(action => 
          action.tooltipLabel !== 'Définir les réalisations' && 
          action.label !== 'Définir les réalisations'
        );
        return filteredActions;
      }
    }
    
    // Pour les autres contextes, utiliser la logique normale
    return this.actionResolver.getObjectiveActions(item, this, this.isSimulationMode);
  }
  
  private async loadConnectedAgent(): Promise<void> {
    try {
      const user = await this.storageService.getData('user');
      if (user) {
        this.connectedAgent = {
          fullName: `${user.firstName} ${user.lastName}`,
          matricule: user.matricule || user.employeeId || 'Non spécifié',
          poste: user.poste || user.position || user.role || 'Non spécifié',
          orgEntity: user.orgEntity || null,
          structureCode: user?.orgEntity?.code || user.structureCode || null,
          organizationnalEntityCode: user?.orgEntity?.code || null,
        };
      }
    } catch (error) {
      console.error('Erreur lors du chargement des informations de l\'agent connecté:', error);
      this.connectedAgent = {
        fullName: 'Agent non identifié',
        matricule: 'Non spécifié',
        poste: 'Non spécifié',
        structureCode: null,
        organizationnalEntityCode: null,
      };
    }
  }
  

  private initColumns(): ColumnDefinition[] {
    const isSirView = window.location.pathname.includes('/api-variations/sir-objectives');
    const isMonitoringAchievements = window.location.pathname.includes('/monitoring-achievements/');
    const isStructureTab = this.tab === 'structure';
    
    console.log('DEBUG - initColumns:', {
      tab: this.tab,
      isSirView,
      isMonitoringAchievements,
      isStructureTab,
      currentPath: window.location.pathname
    });
    
    const baseColumns = [
      { field: 'objectiveCode', header: 'Réference', centerAlign: true, width: '100' },
      { field: 'description', width: '300', header: 'Description objectif' },
      { field: 'target', header: 'Cibles', width: '150' },
      { field: 'deadline', header: 'Délais', width: '120' },
      { field: 'indicator', header: 'Indicateurs de mesure', width: '200' },
      { field: 'updatedAt', header: 'Date MAJ', centerAlign: true, width: '150' },
    ];
    
    // Pour la vue SIR, ne pas inclure la colonne statut
    if (isSirView) {
      console.log('DEBUG - Using SIR view columns');
      return baseColumns;
    }
    
    // Pour l'onglet "structure" (Objectifs entité), ne pas inclure les colonnes Étape, OKR Défini et Statut
    // Cette condition doit être vérifiée AVANT monitoring-achievements
    if (isStructureTab) {
      console.log('DEBUG - Using structure tab columns (without Étape, OKR Défini and Statut)');
      return baseColumns;
    }
    
    // Pour monitoring-achievements, ajouter les colonnes Étape et OKR Défini
    if (isMonitoringAchievements) {
      console.log('DEBUG - Using monitoring-achievements columns');
      return [
        ...baseColumns,
        { field: 'step', header: 'Étape', centerAlign: true, width: '100' },
        { field: 'hasOKRDisplay', header: 'OKR Défini', isBadge: true, centerAlign: true, width: '100' },
        { field: 'status', header: 'Statut', isBadge: true, centerAlign: true, width: '100' },
      ];
    }
    
    // Pour les autres vues, inclure la colonne statut
    console.log('DEBUG - Using default columns');
    return [
      ...baseColumns,
      { field: 'status', header: 'Statut', isBadge: true, centerAlign: true, width: '120' },
    ];
  }

  private initGlobalFilterFields(): void {
    const isSirView = window.location.pathname.includes('/api-variations/sir-objectives');
    const isMonitoringAchievements = window.location.pathname.includes('/monitoring-achievements/');
    const isStructureTab = this.tab === 'structure';
    
    if (isSirView) {
      // Pour la vue SIR, ne pas inclure le champ 'status' dans les filtres
      this.globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at'];
    } else if (isMonitoringAchievements) {
      // Pour monitoring-achievements, inclure les champs 'step' et 'hasOKR'
      this.globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'step', 'hasOKRDisplay', 'created_at', 'updated_at', 'status'];
    } else if (isStructureTab) {
      // Pour l'onglet "structure" (Objectifs entité), ne pas inclure les champs 'step' et 'hasOKR'
      this.globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at', 'status'];
    } else {
      // Pour les autres vues, inclure tous les champs
      this.globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at', 'status'];
    }
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  selectCategory(category: any): void {
    this.selectedCategory = category;
    this.loadObjectivesByTab(); 
    this.updateTitle();         
  }
  

  loadCategories(): void {
    this.isLoadingCategories = true;
    this.apiVariations.getAllStrategicAxis().subscribe({
      next: (response) => {
        this.categories = response.data;
        this.isLoadingCategories = false;
        if (this.categories.length > 0) {
          this.selectedCategory = this.categories[0];
          this.updateTitle();
          // Ne charger les objectifs que si le tab est défini
          if (this.tab) {
            this.loadObjectivesByTab();   
          }
        }      
      },
      error: () => {
        this.categories = [];
        this.isLoadingCategories = false;
      },
    });
  }

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    // Réinitialiser le cache pour forcer le rechargement de la nouvelle page
    this.lastLoadedTab = null;
    this.lastLoadedCategory = null;
    this.loadObjectivesByTab();
  }
  

  loadObjectivesByTab(): void {
    // Éviter les appels multiples si les données sont déjà en cours de chargement
    if (this.isDataLoading) {
      console.debug('loadObjectivesByTab() bloqué : données déjà en cours de chargement');
      return;
    }

    if (!this.selectedCategory || !this.tab) {
      console.warn('loadObjectivesByTab() bloqué : category ou tab non défini');
      return;
    }

    this.isDataLoading = true;
    this.isLoadingObjectives = true;
    this.lastLoadedTab = this.tab;
    this.lastLoadedCategory = this.selectedCategory;

    const employeeCode = 
    this.employee?.employeeId ||
    this.connectedAgent?.matricule || null;
    const strategicAxisUniqId = this.selectedCategory?.uniqId
    const organizationnalEntityCode =
    this.employee?.orgEntity?.code ||
    this.connectedAgent?.orgEntity?.code ||
    this.connectedAgent?.structureCode ||
    this.connectedAgent?.organizationnalEntityCode ||
    null;
    
    // Déterminer l'evaluationType selon le contexte
    const currentPath = window.location.pathname;
    let evaluationType = 'normal';
    if (currentPath.includes('/auto-evaluation')) {
      evaluationType = 'submitted';
    } else if (currentPath.includes('/simulate')) {
      evaluationType = 'simulated';
    }
    
    // Détecter si on est dans le contexte monitoring-achievements
    const isMonitoringAchievements = currentPath.includes('/monitoring-achievements/');
    let period: number | undefined;
    
    if (isMonitoringAchievements) {
      // Déterminer le period basé sur l'URL
      if (currentPath.includes('/q1')) {
        period = 1;
      } else if (currentPath.includes('/q2')) {
        period = 2;
      } else if (currentPath.includes('/q3')) {
        period = 3;
      } else if (currentPath.includes('/q4')) {
        period = 4;
      }
    }
    
    const payload = { strategicAxisUniqId, organizationnalEntityCode, ...(period && { period }) };
    
    const handleApiResponse = (data: any) => {
      const response = data;
      const stats = response?.data || {};
      const pagination = stats.data || {};
      const objectives = stats?.data || [];
      this.objectives = objectives.map((item: any) => ({
        ...item,
        // Transformer hasOKR boolean en statut pour l'affichage en badge
        hasOKRDisplay: item.hasOKR ? Status.OUI : Status.NON,
        // Mapper le statut de l'API vers l'énumération Status
        status: this.mapApiStatusToEnum(item.status),
        // Conserver la valeur originale hasOKR pour la logique des actions
        hasOKR: item.hasOKR,
        actions: this.getObjectiveActionsForMonitoring(item),
      }));
      this.data.currentPage = pagination.currentPage ?? 1;
      this.data.lastPage = pagination.lastPage ?? 1;
      this.data.total = pagination.total ?? this.objectives.length;
      this.convertObjectivesForPdf();
      this.updateActionButtons();
      this.isLoadingObjectives = false;
      this.isDataLoading = false;
      
      // Émettre les objectifs vers le composant parent
      this.objectivesUpdated.emit(this.objectives);
    };

    const handleApiError = (error: any) => {
      console.error('Erreur lors du chargement des objectifs:', error);
      this.objectives = [];
      this.isLoadingObjectives = false;
      this.isDataLoading = false;
      this.updateActionButtons();
      
      // Émettre un tableau vide vers le composant parent
      this.objectivesUpdated.emit([]);
    };

    if (this.tab === 'direction') {
      this.apiVariations.getMyDirection(payload).subscribe({
        next: handleApiResponse,
        error: handleApiError
      });
    } else if (this.tab === 'structure') {
      this.apiVariations.getMyStructure(payload).subscribe({
        next: handleApiResponse,
        error: handleApiError
      });
    } else if (this.tab === 'me' || this.tab === 'api') {
      // Détecter si on est en mode évaluation (final-campaign ou halfway-campaign)
      const currentPath = window.location.pathname;
      const isFinalCampaign = currentPath.includes('/final-campaign/');
      const isHalfwayCampaign = currentPath.includes('/halfway-campaign/');
      
      if (isFinalCampaign) {
        // En mode final-campaign, utiliser FinalCampaignUseCases
        this.finalCampaignUseCases.getMyObjectives(strategicAxisUniqId, employeeCode, evaluationType).subscribe({
          next: handleApiResponse,
          error: handleApiError
        });
      } else if (isHalfwayCampaign) {
        // En mode halfway-campaign, utiliser HalfwayCampaignUseCases
        this.halfwayCampaignUseCases.getMyObjectives(strategicAxisUniqId, employeeCode, evaluationType).subscribe({
          next: handleApiResponse,
          error: handleApiError
        });
      } else if (isMonitoringAchievements && period) {
        // En mode monitoring-achievements, utiliser l'API des achievements avec period
        this.apiVariations.getMyObjectivesAchievements(strategicAxisUniqId, employeeCode, period).subscribe({
          next: handleApiResponse,
          error: handleApiError
        });
      } else {
        // En mode normal, utiliser l'API standard
        this.apiVariations.getMyObjectives(strategicAxisUniqId, employeeCode).subscribe({
          next: handleApiResponse,
          error: handleApiError
        });
      }
    }  else if (this.tab === 'sir') {
      this.apiVariations.getAll(strategicAxisUniqId).subscribe({
        next: handleApiResponse,
        error: handleApiError
      });
    } else {
      console.warn('Aucune API appelée : valeur inattendue pour tab =', this.tab);
      this.isLoadingObjectives = false;
      this.isDataLoading = false;
    }
  }

  // Convert objectives to PDF format
  private convertObjectivesForPdf(): void {
    this.pdfObjectives = this.objectives.map((obj: any) => ({
      code: obj.objectiveCode || obj.reference || '',
      objectif: obj.description || '',
      cible: obj.target || obj.cible || '',
      delai: obj.deadline || obj.delais || ''
    }));
  }

  // Generate PDF directly
  async togglePdfGenerator() {
    this.isExportingPdf = true;
    let agentSource = null;
    if (this.employee) {
      agentSource = this.employee;
    } else {
      agentSource = await this.storageService.getData('user');
    }
    const agent = {
      nom: agentSource?.lastName || agentSource?.nom || agentSource?.name || '',
      prenoms: agentSource?.firstName || agentSource?.prenoms || '',
      last_name: agentSource?.lastName || agentSource?.nom || agentSource?.name || '',
      first_name: agentSource?.firstName || agentSource?.prenoms || '',
      matricule: agentSource?.matricule || agentSource?.employeeId || '',
      dateEmbauche: agentSource?.hireDate || agentSource?.dateEmbauche || '',
      poste: agentSource?.poste || agentSource?.profile || agentSource?.jobTitle || '',
      direction: agentSource?.direction || agentSource?.department || '',
      structure: agentSource?.structure || agentSource?.unit || '',
      responsable: agentSource?.responsable || agentSource?.managerName || agentSource?.supervisor || '',
      responsableMatricule: agentSource?.responsableMatricule || agentSource?.managerId || agentSource?.supervisorId || '',
      categorie: this.selectedCategory?.name || this.selectedCategory?.title || '',
    };
    if (this.pdfObjectives.length > 0) {
      try {
        // await this.pdfFicheService.generatePdf(agent, this.pdfObjectives);
      } catch (error) {
        console.error('Erreur lors de la génération du PDF:', error);
      }
    } else {
      console.warn('Aucun objectif sélectionné pour la génération PDF');
    }
    this.isExportingPdf = false;
  }

  onViewObjective(row: any): void {
    console.log('onViewObjective called with row:', row);
    
    // Charger les détails de l'objectif et ouvrir le modal
    this.apiVariations.findOne(row.objectiveCode).subscribe({
      next: (response) => {
        this.openStandardObjectiveModal(response['data']);
      },
      error: (error) => {
        console.error('Erreur lors du chargement de l\'objectif:', error);
        this.notificationService.error('Erreur lors du chargement de l\'objectif');
      }
    });
  }

  private openStandardObjectiveModal(objective: any): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    
    // Déterminer le contexte selon l'URL
    const currentPath = window.location.pathname;
    let context: 'evaluation' | 'declination' = 'declination'; // Par défaut déclinaison
    
    console.log('🔍 Context Detection Debug (Standard):', {
      currentPath,
      includesFinalCampaign: currentPath.includes('final-campaign'),
      includesHalfwayCampaign: currentPath.includes('halfway-campaign'),
      includesApiVariations: currentPath.includes('api-variations'),
      includesEia: currentPath.includes('/eia/'),
      includesApi: currentPath.includes('/api/')
    });
    
    // Logique plus spécifique pour déterminer le contexte
    if (currentPath.includes('/eia/')) {
      // Si l'URL contient '/eia/', c'est le contexte évaluation
      context = 'evaluation';
    } else if (currentPath.includes('api-variations')) {
      // Si l'URL contient 'api-variations', c'est toujours le contexte déclinaison
      context = 'declination';
    } else if (currentPath.includes('final-campaign') || currentPath.includes('halfway-campaign')) {
      // Pour les campagnes (final-campaign ou halfway-campaign), 
      // le contexte est toujours "evaluation"
      context = 'evaluation';
    } else if (currentPath.includes('/api/')) {
      // Pour les autres cas avec /api/, déterminer selon le mode dans l'URL
      if (currentPath.includes('/evaluate') || currentPath.includes('/simulate')) {
        context = 'evaluation';
      } else {
        context = 'declination';
      }
    }
    
    console.log('🎯 Final Context (Standard):', context);
    
    modalRef.componentInstance.mode = 'view';
    modalRef.componentInstance.objective = objective;
    modalRef.componentInstance.employee = objective.employee;
    modalRef.componentInstance.isSirView = false;
    modalRef.componentInstance.context = context;
    
    // Gérer le résultat du modal pour rafraîchir la liste
    modalRef.result.then((result: any) => {
      if (result) {
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  private openSirObjectiveModal(objective: any): void {
    // Ouvrir le modal avec une taille optimisée pour la vue SIR
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      size: 'xl', // Utiliser une taille plus petite que fullscreen
      scrollable: true,
      centered: true,
    });
    
    // Déterminer le contexte selon l'URL
    const currentPath = window.location.pathname;
    let context: 'evaluation' | 'declination' = 'declination'; // Par défaut déclinaison
    
    console.log('🔍 Context Detection Debug (SIR):', {
      currentPath,
      includesFinalCampaign: currentPath.includes('final-campaign'),
      includesHalfwayCampaign: currentPath.includes('halfway-campaign'),
      includesApiVariations: currentPath.includes('api-variations'),
      includesEia: currentPath.includes('/eia/'),
      includesApi: currentPath.includes('/api/')
    });
    
    // Logique plus spécifique pour déterminer le contexte
    if (currentPath.includes('/eia/')) {
      // Si l'URL contient '/eia/', c'est le contexte évaluation
      context = 'evaluation';
    } else if (currentPath.includes('api-variations')) {
      // Si l'URL contient 'api-variations', c'est toujours le contexte déclinaison
      context = 'declination';
    } else if (currentPath.includes('final-campaign') || currentPath.includes('halfway-campaign')) {
      // Pour les campagnes (final-campaign ou halfway-campaign), 
      // le contexte est toujours "evaluation"
      context = 'evaluation';
    } else if (currentPath.includes('/api/')) {
      // Pour les autres cas avec /api/, déterminer selon le mode dans l'URL
      if (currentPath.includes('/evaluate') || currentPath.includes('/simulate')) {
        context = 'evaluation';
      } else {
        context = 'declination';
      }
    }
    
    console.log('🎯 Final Context (SIR):', context);
    
    modalRef.componentInstance.mode = 'view';
    modalRef.componentInstance.objective = objective;
    modalRef.componentInstance.employee = objective.employee;
    modalRef.componentInstance.isSirView = true;
    modalRef.componentInstance.context = context;
    
    // S'assurer que l'état des accordéons est mis à jour après que toutes les propriétés soient définies
    setTimeout(() => {
      modalRef.componentInstance.setInitialAccordionState();
    }, 0);
    
    // Appliquer les classes CSS spécifiques à la vue SIR
    setTimeout(() => {
      const modalDialog = document.querySelector('.modal-dialog');
      const modalContent = document.querySelector('.modal-content');
      const modalBody = document.querySelector('.modal-body');
      if (modalDialog) modalDialog.classList.add('sir-view');
      if (modalContent) modalContent.classList.add('sir-view');
      if (modalBody) modalBody.classList.add('sir-view');
    }, 0);
    
    // Gérer le résultat du modal pour rafraîchir la liste
    modalRef.result.then((result: any) => {
      if (result) {
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  onViewJournal(row: any): void {
    this.loadingJournalCode = row.objectiveCode;
    this.journalEntries = [];
    this.showJournalModal = false;
    this.selectedObjective = row;
    this.reportingUseCases.getObjectiveJournal(row.objectiveCode).subscribe({
      next: (entries) => {
        this.journalEntries = entries;
        this.showJournalModal = true;
      },
      error: () => {
        this.journalEntries = [];
        this.showJournalModal = true;
      },
      complete: () => {
        this.loadingJournalCode = null;
      }
    });
  }

  onCloseJournalModal() {
    this.showJournalModal = false;
    this.journalEntries = [];
  }

  createObjectif(objective?: Objectif): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    modalRef.componentInstance.mode = 'create';
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    
    // Gérer le résultat du modal
    modalRef.result.then((result: any) => {
      if (result) {
        // Rafraîchir le tableau
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  createNewObjective(): void {
    this.createObjectif();
  }

  private initActionButtons() {
    // En mode view, ne pas afficher d'actions
    if (this.currentMode === 'view') {
      return [];
    }

    const baseButtons = [
      {
        label: 'Rafraichir',
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
        disabled: this.objectives.length === 0,
      }
    ];

    // Ajouter les actions en masse selon le statut et le rôle
    let bulkActions = [];
    // Vérifier si le status est 'reviewed' (anglais) ou 'revu' (français)
    if (this.currentStatus === 'reviewed' || this.currentStatus === 'revu') {
      bulkActions = this.actionResolver.getObjectiveBulkActions(this.objectives, this);
    }
    
    // Pour la vue SIR, on n'affiche que les boutons de base
    const isSirView = window.location.pathname.includes('/api-variations/sir-objectives');
    if (isSirView) {
      return baseButtons;
    }
    
    return [...baseButtons, ...bulkActions];
  }

  private updateActionButtons(): void {
    this.actionButtons = this.initActionButtons();
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'new-objective':
        this.createNewObjective();
        break;
      case 'create-objective':
        this.createNewObjective();
        break;
      case 'refresh':
        this.loadObjectivesByTab();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.objectives, this.columns, 'Liste des objectifs');
        break;
      case 'download-fiche':
        if (this.objectives.length > 0) {
          this.togglePdfGenerator();
        }
        break;
      case 'export':
        break;
    }
  }

  onEditObjective(objective: any): void {
    // Appel de l'API pour récupérer les détails à jour avant d'ouvrir la modale
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: true,
          scrollable: true,
        });
        const isFix = response['data'].status === Status.INITIALISE;
        modalRef.componentInstance.mode = isFix ? 'fix' : 'edit';
        modalRef.componentInstance.actionTitle = isFix ? "Fixer l'objectif" : "Modification de l'objectif";
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        
        // Gérer le résultat du modal
        modalRef.result.then((result: any) => {
          if (result) {
            // Rafraîchir le tableau (le message de succès est déjà affiché par le modal)
            this.loadObjectivesByTab();
          }
        }).catch(() => {
          // Modal fermé sans action
        });
      }
    });
  }

  onEvaluateObjective(objective: any): void {
    // Déterminer le contexte d'évaluation basé sur l'URL actuelle
    const currentPath = window.location.pathname;
    let evaluationContext: 'submitted' | 'normal' | 'simulated' = 'normal';
    
    if (currentPath.includes('/auto-evaluation')) {
      evaluationContext = 'submitted';
    } else if (currentPath.includes('/simulate')) {
      evaluationContext = 'simulated';
    }
    
    // Appel de l'API pour récupérer les détails à jour avant d'ouvrir la modale
    this.apiVariations.findOneForEvaluation(objective.objectiveCode, evaluationContext).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: true,
          scrollable: true,
        });
        modalRef.componentInstance.mode = this.isSimulationMode ? 'simulate' : 'evaluate';
        modalRef.componentInstance.actionTitle = `${this.isSimulationMode ? 'Simulation' : 'Évaluation'} de l'objectif - ${response['data'].objectiveCode}`;
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        
        // Écouter l'événement de rafraîchissement
        modalRef.componentInstance.refreshList.subscribe(() => {
          this.loadObjectivesByTab();
        });
        
        // Gérer le résultat du modal
        modalRef.result.then((result: any) => {
          if (result) {
            // Rafraîchir le tableau (le message de succès est déjà affiché par le modal)
            this.loadObjectivesByTab();
          }
        }).catch(() => {
          // Modal fermé sans action
        });
      }
    });
  }

  onAddComment(objective: any): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    modalRef.componentInstance.mode = 'comment';
    modalRef.componentInstance.objective = objective;
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    
    // Gérer le résultat du modal
    modalRef.result.then((result: any) => {
      if (result) {
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  onAcceptObjective(objective: any): void {
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: false,
          scrollable: true,
        });
        
        // Déterminer le contexte selon l'URL
        const context = this.detectContext();
        
        modalRef.componentInstance.mode = 'accept';
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        modalRef.componentInstance.context = context;
        
        modalRef.result.then((result: any) => {
          if (result) {
            this.loadObjectivesByTab();
          }
        }).catch(() => {});
      }
    });
  }

  onValidateObjective(objective: any): void {
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: false,
          scrollable: true,
        });
        modalRef.componentInstance.mode = 'validate';
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        
        modalRef.result.then((result: any) => {
          if (result) {
            this.loadObjectivesByTab();
          }
        }).catch(() => {});
      }
    });
  }

  onApproveObjective(objective: any): void {
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: false,
          scrollable: true,
        });
        modalRef.componentInstance.mode = 'approve';
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        
        modalRef.result.then((result: any) => {
          if (result) {
            this.loadObjectivesByTab();
          }
        }).catch(() => {});
      }
    });
  }


  // Ajout : Validation de la revue (N+1) - objectif individuel
  onValidateReviewObjective(objective: any): void {
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: false,
          scrollable: true,
        });
        modalRef.componentInstance.mode = 'validateReview';
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        modalRef.componentInstance.actionTitle = 'Valider la revue de l\'objectif';
        
        modalRef.result.then((result: any) => {
          if (result) {
            this.loadObjectivesByTab();
          }
        }).catch(() => {});
      }
    });
  }

  // Ajout : Validation de la revue en masse (N+1)
  onValidateReviewObjectives(): void {
    if (this.context?.onValidateReviewObjectives) {
      this.context.onValidateReviewObjectives();
    }
  }

  // Ajout : Fixer tous les objectifs (N+1)
  onFixAllObjectives(canClose: boolean = false): void {
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    modalRef.componentInstance.mode = 'fixAll';
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    modalRef.componentInstance.canClose = canClose;
    
    modalRef.result.then((result: any) => {
      if (result) {
        // Rafraîchir le tableau (le message de succès est déjà affiché par le modal)
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

  // Méthodes de confirmation pour les actions individuelles
  onConfirmValidate(): void {
    if (this.selectedObjectiveForAction) {
      const payload = {
        apiNumber: this.selectedObjectiveForAction.objectiveCode,
        employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
        year: this.selectedObjectiveForAction.year
      };
      
      this.apiVariations.validateObjective(this.selectedObjectiveForAction.objectiveCode, payload).subscribe({
        next: () => {
          this.notificationService.success('Objectif validé avec succès');
          this.loadObjectivesByTab();
        },
        error: (error: any) => {
          console.error('Erreur lors de la validation:', error);
        }
      });
    }
    this.selectedObjectiveForAction = null;
  }

  onConfirmValidateReview(): void {
    if (this.selectedObjectiveForAction) {
      const payload = {
        apiNumber: this.selectedObjectiveForAction.objectiveCode,
        employeeId: this.employee?.employeeId || this.connectedAgent?.matricule,
        year: this.selectedObjectiveForAction.year,
        reviewedComment: this.selectedObjectiveForAction.comment || ''
      };
      
      this.apiVariations.reviewObjective(this.selectedObjectiveForAction.objectiveCode, payload).subscribe({
        next: () => {
          this.notificationService.success('Revue de l\'objectif validée avec succès');
          this.loadObjectivesByTab();
        },
        error: (error: any) => {
          console.error('Erreur lors de la validation de la revue:', error);
        }
      });
    }
    this.selectedObjectiveForAction = null;
  }



  // Ajout : Approbation en masse avec commentaire (N+2)
  onApproveAllObjectivesWithComment(canClose: boolean = false): void {
    if (this.context?.onApproveAllObjectivesWithComment) {
      this.context.onApproveAllObjectivesWithComment(canClose);
    }
  }

  onValidateAllObjectivesWithComment(canClose: boolean = false): void {
    if (this.context?.onValidateAllObjectivesWithComment) {
      this.context.onValidateAllObjectivesWithComment(canClose);
    }
  }

  get bulkActionButtons() {
    return this.actionButtons?.filter(btn => btn.action && !['create-objective', 'refresh', 'export-xls'].includes(btn.action)) || [];
  }

  get mainActionButtons() {
    const path = window.location.pathname;
    const isN1 = path.includes('/employee/n1');
    const isApiTab = this.tab === 'api';
    const isInitialized = this.employee?.status === Status.INITIALISE;
    const isFixed = this.employee?.status === Status.FIXE;
    const isCampaignApiDetails = path.includes('/final-campaign/api/employee/') || path.includes('/halfway-campaign/api/employee/');
    const buttons = [
      {
        label: 'Ajouter un objectif',
        icon: 'pi pi-plus',
        styleClass: 'btn btn-success text-white',
        action: 'create-objective',
        show: isN1 && isApiTab && (isInitialized || isFixed) && !isCampaignApiDetails,
      },
      {
        label: 'Rafraîchir',
        icon: 'pi pi-refresh',
        styleClass: 'btn btn-custom-dark text-white',
        action: 'refresh',
        show: true,
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'btn btn-success text-white',
        action: 'export-xls',
        show: true,
      }
    ];
    return buttons.filter(btn => btn.show);
  }

  openConfirmValidate() {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Confirmation de validation';
    modalRef.componentInstance.message = 'Êtes-vous sûr de vouloir valider cet objectif ?';
    modalRef.componentInstance.confirmText = 'Oui, valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check';
    modalRef.result.then(() => {
      this.onConfirmValidate();
    }).catch(() => {});
  }

  openConfirmValidateReview() {
    const modalRef = this.modalService.open(ModalConfirmComponent, {
      backdrop: 'static',
      centered: true,
    });
    modalRef.componentInstance.title = 'Confirmation de validation de revue';
    modalRef.componentInstance.message = 'Êtes-vous sûr de vouloir valider la revue de cet objectif ?';
    modalRef.componentInstance.confirmText = 'Oui, valider';
    modalRef.componentInstance.cancelText = 'Annuler';
    modalRef.componentInstance.icon = 'pi pi-check';
    modalRef.result.then(() => {
      this.onConfirmValidateReview();
    }).catch(() => {});
  }

  openConfirmValidateReviewBulk() {
    this.onValidateReviewObjectives();
  }

  onDefineAchievements(objective: any) {
    console.log('Définir les réalisations pour l\'objectif:', objective);
    // Déterminer le trimestre actuel basé sur l'URL
    const currentPath = window.location.pathname;
    let quarter = 'q1'; // Par défaut
    
    if (currentPath.includes('/monitoring-achievements/q1')) {
      quarter = 'q1';
    } else if (currentPath.includes('/monitoring-achievements/q2')) {
      quarter = 'q2';
    } else if (currentPath.includes('/monitoring-achievements/q3')) {
      quarter = 'q3';
    } else if (currentPath.includes('/monitoring-achievements/q4')) {
      quarter = 'q4';
    }
    
    // Charger les détails complets de l'objectif via l'API
    this.loadingObjectiveCode = objective.objectiveCode;
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response: any) => {
        this.loadingObjectiveCode = null;
        if (response && response.data) {
          // Ouvrir le modal de définition des réalisations
          const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
            size: 'xl',
            backdrop: 'static',
            keyboard: false
          });
          
          modalRef.componentInstance.mode = 'define-achievements';
          modalRef.componentInstance.objective = response.data; // Utiliser response.data
          modalRef.componentInstance.employee = response.data.employee;
          modalRef.componentInstance.quarter = quarter;
          
          // Gérer le résultat du modal
          modalRef.result.then((result: any) => {
            if (result) {
              this.loadObjectivesByTab();
            }
          }).catch(() => {
            // Modal fermé sans action
          });
        } else {
          this.notificationService.error('Erreur lors du chargement de l\'objectif');
        }
      },
      error: (error: any) => {
        this.loadingObjectiveCode = null;
        this.notificationService.error('Erreur lors du chargement de l\'objectif');
        console.error('Error loading objective:', error);
      }
    });
  }

  // Méthode pour ouvrir le modal d'acceptation
  openAcceptModal(evaluationData: any): void {
    // Ouvrir le modal objective-detail-modal en mode acceptation
    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });
    
    // Déterminer le contexte selon l'URL
    const currentPath = window.location.pathname;
    let context: 'evaluation' | 'declination' = 'declination'; // Par défaut déclinaison
    
    console.log('🔍 Context Detection Debug (Accept):', {
      currentPath,
      includesFinalCampaign: currentPath.includes('final-campaign'),
      includesHalfwayCampaign: currentPath.includes('halfway-campaign'),
      includesApiVariations: currentPath.includes('api-variations'),
      includesEia: currentPath.includes('/eia/'),
      includesApi: currentPath.includes('/api/')
    });
    
    // Logique plus spécifique pour déterminer le contexte
    if (currentPath.includes('/eia/')) {
      // Si l'URL contient '/eia/', c'est le contexte évaluation
      context = 'evaluation';
    } else if (currentPath.includes('api-variations')) {
      // Si l'URL contient 'api-variations', c'est toujours le contexte déclinaison
      context = 'declination';
    } else if (currentPath.includes('final-campaign') || currentPath.includes('halfway-campaign')) {
      // Pour les campagnes (final-campaign ou halfway-campaign), 
      // le contexte est toujours "evaluation"
      context = 'evaluation';
    } else if (currentPath.includes('/api/')) {
      // Pour les autres cas avec /api/, déterminer selon le mode dans l'URL
      if (currentPath.includes('/evaluate') || currentPath.includes('/simulate')) {
        context = 'evaluation';
      } else {
        context = 'declination';
      }
    }
    
    console.log('🎯 Final Context (Accept):', context);
    
    modalRef.componentInstance.mode = 'accept';
    modalRef.componentInstance.objective = evaluationData;
    modalRef.componentInstance.isSirView = false;
    modalRef.componentInstance.context = context;
    
    // Écouter l'événement de rafraîchissement
    modalRef.componentInstance.refreshList.subscribe(() => {
      this.loadObjectivesByTab();
    });
    
    // Gérer le résultat du modal
    modalRef.result.then((result: any) => {
      if (result) {
        this.loadObjectivesByTab();
      }
    }).catch(() => {
      // Modal fermé sans action
    });
  }

}
