import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { FilterComponent } from '@components/filter/filter.component';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ColumnDefinition } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterItem } from '@core/interfaces/filter';
import { ActivatedRoute } from '@angular/router';
import { ActionResolverService } from '@core/resolvers/action-resolver.service';
import { PlanificationModalComponent } from '@components/table/planification-modal/planification-modal.component';
import { StatisticsCardsComponent } from '@components/statistics-cards/statistics-cards.component';
import { CalendarModalComponent } from '@pages/admin/agent/api-variations/employees/modals/calendar-modal/calendar-modal.component';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { Observable, Subscription } from 'rxjs';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { NotificationService } from '@core/services/notification.service';
import { MyEiaComponent } from 'src/app/shared/component/my-eia/my-eia.component';
import { FilterDataService } from '@shared/services/filter-data.service';
import { CampaignSettingsUseCases } from '@application/use-cases/modules/campaign-settings/campaign-settings.usecases';
import { CAMPAIGN_SETTINGS_REPOSITORY } from '@core/tokens/modules/campaign-settings/campaign-settings-repository.token';
import { CampaignSettingsRepositoryImpl } from '@data/repositories/modules/campaign-settings/campaign-settings.repository.impl';
import { ReassignmentModalComponent } from '@shared/component/reassignment-modal/reassignment-modal.component';

@Component({
  selector: 'app-employee-final-eia',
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
    MyEiaComponent,
    ReassignmentModalComponent,
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    CampaignSettingsUseCases,
    { provide: CAMPAIGN_SETTINGS_REPOSITORY, useClass: CampaignSettingsRepositoryImpl },
    FilterDataService,
  ],
  templateUrl: './employee-final.component.html',
  styleUrl: './employee-final.component.scss',
})
export class EmployeeFinalEiaComponent implements OnInit, OnDestroy {
  @Input() type: string;
  statisticsCards: any;
  private subscriptions = new Subscription();
  private dataSubscription: Subscription;
  private isDataLoading = false;
  columns: ColumnDefinition[] = [];
  globalFilterFields = [
    'employeeId',
    'fullName',
    'positionString',
    'orgEntity.fullName',
    'totalGoals',
    'status',
  ];
  searchTerm: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  filterItems: FilterItem[] = [];
  actionButtons = [
    {
      label: 'Voir',
      icon: 'pi pi-eye',
      styleClass: 'btn btn-primary',
      action: 'voir'
    }
  ];
  employees: any = [];
  currentView: any;
  tableTitle: string = '';
  showPlanModal = false;
  matriculeFilter: string = '';
  selectedRow: any = null;
  showCalendarModal = false;
  isLoadingObjectives = false;
  isLoadingStatistics = true;
  isLoadingFilters = true;
  selectedEvaluation: any = null;
  showReassignmentModal = false;
  selectedEiaNumberForReassignment = '';

  constructor(
    private title: Title,
    private route: ActivatedRoute,
    private exportService: ExportService,
    private apiVariations: ApiVariationsUseCases,
    private actionResolver: ActionResolverService,
    private notificationService: NotificationService,
    private filterDataService: FilterDataService,
  ) {
    this.title.setTitle(
      'EIA Evaluation Finale - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
    // Écouter les changements de paramètres de route
    this.subscriptions.add(
      this.route.params.subscribe(params => {
        const newType = params['type'];
        if (newType !== this.type) {
          this.type = newType;
          this.currentView = this.type;
          this.tableTitle = this.mapTableTitle(this.type);
          this.setDocumentTitle(this.type);
          this.columns = this.initColumns();
          this.actionButtons = this.initActionButtons();
          this.filterItems = this.initFilterItems();
          
          // Réinitialiser les données
          this.data.currentPage = 1;
          this.employees = [];
          this.statisticsCards = [];
          this.isLoadingStatistics = true;
          this.isLoadingObjectives = false;
          this.isLoadingFilters = true;
          
          // Recharger les données de filtres dynamiques
          this.loadDynamicFilterData();
          
          // Charger les nouvelles données
          this.loadObjectivesByCategory();
        }
      })
    );
    
    // Initialisation initiale
    this.type = this.route.snapshot.params['type'];
    this.currentView = this.type;
    this.tableTitle = this.mapTableTitle(this.type);
    this.setDocumentTitle(this.type);
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.filterItems = this.initFilterItems();
    
    // Charger les données de filtres dynamiques
    this.loadDynamicFilterData();
    
    this.loadObjectivesByCategory();
  }

  private loadDynamicFilterData(): void {
    console.log('Chargement des données de filtres dynamiques...');
    this.isLoadingFilters = true;
    
    this.filterDataService.initFilterItems().subscribe({
      next: (filterData) => {
        console.log('Données de filtres chargées:', filterData);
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
    this.filterDataService.getClassificationOptions().subscribe(classifications => {
      const classificationFilter = this.filterItems.find(item => item.labelText === 'Classification');
      if (classificationFilter) {
        classificationFilter.data = classifications;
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

  loadObjectivesByCategory(): void {
    console.log('Loading EIA Final data for type:', this.type, 'page:', this.data.currentPage);
    
    // Éviter les appels multiples
    if (this.isDataLoading) {
      console.log('Data already loading, skipping...');
      return;
    }
    
    this.isDataLoading = true;
    this.isLoadingObjectives = true;
    let request$: Observable<any>;

    const currentPage = this.data.currentPage || 1;

    // Récupérer les valeurs des filtres
    const structureFilter = this.filterItems.find(item => item.labelText === 'Entité');
    const classificationFilter = this.filterItems.find(item => item.labelText === 'Classification');
    const categoryFilter = this.filterItems.find(item => item.labelText === 'Catégorie');
    const positionFilter = this.filterItems.find(item => item.labelText === 'Poste');

    console.log('Filtres trouvés:', {
      structureFilter,
      classificationFilter,
      categoryFilter,
      positionFilter
    });

    // Extraire les codes des filtres
    const organizationalEntityCode = this.extractFilterValue(structureFilter?.value);
    const classificationCode = this.extractFilterValue(classificationFilter?.value);
    const categoryCode = this.extractFilterValue(categoryFilter?.value);
    const positionCode = this.extractFilterValue(positionFilter?.value);

    // Construire l'objet de filtres avec le matricule
    const filters = {
      organizationalEntityCode,
      classificationCode,
      categoryCode,
      positionCode,
      employeeId: this.matriculeFilter || undefined
    };

    console.log('MatriculeFilter actuel:', this.matriculeFilter);
    console.log('Paramètres de filtres extraits:', filters);

    switch (this.type) {
      case 'n1':
        console.log('Calling EIA Final N1 API');
        request$ = this.apiVariations.getEiaMyN1(currentPage, filters);
        break;
      case 'n2':
        console.log('Calling EIA Final N2 API');
        request$ = this.apiVariations.getEiaMyN2(currentPage, filters);
        break;
      case 'all-my-collaborators':
        console.log('Calling EIA Final All Collaborators API');
        request$ = this.apiVariations.getEiaAllCollaborators(currentPage, filters);
        break;
      case 'my-structure':
        console.log('Calling EIA Final My Structure Collaborators API');
        request$ = this.apiVariations.getMyStructureCollaborators(currentPage);
        break;
      default:
        this.isLoadingObjectives = false;
        this.isDataLoading = false;
        return;
    }
    
    // Annuler la souscription précédente si elle existe
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
    
    this.dataSubscription = request$.subscribe({
      next: (response) => {
        console.log('EIA Final API response:', response);
        this.mapStatisticsToCards(response?.data);

        const pagination = response?.data?.data;

        this.employees = response?.data?.data?.data.map((item: any, index: number) => ({
          ...item,
          index: index + 1,
          actions: this.actionResolver.getActionsByStatutAndView(
            item,
            this.currentView,
            this.type,
            this
          ),
        })) || [];

        this.data.currentPage = pagination?.currentPage ?? 1;
        this.data.lastPage = pagination?.lastPage ?? 1;
        this.data.total = pagination?.total ?? this.employees.length;

        this.isLoadingObjectives = false;
        this.isDataLoading = false;
      },
      error: (error) => {
        console.error('EIA Final API error:', error);
        this.employees = [];
        this.isLoadingObjectives = false;
        this.isDataLoading = false;
      },
    });
  }

  mapTableTitle(type: string): string {
    switch (type) {
      case 'me':
        return 'Mon Évaluation EIA Finale';
      case 'n1':
        return 'Mes N-1';
      case 'n2':
        return 'Mes N-2';
      case 'all-my-collaborators':
        return 'Tous mes collaborateurs';
      default:
        return 'Évaluations EIA Employés Finales';
    }
  }

  private setDocumentTitle(type: string): void {
    const base =
      "HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
    let prefix = '';

    switch (type) {
      case 'me':
        prefix = 'Mon Évaluation EIA Finale';
        break;
      case 'n1':
        prefix = 'Mes N-1';
        break;
      case 'n2':
        prefix = 'Mes N-2';
        break;
      case 'all-my-collaborators':
        prefix = 'Tous mes collaborateurs';
        break;
      default:
        prefix = 'Évaluations EIA Employés Finales';
    }

    this.title.setTitle(`${prefix} - ${base}`);
  }

  private initFilterItems() {
    return [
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
        data: ['DRHA', 'FORM', 'PGCH'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Classification',
        placeholder: 'Sélectionner',
        data: ['IC', 'AM'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Catégorie',
        placeholder: 'Sélectionner',
        data: ['13C', '15C', '16A'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Poste',
        placeholder: 'Sélectionner',
        data: ['DETACHE SMB SIEGE', 'RESPONSABLE FORMATION'].map((value) => ({
          label: value,
          value,
        })),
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

    if (this.type === 'all-my-collaborators') {
      return [
        { field: 'employeeId', header: 'ID', centerAlign: true, width: '80' },
        { field: 'fullName', header: 'Nom & Prénoms' },
        { field: 'positionString', header: 'Poste', width: '300' },
        { field: 'orgEntity.fullName', displayFields: ['orgEntity.fullName'], header: 'Entité' },
        { field: 'status', header: 'Statut', isBadge: true, centerAlign: true },
      ];
    }

    return [
      { field: 'employeeId', header: 'ID', centerAlign: true, width: '80' },
      { field: 'fullName', header: 'Nom & Prénoms' },
      { field: 'positionString', header: 'Poste', width: '300' },
      { field: 'orgEntity.fullName', displayFields: ['orgEntity.fullName'], header: 'Entité' },
      { field: 'status', header: 'Statut', isBadge: true, centerAlign: true },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onFilter() {
    console.log('Filtres appliqués, rechargement des données...');
    this.data.currentPage = 1; // Retour à la première page
    this.loadObjectivesByCategory();
  }

  onClassificationChange(classificationValue: any): void {
    console.log('Classification sélectionnée:', classificationValue);
    
    // Extraire le code de classification (peut être un objet ou une chaîne)
    let classificationCode: string;
    if (typeof classificationValue === 'object' && classificationValue !== null) {
      classificationCode = classificationValue.value;
    } else {
      classificationCode = classificationValue;
    }
    
    console.log('Code de classification extrait:', classificationCode);
    
    const categoryFilter = this.filterItems.find(item => item.labelText === 'Catégorie');
    if (!categoryFilter) return;
    
    if (!classificationCode) {
      // Si aucune classification n'est sélectionnée, vider les catégories
      categoryFilter.data = [];
      categoryFilter.value = null;
      return;
    }
    
    console.log('Appel API pour les catégories de:', classificationCode);
    // Mettre à jour les catégories selon la classification sélectionnée
    this.filterDataService.getCategoryOptions(classificationCode).subscribe({
      next: (categories) => {
        console.log('Catégories reçues de l\'API:', categories);
        if (categoryFilter) {
          categoryFilter.data = categories;
          categoryFilter.value = null; // Réinitialiser la sélection
          console.log('Category filter après mise à jour:', categoryFilter);
        }
      },
      error: (error) => {
        console.error('Erreur lors de la récupération des catégories:', error);
      }
    });
  }

  onMatriculeChange(value: any): void {
    console.log('Matricule saisi:', value);
    
    // Valider que le matricule contient exactement 4 chiffres
    if (value && typeof value === 'string') {
      const numericValue = value.replace(/\D/g, ''); // Garder seulement les chiffres
      
      // Limiter à 4 chiffres maximum
      if (numericValue.length > 4) {
        this.matriculeFilter = numericValue.substring(0, 4);
      } else {
        this.matriculeFilter = numericValue;
      }
      
      console.log('MatriculeFilter mis à jour:', this.matriculeFilter);
      
      // Mettre à jour la valeur dans le filtre
      const matriculeFilter = this.filterItems.find(item => item.labelText === 'Matricule');
      if (matriculeFilter) {
        matriculeFilter.value = this.matriculeFilter;
        console.log('Filtre matricule mis à jour:', matriculeFilter.value);
      }
    } else {
      this.matriculeFilter = '';
      console.log('MatriculeFilter vidé');
    }
  }

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    this.loadObjectivesByCategory();
  }

  private initActionButtons() {
    const baseButtons = [
      {
        label: 'Rafraîchir',
        icon: 'pi pi-refresh',
        action: 'refresh',
        styleClass: 'btn-secondary'
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
      },
    ];

    if (this.type === 'n1') {
      baseButtons.push({
        label: 'Mon Calendrier',
        icon: 'pi pi-calendar',
        styleClass: 'p-button-lg p-button-rounded btn-calendar mr-10',
        action: 'my-calendar',
      });
    }

    return baseButtons;
  }

  openMyCalendar() {
    this.showCalendarModal = true;
  }

  closeCalendarModal() {
    this.showCalendarModal = false;
  }

  openReassignmentModal(eiaNumber: string) {
    this.selectedEiaNumberForReassignment = eiaNumber;
    this.showReassignmentModal = true;
  }

  closeReassignmentModal() {
    this.showReassignmentModal = false;
    this.selectedEiaNumberForReassignment = '';
  }

  onReassignmentSubmit(payload: any) {
    console.log('Reassignment submitted:', payload);
    // Recharger les données après réaffectation
    this.loadObjectivesByCategory();
  }

  onActionTriggered(action: string | { action: string, row?: any }) {
    if (typeof action === 'object' && action.action === 'voir') {
      this.selectedEvaluation = action.row;
      return;
    }
    switch (action) {
      case 'refresh':
        this.loadObjectivesByCategory();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.employees, this.columns, 'Évaluations EIA Finales');
        break;
      case 'my-calendar':
        this.openMyCalendar();
        break;
      case 'export':
        break;
    }
  }

  openPlanification(row: any) {
    this.selectedRow = row;
    this.showPlanModal = true;
  }

  handlePlanSubmit(date: string) {
    this.showPlanModal = false;
    this.loadObjectivesByCategory();
  }

  handlePlanSuccess(response: any) {
    console.log('Planning successful:', response);
    // Le message de succès sera affiché par l'API response
  }

  handlePlanError(errorMessage: string) {
    console.error('Planning error:', errorMessage);
    this.notificationService.error(errorMessage);
  }

  closePlanModal() {
    this.showPlanModal = false;
    this.selectedRow = null;
  }

  private mapStatisticsToCards(response: any): void {
    this.statisticsCards = [
      { legend: 'Total', count: response.total, taux: response.totalPercent, cardBgColor: '#ffffff', cardBorderColor: '#000000', legendColor: '#000000', countColor: '#000000' },
      { legend: 'Effectuées', count: response.totalCompleted, taux: response.totalCompletedPercent, cardBgColor: '#42A5F5', cardBorderColor: '#42A5F5', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Acceptées', count: response.totalAccepted, taux: response.totalAcceptedPercent, cardBgColor: '#048C04', cardBorderColor: '#048C04', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Validées', count: response.totalValidated, taux: response.totalValidatedPercent, cardBgColor: '#00936e', cardBorderColor: '#00936e', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Approuvées', count: response.totalApproved, taux: response.totalApprovedPercent, cardBgColor: '#673ab7', cardBorderColor: '#673ab7', legendColor: '#ffffff', countColor: '#ffffff' },
    ];
    this.isLoadingStatistics = false;
  }

  getPlannedInterviews(): any[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Mettre à minuit pour comparer seulement les dates
    
    return this.employees
      .filter((emp: any) => {
        if (!emp.isPlanned || !emp.planForDate) return false;
        
        const planDate = new Date(emp.planForDate);
        planDate.setHours(0, 0, 0, 0); // Mettre à minuit pour comparer seulement les dates
        
        return planDate >= today; // Garder seulement les dates >= aujourd'hui
      })
      .map((emp: any, idx: number) => ({
        id: emp.employeeId || emp.eiaNumber || String(idx),
        date: new Date(emp.planForDate),
        time: emp.planForDate ? new Date(emp.planForDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
        employee: {
          matricule: emp.employeeId || emp.eiaNumber,
          fullName: emp.fullName,
          poste: emp.positionString,
          structure: emp.orgEntity?.fullName || '',
        },
        type: 'evaluation_finale',
        status: 'planifie',
        location: emp.location || '',
        notes: emp.notes || '',
      }));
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

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
} 