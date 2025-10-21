import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { SearchComponent } from '@components/table/search/search.component';
import { TableComponent } from '@components/table/table.component';
import { TranslateModule } from '@ngx-translate/core';
import { ActionButtonsComponent } from '@components/action-buttons/action-buttons.component';
import { ActionButton, ColumnDefinition, TableActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { ExportService } from '@core/services/export.service';
import { FilterItem } from '@core/interfaces/filter';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { Subject } from 'rxjs';
import { Employee } from '@pages/admin-pvch/agent-repository/agents/interfaces/agents';

@Component({
  selector: 'app-agents-entity',
  standalone: true,
  imports: [
    CommonModule,
    SearchComponent,
    TableComponent,
    TranslateModule,
    ActionButtonsComponent,
    ButtonModule,
    TableModule,
    TooltipModule,
  ],
  templateUrl: './agents-entity.component.html',
  styleUrls: ['./agents-entity.component.scss'],
})
export class AgentsEntityComponent implements OnInit, OnDestroy {
  @Input() agents: any;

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
  globalFilter = '';
  selectedAgents: Employee[] = [];

  columns: ColumnDefinition[] = [];
  globalFilterFields = ['employeeId', 'fullName', 'organizationalEntityName', 'gender', 'contractType', 'organizationalEntityName', 'direction', 'classification'];
  searchTerm: string = '';
  filteredAgents: any[] = [];
  private readonly destroy$ = new Subject<void>();

  constructor(
    private exportService: ExportService,
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute,
  ) { }

  ngOnInit(): void {
    this.titleService.setTitle('Liste des Agents - HrValue centralise la gestion des agents et du capital humain');
    this.columns = this.initColumns();
    this.actionButtons = this.initActionButtons();
    this.actionButtonsTable = this.initActionButtonsTable();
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

  private initActionButtons() {
    return [
      {
        label: 'Exporter',
        icon: 'pi pi-file-excel',
        styleClass: 'p-button-lg p-button-rounded btn-success mr-10',
        action: 'export-xls',
      },
    ];
  }

  loadAgents(): void {
  }

  // Ajouter un agent
  addAgent() {
    this.router.navigate(['add'], { relativeTo: this.route });
  }

  // Modifier un agent
  editAgent(agent: Employee) {
    console.log('Modifier l\'agent:', agent);
    // Navigation vers la page d'édition avec l'ID de l'agent
    this.router.navigate(['edit', agent.employeeId], { relativeTo: this.route });
  }

  // Visualiser un agent
  viewAgent(agent: Employee) {
    console.log('Visualiser l\'agent:', agent);
    // Navigation vers la page de visualisation avec l'ID de l'agent
    this.router.navigate(['view', agent.employeeId], { relativeTo: this.route });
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

  downloadTemplate() {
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
