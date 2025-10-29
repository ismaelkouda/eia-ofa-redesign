import { Component, Input, OnInit, Injector, OnChanges, SimpleChanges, Output, EventEmitter, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { REPORTING_REPOSITORY, REPORTING_BASE_URL } from '@core/tokens/reporting-base-url.token';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from 'src/environments/environment';
import { ComponentCacheService } from '@shared/services/component-cache.service';
import { ExportObjectivesModalComponent } from '@shared/component/export-objectives-modal/export-objectives-modal.component';
import { ObjectivesPdfExportService } from '@shared/services/objectives-pdf-export.service';
import { TableRefreshService } from '@core/services/table-refresh.service';
import { Subscription } from 'rxjs';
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
    CommonModule,
    ActionButtonsComponent,
    SearchComponent,
    TableComponent,
    TranslateModule,
    DialogModule,
    ModalConfirmComponent,
    ObjectiveJournalModalComponent,
    ExportObjectivesModalComponent
  ],
  providers: [
    ApiVariationsUseCases,
    FinalCampaignUseCases,
    HalfwayCampaignUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
    { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
    { provide: REPORTING_BASE_URL, useValue: (window as any).env?.BASE_URL_REPORTING || environment.apiBaseUrl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    ObjectivesPdfExportService
  ],
  templateUrl: './objectives-table.component.html',
  styleUrl: './objectives-table.component.scss',
})
export class ObjectivesTableComponent implements OnInit, OnChanges, OnDestroy {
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

  // User connecté pour récupérer l'apiEvalNumber quand employee n'est pas fourni
  connectedUser: any = null;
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
  isCreatingObjective = false; // Flag pour empêcher les clics multiples

  // Propriétés pour les résultats
  result: any = null;
  globalResult: any = null;

  // Propriétés pour le modal de récupération des données
  showRecoverDataModal = false;
  showRecoverEvaluationModal = false;
  isLoadingRecoverData = false;
  recoverDataType: 'evaluation' | 'competences' | 'career' | 'autres-formations' = 'evaluation';

  // Propriétés pour le rafraîchissement
  private refreshSubscription: Subscription = new Subscription();

  // Méthodes pour les résultats
  hasResult(): boolean {
    return this.result && (this.result.note !== undefined || this.result.appreciation !== undefined || this.result.average !== undefined);
  }

  hasGlobalResult(): boolean {
    return this.globalResult && (this.globalResult.note !== undefined || this.globalResult.appreciation !== undefined || this.globalResult.average !== undefined);
  }

  openRecoverEvaluationModal(): void {
    this.showRecoverEvaluationModal = true;
    this.cdr.detectChanges();
    console.log("showRecoverEvaluationModal", this.showRecoverEvaluationModal);
  }

  // Méthode pour récupérer l'ensemble des données d'évaluation (SAVOIR, SAVOIR FAIRE, SAVOIR ETRE)
  recoverEvaluationData(typeSheet: 'submitted' | 'simulated'): void {

    this.isLoadingRecoverData = true;

    const apiNumber = this.selectedApiRow?.apiEvalNumber;

    if (!apiNumber) {
      this.notificationService.error('Impossible de récupérer les données: apiNumber manquant');
      this.isLoadingRecoverData = false;
      return;
    }

    // Utiliser l'API getApiEvaluationNotes pour récupérer toutes les données d'évaluation
    this.apiVariations.getApiEvaluationNotes(apiNumber, typeSheet).subscribe({
      next: (response: any) => {
        // Vérifier si la réponse est valide (succès même si data est null)
        if (response && response.error === false && response.statusCode === 200) {
          if (response.data) {
            // Mettre à jour l'ensemble de l'évaluation avec les données récupérées
            // const recoveredData = this.mapEvaluationApiResponse(response.data);

            // // Mettre à jour toutes les catégories SAVOIR, SAVOIR FAIRE, SAVOIR ETRE
            // if (recoveredData?.categories) {
            //   recoveredData.categories.forEach((recoveredCategory: any) => {
            //     const categoryIndex = this.evaluation?.categories?.findIndex((cat: any) =>
            //       cat.title === recoveredCategory.title
            //     );

            //     if (categoryIndex !== undefined && categoryIndex >= 0) {
            //       // Mettre à jour la catégorie correspondante
            //       this.evaluation.categories[categoryIndex] = recoveredCategory;
            //     }
            //   });

            //   const sourceName = typeSheet === 'submitted' ? 'auto-évaluation' : 'simulation';
            //   this.notificationService.success(`Données d'évaluation récupérées depuis la ${sourceName} avec succès`);

            //   // Rafraîchir la vue après mise à jour des données
            //   this.cdr.detectChanges();
            // } else {
            //   this.notificationService.warning('Aucune donnée d\'évaluation trouvée dans la réponse');
            // }
          } else {
            // data est null mais l'API a réussi - pas de données à récupérer
            this.notificationService.success('Action effectuée avec succès');

            // Rafraîchir les données d'évaluation après la récupération
            // this.refreshEvaluationData();
          }
        } else {
          // Erreur de l'API
          this.notificationService.error('Erreur: réponse invalide de l\'API');
        }

        this.isLoadingRecoverData = false;

        this.closeRecoverEvaluationModal();
      },
      error: (error: any) => {
        console.error('Erreur lors de la récupération des données d\'évaluation depuis', typeSheet, ':', error);
        this.notificationService.error(`Erreur lors de la récupération des données d'évaluation depuis ${typeSheet}`);
        this.isLoadingRecoverData = false;

        this.closeRecoverEvaluationModal();
      }
    });
  }

  closeRecoverEvaluationModal(): void {
    this.showRecoverEvaluationModal = false;
  }

  formatNumber(value: string | number): string {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'string') {
      const num = parseFloat(value);
      return isNaN(num) ? '—' : num.toFixed(2);
    }
    return value.toFixed(2);
  }

  formatPercentage(value: string | number): string {
    if (value === null || value === undefined) return '—';
    if (typeof value === 'string') {
      const num = parseFloat(value);
      return isNaN(num) ? '—' : `${num.toFixed(1)}%`;
    }
    return `${value.toFixed(1)}%`;
  }

  getAppreciationClass(appreciation: string): string {
    if (!appreciation) return 'badge-secondary';

    switch (appreciation.toLowerCase()) {
      case 'exceptionnelle':
        return 'badge-success';
      case 'significative':
        return 'badge-info';
      case 'normale':
      case 'normale / conforme':
        return 'badge-primary';
      case 'insuffisante':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  connectedAgent: any = null;

  isExportingPdf = false;
  showExportModal = false;
  pdfProgress = 0;
  pdfProgressMessage = '';
  pdfCurrentStep = 0;
  pdfTotalSteps = 0;

  selectedObjectiveForAction: any = null;

  isBulkAcceptLoading = false;
  isBulkApproveLoading = false;
  isBulkValidateReviewLoading = false;

  baseUrlReporting = (window as any).env?.BASE_URL_REPORTING || '';

  // Variables pour la prévention des appels multiples
  private isDataLoading = false;
  private lastLoadedTab: string | null = null;
  private lastLoadedCategory: any = null;
  public routeMode: string | null = null;
  public selectedApiRow: any = null;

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
    private cacheService: ComponentCacheService,
    private objectivesPdfExportService: ObjectivesPdfExportService,
    private tableRefreshService: TableRefreshService,
    private cdr: ChangeDetectorRef,
  ) {
  }

  async ngOnInit(): Promise<void> {
    // Détecter le mode depuis l'URL si isSimulationMode n'est pas défini
    if (this.isSimulationMode === false) {
      this.routeMode = this.activatedRoute.snapshot.paramMap.get('mode');
      this.isSimulationMode = this.routeMode === 'simulate';
    }

    this.selectedApiRow = JSON.parse(localStorage.getItem('employee') || '{}');
    console.log('Selected API Row:', this.selectedApiRow);
    // if (selectedApiRow) {
    //   try {
    //     const rowData = JSON.parse(selectedApiRow);
    //     this.selectedAgent = {
    //       employeeId: rowData.employeeId || rowData.matricule || '',
    //       firstName: rowData.firstName || rowData.first_name || '',
    //       lastName: rowData.lastName || rowData.last_name || '',
    //       position: rowData.position || rowData.positionString || rowData.poste || '',
    //       email: rowData.email || '',
    //       apiNumber: rowData.apiNumber || rowData.campaign?.apiNumber || rowData.agent?.apiNumber || ''
    //     };
    //   } catch (error) {
    //     console.warn('Error parsing selectedApiRow:', error);
    //   }
    // }

    await this.loadConnectedAgent();
    // Charger le user connecté pour récupérer l'apiEvalNumber si nécessaire
    await this.loadConnectedUser();
    this.columns = this.initColumns();
    this.initGlobalFilterFields();
    // this.actionButtons = this.initActionButtons(); // Remplacé par mainActionButtons
    this.initContext();
    this.loadCategories();

    // S'abonner au service de rafraîchissement
    this.refreshSubscription.add(
      this.tableRefreshService.refresh$.subscribe(() => {
        this.loadObjectivesByTab();
      })
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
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
      // this.actionButtons = this.initActionButtons(); // Remplacé par mainActionButtons
    }
  }

  public canRecoverEvaluation(row: any): boolean {
    if (!row) return false;

    const allowedStatuses = ['initialized', 'submitted', 'completed'];

    return (
      allowedStatuses.includes(row.status) &&
      (row.isSimulated || row.isSubmitted)
    );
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
    if (this.contextType) {
      return this.contextType;
    }

    const currentPath = window.location.pathname;
    let context: 'evaluation' | 'declination' = 'declination'; // Par défaut déclinaison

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

  private async loadConnectedUser(): Promise<void> {
    try {
      this.connectedUser = await this.storageService.getData('user');
    } catch (error) {
      console.error('[ObjectivesTableComponent] Error loading connected user:', error);
    }
  }

  private initColumns(): ColumnDefinition[] {
    const isSirView = window.location.pathname.includes('/api-variations/sir-objectives');
    const isMonitoringAchievements = window.location.pathname.includes('/monitoring-achievements/');
    const isStructureTab = this.tab === 'structure';
    const isEvaluationMode = this.contextType === 'evaluation';
    const isApiTab = this.tab === 'api';
    const isAutoEvaluation = window.location.pathname.includes('/api/auto-evaluation');
    const baseColumns = [
      { field: 'objectiveCode', header: 'Réference', centerAlign: true, width: '100' },
      {
        field: 'description',
        width: '200',
        header: 'Description objectif',
        hasTooltip: true,
        maxLength: 50,
        tooltipPosition: 'top' as const
      },
      { field: 'target', header: 'Cibles', width: '120' },
      { field: 'deadline', header: 'Délais', width: '100' },
      {
        field: 'indicator',
        header: 'Indicateurs de mesure',
        width: '250',
        hasTooltip: true,
        maxLength: 35,
        tooltipPosition: 'top' as const
      },
    ];

    // Pour la vue SIR, ne pas inclure la colonne statut
    if (isSirView) {
      return baseColumns;
    }

    // Pour l'onglet "structure" (Objectifs entité), ne pas inclure les colonnes Étape, OKR Défini et Statut
    // Cette condition doit être vérifiée AVANT monitoring-achievements
    if (isStructureTab) {

      return baseColumns;
    }

    // Pour monitoring-achievements, ajouter les colonnes Étape et OKR Défini
    if (isMonitoringAchievements) {
      const columns: ColumnDefinition[] = [
        ...baseColumns,
        { field: 'step', header: 'Étape', centerAlign: true, width: '100' },
        { field: 'hasOKRDisplay', header: 'OKR Défini', isBadge: true, centerAlign: true, width: '100' },
      ];

      // Ajouter les colonnes Note et Appréciation avant le statut si en mode évaluation et onglet API
      if (isEvaluationMode && (isApiTab || isAutoEvaluation)) {
        columns.push(
          {
            field: 'note.value',
            header: 'Note',
            centerAlign: true,
            width: '80',
            hasTooltip: true,
            maxLength: 10,
            tooltipPosition: 'top' as const
          },
          {
            field: 'note.name',
            header: 'Appréciation',
            centerAlign: true,
            width: '150',
            hasTooltip: true,
            maxLength: 25,
            tooltipPosition: 'top' as const
          }
        );
      }

      // Ajouter la colonne statut à la fin
      columns.push({ field: 'status', header: 'Statut', isBadge: true, centerAlign: true, width: '100' });

      return columns;
    }

    // Pour les autres vues, inclure la colonne statut
    const columns: ColumnDefinition[] = [
      ...baseColumns,
    ];

    // Ajouter les colonnes Note et Appréciation avant le statut si en mode évaluation et onglet API
    if (isEvaluationMode && (isApiTab || isAutoEvaluation)) {
      columns.push(
        {
          field: 'note.value',
          header: 'Note',
          centerAlign: true,
          width: '80',
          hasTooltip: true,
          maxLength: 10,
          tooltipPosition: 'top' as const
        },
        {
          field: 'note.name',
          header: 'Appréciation',
          centerAlign: true,
          width: '150',
          hasTooltip: true,
          maxLength: 25,
          tooltipPosition: 'top' as const
        }
      );
    }

    // Ajouter la colonne statut à la fin
    columns.push({ field: 'status', header: 'Statut', isBadge: true, centerAlign: true, width: '120' });

    return columns;
  }

  private initGlobalFilterFields(): void {
    const isSirView = window.location.pathname.includes('/api-variations/sir-objectives');
    const isMonitoringAchievements = window.location.pathname.includes('/monitoring-achievements/');
    const isStructureTab = this.tab === 'structure';
    const isEvaluationMode = this.contextType === 'evaluation';
    const isApiTab = this.tab === 'api';
    const isAutoEvaluation = window.location.pathname.includes('/api/auto-evaluation');

    if (isSirView) {
      // Pour la vue SIR, ne pas inclure le champ 'status' dans les filtres
      this.globalFilterFields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at'];
    } else if (isMonitoringAchievements) {
      // Pour monitoring-achievements, inclure les champs 'step' et 'hasOKR'
      let fields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'step', 'hasOKRDisplay', 'created_at', 'updated_at', 'status'];

      // Ajouter les champs note.value et note.name si en mode évaluation et onglet API
      if (isEvaluationMode && (isApiTab || isAutoEvaluation)) {
        fields.push('note.value', 'note.name');
      }

      this.globalFilterFields = fields;
    } else if (isStructureTab) {
      // Pour l'onglet "structure" (Objectifs entité), ne pas inclure les champs 'step' et 'hasOKR'
      let fields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at', 'status'];

      // Ajouter les champs note.value et note.name si en mode évaluation et onglet API
      if (isEvaluationMode && (isApiTab || isAutoEvaluation)) {
        fields.push('note.value', 'note.name');
      }

      this.globalFilterFields = fields;
    } else {
      // Pour les autres vues, inclure tous les champs
      let fields = ['objectiveCode', 'description', 'deadline', 'target', 'indicator', 'created_at', 'updated_at', 'status'];

      // Ajouter les champs note.value et note.name uniquement dans l'onglet MON API ou en auto-évaluation
      if (isEvaluationMode && (isApiTab || isAutoEvaluation)) {
        fields.push('note.value', 'note.name');
      }

      this.globalFilterFields = fields;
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

      // Extraire les résultats si disponibles
      this.result = stats.result || null;
      this.globalResult = stats.globalResult || null;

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
      this.initContext(); // Réinitialiser le contexte après le chargement des données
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
        const apiEvalNumber = this.employee?.apiEvalNumber || this.employee?.apiNumber || this.connectedUser?.apiEvalNumber || this.connectedUser?.apiNumber;
        this.finalCampaignUseCases.getMyObjectives(strategicAxisUniqId, employeeCode, evaluationType, apiEvalNumber).subscribe({
          next: handleApiResponse,
          error: handleApiError
        });
      } else if (isHalfwayCampaign) {
        // En mode halfway-campaign, utiliser HalfwayCampaignUseCases
        const apiEvalNumber = this.employee?.apiEvalNumber || this.employee?.apiNumber || this.connectedUser?.apiEvalNumber || this.connectedUser?.apiNumber;
        this.halfwayCampaignUseCases.getMyObjectives(strategicAxisUniqId, employeeCode, evaluationType, apiEvalNumber).subscribe({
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
    } else if (this.tab === 'sir') {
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
    // Vérifier d'abord si c'est un objectif SIR basé sur les données de la liste
    const isSirFromList = row.type === 'sir';

    // Déterminer le contexte selon l'URL
    const currentPath = window.location.pathname;
    let context: 'evaluation' | 'declination' = 'declination'; // Par défaut déclinaison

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
      // Pour les campagnes API (final-campaign/api/ ou halfway-campaign/api/), 
      // le contexte est toujours "evaluation" car on est dans le contexte API
      context = 'evaluation';
    }

    // Choisir la bonne API selon le contexte
    let objectiveObservable;
    if (context === 'declination') {
      // En mode déclinaison, utiliser l'API goal-setting
      objectiveObservable = this.apiVariations.findOne(row.objectiveCode);
    } else {
      // En mode évaluation, utiliser l'API ipa-evaluations
      const isFinalCampaign = currentPath.includes('/final-campaign/');
      const isHalfwayCampaign = currentPath.includes('/halfway-campaign/');

      if (isFinalCampaign) {
        objectiveObservable = this.finalCampaignUseCases.findOneForEvaluation(row.objectiveCode, 'normal');
      } else if (isHalfwayCampaign) {
        objectiveObservable = this.halfwayCampaignUseCases.findOneForEvaluation(row.objectiveCode, 'normal');
      } else {
        objectiveObservable = this.apiVariations.findOneForEvaluation(row.objectiveCode, 'normal');
      }
    }

    // Charger les détails de l'objectif et ouvrir le modal
    objectiveObservable.subscribe({
      next: (response) => {
        // Utiliser le type de la liste pour déterminer le modal à ouvrir
        if (isSirFromList) {
          // Forcer le type SIR dans les données de l'API
          response['data'].type = 'sir';
          this.openSirObjectiveModal(response['data']);
        } else {
          this.openStandardObjectiveModal(response['data']);
        }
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
    // Appel de l'API pour récupérer les détails complets de l'objectif SIR
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {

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
          // Pour les campagnes API (final-campaign/api/ ou halfway-campaign/api/), 
          // le contexte est toujours "evaluation" car on est dans le contexte API
          context = 'evaluation';
        }

        modalRef.componentInstance.mode = 'view';
        modalRef.componentInstance.objective = response['data']; // Utiliser les données complètes de l'API
        modalRef.componentInstance.employee = response['data'].employee;
        modalRef.componentInstance.isSirView = true;
        modalRef.componentInstance.context = context; // Passer le contexte correct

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
      },
      error: (error) => {
        console.error('❌ Erreur API lors de la récupération des détails de l\'objectif SIR:', {
          objectiveCode: objective.objectiveCode,
          error: error,
          errorMessage: error?.message,
          errorStatus: error?.status
        });
        this.notificationService.error('Erreur lors du chargement des détails de l\'objectif');
      }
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
    // Empêcher les clics multiples
    if (this.isCreatingObjective) {
      console.log('⚠️ Création d\'objectif déjà en cours, clic ignoré');
      return;
    }

    this.isCreatingObjective = true;
    console.log('🚀 createObjectif appelé');
    console.log('📊 Données disponibles:', {
      selectedCategory: this.selectedCategory,
      employee: this.employee,
      strategicAxisUniqId: this.selectedCategory?.uniqId
    });

    // Vérifier si un modal est déjà ouvert
    const existingModals = document.querySelectorAll('.modal.show');
    if (existingModals.length > 0) {
      console.log('⚠️ Modal déjà ouvert, fermeture des modals existants');
      existingModals.forEach(modal => {
        const modalElement = modal as HTMLElement;
        modalElement.style.display = 'none';
        modalElement.classList.remove('show');
      });
    }

    const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
      backdrop: 'static',
      fullscreen: true,
      scrollable: true,
    });

    console.log('✅ Modal ouvert:', modalRef);

    modalRef.componentInstance.mode = 'create';
    modalRef.componentInstance.category = this.selectedCategory;
    modalRef.componentInstance.employee = this.employee;
    modalRef.componentInstance.strategicAxisUniqId = this.selectedCategory?.uniqId || '';

    // Gérer le résultat du modal
    modalRef.result.then((result: any) => {
      console.log('📝 Modal fermé avec résultat:', result);
      this.isCreatingObjective = false; // Réinitialiser le flag
      if (result) {
        // Rafraîchir le tableau
        this.loadObjectivesByTab();
      }
    }).catch((error) => {
      console.log('❌ Modal fermé avec erreur:', error);
      this.isCreatingObjective = false; // Réinitialiser le flag
      // Modal fermé sans action
    });
  }

  createNewObjective(): void {
    this.createObjectif();
  }

  // Ancienne méthode initActionButtons() supprimée - remplacée par mainActionButtons

  private updateActionButtons(): void {
    // this.actionButtons = this.initActionButtons(); // Remplacé par mainActionButtons
  }

  onActionTriggered(action: string) {
    console.log('🎯 Action déclenchée:', action);
    switch (action) {
      case 'new-objective':
        console.log('📝 Création d\'objectif via new-objective');
        this.createNewObjective();
        break;
      case 'create-objective':
        console.log('📝 Création d\'objectif via create-objective');
        this.createNewObjective();
        break;
      case 'refresh':
        this.loadObjectivesByTab();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.objectives, this.columns, 'Liste des objectifs');
        break;
      case 'export-pdf':
        if (this.objectives.length > 0) {
          this.showExportModal = true;
        } else {
        }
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
        modalRef.componentInstance.strategicAxisUniqId = this.selectedCategory?.uniqId || '';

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

  onFixObjective(objective: any): void {
    // Appel de l'API pour récupérer les détails à jour avant d'ouvrir la modale
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: true,
          scrollable: true,
        });
        // Toujours forcer le mode 'fix' pour cette méthode
        modalRef.componentInstance.mode = 'fix';
        modalRef.componentInstance.actionTitle = "Fixer l'objectif";
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        modalRef.componentInstance.strategicAxisUniqId = this.selectedCategory?.uniqId || '';
        modalRef.componentInstance.context = 'declination'; // Contexte déclinaison pour API-variations

        // Gérer le résultat du modal
        modalRef.result.then((result: any) => {
          if (result) {
            // Rafraîchir le tableau (le message de succès est déjà affiché par le modal)
            this.loadObjectivesByTab();
          }
        }).catch(() => {
          // Modal fermé sans action
        });
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des détails de l\'objectif:', error);
        this.notificationService.error('Erreur lors du chargement des détails de l\'objectif');
      }
    });
  }

  onReviewObjective(objective: any): void {
    // Appel de l'API pour récupérer les détails à jour avant d'ouvrir la modale
    this.apiVariations.findOne(objective.objectiveCode).subscribe({
      next: (response) => {
        const modalRef = this.modalService.open(ObjectiveDetailModalComponent, {
          backdrop: 'static',
          fullscreen: true,
          scrollable: true,
        });
        // Mode 'validateReview' pour utiliser l'API de revue spécifique
        modalRef.componentInstance.mode = 'validateReview';
        modalRef.componentInstance.actionTitle = "Faire la revue";
        modalRef.componentInstance.objective = response['data'];
        modalRef.componentInstance.category = this.selectedCategory;
        modalRef.componentInstance.employee = response['data'].employee;
        modalRef.componentInstance.strategicAxisUniqId = this.selectedCategory?.uniqId || '';
        modalRef.componentInstance.context = 'declination'; // Contexte déclinaison pour API-variations

        // Gérer le résultat du modal
        modalRef.result.then((result: any) => {
          if (result) {
            // Rafraîchir le tableau (le message de succès est déjà affiché par le modal)
            this.loadObjectivesByTab();
          }
        }).catch(() => {
          // Modal fermé sans action
        });
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des détails de l\'objectif:', error);
        this.notificationService.error('Erreur lors du chargement des détails de l\'objectif');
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
        // Déterminer le mode selon le contexte d'évaluation
        let modalMode: string;
        if (this.isSimulationMode) {
          modalMode = 'simulate';
        } else if (evaluationContext === 'submitted') {
          modalMode = 'submitted';
        } else {
          modalMode = 'evaluate';
        }
        modalRef.componentInstance.mode = modalMode;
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
          if (result && result.success) {
            this.loadObjectivesByTab();
          }
        }).catch(() => { });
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
          if (result && result.success) {
            this.loadObjectivesByTab();
          }
        }).catch(() => { });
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
          if (result && result.success) {
            this.loadObjectivesByTab();
          }
        }).catch(() => { });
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
          if (result && result.success) {
            this.loadObjectivesByTab();
          }
        }).catch(() => { });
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

  onExportConfirmed(selectedAxes: string[]): void {
    this.showExportModal = false;
    this.exportObjectivesPdf(selectedAxes);
  }

  async exportObjectivesPdf(selectedAxes: string[]): Promise<void> {
    this.isExportingPdf = true;
    this.pdfProgress = 0;
    this.pdfProgressMessage = 'Initialisation...';
    this.pdfCurrentStep = 0;
    this.pdfTotalSteps = 4;

    try {
      // Étape 1: Chargement des axes stratégiques
      this.pdfProgressMessage = 'Chargement des axes stratégiques...';
      this.pdfProgress = 20;
      this.pdfCurrentStep = 1;

      const strategicAxes = await this.loadStrategicAxes();
      const selectedAxesData = strategicAxes.filter(axis => selectedAxes.includes(axis.id));

      // Étape 2: Chargement des objectifs par axe
      this.pdfProgressMessage = 'Chargement des objectifs par axe...';
      this.pdfProgress = 40;
      this.pdfCurrentStep = 2;

      const objectivesByAxis = await this.filterObjectivesByAxes(selectedAxesData);

      // Étape 3: Préparation des données
      this.pdfProgressMessage = 'Préparation des données...';
      this.pdfProgress = 60;
      this.pdfCurrentStep = 3;

      const agentInfo = this.getAgentInfo();
      const pdfData = this.preparePdfData(objectivesByAxis, selectedAxesData, agentInfo);

      // Étape 4: Génération du PDF
      this.pdfProgressMessage = 'Génération du PDF...';
      this.pdfProgress = 80;
      this.pdfCurrentStep = 4;

      await this.generatePdf(pdfData);

      this.pdfProgress = 100;
      this.pdfProgressMessage = 'Export terminé !';

      this.notificationService.success('Fiche d\'objectifs exportée avec succès');

    } catch (error) {
      console.error('Erreur lors de l\'export PDF:', error);
      this.notificationService.error('Erreur lors de l\'export de la fiche d\'objectifs');
    } finally {
      setTimeout(() => {
        this.isExportingPdf = false;
        this.pdfProgress = 0;
        this.pdfProgressMessage = '';
      }, 1000);
    }
  }

  private async loadStrategicAxes(): Promise<any[]> {
    return new Promise((resolve, reject) => {
      this.apiVariations.getAllStrategicAxis().subscribe({
        next: (response) => {
          if (response.error === false && response.data) {
            resolve(response.data);
          } else {
            reject(new Error('Erreur lors du chargement des axes stratégiques'));
          }
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  private async filterObjectivesByAxes(selectedAxes: any[]): Promise<{ [key: string]: any[] }> {
    // Charger les objectifs pour chaque axe sélectionné
    const allObjectivesByAxis: { [key: string]: any[] } = {};
    for (const axis of selectedAxes) {
      try {

        const objectives = await this.loadObjectivesForAxis(axis);
        allObjectivesByAxis[axis.uniqId] = objectives;
      } catch (error) {
        console.error(`❌ Erreur lors du chargement des objectifs pour l'axe ${axis.name}:`, error);
        allObjectivesByAxis[axis.uniqId] = [];
      }
    }
    return allObjectivesByAxis;
  }

  private async loadObjectivesForAxis(axis: any): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const employeeCode =
        this.employee?.employeeId ||
        this.connectedAgent?.matricule || null;
      const strategicAxisUniqId = axis.uniqId;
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

      // Utiliser le service approprié selon le contexte
      let serviceCall;
      if (this.contextType === 'evaluation') {
        const apiEvalNumber = this.employee?.apiEvalNumber || this.employee?.apiNumber || this.connectedUser?.apiEvalNumber || this.connectedUser?.apiNumber;
        serviceCall = this.finalCampaignUseCases.getMyObjectives(strategicAxisUniqId, employeeCode, evaluationType, apiEvalNumber);
      } else {
        serviceCall = this.apiVariations.getMyObjectives(strategicAxisUniqId, employeeCode);
      }

      serviceCall.subscribe({
        next: (response) => {
          if (response.error === false && response.data) {
            let data = [];

            // Cas 1: response.data est directement un tableau
            if (Array.isArray(response.data)) {
              data = response.data;
            }
            // Cas 2: response.data.data est un tableau (votre cas)
            else if (response.data.data && Array.isArray(response.data.data)) {
              data = response.data.data;
            }
            // Cas 3: response.data.objectives est un tableau
            else if (response.data.objectives && Array.isArray(response.data.objectives)) {
              data = response.data.objectives;
            }
            resolve(data);
          } else {
            console.warn(`⚠️ Aucune donnée pour l'axe ${axis.name}:`, response);
            resolve([]);
          }
        },
        error: (error) => {
          console.error(`❌ Erreur API pour l'axe ${axis.name}:`, error);
          resolve([]);
        }
      });
    });
  }

  private getAgentInfo(): any {
    // Extraire le nom et prénoms du fullName
    let nom = 'N/A';
    let prenoms = 'N/A';

    if (this.connectedAgent?.fullName) {
      const nameParts = this.connectedAgent.fullName.split(' ');
      if (nameParts.length >= 2) {
        nom = nameParts[0]; // Premier mot = nom
        prenoms = nameParts.slice(1).join(' '); // Reste = prénoms
      } else {
        nom = this.connectedAgent.fullName;
      }
    }

    const agentInfo = {
      nom: this.employee?.lastName || nom,
      prenoms: this.employee?.firstName || prenoms,
      matricule: this.employee?.employeeId || this.connectedAgent?.matricule || 'N/A',
      structure: this.employee?.orgEntity || this.connectedAgent?.orgEntity?.name || 'N/A',
      poste: this.employee?.position || this.connectedAgent?.poste?.name || 'N/A',
      categorie: this.employee?.category || 'N/A' // Pas de catégorie dans connectedAgent
    };
    return agentInfo;
  }

  private preparePdfData(objectivesByAxis: { [key: string]: any[] }, axes: any[], agentInfo: any): any {
    // Déterminer le nom de l'axe stratégique
    let strategicAxisName = 'Tous les axes';
    if (axes && axes.length === 1) {
      strategicAxisName = axes[0].name || 'Axe inconnu';
    } else if (axes && axes.length > 1) {
      strategicAxisName = axes.map(axis => axis.name).join(', ');
    }

    // Préparer les objectifs groupés par axe pour le PDF
    const objectivesByAxisForPdf: { [key: string]: any[] } = {};

    for (const axis of axes) {
      const axisObjectives = objectivesByAxis[axis.uniqId] || [];

      // Vérifier que axisObjectives est bien un tableau
      if (!Array.isArray(axisObjectives)) {
        console.warn(`Les objectifs pour l'axe ${axis.name} ne sont pas un tableau:`, axisObjectives);
        objectivesByAxisForPdf[axis.uniqId] = [];
        continue;
      }

      // Mapper les objectifs pour cet axe
      const mappedObjectives = axisObjectives.map(obj => {
        const objectiveCode = obj.objectiveCode || obj.reference || obj.code;

        return {
          code: objectiveCode || 'N/A',
          description: obj.description || 'N/A',
          cible: obj.target || obj.cible || 'N/A',
          echeance: obj.deadline || obj.date || 'N/A',
          axisId: axis.id
        };
      });

      objectivesByAxisForPdf[axis.uniqId] = mappedObjectives;
    }
    const pdfData = {
      year: new Date().getFullYear(),
      'document-date': new Date().toLocaleDateString('fr-FR'),
      nom: agentInfo.nom,
      prenoms: agentInfo.prenoms,
      matricule: agentInfo.matricule,
      structure: agentInfo.structure,
      poste: agentInfo.poste,
      categorie: agentInfo.categorie,
      'strategic-axis-name': strategicAxisName,
      'responsable-nom': 'N/A', // TODO: Récupérer les infos du responsable
      'responsable-matricule': 'N/A',
      'agent-date': new Date().toLocaleDateString('fr-FR'),
      objectivesByAxis: objectivesByAxisForPdf,
      axes: axes
    };
    return pdfData;
  }

  private async generatePdf(pdfData: any): Promise<void> {
    try {
      // Utiliser le template HTML/CSS avec html2canvas + jsPDF
      if (pdfData.axes && pdfData.axes.length > 1) {
        await this.objectivesPdfExportService.generateMultiAxisPdf(pdfData);
      } else {
        await this.objectivesPdfExportService.generateObjectivesPdf(pdfData);
      }
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
      throw error;
    }
  }

  get mainActionButtons() {
    const path = window.location.pathname;
    const isN1 = path.includes('/employee/n1');
    const isApiTab = this.tab === 'api';
    const isInitialized = this.employee?.status === Status.INITIALISE;
    const isFixed = this.employee?.status === Status.FIXE;
    const isCampaignApiDetails = path.includes('/final-campaign/api/employee/') || path.includes('/halfway-campaign/api/employee/');
    const isViewMode = path.includes('/view'); // Détecter le mode view
    const buttons = [
      {
        label: 'Ajouter un objectif',
        icon: 'pi pi-plus',
        styleClass: 'btn btn-success text-white',
        action: 'create-objective',
        show: isN1 && isApiTab && (isInitialized || isFixed) && !isCampaignApiDetails && !isViewMode,
        disabled: this.isCreatingObjective,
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
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-pdf',
        styleClass: 'btn btn-danger text-white',
        action: 'export-pdf',
        show: true,
        disabled: this.objectives.length === 0,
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
    }).catch(() => { });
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
    }).catch(() => { });
  }

  openConfirmValidateReviewBulk() {
    this.onValidateReviewObjectives();
  }

  onDefineAchievements(objective: any) {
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

  ngOnDestroy(): void {
    // Nettoyer les souscriptions
    this.refreshSubscription.unsubscribe();
  }

}
