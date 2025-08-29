import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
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

// Interfaces pour les entités et liens
interface AgentEntity {
  id: number;
  agentId: number;
  agentName: string;
  agentMatricule: string;
  entityId: number;
  entityName: string;
  entityType: string;
  role: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}



@Component({
  selector: 'app-agent-entity',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    InputTextModule,
    TooltipModule,
    ButtonModule,
    TabViewModule,
    DropdownModule,
    FilterComponent
  ],
  templateUrl: './agent-entity.component.html',
  styleUrls: ['./agent-entity.component.scss']
})
export class AgentEntityComponent implements OnInit {
  @ViewChild('dt') dt: any;
  
  // Propriété Math pour utilisation dans le template
  Math = Math;

  // Données des onglets de gestion des affectations
  activeTabIndex = 0;
  
  // Onglet 1: Affectations en Cours - Agents actuellement affectés à des entités
  activeLinks: AgentEntity[] = [];
  
  // Onglet 2: Vue par Entité - Synthèse des affectations par entité organisationnelle
  entitiesWithAgents: any[] = [];
  
  // Propriétés pour les modals
  selectedEntity: any = null;
  agentSearchTerm: string = '';
  availableAgents: any[] = [];
  entityAgents: any[] = [];
  
  // Propriétés pour l'affectation d'agent
  selectedEntityForAssignment: any = null;
  selectedAgentsForAssignment: any[] = [];
  
  // Pagination des agents
  currentPage: number = 1;
  pageSize: number = 10;
  
  // Propriétés pour la réaffectation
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

  constructor(
    private router: Router,
    private titleService: Title
  ) {}

  ngOnInit(): void {
    // Initialiser la page de gestion des affectations
    this.titleService.setTitle('Gestion des Affectations Agents-Entités - HrValue');
    this.initFilterItems();
    this.loadMockData();
    
    // Réinitialiser les sélections
    this.selectedAgentsForReassignment = [];
  }

  loadMockData(): void {
    // Simuler le chargement des données d'affectation
    this.loading = true;
    
    setTimeout(() => {
             // Affectations en cours
       this.activeLinks = [
        {
          id: 1,
          agentId: 123,
          agentName: 'BOUADI JOSEPH',
          agentMatricule: '1493',
          entityId: 1,
          entityName: 'Direction des Ressources Humaines',
          entityType: 'direction',
          role: 'Responsable',
          startDate: '2023-01-15',
          isActive: true,
          createdAt: '2023-01-15T08:00:00Z',
          updatedAt: '2023-01-15T08:00:00Z'
        },
        {
          id: 2,
          agentId: 456,
          agentName: 'MARTIN MARIE',
          agentMatricule: '2789',
          entityId: 2,
          entityName: 'Structure Formation',
          entityType: 'structure',
          role: 'Membre',
          startDate: '2023-03-20',
          isActive: true,
          createdAt: '2023-03-20T09:00:00Z',
          updatedAt: '2023-03-20T09:00:00Z'
        },
        {
          id: 3,
          agentId: 789,
          agentName: 'DUBOIS PIERRE',
          agentMatricule: '3456',
          entityId: 3,
          entityName: 'Service Recrutement',
          entityType: 'service',
          role: 'Chef de service',
          startDate: '2022-11-10',
          isActive: true,
          createdAt: '2022-11-10T10:00:00Z',
          updatedAt: '2022-11-10T10:00:00Z'
        }
      ];

             



      // Vue par entité
      this.entitiesWithAgents = [
        {
          id: 1,
          entityName: 'Direction des Ressources Humaines',
          entityType: 'direction',
          level: 1,
          isActive: true,
          agentCount: 3
        },
        {
          id: 2,
          entityName: 'Structure Formation',
          entityType: 'structure',
          level: 2,
          isActive: true,
          agentCount: 2
        },
        {
          id: 3,
          entityName: 'Service Recrutement',
          entityType: 'service',
          level: 2,
          isActive: true,
          agentCount: 1
        }
      ];



      this.loading = false;
    }, 500);
  }



  // Méthodes pour les tableaux PrimeNG
  onRowSelect(event: any): void {
    console.log('Row selected:', event.data);
  }

  onRowUnselect(event: any): void {
    console.log('Row unselected:', event.data);
  }

  onSelectionChange(event: any): void {
    console.log('Selection changed:', event);
  }

  clearSelection(): void {
    this.selectedLinks = [];
  }

  applyGlobalFilter(event: any): void {
    this.globalFilter = event.target.value;
  }

  // Actions d'affectation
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
    this.loadAvailableAgents();
    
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
    this.loadMockData();
  }











  addAgentToEntity(entity: any): void {
    this.selectedEntity = entity;
    this.loadAvailableAgents();
    // Ouvrir le modal
    const modal = new (window as any).bootstrap.Modal(document.getElementById('viewAgentsModal'));
    modal.show();
  }

  viewEntityAgents(entity: any): void {
    this.selectedEntity = entity;
    this.loadEntityAgents(entity);
    // Ouvrir le modal
    const modal = new (window as any).bootstrap.Modal(document.getElementById('viewAgentsModal'));
    modal.show();
  }

  loadAvailableAgents(): void {
    // Simuler le chargement des agents disponibles
    this.availableAgents = [
      { matricule: '1234', nom: 'DUPONT JEAN', fonction: 'Ingénieur' },
      { matricule: '5678', nom: 'MARTIN SOPHIE', fonction: 'Analyste' },
      { matricule: '9012', nom: 'DURAND PIERRE', fonction: 'Technicien' }
    ];
  }

  loadEntityAgents(entity: any): void {
    // Simuler le chargement des agents de l'entité
    this.entityAgents = [
      { matricule: '1493', nom: 'BOUADI JOSEPH', role: 'Responsable', dateAffectation: '2023-01-15' },
      { matricule: '2789', nom: 'MARTIN MARIE', role: 'Membre', dateAffectation: '2023-03-20' }
    ];
  }

  selectAgentForAssignment(agent: any): void {
    const index = this.selectedAgentsForAssignment.findIndex(a => a.matricule === agent.matricule);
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
    
    console.log('Confirmation d\'affectation:', {
      agents: this.selectedAgentsForAssignment,
      entity: this.selectedEntityForAssignment
    });
    
    // Ici, vous pouvez implémenter la logique d'affectation
    // Par exemple, appeler un service API
    
    // Fermer le modal
    const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('assignAgentModal'));
    modal.hide();
    
    // Recharger les données
    this.loadMockData();
  }
  
  assignAgentToEntity(agent: any): void {
    console.log('Affecter l\'agent', agent, 'à l\'entité', this.selectedEntity);
    // Logique pour affecter l'agent à l'entité
    // Fermer le modal
    const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('viewAgentsModal'));
    modal.hide();
  }

  editAgentRole(agent: any): void {
    console.log('Modifier le rôle de l\'agent', agent);
    // Logique pour modifier le rôle de l'agent
  }

  removeAgentFromEntity(agent: any): void {
    console.log('Retirer l\'agent', agent, 'de l\'entité', this.selectedEntity);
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
    console.log(`Filtre ${filterName} changé vers:`, value);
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
  getActiveAgentsCount(): number {
    return this.entityAgents ? this.entityAgents.length : 0;
  }
  
  getMainRoles(): string {
    if (!this.entityAgents || this.entityAgents.length === 0) {
      return 'Aucun';
    }
    
    const roles = this.entityAgents.map(agent => agent.role);
    const uniqueRoles = [...new Set(roles)];
    return uniqueRoles.slice(0, 3).join(', ');
  }
  
  // Getter pour filtrer les agents disponibles
  get filteredAvailableAgents(): any[] {
    if (!this.agentSearchTerm) {
      return this.availableAgents;
    }
    
    const searchTerm = this.agentSearchTerm.toLowerCase();
    return this.availableAgents.filter(agent => 
      agent.nom.toLowerCase().includes(searchTerm) ||
      agent.matricule.toLowerCase().includes(searchTerm) ||
      agent.fonction.toLowerCase().includes(searchTerm)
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

  // Méthodes de pagination
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Méthode pour réinitialiser la pagination lors de la recherche
  onAgentSearchChange(): void {
    this.currentPage = 1;
  }
  
  // Méthodes utilitaires pour le template
  isAgentSelected(agent: any): boolean {
    return this.selectedAgentsForAssignment.some(a => a.matricule === agent.matricule);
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
    console.log('Voir les détails de l\'agent:', agent);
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
      console.log('Données actualisées avec succès');
    }, 1000);
  }

  // Méthode pour exporter les données
  exportData(): void {
    console.log('Export des données...');
    
    // Préparer les données à exporter
    const exportData = {
      activeLinks: this.activeLinks,
      entitiesWithAgents: this.entitiesWithAgents,
      exportDate: new Date().toISOString(),
      totalRecords: this.activeLinks.length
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
    console.log('Export terminé avec succès');
  }

}
