import { Component, Input, OnDestroy, OnInit, Inject, Optional, Injector } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { FilterComponent } from '@components/filter/filter.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButton, ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterItem } from '@core/interfaces/filter';
import { ActivatedRoute, Router } from '@angular/router';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';
import { PlanificationModalComponent } from '@components/table/planification-modal/planification-modal.component';
import { StatisticsCardsComponent } from '@components/statistics-cards/statistics-cards.component';
import { CalendarModalComponent } from '@pages/admin/agent/api-variations/employees/modals/calendar-modal/calendar-modal.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { Observable, Subscription } from 'rxjs';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { EmployeeListUseCases } from '@core/interfaces/employee-list-use-cases.interface';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { NotificationService } from '@core/services/notification.service';
import { MenuItem } from 'primeng/api';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_REPOSITORY, REPORTING_BASE_URL } from '@core/tokens/reporting-base-url.token';
import { REPORTING_REPOSITORY, REPORTING_BASE_URL } from '@core/tokens/reporting-base-url.token';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from 'src/environments/environment';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from 'src/environments/environment';
import { ObjectiveJournalModalComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objective-journal-modal.component';
import { DynamicMenuService } from '@shared/services/dynamic-menu.service';
import { FilterDataService } from '@shared/services/filter-data.service';
import { CampaignSettingsUseCases } from '@application/use-cases/modules/campaign-settings/campaign-settings.usecases';
import { CAMPAIGN_SETTINGS_REPOSITORY } from '@core/tokens/modules/campaign-settings/campaign-settings-repository.token';
import { CampaignSettingsRepositoryImpl } from '@data/repositories/modules/campaign-settings/campaign-settings.repository.impl';
import { ReassignmentModalComponent } from '@shared/component/reassignment-modal/reassignment-modal.component';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [
    ActionButtonsComponent,
    FilterComponent,
    SearchComponent,
    TableComponent,
    TranslateModule,
    PlanificationModalComponent,
    CalendarModalComponent,
    StatisticsCardsComponent,
    ObjectiveJournalModalComponent,
    ReassignmentModalComponent,
  ],
  providers: [
    // Default providers for API variations
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    // Campaign providers
    FinalCampaignUseCases,
    { provide: FINAL_CAMPAIGN_REPOSITORY, useClass: FinalCampaignRepositoryImpl },
    HalfwayCampaignUseCases,
    { provide: HALFWAY_CAMPAIGN_REPOSITORY, useClass: HalfwayCampaignRepositoryImpl },
    ReportingUseCases,
    { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
    { provide: REPORTING_BASE_URL, useValue: (window as any).env?.BASE_URL_REPORTING || environment.apiBaseUrl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    { provide: REPORTING_BASE_URL, useValue: (window as any).env?.BASE_URL_REPORTING || environment.apiBaseUrl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    CampaignSettingsUseCases,
    { provide: CAMPAIGN_SETTINGS_REPOSITORY, useClass: CampaignSettingsRepositoryImpl },
    FilterDataService,
  ],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.scss',
})
export class EmployeeListComponent implements OnInit, OnDestroy {
  @Input() type: string;
  statisticsCards: any;
  private subscriptions = new Subscription();
  columns: ColumnDefinition[] = [];
  globalFilterFields = [
    'employeeId',
    'fullName',
    'positionString',
    'orgEntity.fullName',
    'categorie',
    'totalGoals',
    'status',
    'nPlusOne.firstName',
    'nPlusOne.lastName',
    'nPlusTwo.firstName',
    'nPlusTwo.lastName',
  ];
  searchTerm: string = '';
  data: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  filterItems: FilterItem[] = [];
  actionButtons: ActionButton[] = [];
  employees: any = [];
  currentView: any;
  tableTitle: string = '';
  showPlanModal = false;
  selectedRow: any = null;
  showCalendarModal = false;
  isLoadingObjectives = false;
  isLoadingStatistics = true;
  isLoadingFilters = true;
  employee: any;
  showJournalModal = false;
  journalEntries: any[] = [];
  selectedEmployee: any = null;
  loadingJournalCode: string | null = null;
  matriculeFilter: string = '';

  private getEmployeeUseCases(): EmployeeListUseCases {
    // Détecter le contexte selon l'URL complète
    const fullUrl = this.router.url;


    if (fullUrl.includes('final-campaign')) {
      // Try to get final campaign use cases
      try {
        const finalCampaignUseCases = this.injector.get(FinalCampaignUseCases, null);
        if (finalCampaignUseCases) {
          return finalCampaignUseCases;
        }
      } catch (e) {
        console.error('EmployeeListComponent - Error getting FinalCampaignUseCases:', e);
      }
    } else if (fullUrl.includes('halfway-campaign')) {
      // Try to get halfway campaign use cases
      try {
        const halfwayCampaignUseCases = this.injector.get(HalfwayCampaignUseCases, null);
        if (halfwayCampaignUseCases) {
          return halfwayCampaignUseCases;
        }
      } catch (e) {
        console.error('EmployeeListComponent - Error getting HalfwayCampaignUseCases:', e);
      }
    }
    // Fallback to API variations use cases
    return this.apiVariations;
  }

  constructor(
    private title: Title,
    private route: ActivatedRoute,
    private exportService: ExportService,
    private apiVariations: ApiVariationsUseCases,
    private actionResolver: ActionResolverService,
    private notificationService: NotificationService,
    private router: Router,
    private reportingUseCases: ReportingUseCases,
    private modalService: NgbModal,
    private dynamicMenuService: DynamicMenuService,
    private filterDataService: FilterDataService,
    private injector: Injector,
    @Optional() @Inject('type') injectedType?: string
  ) {
    if (injectedType && !this.type) {
      this.type = injectedType;
    }
    this.title.setTitle(
      "Mes N-1 - HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.",
    );
  }

  ngOnInit() {
    this.columns = this.initColumns();
    this.initActionButtons();
    this.initFilterItems();

    // Réinitialiser les filtres au démarrage
    this.resetFilters();

    // Réinitialiser les filtres au démarrage
    this.resetFilters();

    // Charger les données de filtres dynamiques
    this.loadDynamicFilterData();

    this.route.queryParams.subscribe(queryParams => {
      const uuid = queryParams['module'];
      if (uuid) {
        const moduleId = localStorage.getItem('module-uuid-' + uuid);
        if (moduleId) {
          this.dynamicMenuService.setCurrentModuleMenu(moduleId);
        }
      }
    });

    this.route.params.subscribe(params => {
      const newType = params['type'] || this.type;
      
      // Si le type a changé, réinitialiser les filtres
      if (newType !== this.type) {
        this.resetFilters(newType);
        this.resetFilters(newType);
      }
      
      this.type = newType;
      if (!this.type) {
        this.setDocumentTitle('n1');
        this.tableTitle = this.mapTableTitle('n1');
        this.columns = this.initColumns();
        this.initActionButtons();
        this.currentView = 'n1';
      } else {
        this.setDocumentTitle(this.type);
        this.tableTitle = this.mapTableTitle(this.type);
        this.columns = this.initColumns();
        this.initActionButtons();
        this.currentView = this.type;
      }
      this.loadObjectivesByCategory();
    });
  }

  loadObjectivesByCategory(): void {
    this.isLoadingObjectives = true;
    let request$: Observable<any>;
    const currentPage = this.data.currentPage || 1;

    // Récupérer les valeurs des filtres
    const structureFilter = this.filterItems.find(item => item.labelText === 'Entité');
    const classificationFilter = this.filterItems.find(item => item.labelText === 'Classification');
    const categoryFilter = this.filterItems.find(item => item.labelText === 'Catégorie');
    const positionFilter = this.filterItems.find(item => item.labelText === 'Poste');
    // Extraire les codes des filtres
    const organizationalEntityCode = this.extractFilterValue(structureFilter?.value);
    const classificationCode = this.extractFilterValue(classificationFilter?.value);
    const categoryCode = this.extractFilterValue(categoryFilter?.value);
    const positionCode = this.extractFilterValue(positionFilter?.value);
    const employeeUseCases = this.getEmployeeUseCases();
    // Construire l'objet de filtres avec le matricule
    const filters = {
    const employeeUseCases = this.getEmployeeUseCases();
    // Construire l'objet de filtres avec le matricule
    const filters = {
      organizationalEntityCode,
      classificationCode,
      categoryCode,
      positionCode,
      employeeId: this.matriculeFilter || undefined
    };
      positionCode,
      employeeId: this.matriculeFilter || undefined
    };
    switch (this.type) {
      case 'n1':
        
        
        // getAllN1 accepte un paramètre filters optionnel
        request$ = employeeUseCases.getMyN1(currentPage, filters);
        request$ = employeeUseCases.getMyN1(currentPage, filters);
        break;
      case 'n2':
        
        
        // getAllN2 accepte maintenant les paramètres de filtres
        request$ = employeeUseCases.getMyN2(currentPage, filters);
        request$ = employeeUseCases.getMyN2(currentPage, filters);
        break;
      case 'all-my-collaborators':
        
        
        // getAllCollaborators accepte maintenant les paramètres de filtres
        request$ = employeeUseCases.getAllCollaborators(currentPage, filters);
        break;
      default:
        this.isLoadingObjectives = false;
        return;
    }
    
    request$.subscribe({
      next: (response) => {
        this.mapStatisticsToCards(response?.data);
        const pagination = response?.data?.data;
        this.employees = response?.data?.data?.data.map((item: any, index: number) => {
          // Debug: Log des propriétés de planification
          
          // Créer l'objet employé mappé
          const mappedEmployee = {
            ...item,
            index: index + 1,
            // Mapping explicite des propriétés de planification
            // isPlanned est déterminé par la présence de planForDate
            isPlanned: !!(item.planForDate && item.planForDate.trim() !== ''),
            planForDate: item.planForDate || null,
          };
          
          // Générer les actions avec l'objet mappé
          mappedEmployee.actions = this.actionResolver.getActionsByStatutAndView(
            mappedEmployee,
            this.currentView,
            this.type,
            this
          );
          
          return mappedEmployee;
        }) || [];
        this.data.currentPage = pagination?.currentPage ?? 1;
        this.data.lastPage = pagination?.lastPage ?? 1;
        this.data.total = pagination?.total ?? this.employees.length;
        this.isLoadingObjectives = false;
        this.isLoadingStatistics = false;
        this.initActionButtons();
      },
      error: (error) => {
        console.error('API error:', error);
        this.employees = [];
        this.isLoadingObjectives = false;
        this.isLoadingStatistics = false;
        this.initActionButtons();
      },
    });
  }

  mapTableTitle(type: string): string {
    switch (type) {
      case 'n1':
        return 'Liste de mes N-1';
      case 'n2':
        return 'Liste de mes N-2';
      case 'all-my-collaborators':
        return 'Liste de tous mes collaborateurs';
      case 'my-structure':
        return 'Liste de ma structure';
      default:
        return 'Liste des employés';
    }
  }

  private setDocumentTitle(type: string): void {
    const base =
      "HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
    let prefix = '';

    switch (type) {
      case 'n1':
        prefix = 'Mes N-1';
        break;
      case 'n2':
        prefix = 'Mes N-2';
        break;
      case 'all-my-collaborators':
        prefix = 'Tous mes collaborateurs';
        break;
      case 'my-structure':
        prefix = 'Ma structure';
        break;
      default:
        prefix = 'Employés';
    }

    this.title.setTitle(`${prefix} - ${base}`);
  }

  private loadDynamicFilterData(): void {
    this.isLoadingFilters = true;
    
    this.filterDataService.initFilterItems().subscribe({
      next: (filterData) => {
        // Mettre à jour les données de filtres avec les données dynamiques
        this.updateFilterData();
        this.isLoadingFilters = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données de filtres:', error);
        this.isLoadingFilters = false;
      }
    });
  }

  private updateFilterData(): void {
    // Mettre à jour les données de structure
    this.filterDataService.getStructureOptions().subscribe(structures => {
      const structureFilter = this.filterItems.find(item => item.labelText === 'Entité');
      if (structureFilter) {
        structureFilter.data = structures;
      }
    });

    // Mettre à jour les données de classification
    this.filterDataService.getClassificationOptions().subscribe({
      next: (classifications) => {
        const classificationFilter = this.filterItems.find(item => item.labelText === 'Classification');
        if (classificationFilter) {
          classificationFilter.data = classifications;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des classifications:', error);
      }
    });

    // Mettre à jour les données de poste
    this.filterDataService.getPositionOptions().subscribe(positions => {
      const positionFilter = this.filterItems.find(item => item.labelText === 'Poste');
      if (positionFilter) {
        positionFilter.data = positions;
      }
    });
  }

  private resetFilters(newType?: string): void {
  private resetFilters(newType?: string): void {
    // Réinitialiser toutes les valeurs des filtres
    this.filterItems.forEach(filter => {
      filter.value = null;
    });
    
    // Réinitialiser le filtre matricule
    this.matriculeFilter = '';
    
    // Réinitialiser le filtre matricule
    this.matriculeFilter = '';
    
    // Réinitialiser la pagination
    this.data.currentPage = 1;
    
    // Réinitialiser le terme de recherche
    this.searchTerm = '';
    
    // Recharger les données de filtres depuis l'API
    this.loadDynamicFilterData();
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        type: 'input' as const,
        labelText: 'Matricule',
        placeholder: 'Ex : 4567',
        data: [],
        value: null,
        optionFilterLabel: 'label',
        callbackFunction: (value: any) => this.onMatriculeChange(value),
      },
      {
        col: 2,
        type: 'input' as const,
        labelText: 'Matricule',
        placeholder: 'Ex : 4567',
        data: [],
        value: null,
        optionFilterLabel: 'label',
        callbackFunction: (value: any) => this.onMatriculeChange(value),
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Entité',
        placeholder: 'Sélectionner',
        data: [],
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Classification',
        placeholder: 'Sélectionner',
        data: [],
        value: null,
        optionFilterLabel: 'label',
        callbackFunction: (value: any) => this.onClassificationChange(value),
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Catégorie',
        placeholder: 'Sélectionner',
        data: [],
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Poste',
        placeholder: 'Sélectionner',
        data: [],
        value: null,
        optionFilterLabel: 'label',
      },
    ];
  }

  private initColumns(): ColumnDefinition[] {
    if (this.type === 'my-structure') {
      return [
        { field: 'employeeId', header: 'ID', centerAlign: true, width: '80' },
        { field: 'fullName', header: 'Nom & Prénoms' },
        { field: 'positionString', header: 'Poste', width: '300' },
        { field: 'orgEntity.fullName', displayFields: ['orgEntity.fullName'], header: 'Entité' },
        { 
          field: 'nPlusOne', 
          header: 'N+1', 
          centerAlign: true,
          width: '200',
          formatter: (value: any) => {
            if (!value) return '-';
            return `${value.firstName} ${value.lastName}`;
          }
        },
        { 
          field: 'nPlusTwo', 
          header: 'N+2', 
          centerAlign: true,
          width: '200',
          formatter: (value: any) => {
            if (!value) return '-';
            return `${value.firstName} ${value.lastName}`;
          }
        },
        { field: 'status', header: 'Statut', isBadge: true, centerAlign: true },
      ];
    }
    
    return [
      { field: 'employeeId', header: 'Mle', centerAlign: true, width: '80' },
      { field: 'fullName', header: 'Nom & Prénoms' },
      { field: 'positionString', header: 'Poste', width: '300' },
      { field: 'orgEntity.fullName', displayFields: ['orgEntity.fullName'], header: 'Entité' },
      { field: 'totalGoals', header: '# Objectifs', centerAlign: true },
      { field: 'status', header: 'Statut', isBadge: true, centerAlign: true },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onFilter() {
    this.data.currentPage = 1; // Retour à la première page
    this.loadObjectivesByCategory();
  }

  onClassificationChange(classificationValue: any): void {
    // Extraire le code de classification (peut être un objet ou une chaîne)
    let classificationCode: string;
    if (typeof classificationValue === 'object' && classificationValue !== null) {
      classificationCode = classificationValue.value;
    } else {
      classificationCode = classificationValue;
    }
    const categoryFilter = this.filterItems.find(item => item.labelText === 'Catégorie');
    if (!categoryFilter) return;
    
    if (!classificationCode) {
      // Si aucune classification n'est sélectionnée, vider les catégories
      categoryFilter.data = [];
      categoryFilter.value = null;
      return;
    }
    // Mettre à jour les catégories selon la classification sélectionnée
    this.filterDataService.getCategoryOptions(classificationCode).subscribe({
      next: (categories) => {
        if (categoryFilter) {
          categoryFilter.data = categories;
          categoryFilter.value = null; // Réinitialiser la sélection
        }
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des catégories:', error);
      }
    });
  }

  onMatriculeChange(value: any): void {
    // Valider que le matricule contient exactement 4 chiffres
    if (value && typeof value === 'string') {
      const numericValue = value.replace(/\D/g, ''); // Garder seulement les chiffres
      
      // Limiter à 4 chiffres maximum
      if (numericValue.length > 4) {
        this.matriculeFilter = numericValue.substring(0, 4);
      } else {
        this.matriculeFilter = numericValue;
      }
      // Mettre à jour la valeur dans le filtre
      const matriculeFilter = this.filterItems.find(item => item.labelText === 'Matricule');
      if (matriculeFilter) {
        matriculeFilter.value = this.matriculeFilter;
      }
    } else {
      this.matriculeFilter = '';
    }
  }

  onMatriculeChange(value: any): void {
    // Valider que le matricule contient exactement 4 chiffres
    if (value && typeof value === 'string') {
      const numericValue = value.replace(/\D/g, ''); // Garder seulement les chiffres
      
      // Limiter à 4 chiffres maximum
      if (numericValue.length > 4) {
        this.matriculeFilter = numericValue.substring(0, 4);
      } else {
        this.matriculeFilter = numericValue;
      }
      // Mettre à jour la valeur dans le filtre
      const matriculeFilter = this.filterItems.find(item => item.labelText === 'Matricule');
      if (matriculeFilter) {
        matriculeFilter.value = this.matriculeFilter;
      }
    } else {
      this.matriculeFilter = '';
    }
  }

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    this.loadObjectivesByCategory();
  }

  private extractFilterValue(value: any): string {
    if (!value) return '';
    
    // Si c'est un objet avec une propriété 'value'
    if (typeof value === 'object' && value.value !== undefined) {
      return value.value;
    }
    
    // Si c'est une chaîne directement
    if (typeof value === 'string') {
      return value;
    }
    
    // Si c'est un objet avec une propriété 'code'
    if (typeof value === 'object' && value.code !== undefined) {
      return value.code;
    }
    
    return '';
  }

  private initActionButtons() {
    this.actionButtons = [
      {
        label: 'Rafraîchir',
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
        disabled: this.employees.length === 0,
      },
    ];

    if (this.type === 'n1') {
      this.actionButtons.push({
        label: 'Mon calendrier',
        icon: 'pi pi-calendar',
        styleClass: 'p-button-lg p-button-rounded btn-calendar mr-10',
        action: 'my-calendar',
      });
    }
  }

  openMyCalendar() {
    this.showCalendarModal = true;
  }

  closeCalendarModal() {
    this.showCalendarModal = false;
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.loadObjectivesByCategory();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(
          this.employees,
          this.columns,
          `Export-N1-${new Date().getTime()}`
        );
        break;
      case 'my-calendar':
        this.openMyCalendar();
        break;
    }
  }

  openPlanification(row: any) {
    this.selectedRow = row;
    this.showPlanModal = true;
  }

  handlePlanSubmit(date: string) {
    // Le modal gère maintenant la logique de planification
    // Cette méthode est appelée après le succès de la planification
    this.showPlanModal = false;
    this.selectedRow = null;
    // Recharger les données
    this.loadObjectivesByCategory();
  }

  closePlanModal() {
    this.showPlanModal = false;
    this.selectedRow = null;
  }

  getPlanificationContext(): 'api' | 'eia' | 'campaign' {
    const fullUrl = this.router.url;
    if (fullUrl.includes('final-campaign/api/') || fullUrl.includes('halfway-campaign/api/')) {
      return 'campaign';
    } else if (fullUrl.includes('/eia/')) {
      return 'eia';
    } else {
      return 'api';
    }
  }

  getPlanificationActionType(): string {
    const fullUrl = this.router.url;
    
    // Pour /api-variations/, c'est toujours la revue
    if (fullUrl.includes('/api-variations/')) {
      return 'la revue';
    }
    
    // Pour les campagnes, déterminer selon le type (API ou EIA)
    if (fullUrl.includes('final-campaign/api/') || fullUrl.includes('halfway-campaign/api/')) {
      return 'entretien API';
    } else if (fullUrl.includes('final-campaign/eia/') || fullUrl.includes('halfway-campaign/eia/')) {
      return 'entretien EIA';
    }
    
    // Par défaut pour les autres cas EIA
    if (fullUrl.includes('/eia/')) {
      return 'entretien EIA';
    }
    
    // Par défaut pour les autres cas API
    return 'entretien API';
  }

  private mapStatisticsToCards(response: any): void {
    // Détecter le contexte pour adapter les cartes selon le type de campagne
    const fullUrl = this.router.url;
    const isCampaignContext = fullUrl.includes('final-campaign') || fullUrl.includes('halfway-campaign');
    
    if (isCampaignContext) {
      // Structure pour les campagnes finales et mi-parcours
      this.statisticsCards = [
        { legend: 'Total', count: response.total, hideTaux: true, cardBgColor: '#ffffff', cardBorderColor: '#000000', legendColor: '#000000', countColor: '#000000' },
        { legend: 'Initialisés', count: response.totalInitialized, taux: response.totalInitializedPercent, cardBgColor: '#2d3436', cardBorderColor: '#9e9e9e', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Soumis', count: response.totalSubmited, taux: response.totalSubmitedPercent, cardBgColor: '#42A5F5', cardBorderColor: '#42A5F5', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Complétés', count: response.totalCompleted, taux: response.totalCompletedPercent, cardBgColor: '#7986cb', cardBorderColor: '#5c6bc0', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Acceptés', count: response.totalAccepted, taux: response.totalAcceptedPercent, cardBgColor: '#048C04', cardBorderColor: '#048C04', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Validés', count: response.totalValidated, taux: response.totalValidatedPercent, cardBgColor: '#00936e', cardBorderColor: '#00936e', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Approuvés', count: response.totalApproved, taux: response.totalApprovedPercent, cardBgColor: '#673ab7', cardBorderColor: '#673ab7', legendColor: '#ffffff', countColor: '#ffffff' },
      ];
    } else {
      // Structure pour les API variations (structure originale)
      this.statisticsCards = [
        { legend: 'Total', count: response.total, hideTaux: true, cardBgColor: '#ffffff', cardBorderColor: '#000000', legendColor: '#000000', countColor: '#000000' },
        { legend: 'Initialisés', count: response.totalInitialized, taux: response.totalInitializedPercent, cardBgColor: '#2d3436', cardBorderColor: '#9e9e9e', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Fixés', count: response.totalFixed || 0, taux: response.totalFixedPercent || 0, cardBgColor: '#42A5F5', cardBorderColor: '#42A5F5', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Revus', count: response.totalReviewed || 0, taux: response.totalReviewedPercent || 0, cardBgColor: '#7986cb', cardBorderColor: '#5c6bc0', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Acceptés', count: response.totalAccepted, taux: response.totalAcceptedPercent, cardBgColor: '#048C04', cardBorderColor: '#048C04', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Validés', count: response.totalValidated, taux: response.totalValidatedPercent, cardBgColor: '#00936e', cardBorderColor: '#00936e', legendColor: '#ffffff', countColor: '#ffffff' },
        { legend: 'Approuvés', count: response.totalApproved, taux: response.totalApprovedPercent, cardBgColor: '#673ab7', cardBorderColor: '#673ab7', legendColor: '#ffffff', countColor: '#ffffff' },
      ];
    }
    this.isLoadingStatistics = false;
  }

  getPlannedInterviews(): any[] {
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Mettre à minuit pour comparer seulement les dates
    
    const plannedEmployees = this.employees.filter((emp: any) => {
      if (!emp.planForDate || emp.planForDate.trim() === '') return false;
      
      const planDate = new Date(emp.planForDate);
      planDate.setHours(0, 0, 0, 0); // Mettre à minuit pour comparer seulement les dates
      
      return planDate >= today; // Garder seulement les dates >= aujourd'hui
    });
    
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Mettre à minuit pour comparer seulement les dates
    
    const plannedEmployees = this.employees.filter((emp: any) => {
      if (!emp.planForDate || emp.planForDate.trim() === '') return false;
      
      const planDate = new Date(emp.planForDate);
      planDate.setHours(0, 0, 0, 0); // Mettre à minuit pour comparer seulement les dates
      
      return planDate >= today; // Garder seulement les dates >= aujourd'hui
    });
    
    return plannedEmployees.map((emp: any, idx: number) => ({
      id: emp.employeeId || String(idx),
      date: new Date(emp.planForDate),
      time: emp.planForDate ? new Date(emp.planForDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
      employee: {
        matricule: emp.matricule,
        fullName: emp.fullName,
        poste: emp.positionString,
        structure: emp.orgEntity?.fullName || '',
      },
      type: 'entretien_annuel',
      status: 'planifie',
      location: emp.location || '',
      notes: emp.notes || '',
    }));
  }

  onFixObjective(row: any): void {
    if (row && row.employeeId) {
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId, 'fix'], {
        state: { employee: cleanEmployee }
      });
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId, 'fix'], {
        state: { employee: cleanEmployee }
      });
    }
  }

  // Méthode pour valider la revue d'un objectif (N+1)
  onValidateReviewObjective(row: any): void {
    if (row && row.employeeId) {
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId, 'review'], {
        state: { employee: cleanEmployee }
      });
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId, 'review'], {
        state: { employee: cleanEmployee }
      });
    }
  }

  // Méthode pour accepter un objectif (Agent)
  onAcceptObjective(row: any): void {
    if (row && row.employeeId) {
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/me/details', row.employeeId, 'accept'], {
        state: { employee: cleanEmployee }
      });
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/me/details', row.employeeId, 'accept'], {
        state: { employee: cleanEmployee }
      });
    }
  }

  // Méthode pour approuver un objectif (N+2)
  onApproveObjective(row: any): void {
    if (row && row.employeeId) {
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n2/details', row.employeeId, 'approve'], {
        state: { employee: cleanEmployee }
      });
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n2/details', row.employeeId, 'approve'], {
        state: { employee: cleanEmployee }
      });
    }
  }

  // Méthode pour valider un objectif (N+1)
  onValidateObjective(row: any): void {
    if (row && row.employeeId) {
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId, 'validate'], {
        state: { employee: cleanEmployee }
      });
      // Nettoyer l'objet employé en supprimant les actions
      const cleanEmployee = { ...row };
      delete cleanEmployee.actions;
      // Nettoyer le localStorage pour forcer l'utilisation des données de navigation
      localStorage.removeItem('employee');
      
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId, 'validate'], {
        state: { employee: cleanEmployee }
      });
    }
  }

  // Méthode pour valider tous les objectifs (N+1)
  onValidateAllObjectivesWithComment(): void {
    // Pour l'instant, on navigue vers la page de détails
    if (this.employees.length > 0) {
      const firstEmployee = this.employees[0];
      this.router.navigate(['/api-variations/employee/n1/details', firstEmployee.employeeId, 'validate']);
      this.router.navigate(['/api-variations/employee/n1/details', firstEmployee.employeeId, 'validate']);
    }
  }

  onViewJournal(row: any) {
    this.loadingJournalCode = row.employeeId;
    this.journalEntries = [];
    this.showJournalModal = false;
    this.selectedEmployee = row;
    
    // Construire l'API number au format API-XXXX-YYYY
    const year = row.year || row.apiYear || new Date().getFullYear();
    const apiNumber = `API-${row.employeeId}-${year}`;
    
    const useCases = this.getEmployeeUseCases();
    useCases.getEmployeeJournal(apiNumber).subscribe({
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
    this.selectedEmployee = null;
  }

  getEmployeeApiNumber(employee: any): string {
    if (!employee) return '';
    const year = employee.year || employee.apiYear || new Date().getFullYear();
    return `API-${employee.employeeId}-${year}`;
  }

  openReassignmentModalApi(employeeId: string) {
    // Trouver l'employé correspondant pour construire l'apiNumber
    const employee = this.employees.find((emp: any) => emp.employeeId === employeeId);
    this.selectedEmployeeForReassignment = employee;
    this.showReassignmentModal = true;
  }

  closeReassignmentModal() {
    this.showReassignmentModal = false;
    this.selectedEmployeeForReassignment = null;
  }

  onReassignmentSubmit(payload: any) {
    // Recharger les données après réaffectation
    this.loadObjectivesByCategory();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

}
