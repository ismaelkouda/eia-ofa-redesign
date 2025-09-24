import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';
import { TabViewModule } from 'primeng/tabview';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { FileUploadModule } from 'primeng/fileupload';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { BulkUploadModalComponent, BulkUploadConfig } from '@shared/components/bulk-upload-modal';
import { AgentsService } from './services/agents.service';
import { Agent } from './interfaces/agents';
import { Subject } from 'rxjs';
import { jsonToFormData } from '@shared/utils/utils';
import { NotificationService } from '@core/services/notification.service';
import { FilterDataService } from '@shared/services/filter-data.service';
import { CampaignSettingsUseCases } from '@application/use-cases/modules/campaign-settings/campaign-settings.usecases';
import { ApiVariationsUseCases } from '@application/use-cases/modules/api-variations/api-variations.usecases';
import { API_VARIATIONS_REPOSITORY } from '@core/tokens/modules/api-variations/api-variations-repository.token';
import { ApiVariationsRepositoryImpl } from '@data/repositories/modules/api-variations/api-variations.repository.impl';
import { FinalCampaignUseCases } from '@application/use-cases/modules/final-campaign/final-campaign.usecases';
import { FINAL_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/final-campaign/final-campaign-repository.token';
import { FinalCampaignRepositoryImpl } from '@data/repositories/modules/final-campaign/final-campaign.repository.impl';
import { HalfwayCampaignUseCases } from '@application/use-cases/modules/halfway-campaign/halfway-campaign.usecases';
import { HALFWAY_CAMPAIGN_REPOSITORY } from '@core/tokens/modules/halfway-campaign/halfway-campaign-repository.token';
import { HalfwayCampaignRepositoryImpl } from '@data/repositories/modules/halfway-campaign/halfway-campaign.repository.impl';
import { ReportingRepositoryImpl } from '@data/repositories/modules/reporting/reporting.repository.impl';
import { CampaignSettingsRepositoryImpl } from '@data/repositories/modules/campaign-settings/campaign-settings.repository.impl';
import { REPORTING_REPOSITORY } from '@core/tokens/reporting-base-url.token';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { CAMPAIGN_SETTINGS_REPOSITORY } from '@core/tokens/modules/campaign-settings/campaign-settings-repository.token';

@Component({
  selector: 'app-agents',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    TableComponent,
    TranslateModule,
    FilterComponent,
    ActionButtonsComponent,
    TabViewModule,
    DialogModule,
    ButtonModule,
    FileUploadModule,
    TableModule,
    InputTextModule,
    TooltipModule,
    BulkUploadModalComponent
  ],
  templateUrl: './agents.component.html',
  styleUrls: ['./agents.component.scss'],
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
export class AgentsComponent implements OnInit, OnDestroy {
  filteredAgents: any[] = [];

  cadres: any[] = [];
  agentsMaitrise: any[] = [];
  ouvriersEmployes: any[] = [];

  filters = {
    direction: '',
    structure: '',
    classification: '',
    employeeId: '',
    name: ''
  };

  data: Pagination = {
    count: 50,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  filterItems: FilterItem[] = [];
  actionButtons: ActionButton[];
  actionButtonsTable: TableActionButton[];

  // Modal d'ajout en masse
  showBulkAddModal = false;
  selectedFile: File | null = null;
  fileName = 'Aucun fichier choisi';
  bulkUploadConfig: BulkUploadConfig = {
    title: 'Ajouter agents en masse',
    fileTypes: ['.xlsx', '.xls', '.csv'],
    templateUrl: '/assets/templates/agents-template.xlsx',
    instructions: 'Assurez-vous que votre fichier respecte le format du modèle téléchargé. <strong>Les colonnes doivent être dans l\'ordre exact</strong> et contenir toutes les informations requises.',
    acceptExtensions: '.xlsx,.xls,.csv'
  };

  loading = false;
  globalFilter = '';
  selectedAgents: Agent[] = [];

  columns: ColumnDefinition[] = [];
  globalFilterFields = ['employeeId', 'fullName', 'organizationalEntityName', 'gender', 'contractType', 'organizationalEntityName', 'direction', 'classification'];
  searchTerm: string = '';

  private agentsService = inject(AgentsService);

  public readonly isLoading$ = this.agentsService.isLoading$;

  generalDirections: any[] = [];
  structures: any[] = [];

  private readonly destroy$ = new Subject<void>();

  requetsAM: any;
  requetsIC: any;
  requetsOE: any;
  public requestsAMPagination: any;
  public requestsICPagination: any;
  public requestsOEPagination: any;
  isLoading: boolean = true;
  directionCode: string;
  organizationalEntityCode: string;
  classificationCode: string;
  employeeId: string;
  fullName: string
  constructor(
    private exportService: ExportService,
    private notificationService: NotificationService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
    private filterDataService: FilterDataService
  ) {}

  ngOnInit(): void {
    this.titleService.setTitle('Liste des Agents - HrValue centralise la gestion des agents et du capital humain');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.initFilterItems();
    this.loadAgentsDatas(this.data.currentPage);

    this.loadGeneralDirectionsDatas();
  }

  private loadGeneralDirectionsDatas(): void {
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

  private loadStructuresDatas(directionCode: any): void {

    this.agentsService.loadStructures(directionCode).subscribe({
      next: (result) => {
        if (!result.error && result.data) {
          this.structures = result.data;
          this.initFilterItems();
        }
      },
      error: (err) => {
        console.error('Erreur de requête', err);
      },
    });
  }

  loadAgentsDatas(currentPage: number): void {    
    this.isLoading = true;

    this.agentsService
      .getAgents(currentPage, this.directionCode ?? '', this.organizationalEntityCode ?? '', this.classificationCode ?? '', this.employeeId ?? '', this.fullName ?? '')
      .subscribe({
        next: (result) => {
          if (!result.error && result.data) {
            this.data = result.data;
            this.requetsAM = result.data.AM.data;
            this.requetsIC = result.data.IC.data;
            this.requetsOE = result.data.OE.data;
            this.requestsAMPagination = result.data.AM;
            this.requestsICPagination = result.data.IC;
            
            this.requestsOEPagination = result.data.OE;
          }

          this.isLoading = false;
        },
        error: (err) => {
          console.error('Erreur de requête', err);
          this.isLoading = false;
        },
      });
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'employeeId', header: 'CODE', centerAlign: true, width: '120' },
      { field: 'fullName', header: 'NOM & PRENOMS', width: '350' },
      { field: 'categoryCode', header: 'CATEGORIE', centerAlign: true, width: '100' },
      { field: 'gender', header: 'SEXE', centerAlign: true, width: '80' },
      { field: 'contractType', header: 'TYPE CONTRAT', centerAlign: true, width: '120' },
      { field: 'organizationalEntityName', header: 'STRUCTURE', width: '350' },
      { field: 'directionCode', header: 'DIRECTION', width: '150' },
      // { field: 'classification', header: 'CLASSIFICATION', width: '150' },
    ];
  }

  // public getActionButtonsForUserProfile(r: any): TableActionButton[] {
  //   const commonButtons: TableActionButton[] = [
  //     {
  //       label: '',
  //       icon: 'pi pi-eye',
  //       styleClass: 'p-button-rounded p-button-dark p-button-text p-button-sm mr-10',
  //       callback: (rowData: any) => this.viewAgent(rowData)
  //     },
  //     {
  //       label: '',
  //       icon: 'pi pi-pencil',
  //       styleClass: 'p-button p-button-secondary p-button-sm p-button-rounded mr-10',
  //       callback: (rowData: any) => this.editAgent(rowData)
  //     }
  //   ];

  //   return [...commonButtons];
  // }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: this.generalDirections,
        type: 'dropdown',
        value: this.directionCode,
        placeholder: 'Sélectionner',
        labelText: 'Direction',
        optionFilterLabel: 'name',
        callbackFunction: (value: any) => this.onDirectionValueChange(value)
      },
      {
        col: 2,
        data: this.structures,
        type: 'dropdown',
        value: this.organizationalEntityCode,
        placeholder: 'Sélectionner',
        labelText: 'Structure',
        optionFilterLabel: 'name',
        callbackFunction: (value: any) => this.onStructureValueChange(value),
      },
      {
        col: 2,
        data: '',
        type: 'input',
        value: this.employeeId,
        placeholder: 'Ex: 1493',
        labelText: 'Matricule',
        callbackFunction: (value: any) => this.onMatriculeValueChange(value),
      },
      {
        col: 2,
        data: '',
        type: 'input',
        value: this.fullName,
        placeholder: 'Nom ou Prénoms',
        labelText: 'Nom ou Prénoms',
        callbackFunction: (value: any) => this.onFullNameValueChange(value),
      },
    ];
  }

  private initActionButtonsTable() {
    return [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'btn btn-info btn-sm action-btn',
        callback: (rowData: any) => this.viewAgent(rowData)
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        styleClass: 'btn btn-warning btn-sm action-btn',
        callback: (rowData: any) => this.editAgent(rowData)
      },
    ];
  }

  onActionTriggered(action: string) {
    switch (action) {
      case 'add-agent':
        this.addAgent();
        break;
      case 'add-bulk':
        this.addBulkAgents();
        break;
      case 'refresh':
        this.loadAgents();
        break;
      case 'export-xls':
        this.exportService.exportToExcel(this.filteredAgents, this.columns, 'Liste des agents');
        break;
      case 'export':
        // Géré par le composant enfant si on l'adapte
        break;
    }
  }

  onSearch(term: string) {
    this.searchTerm = term;
  }

  onFilter() {
    console.log('GENERALE Filtres appliqués, rechargement des données...', this.filters);
    this.loadAgentsDatas(this.data.currentPage);
  }

  onDirectionValueChange(value: any) {
    this.directionCode = value?.code;
    console.log('Direction choisie:', value);
    if (!this.directionCode) {
      this.directionCode = '';
      this.structures = [];
      this.initFilterItems();
      return
    };
    this.loadStructuresDatas(this.directionCode);
  }
  onStructureValueChange(value: any) {
    this.organizationalEntityCode = value?.code
  }
  onClassificationValueChange(value: any) {
    this.classificationCode = value?.code;
  }
  onMatriculeValueChange(value: any) {
    this.employeeId = value;
  }
  onFullNameValueChange(value: any) {
    this.fullName = value;
  }

  resetFilters() {
    this.filters = {
      direction: '',
      structure: '',
      classification: '',
      employeeId: '',
      name: ''
    };

    // Réinitialiser aussi les filterItems
    this.filterItems.forEach(item => {
      item.value = '';
    });

    // Appliquer le filtrage
    this.onFilter();
  }


  private initActionButtons() {
    return [
      {
        label: 'Ajouter un agent',
        icon: 'pi pi-plus',
        styleClass: 'p-button-lg p-button-rounded btn-success mr-10',
        action: 'add-agent',
      },
      {
        label: 'Ajouter en masse',
        icon: 'pi pi-upload',
        styleClass: 'p-button-lg p-button-rounded btn-info mr-10',
        action: 'add-bulk',
      },
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-success mr-10',
        action: 'export-xls',
      },
    ];
  }

  loadAgents(): void {
    // this.filteredAgents = [...this.agents];
    // this.updateAgentsByClassification();
    // this.data.total = this.agents.length;
    // this.data.count = this.agents.length;
  }

  // Ajouter un agent
  addAgent() {
    this.router.navigate(['add'], { relativeTo: this.route });
  }

  // Ajouter des agents en masse
  addBulkAgents() {
    this.openBulkAddModal();
  }

  // Modifier un agent
<<<<<<< HEAD
  editAgent(agent: Agent) {
=======
  editAgent(agent: any) {
    console.log('Modifier l\'agent:', agent);
>>>>>>> origin/feat/capital-humain
    // Navigation vers la page d'édition avec l'ID de l'agent
    this.router.navigate(['edit', agent.employeeId], { relativeTo: this.route });
  }

  // Visualiser un agent
<<<<<<< HEAD
  viewAgent(agent: Agent) {
=======
  viewAgent(agent: any) {
    console.log('Visualiser l\'agent:', agent);
>>>>>>> origin/feat/capital-humain
    // Navigation vers la page de visualisation avec l'ID de l'agent
    this.router.navigate(['view', agent.employeeId], { relativeTo: this.route });
  }

  // Exporter les données par classification
  exportDataByClassification(classification: string) {
    let dataToExport: any[] = [];
    let fileName = '';

    switch (classification) {
      case 'Cadre':
        dataToExport = this.cadres;
        fileName = 'Liste des Cadres';
        break;
      case 'Agent Maîtrise':
        dataToExport = this.agentsMaitrise;
        fileName = 'Liste des Agents Maîtrise';
        break;
      case 'Ouvrier Employé':
        dataToExport = this.ouvriersEmployes;
        fileName = 'Liste des Ouvriers Employés';
        break;
      default:
        dataToExport = this.filteredAgents;
        fileName = 'Liste des agents';
    }

    if (dataToExport.length > 0) {
      this.exportService.exportToExcel(dataToExport, this.columns, fileName);
    } else {
    }
  }

  // Méthodes pour les statistiques
  getTotalAgents(): number {
    return this.filteredAgents.length;
  }

  getCadresCount(): number {
    return this.filteredAgents.filter(agent => agent.classification === 'Cadre').length;
  }

  getAgentsMaitriseCount(): number {
    return this.filteredAgents.filter(agent => agent.classification === 'Agent Maîtrise').length;
  }

  getOuvriersEmployesCount(): number {
    return this.filteredAgents.filter(agent => agent.classification === 'Ouvrier Employé').length;
  }

  // Méthode pour obtenir le pourcentage d'une classification
  getClassificationPercentage(classification: string): number {
    const count = this.filteredAgents.filter(agent => agent.classification === classification).length;
    return this.filteredAgents.length > 0 ? Math.round((count / this.filteredAgents.length) * 100) : 0;
  }

  // Mettre à jour les agents par classification
  // updateAgentsByClassification() {
  //   this.cadres = this.filteredAgents.filter(agent => agent.classification === 'Cadre');
  //   this.agentsMaitrise = this.filteredAgents.filter(agent => agent.classification === 'Agent Maîtrise');
  //   this.ouvriersEmployes = this.filteredAgents.filter(agent => agent.classification === 'Ouvrier Employé');
  // }

  // Méthodes pour le modal d'ajout en masse
  openBulkAddModal(): void {
    this.showBulkAddModal = true;
  }

  closeBulkAddModal(): void {
    this.showBulkAddModal = false;
  }

  onFileSelected(file: File): void {
    this.selectedFile = file;
    this.fileName = file.name;
  }

  saveBulkAgents(file: File): void {
<<<<<<< HEAD
    // Logique pour sauvegarder les agents en masse
    // Ici vous pouvez ajouter votre logique de traitement du fichier
    // Par exemple : appel à un service pour parser le fichier et sauvegarder les agents
    
    // Fermer le modal après traitement
    this.closeBulkAddModal();
=======

    if (file) {
      const payload: FormData = jsonToFormData(file);
      this.agentsService.fetchCreateAgentsBulk(
        payload,
        this.notificationService,
        () => {
          this.closeBulkAddModal();
        }
      );
    }
>>>>>>> origin/feat/capital-humain
  }

  downloadTemplate() {
    // TODO: Implémenter le téléchargement du modèle Excel/CSV
    // Créer un lien de téléchargement pour le modèle
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,Matricule,Nom,Prénoms,Catégorie,Sexe,Type Contrat,Structure,Direction,Classification';
    link.download = 'modele_agents.csv';
    link.click();
  }

  // Méthodes utilitaires pour les tables PrimeNG
  onRowSelect(event: any) {
  }

  onRowUnselect(event: any) {
  }

  onSelectionChange(event: any) {
    this.selectedAgents = event;
  }

  clearSelection() {
    this.selectedAgents = [];
  }

  // Méthode pour appliquer le filtre global
  applyGlobalFilter() {
    // Le filtre global est automatiquement appliqué par PrimeNG
    // Cette méthode peut être utilisée pour des logiques personnalisées
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
