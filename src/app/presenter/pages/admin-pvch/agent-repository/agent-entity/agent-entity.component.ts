import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';
import { TabViewModule } from 'primeng/tabview';
import { DropdownModule } from 'primeng/dropdown';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AgentsEntityService } from './services/agent-entity.service';
import { ConfirmDialogComponent } from '@shared/component/confirm-dialog/confirm-dialog.component';
import { AgentEntity } from './interfaces/agent-entity';
import { NotificationService } from '@core/services/notification.service';
import { ExportService } from '@core/services/export.service';
import { Pagination } from '@core/interfaces/pagination';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_REPOSITORY } from '@core/tokens/reporting-base-url.token';
import { CampaignSettingsUseCases } from '@application/use-cases/modules/campaign-settings/campaign-settings.usecases';
import { CAMPAIGN_SETTINGS_REPOSITORY } from '@core/tokens/modules/campaign-settings/campaign-settings-repository.token';
import { FilterDataService } from '@shared/services/filter-data.service';
import { CampaignSettingsRepositoryImpl } from '@data/repositories/modules/campaign-settings/campaign-settings.repository.impl';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { DialogModule } from 'primeng/dialog';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { TableComponent } from '@components/table/table.component';
import { SearchComponent } from '@components/table/search/search.component';
import { AgentOperatorEntity } from '@domain/entities/agent-operator.entity';
import { BehaviorSubject, combineLatest, map, startWith } from 'rxjs';
import { AgentsService } from '../agents/services/agents.service';

@Component({
  selector: 'app-agent-entity',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    TableModule,
    TableComponent,
    TranslateModule,
    ActionButtonsComponent,
    DialogModule,
    InputTextModule,
    TooltipModule,
    ButtonModule,
    TabViewModule,
    DropdownModule,
    FilterComponent,
    ConfirmDialogComponent
  ],
  templateUrl: './agent-entity.component.html',
  styleUrls: ['./agent-entity.component.scss'],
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
    CampaignSettingsUseCases,
    { provide: CAMPAIGN_SETTINGS_REPOSITORY, useClass: CampaignSettingsRepositoryImpl },
    FilterDataService,
  ],
})
export class AgentEntityComponent implements OnInit {
  @ViewChild('dt') dt: any;

  Math = Math;

  entitiesWithAgents: any[] = [];

  selectedEntity: any = null;
  agentSearchTerm: string = '';
  availableAgents: any[] = [];

  // Propriétés pour l'affectation d'agent
  selectedEntityForAssignment: any = null;
  selectedAgentsForAssignment: any[] = [];

  currentPage: number = 1;
  pageSize: number = 10;

  selectedAgentsForReassignment: any[] = [];
  newEntityForReassignment: any = null;
  newRoleForReassignment: string = '';
  

  
  // Propriétés pour les tableaux PrimeNG
  loading = false;
  globalFilter = '';
  selectedLinks: AgentEntity[] = [];

  
  // Filtres
  filterItems: FilterItem[] = [];
  
  // Options de filtres
  entityTypeOptions = [
    { label: 'Direction', value: 'direction' },
    { label: 'Structure', value: 'structure' },
    { label: 'Service', value: 'service' },
    { label: 'Unité', value: 'unite' }
  ];

  roleOptions = [
    { label: 'Membre', value: 'membre' },
    { label: 'Responsable', value: 'responsable' },
    { label: 'Chef de service', value: 'chef_service' },
    { label: 'Directeur', value: 'directeur' }
  ];

  statusOptions = [
    { label: 'Actif', value: 'active' },
    { label: 'Inactif', value: 'inactive' }
  ];

  private agentsEntityService = inject(AgentsEntityService);
    private agentsService = inject(AgentsService);
  columns: ColumnDefinition[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];
  @ViewChild('confirmDialog') confirmDialog!: ConfirmDialogComponent;
  agentEntitySelected: any;
  agentEntities: AgentEntity[] = [];
  filterItems: FilterItem[] = [];
  loading = false;
  title: string = '';
  text: string = '';
  searchTerm: string = '';
  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };
  globalFilterFields = [
    'organizationalEntityCode',
    'organizationalEntityName',
    'employeesCount',
  ];
  
  generalDirections: any[] = [];
  directionCode: string = '';
  organizationnalEntityCode: string = '';
  statut: string = '';
  searchText: string = '';

  payload: any = {
    employees: [],
    organizationalEntityCode: ""
  };
  // Agents disponibles depuis le service

  // Subject pour le terme de recherche
  private agentSearchTerm$ = new BehaviorSubject<string>('');

  // Pagination state
  private currentPage$ = new BehaviorSubject<number>(1);

  // Flux combiné : agents filtrés + pagination
  readonly paginatedAgents$ = combineLatest([
    this.agentSearchTerm$.pipe(startWith('')),
    this.currentPage$.pipe(startWith(1))
  ]).pipe(
    map(([searchTerm, currentPage]) => {
      const filtered = this.filterAgents(searchTerm);
      return this.paginateAgents(filtered, currentPage, this.pageSize);
    })
  );
  constructor(
    private translate: TranslateService,
    private router: Router,
    private titleService: Title,
    private activatedRoute: ActivatedRoute,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private exportService: ExportService,
  ) { }

  ngOnInit(): void {
    this.titleService.setTitle('Gestion des Affectations Agents-Entités - HrValue');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();

    this.initFilterItems();
    this.loadAgentEntitiesData(this.data.currentPage);
    this.loadGeneralDirectionsDatas();
  }

  public loadGeneralDirectionsDatas(): void {
    this.agentsService.loadCategories().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.generalDirections = result.data;
          this.initFilterItems();
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'organizationalEntityCode', header: 'CODE DE L\'ENTITÉ', width: '400' },
      {
        field: 'organizationalEntityName',
        header: 'NOM DE L\'ENTITÉ',
        width: '500'
      },
      {
        field: 'employeesCount',
        header: '# AFFECTATIONS',
        centerAlign: true,
        isButton: true,
        width: '200'
      },
    ];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 3,
        data: '',
        type: 'input',
        value: this.organizationnalEntityCode,
        placeholder: 'Ex: 1493',
        labelText: 'Code',
        callbackFunction: this.callbackFunctionMatricule.bind(this),
      },
      {
        col: 3,
        data: this.generalDirections,
        value: this.directionCode,
        optionFilterLabel: 'name',
        type: 'dropdown',
        callbackFunction: this.callbackFunctionDirection.bind(this),
        placeholder: 'Sélectionner',
        labelText: 'Direction',
      }
    ];
  }

  private initActionButtons() {
    return [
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
      },
    ];
  }

  private initActionButtonsTable(): TableActionButton[] {
    return [
      // {
      //   label: 'Voir',
      //   icon: 'pi pi-eye',
      //   styleClass: 'btn btn-info btn-sm action-btn',
      //   callback: (rowData: AgentEntity) => this.navigateByUrl(rowData, 'view'),
      // },
      {
        label: 'Affecter',
        icon: 'pi pi-arrow-right-arrow-left',
        styleClass: 'btn btn-info btn-sm action-btn',
        callback: (rowData: AgentEntity) => this.navigateByUrl(rowData, 'assignment'),
      },
    ];

    // const statusButton: TableActionButton = {
    //   label: (rowData: AgentEntity) =>
    //     rowData?.statut === 'actif' ? 'Désactiver' : 'Activer',
    //   icon: (rowData: AgentEntity) =>
    //     rowData?.statut === 'actif' ? 'pi pi-lock' : 'pi pi-unlock',
    //   styleClass: (rowData: AgentEntity) =>
    //     rowData?.statut === 'actif'
    //       ? 'btn btn-danger btn-sm action-btn'
    //       : 'btn btn-success btn-sm action-btn',
    //   callback: (rowData: AgentEntity) => this.confirm(rowData),
    // } as unknown as TableActionButton; 

    // return [...commonButtons, statusButton];
  }


  navigateByUrl(data: AgentEntity, action: 'edit' | 'view' | 'assignment' | 'view-agent' = 'view-agent'): void {
    const routePath =
      action === 'edit'
        ? `${data?.organizationalEntityCode}/edit`
        : action === 'view-agent'
          ? `${data?.organizationalEntityCode}/${data?.organizationalEntityName}/agents`
          : action === 'assignment'
            ? `${data?.organizationalEntityCode}/${data?.organizationalEntityName}/agents/assignment`
            : `${data?.organizationalEntityCode}/details`;
    this.router.navigate([routePath], { relativeTo: this.activatedRoute });
  }

  confirm(data: AgentEntity) {
    this.agentEntitySelected = data;

    if (this.agentEntitySelected.statut == 'inactif') {
      this.title = "Confirmation d'activation";
      this.text = "Êtes vous sûr(e) de vouloir d'activer le profil de supervision "
        + this.agentEntitySelected.fullName + " ?";
    } else {
      this.title = "Confirmation de désactivation";
      this.text = "Êtes vous sûr(e) de vouloir désactiver le profil de supervision "
        + this.agentEntitySelected.fullName + " ?";
    }
    this.cdr.detectChanges();

    this.confirmDialog.showAlert();
  }

  loadAgentEntitiesData(currentPage: number): void {
    this.loading = true;
    this.agentsEntityService.getAgents(
      currentPage,
      this.directionCode ?? '',
      this.organizationnalEntityCode,
    )
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.data = result.data;
            this.agentEntities = result.data.data.map((entity: any) => {
              // return {
              //   ...entity,
              //   actions: this.getActionButtonsForTeam(entity),
              // };
              return {
                ...entity,
              };
            });

          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.loading = false;
        },
      });
  }

  onFilter() {
    this.loadAgentEntitiesData(this.data.currentPage);
  }

  enableAgentEntity(uniqId: string): void {
    this.agentsEntityService.enableAgentEntity(uniqId)
      .subscribe({
        next: (result: any) => {
          if (!result.error) {
            this.notificationService.success("Profil de supervision activé avec succès");
          }
        },
        error: (err: any) => {
          console.error('Erreur de requête', err);
        },
      });
  }

  disableAgentEntity(uniqId: string): void {
    this.agentsEntityService.disableAgentEntity(uniqId)
      .subscribe({
        next: (result: any) => {
          if (!result.error) {
            this.notificationService.success("Profil de supervision desactivé avec succès");
          }
        },
        error: (err: any) => {
          console.error('Erreur de requête', err);
        },
      });
  }

  enableDisableSupervisionProfile() {
    if (this.agentEntitySelected.statut == 'inactif') {

      this.enableAgentEntity(this.agentEntitySelected.uniqId);
    } else {
      this.disableAgentEntity(this.agentEntitySelected.uniqId);
    }

    setTimeout(() => {
      this.loadAgentEntitiesData(this.data.currentPage);
    }, 1000);
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'refresh':
        this.loadAgentEntitiesData(this.data.currentPage);
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.agentEntities, this.columns,
          this.translate.instant('OPERATOR_MOVEMENTS.ACTIONS.EXPORT_FILE'));
        break;
      case 'close':
        console.log('closed');
        break;
      case 'export':
        break;
    }
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  callbackFunctionDirection(value: any) {
    console.log("directionCode", value);
    this.directionCode = value ? value.code : '';
  }

  callbackFunctionMatricule(value: any) {
    this.organizationnalEntityCode = value;
  }

  callbackFunctionStatus(value: any) {
    this.statut = value ? value.value : '';
  }

  onRowSelect(event: any): void {
  }

  onRowUnselect(event: any): void {
  }

  onSelectionChange(event: any): void {
  }

  clearSelection(): void {
    this.selectedLinks = [];
  }

  applyGlobalFilter(event: any): void {
    this.globalFilter = event.target.value;
  }

  addAgentEntity(): void {
    // Ouvrir le modal d'affectation d'agent
    this.openAssignAgentModal();
  }

  openAssignAgentModal(): void {
    // Réinitialiser les sélections
    this.selectedEntityForAssignment = null;
    this.selectedAgentsForAssignment = [];
    this.agentSearchTerm = '';
    this.currentPage = 1;

    // Charger les agents disponibles
    this.getAgentWithoutSupervisionProfile();

    // Ouvrir le modal
    const modal = new (window as any).bootstrap.Modal(document.getElementById('assignAgentModal'));
    modal.show();
  }

  editAgentEntity(link: AgentEntity): void {
    // Navigation vers le formulaire de modification d'une affectation
    this.router.navigate(['/agent-repository/agents-entities/edit', link.id]);
  }

  viewAgentEntity(link: AgentEntity): void {
    // Navigation vers la vue détaillée d'une affectation
    this.router.navigate(['/agent-repository/agents-entities/view', link.id]);
  }

  bulkReassign(): void {
    if (this.selectedAgentsForReassignment.length === 0) {
      return;
    }

    // Réinitialiser les sélections
    this.newEntityForReassignment = null;
    this.newRoleForReassignment = '';

    // Ouvrir le modal de confirmation
    const modal = new (window as any).bootstrap.Modal(document.getElementById('reassignConfirmationModal'));
    modal.show();
  }

  confirmBulkReassignment(): void {
    if (!this.newEntityForReassignment || !this.newRoleForReassignment) {
      return;
    }

    console.log('Confirmation de réaffectation:', {
      agents: this.selectedAgentsForReassignment,
      newEntity: this.newEntityForReassignment,
      newRole: this.newRoleForReassignment
    });

    // Ici, vous pouvez implémenter la logique de réaffectation
    // Par exemple, appeler un service API

    // Fermer le modal
    const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('reassignConfirmationModal'));
    modal.hide();

    // Vider la sélection
    this.selectedAgentsForReassignment = [];

    // Recharger les données
  }

  getAgentWithoutSupervisionProfile(): void {
    this.agentsEntityService.getAgentWithoutEntity().subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.availableAgents = result.data;
          // Reset de la recherche/pagination
          this.agentSearchTerm$.next('');
          this.currentPage$.next(1);
        }
      },
      error: (err) => console.error('Erreur de requête', err)
    });
  }

  addAgentToEntity(entity: any): void {
    this.selectedEntity = entity;
    this.getAgentWithoutSupervisionProfile();
    // Ouvrir le modal
    const modal = new (window as any).bootstrap.Modal(document.getElementById('viewAgentsModal'));
    modal.show();
  }


  // ✅ Mise à jour du terme de recherche
  onAgentSearchChange(term: string): void {
    this.agentSearchTerm$.next(term.toLowerCase());
    this.currentPage$.next(1);
  }

  // ✅ Méthodes utilitaires
  private filterAgents(searchTerm: string): any[] {
    if (!searchTerm) return this.availableAgents;

    return this.availableAgents.filter(agent =>
      agent.fullName.toLowerCase().includes(searchTerm) ||
      agent.employeeId.toLowerCase().includes(searchTerm) ||
      agent.email.toLowerCase().includes(searchTerm)
    );
  }

  private paginateAgents(agents: any[], currentPage: number, pageSize: number): any[] {
    const startIndex = (currentPage - 1) * pageSize;
    return agents.slice(startIndex, startIndex + pageSize);
  }

  // ✅ Navigation pagination
  nextPage(): void {
    this.currentPage$.next(this.currentPage$.value + 1);
  }

  previousPage(): void {
    if (this.currentPage$.value > 1) {
      this.currentPage$.next(this.currentPage$.value - 1);
    }
  }


  viewEntityAgents(entity: any): void {
    this.selectedEntity = entity;
    // Ouvrir le modal
    const modal = new (window as any).bootstrap.Modal(document.getElementById('viewAgentsModal'));
    modal.show();
  }

  selectAgentForAssignment(agent: any): void {
    const index = this.selectedAgentsForAssignment.findIndex(a => a.employeeId === agent.employeeId);
    if (index === -1) {
      // Ajouter l'agent à la sélection
      this.selectedAgentsForAssignment.push(agent);
    } else {
      // Retirer l'agent de la sélection
      this.selectedAgentsForAssignment.splice(index, 1);
    }
  }

  confirmAgentAssignment(): void {
    if (this.selectedAgentsForAssignment.length === 0 || !this.selectedEntityForAssignment) {
      return;
    }
    console.log("selectedEntityForAssignment", this.selectedEntityForAssignment);


    for (let agent of this.selectedAgentsForAssignment) {
      this.payload.employees.push({ employeeId: agent.employeeId })
    }
    this.payload.organizationalEntityCode = this.selectedEntityForAssignment?.organizationalEntityCode;

    this.agentsEntityService.assignmentAgent(this.payload).subscribe({
      next: (result: any) => {
        if (result.error === false) {
          this.notificationService.success("Affectation effectuée avec succès!");
          this.payload.employees = [];
          this.selectedEntityForAssignment = [];
          this.loadAgentEntitiesData(this.data.currentPage);
          this.getAgentWithoutSupervisionProfile();
        }
      },
      error: (err: any) => {
        console.error('Erreur de requête', err);
      }
    });

    // Fermer le modal
    const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('assignAgentModal'));
    modal.hide();
  }

  assignAgentToEntity(agent: any): void {
    // Logique pour affecter l'agent à l'entité
    // Fermer le modal
    const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('viewAgentsModal'));
    modal.hide();
  }

  editAgentRole(agent: any): void {
    // Logique pour modifier le rôle de l'agent
  }

  removeAgentFromEntity(agent: any): void {
    // Logique pour retirer l'agent de l'entité
  }

  // Filtres
  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: this.entityTypeOptions,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Type d\'Entité',
        optionFilterLabel: 'label',
        callbackFunction: (value: any) => this.onFilterValueChange('entityType', value),
      },
      {
        col: 2,
        data: this.roleOptions,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Rôle',
        optionFilterLabel: 'label',
        callbackFunction: (value: any) => this.onFilterValueChange('role', value),
      },
      {
        col: 2,
        data: this.statusOptions,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Statut Affectation',
        optionFilterLabel: 'label',
        callbackFunction: (value: any) => this.onFilterValueChange('status', value),
      }
    ];
  }

  onFilter() {
    // Logique pour appliquer les filtres d'affectation
    console.log('Appliquer les filtres d\'affectation');
  }

  onFilterValueChange(filterName: string, value: any) {
    // Logique pour gérer les changements de valeurs des filtres
  }

  // Utilitaires
  getEntityTypeLabel(type: string): string {
    const option = this.entityTypeOptions.find(opt => opt.value === type);
    return option ? option.label : type;
  }

  getRoleLabel(role: string): string {
    const option = this.roleOptions.find(opt => opt.value === role);
    return option ? option.label : role;
  }

  getStatusBadgeClass(isActive: boolean): string {
    return isActive ? 'badge bg-success' : 'badge bg-secondary';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Actif' : 'Inactif';
  }

  // Méthodes utilitaires pour les modals
  getActiveAgentsCount() {
    // return this.agentEntities ? this.agentEntities.length : 0;
  }

  getMainRoles() {
    // if (!this.agentEntities || this.agentEntities.length === 0) {
    //   return 'Aucun';
    // }

    // const roles = this.agentEntities.map(agent => agent.role);
    // const uniqueRoles = [...new Set(roles)];
    // return uniqueRoles.slice(0, 3).join(', ');
  }

  // Getter pour filtrer les agents disponibles
  get filteredAvailableAgents(): any[] {
    if (!this.agentSearchTerm) {
      return this.availableAgents;
    }

    const searchTerm = this.agentSearchTerm.toLowerCase();
    return this.availableAgents.filter(agent =>
      agent.fullName.toLowerCase().includes(searchTerm) ||
      agent.employeeId.toLowerCase().includes(searchTerm) ||
      agent.email.toLowerCase().includes(searchTerm)
    );
  }

  // Getter pour la pagination des agents
  get totalPages(): number {
    return Math.ceil(this.filteredAvailableAgents.length / this.pageSize);
  }

  // Getter pour les agents paginés
  get paginatedAgents(): any[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredAvailableAgents.slice(startIndex, endIndex);
  }

  // Méthodes utilitaires pour le template
  isAgentSelected(agent: any): boolean {
    return this.selectedAgentsForAssignment.some(a => a.employeeId === agent.employeeId);
  }

  getAgentButtonText(agent: any): string {
    return this.isAgentSelected(agent) ? 'Sélectionné' : 'Sélectionner';
  }

  getAgentButtonClass(agent: any): string {
    return this.isAgentSelected(agent) ? 'btn-outline-success' : 'btn-success';
  }

  getAgentIconClass(agent: any): string {
    return this.isAgentSelected(agent) ? 'pi-check' : 'pi-plus';
  }

  // Méthodes utilitaires pour la réaffectation
  isAgentSelectedForReassignment(link: any): boolean {
    return this.selectedAgentsForReassignment.some(a => a.id === link.id);
  }

  getReassignmentButtonText(link: any): string {
    return this.isAgentSelectedForReassignment(link) ? 'Sélectionné' : 'Sélectionner';
  }

  getReassignmentIconClass(link: any): string {
    return this.isAgentSelectedForReassignment(link) ? 'pi-check' : 'pi-plus';
  }

  selectAgentForReassignment(link: any): void {
    const index = this.selectedAgentsForReassignment.findIndex(a => a.id === link.id);
    if (index === -1) {
      // Ajouter l'agent à la sélection
      this.selectedAgentsForReassignment.push(link);
    } else {
      // Retirer l'agent de la sélection
      this.selectedAgentsForReassignment.splice(index, 1);
    }
  }

  viewAgentDetails(agent: any): void {
    // Ici, vous pouvez implémenter l'affichage des détails de l'agent
  }

  // Méthode pour actualiser les données
  refreshData(): void {
    this.loading = true;
    console.log('Actualisation des données...');
    
    // Simuler un délai de chargement
    setTimeout(() => {
      // Ici, vous pouvez ajouter la logique pour recharger les données
      // Par exemple, recharger les affectations actives, les entités, etc.
      // Pour l'instant, on simule juste le rechargement
      this.loading = false;
    }, 1000);
  }

  // Méthode pour exporter les données
  exportData(): void {
    console.log('Export des données...');

    // Préparer les données à exporter
    const exportData = {
      entitiesWithAgents: this.entitiesWithAgents,
      exportDate: new Date().toISOString(),
    };

    // Créer le fichier JSON pour téléchargement
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });

    // Créer le lien de téléchargement
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `liaison-agents-entites-${new Date().toISOString().split('T')[0]}.json`;

    // Déclencher le téléchargement
    link.click();

    // Nettoyer
    URL.revokeObjectURL(link.href);
  }

}
