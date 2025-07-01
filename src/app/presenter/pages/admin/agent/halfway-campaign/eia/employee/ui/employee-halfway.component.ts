import { Component, Input, OnDestroy, OnInit } from '@angular/core';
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

@Component({
  selector: 'app-employee-halfway-eia',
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
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './employee-halfway.component.html',
  styleUrl: './employee-halfway.component.scss',
})
export class EmployeeHalfwayEiaComponent implements OnInit, OnDestroy {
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
  selectedRow: any = null;
  showCalendarModal = false;
  isLoadingObjectives = false;
  isLoadingStatistics = true;
  selectedEvaluation: any = null;

  constructor(
    private title: Title,
    private route: ActivatedRoute,
    private exportService: ExportService,
    private apiVariations: ApiVariationsUseCases,
    private actionResolver: ActionResolverService,
    private notificationService: NotificationService,
  ) {
    this.title.setTitle(
      'EIA Mi-Parcours - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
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
    this.loadObjectivesByCategory();
  }

  loadObjectivesByCategory(): void {
    console.log('Loading EIA data for type:', this.type, 'page:', this.data.currentPage);
    
    // Éviter les appels multiples
    if (this.isDataLoading) {
      console.log('Data already loading, skipping...');
      return;
    }
    
    this.isDataLoading = true;
    this.isLoadingObjectives = true;
    let request$: Observable<any>;

    const currentPage = this.data.currentPage || 1;

    switch (this.type) {
      case 'me':
        request$ = this.apiVariations.getAllN1(currentPage);
        break;
      case 'n1':
        console.log('Calling EIA N1 API');
        request$ = this.apiVariations.getEiaN1(currentPage);
        break;
      case 'n2':
        console.log('Calling EIA N2 API');
        request$ = this.apiVariations.getEiaN2(currentPage);
        break;
      case 'all-my-collaborators':
        console.log('Calling EIA All Collaborators API');
        request$ = this.apiVariations.getEiaAllCollaborators(currentPage);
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
        console.log('EIA API response:', response);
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
        console.error('EIA API error:', error);
        this.employees = [];
        this.isLoadingObjectives = false;
        this.isDataLoading = false;
      },
    });
  }

  mapTableTitle(type: string): string {
    switch (type) {
      case 'me':
        return 'Mon Évaluation EIA Mi-Parcours';
      case 'n1':
        return 'Mes Évaluations EIA N-1 Mi-Parcours';
      case 'n2':
        return 'Mes Évaluations EIA N-2 Mi-Parcours';
      case 'all-my-collaborators':
        return 'Toutes Mes Évaluations EIA Collaborateurs Mi-Parcours';
      default:
        return 'Évaluations EIA Employés Mi-Parcours';
    }
  }

  private setDocumentTitle(type: string): void {
    const base =
      "HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
    let prefix = '';

    switch (type) {
      case 'me':
        prefix = 'Mon Évaluation EIA Mi-Parcours';
        break;
      case 'n1':
        prefix = 'Mes Évaluations EIA N-1 Mi-Parcours';
        break;
      case 'n2':
        prefix = 'Mes Évaluations EIA N-2 Mi-Parcours';
        break;
      case 'all-my-collaborators':
        prefix = 'Toutes Mes Évaluations EIA Collaborateurs Mi-Parcours';
        break;
      default:
        prefix = 'Évaluations EIA Employés Mi-Parcours';
    }

    this.title.setTitle(`${prefix} - ${base}`);
  }

  private initFilterItems() {
    return [
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Structure',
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
    return [
      { field: 'employeeId', header: 'ID', centerAlign: true, width: '80' },
      { field: 'fullName', header: 'Nom & Prénoms' },
      { field: 'positionString', header: 'Poste', width: '300' },
      { field: 'orgEntity.fullName', displayFields: ['orgEntity.fullName'], header: 'Structure' },
      { field: 'totalGoals', header: '# Objectifs', centerAlign: true },
      { field: 'status', header: 'Statut', isBadge: true, centerAlign: true },
    ];
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onFilter() {}

  onCurrentPageChanged(page: number): void {
    this.data.currentPage = page;
    this.loadObjectivesByCategory();
  }

  private initActionButtons() {
    const baseButtons = [
      {
        label: 'Actualiser',
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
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
        this.exportService.exportToExcel(this.employees, this.columns, 'Évaluations EIA Mi-Parcours');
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
    this.notificationService.success('Planification effectuée avec succès.');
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

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    if (this.dataSubscription) {
      this.dataSubscription.unsubscribe();
    }
  }
} 