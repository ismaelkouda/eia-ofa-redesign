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
import { Agent, Employee } from './interfaces/agents';
import { combineLatest, Subject, take, takeUntil } from 'rxjs';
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

interface DropdownOption {
  name: string;
  value: string;
}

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

  columns: ColumnDefinition[] = [];
  globalFilterFields = ['employeeId', 'fullName', 'organizationalEntityName', 'gender', 'contractType', 'organizationalEntityName', 'direction', 'classification'];
  searchTerm: string = '';

  filters = {
    direction: '',
    structure: '',
    classification: '',
    matricule: '',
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

  // Données pour les dropdowns
  // directions: DropdownOption[] = [];
  // structures: DropdownOption[] = [];
  // classifications: DropdownOption[] = [];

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

  // Propriétés pour les tables PrimeNG
  loading = false;
  globalFilter = '';
  selectedAgents: Agent[] = [];

  private agentsService = inject(AgentsService);

  public agentsAM: any[] = [];
  public readonly agentsAM$ = this.agentsService.agentsAM$;
  public readonly agentsAMPagination$ = this.agentsService.agentsAMPagination$;

  public readonly agentsIC$ = this.agentsService.agentsIC$;
  public readonly agentsICPagination$ = this.agentsService.agentsICPagination$;

  public readonly agentsOE$ = this.agentsService.agentsOE$;
  public readonly agentsOEPagination$ = this.agentsService.agentsOEPagination$;

  public readonly isLoading$ = this.agentsService.isLoading$;

  generalDirections: any[] = [];
  structures: any[] = [];
  classifications: any[] = [];

  private readonly destroy$ = new Subject<void>();

  constructor(
    private exportService: ExportService,
    private notificationService: NotificationService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
    private filterDataService: FilterDataService
  ) { }

  ngOnInit(): void {
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
    this.loadAgents();
    this.titleService.setTitle('Liste des Agents - HrValue centralise la gestion des agents et du capital humain');
    this.fetchPage();
    this.agentsService.fetchGeneralDirections();
    this.agentsService.fetchStructures();
    this.agentsService.fetchClassifications();

    this.agentsService.generalDirections$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.generalDirections = data ?? [];
        this.updateFilterItems();
      });

    this.agentsService.structures$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.structures = data ?? [];
        this.updateFilterItems();
      });

    this.agentsService.classifications$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.classifications = data ?? [];
        this.updateFilterItems();
      });

    this.agentsService.agentsAM$
      .pipe(takeUntil(this.destroy$))
      .subscribe(data => {
        this.agentsAM = data.map((agentAM: any) => {
          return {
            ...agentAM,
            actions: this.getActionButtonsForUserProfile(agentAM),
          };
        });
        this.updateFilterItems();
      });
    this.initFilterItems();
  }

  public fetchPage(page?: number, filter?: Partial<Agent>) {
    combineLatest([
      this.agentsService.dataFilter$,
      this.agentsService.agentsAMPagination$,
    ])
      .pipe(take(1))
      .subscribe(([filterData, pagination]) => {
        const currentPage = page
          ? page.toString()
          : (pagination?.currentPage?.toString() ?? '1'); // ✅ sécurité

        this.agentsService.fetchAgents(
          { ...filterData, ...filter },
          currentPage
        );
      });
  }

  public getActionButtonsForUserProfile(r: any): TableActionButton[] {
    const commonButtons: TableActionButton[] = [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'p-button-rounded p-button-dark p-button-text p-button-sm mr-10',
        callback: (rowData: any) => this.viewAgent(rowData)
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        styleClass: 'p-button p-button-secondary p-button-sm p-button-rounded mr-10',
        callback: (rowData: any) => this.editAgent(rowData)
      }
    ];

    return [...commonButtons];
  }

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: this.generalDirections,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Direction',
        optionFilterLabel: 'name',
        callbackFunction: (value: any) => this.onFilterValueChange('direction', value),
      },
      {
        col: 2,
        data: this.structures,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Structure',
        optionFilterLabel: 'name',
        callbackFunction: (value: any) => this.onFilterValueChange('structure', value),
      },
      {
        col: 2,
        data: this.classifications,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Classification',
        optionFilterLabel: 'description',
        callbackFunction: (value: any) => this.onFilterValueChange('classification', value),
      },
      {
        col: 2,
        data: '',
        type: 'input',
        value: '',
        placeholder: 'Ex: 1493',
        labelText: 'Matricule',
        callbackFunction: (value: any) => this.onFilterValueChange('matricule', value),
      },
      {
        col: 2,
        data: '',
        type: 'input',
        value: '',
        placeholder: 'Nom ou Prénoms',
        labelText: 'Nom ou Prénoms',
        callbackFunction: (value: any) => this.onFilterValueChange('name', value),
      },
    ];
  }

  private updateFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: this.generalDirections,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Direction',
        optionFilterLabel: 'name',
        callbackFunction: (value: any) => this.onFilterValueChange('direction', value),
      },
      {
        col: 2,
        data: this.structures,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Structure',
        optionFilterLabel: 'name',
        callbackFunction: (value: any) => this.onFilterValueChange('structure', value),
      },
      {
        col: 2,
        data: this.classifications,
        type: 'dropdown',
        value: '',
        placeholder: 'Sélectionner',
        labelText: 'Classification',
        optionFilterLabel: 'description',
        callbackFunction: (value: any) => this.onFilterValueChange('classification', value),
      },
      {
        col: 2,
        data: '',
        type: 'input',
        value: '',
        placeholder: 'Ex: 1493',
        labelText: 'Matricule',
        callbackFunction: (value: any) => this.onFilterValueChange('matricule', value),
      },
      {
        col: 2,
        data: '',
        type: 'input',
        value: '',
        placeholder: 'Nom ou Prénoms',
        labelText: 'Nom ou Prénoms',
        callbackFunction: (value: any) => this.onFilterValueChange('name', value),
      },
    ];
  }


  onFilter() {
    console.log('Filtres appliqués, rechargement des données...');

    // this.filteredAgents = this.agents.filter(agent => {
    // const matchesDirection = !this.filters.direction || agent.direction === this.filters.direction;
    // const matchesStructure = !this.filters.structure || agent.structure === this.filters.structure;
    // const matchesClassification = !this.filters.classification || agent.classification === this.filters.classification;
    // const matchesMatricule = !this.filters.matricule || agent.matricule.toLowerCase().includes(this.filters.matricule.toLowerCase());
    // const matchesName = !this.filters.name ||
    //   agent.nom.toLowerCase().includes(this.filters.name.toLowerCase()) ||
    //   agent.prenoms.toLowerCase().includes(this.filters.name.toLowerCase());

    // return matchesDirection && matchesStructure && matchesClassification &&
    //   matchesMatricule && matchesName;
    // return matchesDirection && matchesStructure && matchesClassification &&
    //   matchesMatricule;
    // });

    // Mettre à jour les agents par classification
    this.updateAgentsByClassification();

    this.data.total = this.filteredAgents.length;
    this.data.count = this.filteredAgents.length;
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

  private initActionButtonsTable() {
    return [
      {
        label: '',
        icon: 'pi pi-eye',
        styleClass: 'p-button-rounded p-button-dark p-button-text p-button-sm mr',
        callback: (rowData: any) => this.viewAgent(rowData)
      },
      {
        label: '',
        icon: 'pi pi-pencil',
        styleClass: 'p-button-rounded p-button-secondary p-button-text p-button-sm mr',
        callback: (rowData: any) => this.editAgent(rowData)
      },
    ];
  }

  // Méthode appelée quand un filtre change
  onFilterValueChange(filterName: string, value: any) {
    switch (filterName) {
      case 'direction':
        this.filters.direction = value;
        break;
      case 'structure':
        this.filters.structure = value;
        break;
      case 'classification':
        this.filters.classification = value;
        break;
      case 'matricule':
        this.filters.matricule = value;
        break;
      case 'name':
        this.filters.name = value;
        break;
    }

    // Appliquer le filtrage
    this.onFilter();
  }

  resetFilters() {
    this.filters = {
      direction: '',
      structure: '',
      classification: '',
      matricule: '',
      name: ''
    };

    // Réinitialiser aussi les filterItems
    this.filterItems.forEach(item => {
      item.value = '';
    });

    // Réinitialiser les agents filtrés
    // this.filteredAgents = [...this.agents];
    // this.updateAgentsByClassification();
    // this.data.total = this.agents.length;
    // this.data.count = this.agents.length;

    // Appliquer le filtrage
    this.onFilter();
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'employeeId', header: 'CODE', centerAlign: true, width: '120' },
      { field: 'fullName', header: 'NOM & PRENOMS', width: '200' },
      { field: 'organizationalEntityName', header: 'CATEGORIE', centerAlign: true, width: '100' },
      { field: 'gender', header: 'SEXE', centerAlign: true, width: '80' },
      { field: 'contractType', header: 'TYPE CONTRAT', centerAlign: true, width: '120' },
      { field: 'organizationalEntityName', header: 'STRUCTURE', width: '120' },
      { field: 'positionName', header: 'DIRECTION', width: '150' },
      { field: 'classification', header: 'CLASSIFICATION', width: '150' },
    ];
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

  onSearch(term: string) {
    this.searchTerm = term;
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

  // Ajouter un agent
  addAgent() {
    this.router.navigate(['add'], { relativeTo: this.route });
  }

  // Ajouter des agents en masse
  addBulkAgents() {
    this.openBulkAddModal();
  }

  // Modifier un agent
  editAgent(agent: any) {
    console.log('Modifier l\'agent:', agent);
    // Navigation vers la page d'édition avec l'ID de l'agent
    this.router.navigate(['edit', agent.id], { relativeTo: this.route });
  }

  // Visualiser un agent
  viewAgent(agent: any) {
    console.log('Visualiser l\'agent:', agent);
    // Navigation vers la page de visualisation avec l'ID de l'agent
    this.router.navigate(['view', agent.id], { relativeTo: this.route });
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
      console.log(`Aucun agent trouvé pour la classification: ${classification}`);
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
  updateAgentsByClassification() {
    this.cadres = this.filteredAgents.filter(agent => agent.classification === 'Cadre');
    this.agentsMaitrise = this.filteredAgents.filter(agent => agent.classification === 'Agent Maîtrise');
    this.ouvriersEmployes = this.filteredAgents.filter(agent => agent.classification === 'Ouvrier Employé');
  }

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
  }

  downloadTemplate() {
    // TODO: Implémenter le téléchargement du modèle Excel/CSV
    console.log('Téléchargement du modèle');
    // Créer un lien de téléchargement pour le modèle
    const link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,Matricule,Nom,Prénoms,Catégorie,Sexe,Type Contrat,Structure,Direction,Classification';
    link.download = 'modele_agents.csv';
    link.click();
  }

  // Méthodes utilitaires pour les tables PrimeNG
  onRowSelect(event: any) {
    console.log('Agent sélectionné:', event.data);
  }

  onRowUnselect(event: any) {
    console.log('Agent désélectionné:', event.data);
  }

  onSelectionChange(event: any) {
    this.selectedAgents = event;
    console.log('Agents sélectionnés:', this.selectedAgents);
  }

  clearSelection() {
    this.selectedAgents = [];
  }

  // Méthode pour appliquer le filtre global
  applyGlobalFilter() {
    // Le filtre global est automatiquement appliqué par PrimeNG
    // Cette méthode peut être utilisée pour des logiques personnalisées
    console.log('Filtre global appliqué:', this.globalFilter);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

}
