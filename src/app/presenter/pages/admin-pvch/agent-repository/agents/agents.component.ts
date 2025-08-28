import { Component, OnInit } from '@angular/core';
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
import { CourseStatus, CourseStatusInfo } from '@core/constants/status.enum';

interface Agent {
  id: number;
  matricule: string;
  nom: string;
  prenoms: string;
  nomComplet: string;
  categorie: string;
  sexe: string;
  typeContrat: string;
  structure: string;
  direction: string;
  classification: string;
}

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
    BulkUploadModalComponent,
  ],
  templateUrl: './agents.component.html',
  styleUrls: ['./agents.component.scss'],
})
export class AgentsComponent implements OnInit {
  agents: Agent[] = [];
  filteredAgents: Agent[] = [];
  
  // Agents par classification pour les onglets
  cadres: Agent[] = [];
  agentsMaitrise: Agent[] = [];
  ouvriersEmployes: Agent[] = [];
  
  columns: ColumnDefinition[] = [];
  globalFilterFields = ['matricule', 'nomComplet', 'structure', 'direction', 'classification'];
  searchTerm: string = '';
  
  // Filtres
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
  directions: DropdownOption[] = [];
  structures: DropdownOption[] = [];
  classifications: DropdownOption[] = [];
  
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
  
  constructor(
    private exportService: ExportService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.initFilterItems();
    this.updateDropdownData();
    this.loadAgents();
    this.titleService.setTitle('Liste des Agents - HrValue centralise la gestion des agents et du capital humain');
  }

  onFilter() {
    this.filteredAgents = this.agents.filter(agent => {
      const matchesDirection = !this.filters.direction || agent.direction === this.filters.direction;
      const matchesStructure = !this.filters.structure || agent.structure === this.filters.structure;
      const matchesClassification = !this.filters.classification || agent.classification === this.filters.classification;
      const matchesMatricule = !this.filters.matricule || agent.matricule.toLowerCase().includes(this.filters.matricule.toLowerCase());
      const matchesName = !this.filters.name || 
        agent.nom.toLowerCase().includes(this.filters.name.toLowerCase()) ||
        agent.prenoms.toLowerCase().includes(this.filters.name.toLowerCase());
      
      return matchesDirection && matchesStructure && matchesClassification && 
             matchesMatricule && matchesName;
    });
    
    // Mettre à jour les agents par classification
    this.updateAgentsByClassification();
    
    this.data.total = this.filteredAgents.length;
    this.data.count = this.filteredAgents.length;
  }

  // Méthode appelée quand un filtre change
  onFilterValueChange(filterName: string, value: any) {
    // Mettre à jour le filtre correspondant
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
    this.filteredAgents = [...this.agents];
    this.updateAgentsByClassification();
    this.data.total = this.agents.length;
    this.data.count = this.agents.length;
    
    // Appliquer le filtrage
    this.onFilter();
  }

  private initColumns(): ColumnDefinition[] {
    return [
      { field: 'matricule', header: 'MATRICULE', centerAlign: true, width: '120' },
      { field: 'nomComplet', header: 'NOM & PRENOMS', width: '200' },
      { field: 'categorie', header: 'CATEGORIE', centerAlign: true, width: '100' },
      { field: 'sexe', header: 'SEXE', centerAlign: true, width: '80' },
      { field: 'typeContrat', header: 'TYPE CONTRAT', centerAlign: true, width: '120' },
      { field: 'structure', header: 'STRUCTURE', width: '120' },
      { field: 'direction', header: 'DIRECTION', width: '150' },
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

  private initFilterItems() {
    this.filterItems = [
      {
        col: 2,
        data: this.directions,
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
        optionFilterLabel: 'name',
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

  updateDropdownData() {
    this.directions = [
      { name: 'Direction Générale', value: 'Direction Générale' },
      { name: 'Ressources Humaines', value: 'Ressources Humaines' },
      { name: 'Finance', value: 'Finance' },
      { name: 'Marketing', value: 'Marketing' },
      { name: 'Production', value: 'Production' }
    ];
    
    this.structures = [
      { name: 'MCONT', value: 'MCONT' },
      { name: 'MTERM', value: 'MTERM' },
      { name: 'DRHA', value: 'DRHA' },
      { name: 'FORM', value: 'FORM' }
    ];
    
    this.classifications = [
      { name: 'Cadre', value: 'Cadre' },
      { name: 'Agent Maîtrise', value: 'Agent Maîtrise' },
      { name: 'Ouvrier Employé', value: 'Ouvrier Employé' }
    ];
    
    // Mettre à jour les filtres avec les nouvelles données
    this.initFilterItems();
  }

  loadAgents(): void {
    this.agents = [
      { id: 1, matricule: '1493', nom: 'BOUADI', prenoms: 'JOSEPH', nomComplet: 'BOUADI JOSEPH', categorie: '15C', sexe: 'M', typeContrat: 'DI', structure: 'MCONT', direction: 'Direction Générale', classification: 'Cadre' },
      { id: 2, matricule: '1494', nom: 'KONAN KOUAME', prenoms: 'ALAIN', nomComplet: 'KONAN KOUAME ALAIN', categorie: '15A', sexe: 'M', typeContrat: 'DI', structure: 'MTERM', direction: 'Ressources Humaines', classification: 'Agent Maîtrise' },
      { id: 3, matricule: '1506', nom: 'TIEMOKO', prenoms: 'HONORE', nomComplet: 'TIEMOKO HONORE', categorie: '13C', sexe: 'M', typeContrat: 'DI', structure: 'DRHA', direction: 'Finance', classification: 'Ouvrier Employé' },
      { id: 4, matricule: '1531', nom: 'IRIE BI TRA', prenoms: 'VICTOR PAUL EDEN', nomComplet: 'IRIE BI TRA VICTOR PAUL EDEN', categorie: '14A', sexe: 'M', typeContrat: 'DI', structure: 'FORM', direction: 'Marketing', classification: 'Agent Maîtrise' },
      { id: 5, matricule: '1541', nom: 'YOBOUE Epse YOBOUET AHOU', prenoms: 'STEPHANETTE', nomComplet: 'YOBOUE Epse YOBOUET AHOU STEPHANETTE', categorie: '15A', sexe: 'F', typeContrat: 'DI', structure: 'FORM', direction: 'Production', classification: 'Agent Maîtrise' },
      { id: 6, matricule: '1542', nom: 'KOUASSI', prenoms: 'MARIE', nomComplet: 'KOUASSI MARIE', categorie: '15C', sexe: 'F', typeContrat: 'DI', structure: 'MCONT', direction: 'Direction Générale', classification: 'Cadre' },
      { id: 7, matricule: '1543', nom: 'TRAORE', prenoms: 'PIERRE', nomComplet: 'TRAORE PIERRE', categorie: '13A', sexe: 'M', typeContrat: 'DI', structure: 'DRHA', direction: 'Finance', classification: 'Ouvrier Employé' },
      { id: 8, matricule: '1544', nom: 'DIALLO', prenoms: 'FATOU', nomComplet: 'DIALLO FATOU', categorie: '14B', sexe: 'F', typeContrat: 'DI', structure: 'FORM', direction: 'Marketing', classification: 'Agent Maîtrise' },
      { id: 9, matricule: '1545', nom: 'KOUASSI', prenoms: 'JEAN', nomComplet: 'KOUASSI JEAN', categorie: '16A', sexe: 'M', typeContrat: 'CDI', structure: 'MCONT', direction: 'Direction Générale', classification: 'Cadre' },
      { id: 10, matricule: '1546', nom: 'TOURE', prenoms: 'FATOU', nomComplet: 'TOURE FATOU', categorie: '14C', sexe: 'F', typeContrat: 'CDI', structure: 'MTERM', direction: 'Ressources Humaines', classification: 'Agent Maîtrise' }
    ];
    
    this.filteredAgents = [...this.agents];
    this.updateAgentsByClassification();
    this.data.total = this.agents.length;
    this.data.count = this.agents.length;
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
  editAgent(agent: Agent) {
    console.log('Modifier l\'agent:', agent);
    // Navigation vers la page d'édition avec l'ID de l'agent
    this.router.navigate(['edit', agent.id], { relativeTo: this.route });
  }

  // Visualiser un agent
  viewAgent(agent: Agent) {
    console.log('Visualiser l\'agent:', agent);
    // Navigation vers la page de visualisation avec l'ID de l'agent
    this.router.navigate(['view', agent.id], { relativeTo: this.route });
  }

  // Exporter les données par classification
  exportDataByClassification(classification: string) {
    let dataToExport: Agent[] = [];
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
    // Logique pour sauvegarder les agents en masse
    console.log('Sauvegarde des agents en masse avec le fichier:', file.name);
    
    // Ici vous pouvez ajouter votre logique de traitement du fichier
    // Par exemple : appel à un service pour parser le fichier et sauvegarder les agents
    
    // Fermer le modal après traitement
    this.closeBulkAddModal();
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
}
