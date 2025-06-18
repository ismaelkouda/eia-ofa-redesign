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
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
  ],
  templateUrl: './employee-final.component.html',
  styleUrl: './employee-final.component.scss',
})
export class EmployeeFinalEiaComponent implements OnInit, OnDestroy {
  @Input() type: string;
  statisticsCards: any;
  private subscriptions = new Subscription();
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
      label: 'Refresh',
      icon: 'pi pi-refresh',
      styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
      action: 'refresh',
      callback: () => this.onActionTriggered('refresh')
    },
    {
      label: 'Export',
      icon: 'pi pi-file-excel',
      styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
      action: 'export-xls',
      callback: () => this.onActionTriggered('export-xls')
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
      'EIA Final Evaluation - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  ngOnInit() {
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
    this.isLoadingObjectives = true;
    let request$: Observable<any>;

    const currentPage = this.data.currentPage || 1;

    switch (this.type) {
      case 'me':
        request$ = this.apiVariations.getAllN1(currentPage);
        break;
      case 'n1':
        request$ = this.apiVariations.getAllN1(currentPage);
        break;
      case 'n2':
        request$ = this.apiVariations.getAllN2(currentPage);
        break;
      case 'all-my-collaborators':
        request$ = this.apiVariations.getAllCollaborators(currentPage);
        break;
      default:
        this.isLoadingObjectives = false;
        return;
    }
    request$.subscribe({
      next: (response) => {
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
      },
      error: () => {
        this.employees = [];
        this.isLoadingObjectives = false;
      },
    });
  }

  mapTableTitle(type: string): string {
    switch (type) {
      case 'me':
        return 'My EIA Final Evaluation';
      case 'n1':
        return 'My EIA N-1 Final Evaluations';
      case 'n2':
        return 'My EIA N-2 Final Evaluations';
      case 'all-my-collaborators':
        return 'All My EIA Collaborators Final Evaluations';
      default:
        return 'EIA Employee Final Evaluations';
    }
  }

  private setDocumentTitle(type: string): void {
    const base =
      "HrValue centralise l'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.";
    let prefix = '';

    switch (type) {
      case 'me':
        prefix = 'My EIA Final Evaluation';
        break;
      case 'n1':
        prefix = 'My EIA N-1 Final Evaluations';
        break;
      case 'n2':
        prefix = 'My EIA N-2 Final Evaluations';
        break;
      case 'all-my-collaborators':
        prefix = 'All My EIA Collaborators Final Evaluations';
        break;
      default:
        prefix = 'EIA Employee Final Evaluations';
    }

    this.title.setTitle(`${prefix} - ${base}`);
  }

  private initFilterItems() {
    return [
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Structure',
        placeholder: 'Select',
        data: ['DRHA', 'FORM', 'PGCH'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Classification',
        placeholder: 'Select',
        data: ['IC', 'AM'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Category',
        placeholder: 'Select',
        data: ['13C', '15C', '16A'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown' as const,
        labelText: 'Position',
        placeholder: 'Select',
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
      { field: 'fullName', header: 'Full Name' },
      { field: 'positionString', header: 'Position', width: '300' },
      { field: 'orgEntity.fullName', displayFields: ['orgEntity.fullName'], header: 'Structure' },
      { field: 'totalGoals', header: '# Goals', centerAlign: true },
      { field: 'status', header: 'Status', isBadge: true, centerAlign: true },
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
        label: 'Refresh',
        icon: 'pi pi-refresh',
        styleClass: 'p-button-lg p-button-rounded btn-custom-dark mr-10',
        action: 'refresh',
        callback: () => this.onActionTriggered('refresh')
      },
      {
        label: 'Export',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-excel mr-10',
        action: 'export-xls',
        callback: () => this.onActionTriggered('export-xls')
      },
    ];

    if (this.type === 'n1') {
      baseButtons.push({
        label: 'My Calendar',
        icon: 'pi pi-calendar',
        styleClass: 'p-button-lg p-button-rounded btn-calendar mr-10',
        action: 'my-calendar',
        callback: () => this.onActionTriggered('my-calendar')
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
        this.exportService.exportToExcel(this.employees, this.columns, 'EIA Final Evaluations');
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
    this.notificationService.success('Planning completed successfully.');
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
      { legend: 'Initialized', count: response.totalInitialized, taux: response.totalInitializedPercent, cardBgColor: '#2d3436', cardBorderColor: '#9e9e9e', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Fixed', count: response.totalFixed, taux: response.totalFixedPercent, cardBgColor: '#42A5F5', cardBorderColor: '#42A5F5', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Reviewed', count: response.totalReviewed, taux: response.totalReviewedPercent, cardBgColor: '#7986cb', cardBorderColor: '#5c6bc0', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Accepted', count: response.totalAccepted, taux: response.totalAcceptedPercent, cardBgColor: '#048C04', cardBorderColor: '#048C04', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Validated', count: response.totalValidated, taux: response.totalValidatedPercent, cardBgColor: '#00936e', cardBorderColor: '#00936e', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Approved', count: response.totalApproved, taux: response.totalApprovedPercent, cardBgColor: '#673ab7', cardBorderColor: '#673ab7', legendColor: '#ffffff', countColor: '#ffffff' },
    ];
    this.isLoadingStatistics = false;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
} 