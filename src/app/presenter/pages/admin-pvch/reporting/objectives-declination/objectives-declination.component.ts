import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { FilterComponent } from '@components/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';

// Interfaces pour les objectifs
interface EntityObjective {
  id: number;
  entityName: string;
  entityType: string;
  objectivesCount: number;
  declinationLevel: number;
  globalStatus: string;
  lastUpdate: string;
}

interface Objective {
  id: number;
  objectiveName: string;
  description: string;
  entityName: string;
  declinationLevel: number;
  status: string;
  priority: string;
  deadline: string;
}

@Component({
  selector: 'app-objectives-declination',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    TabViewModule,
    ButtonModule,
    TooltipModule,
    FilterComponent
  ],
  templateUrl: './objectives-declination.component.html',
  styleUrls: ['./objectives-declination.component.scss']
})
export class ObjectivesDeclinationComponent implements OnInit {
  @ViewChild('dt') dt: any;
  
  // Propriétés pour les onglets
  activeTabIndex = 0;
  
  // Données des tableaux
  entityObjectivesData: EntityObjective[] = [];
  objectivesData: Objective[] = [];
  
  // Propriétés pour les modals
  selectedEntity: EntityObjective | null = null;
  entityObjectives: Objective[] = [];
  
  // Propriétés pour les tableaux PrimeNG
  loading = false;
  globalFilter = '';
  
  // Filtres
  filterItems: FilterItem[] = [];
  
  // Statistiques
  totalObjectives = 0;
  completedObjectives = 0;
  inProgressObjectives = 0;
  delayedObjectives = 0;
  globalDeclinationLevel = 0;

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Objectifs de déclinaison');
    this.initializeFilterItems();
    this.loadMockData();
    this.calculateStatistics();
  }

  private initializeFilterItems(): void {
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'En cours', value: 'in_progress' },
          { label: 'Terminé', value: 'completed' },
          { label: 'En retard', value: 'delayed' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un statut...',
        labelText: 'Statut',
        value: ''
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Haute', value: 'high' },
          { label: 'Moyenne', value: 'medium' },
          { label: 'Basse', value: 'low' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir une priorité...',
        labelText: 'Priorité',
        value: ''
      },
      {
        col: 3,
        data: null,
        type: 'input',
        placeholder: 'Rechercher par entité...',
        labelText: 'Entité',
        value: ''
      }
    ];
  }

  private loadMockData(): void {
    // Données de test pour les entités
    this.entityObjectivesData = [
      {
        id: 1,
        entityName: 'Direction RH',
        entityType: 'direction',
        objectivesCount: 5,
        declinationLevel: 75,
        globalStatus: 'in_progress',
        lastUpdate: '2024-01-15 10:30:00'
      },
      {
        id: 2,
        entityName: 'Service Formation',
        entityType: 'service',
        objectivesCount: 3,
        declinationLevel: 90,
        globalStatus: 'completed',
        lastUpdate: '2024-01-14 15:45:00'
      }
    ];

    // Données de test pour les objectifs
    this.objectivesData = [
      {
        id: 1,
        objectiveName: 'Améliorer la formation continue',
        description: 'Mise en place d\'un programme de formation continue',
        entityName: 'Direction RH',
        declinationLevel: 80,
        status: 'in_progress',
        priority: 'high',
        deadline: '2024-06-30'
      },
      {
        id: 2,
        objectiveName: 'Optimiser les processus RH',
        description: 'Révision et amélioration des processus RH',
        entityName: 'Service Formation',
        declinationLevel: 95,
        status: 'completed',
        priority: 'medium',
        deadline: '2024-03-31'
      }
    ];
  }

  private calculateStatistics(): void {
    this.totalObjectives = this.objectivesData.length;
    this.completedObjectives = this.objectivesData.filter(o => o.status === 'completed').length;
    this.inProgressObjectives = this.objectivesData.filter(o => o.status === 'in_progress').length;
    this.delayedObjectives = this.objectivesData.filter(o => o.status === 'delayed').length;
    
    const totalDeclination = this.entityObjectivesData.reduce((sum, entity) => sum + entity.declinationLevel, 0);
    this.globalDeclinationLevel = this.entityObjectivesData.length > 0 ? Math.round(totalDeclination / this.entityObjectivesData.length) : 0;
  }

  // Méthodes pour les filtres
  onFilter(): void {
    console.log('Filtre appliqué');
    // Logique de filtrage à implémenter
  }

  // Méthodes pour les actions
  exportReport(): void {
    console.log('Export du rapport');
    // Logique d'export à implémenter
  }

  refreshData(): void {
    this.loading = true;
    setTimeout(() => {
      this.loadMockData();
      this.calculateStatistics();
      this.loading = false;
    }, 1000);
  }

  // Méthodes pour les entités
  viewEntityObjectives(entity: EntityObjective): void {
    this.selectedEntity = entity;
    this.loadEntityObjectives(entity.id);
    // Ouvrir le modal
    const modal = document.getElementById('entityObjectivesModal');
    if (modal) {
      // Utiliser Bootstrap pour ouvrir le modal
      (window as any).bootstrap.Modal.getOrCreateInstance(modal).show();
    }
  }

  downloadEntityReport(entity: EntityObjective): void {
    console.log('Téléchargement du rapport pour:', entity.entityName);
    // Logique de téléchargement à implémenter
  }

  // Méthodes pour les objectifs
  viewObjectiveDetails(objective: Objective): void {
    console.log('Voir les détails de l\'objectif:', objective.objectiveName);
    // Logique à implémenter
  }

  // Méthodes utilitaires
  private loadEntityObjectives(entityId: number): void {
    // Charger les objectifs de l'entité
    this.entityObjectives = this.objectivesData.filter(o => 
      this.entityObjectivesData.find(e => e.id === entityId)?.entityName === o.entityName
    );
  }

  // Méthodes pour les labels et classes CSS
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'in_progress': 'En cours',
      'completed': 'Terminé',
      'delayed': 'En retard',
      'pending': 'En attente'
    };
    return labels[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    const classes: { [key: string]: string } = {
      'in_progress': 'bg-warning',
      'completed': 'bg-success',
      'delayed': 'bg-danger',
      'pending': 'bg-secondary'
    };
    return classes[status] || 'bg-secondary';
  }

  getDeclinationLevelClass(level: number): string {
    if (level >= 80) return 'bg-success';
    if (level >= 50) return 'bg-warning';
    return 'bg-danger';
  }

  getPriorityLabel(priority: string): string {
    const labels: { [key: string]: string } = {
      'high': 'Haute',
      'medium': 'Moyenne',
      'low': 'Basse'
    };
    return labels[priority] || priority;
  }

  getPriorityBadgeClass(priority: string): string {
    const classes: { [key: string]: string } = {
      'high': 'bg-danger',
      'medium': 'bg-warning',
      'low': 'bg-info'
    };
    return classes[priority] || 'bg-secondary';
  }

  getEntityTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'direction': 'Direction',
      'structure': 'Structure',
      'service': 'Service'
    };
    return labels[type] || type;
  }
}
