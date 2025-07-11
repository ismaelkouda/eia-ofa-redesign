import { Component, Input, OnDestroy, OnInit, Inject, Optional } from '@angular/core';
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
import { NotificationService } from '@core/services/notification.service';
import { MenuItem } from 'primeng/api';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_REPOSITORY } from '@core/tokens/reporting-base-url.token';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { ObjectiveJournalModalComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objective-journal-modal.component';
import { DynamicMenuService } from '@shared/services/dynamic-menu.service';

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
  ],
  providers: [
    ApiVariationsUseCases,
    { provide: API_VARIATIONS_REPOSITORY, useClass: ApiVariationsRepositoryImpl },
    ReportingUseCases,
    { provide: REPORTING_REPOSITORY, useClass: ReportingRepositoryImpl },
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
  employee: any;
  showJournalModal = false;
  journalEntries: any[] = [];
  selectedEmployee: any = null;
  loadingJournalCode: string | null = null;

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
      this.type = params['type'] || this.type;
      if (!this.type) {
        this.setDocumentTitle('n1');
        this.tableTitle = this.mapTableTitle('n1');
        this.initActionButtons();
        this.currentView = 'n1';
      } else {
        this.setDocumentTitle(this.type);
        this.tableTitle = this.mapTableTitle(this.type);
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
    switch (this.type) {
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
        this.isLoadingStatistics = false;
        this.initActionButtons();
      },
      error: () => {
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
      default:
        prefix = 'Employés';
    }

    this.title.setTitle(`${prefix} - ${base}`);
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        type: 'dropdown',
        labelText: 'Structure',
        placeholder: 'Sélectionner',
        data: ['DRHA', 'FORM', 'PGCH'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown',
        labelText: 'Classification',
        placeholder: 'Sélectionner',
        data: ['IC', 'AM'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown',
        labelText: 'Catégorie',
        placeholder: 'Sélectionner',
        data: ['13C', '15C', '16A'].map((value) => ({ label: value, value })),
        value: null,
        optionFilterLabel: 'label',
      },
      {
        col: 2,
        type: 'dropdown',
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
      { field: 'employeeId', header: 'Mle', centerAlign: true, width: '80' },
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
    this.showPlanModal = false;
    this.loadObjectivesByCategory();
  }

  handlePlanSuccess(response: any) {
    console.log('Planification réussie:', response);
    this.notificationService.success('La planification a été effectuée avec succès.');
  }

  handlePlanError(errorMessage: string) {
    console.error('Erreur de planification:', errorMessage);
    this.notificationService.error(errorMessage);
  }

  closePlanModal() {
    this.showPlanModal = false;
    this.selectedRow = null;
  }

  private mapStatisticsToCards(response: any): void {
    this.statisticsCards = [
      { legend: 'Total', count: response.total, hideTaux: true, cardBgColor: '#ffffff', cardBorderColor: '#000000', legendColor: '#000000', countColor: '#000000' },
      { legend: 'Initialisés', count: response.totalInitialized, taux: response.totalInitializedPercent, cardBgColor: '#2d3436', cardBorderColor: '#9e9e9e', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Fixés', count: response.totalFixed, taux: response.totalFixedPercent, cardBgColor: '#42A5F5', cardBorderColor: '#42A5F5', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Revus', count: response.totalReviewed, taux: response.totalReviewedPercent, cardBgColor: '#7986cb', cardBorderColor: '#5c6bc0', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Acceptés', count: response.totalAccepted, taux: response.totalAcceptedPercent, cardBgColor: '#048C04', cardBorderColor: '#048C04', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Validés', count: response.totalValidated, taux: response.totalValidatedPercent, cardBgColor: '#00936e', cardBorderColor: '#00936e', legendColor: '#ffffff', countColor: '#ffffff' },
      { legend: 'Approuvés', count: response.totalApproved, taux: response.totalApprovedPercent, cardBgColor: '#673ab7', cardBorderColor: '#673ab7', legendColor: '#ffffff', countColor: '#ffffff' },
    ];
    this.isLoadingStatistics = false;
  }

  getPlannedInterviews(): any[] {
    return this.employees
      .filter((emp: any) => emp.isPlanned && emp.planForDate)
      .map((emp: any, idx: number) => ({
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
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId], { state: { employee: row } });
    }
  }

  // Méthode pour valider la revue d'un objectif (N+1)
  onValidateReviewObjective(row: any): void {
    if (row && row.employeeId) {
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId], { state: { employee: row } });
    }
  }

  // Méthode pour accepter un objectif (Agent)
  onAcceptObjective(row: any): void {
    if (row && row.employeeId) {
      this.router.navigate(['/api-variations/employee/me/details', row.employeeId], { state: { employee: row } });
    }
  }

  // Méthode pour approuver un objectif (N+2)
  onApproveObjective(row: any): void {
    if (row && row.employeeId) {
      this.router.navigate(['/api-variations/employee/n2/details', row.employeeId], { state: { employee: row } });
    }
  }

  // Méthode pour valider un objectif (N+1)
  onValidateObjective(row: any): void {
    if (row && row.employeeId) {
      this.router.navigate(['/api-variations/employee/n1/details', row.employeeId], { state: { employee: row } });
    }
  }

  // Méthode pour valider tous les objectifs (N+1)
  onValidateAllObjectivesWithComment(): void {
    // Pour l'instant, on navigue vers la page de détails
    if (this.employees.length > 0) {
      const firstEmployee = this.employees[0];
      this.router.navigate(['/api-variations/employee/n1/details', firstEmployee.employeeId], { state: { employee: firstEmployee } });
    }
  }

  onViewJournal(row: any) {
    this.loadingJournalCode = row.employeeId;
    this.journalEntries = [];
    this.showJournalModal = false;
    this.selectedEmployee = row;
    
    // Construire l'API number au format API-XXXX-YYYY
    // Utiliser l'année de l'API si disponible, sinon l'année courante
    const year = row.year || row.apiYear || new Date().getFullYear();
    const apiNumber = `API-${row.employeeId}-${year}`;
    
    this.reportingUseCases.getEmployeeJournal(apiNumber).subscribe({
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

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

}
