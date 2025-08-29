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

// Interfaces pour l'exécution
interface ProcessExecution {
  id: number;
  processName: string;
  processType: string;
  entityName: string;
  status: string;
  progress: number;
  startDate: string;
  expectedEndDate: string;
  responsible: string;
}

interface EntityExecution {
  id: number;
  entityName: string;
  entityType: string;
  processCount: number;
  averageProgress: number;
  globalStatus: string;
  lastUpdate: string;
}

interface ResponsibleExecution {
  id: number;
  responsibleName: string;
  function: string;
  processCount: number;
  averageProgress: number;
  globalStatus: string;
  lastActivity: string;
}

interface ProcessStep {
  id: number;
  stepName: string;
  description: string;
  status: string;
  plannedDate: string;
  actualDate: string;
  responsible: string;
}

@Component({
  selector: 'app-execution',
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
  templateUrl: './execution.component.html',
  styleUrls: ['./execution.component.scss']
})
export class ExecutionComponent implements OnInit {
  @ViewChild('dt') dt: any;
  
  // Propriétés pour les onglets
  activeTabIndex = 0;
  
  // Données des tableaux
  executionData: ProcessExecution[] = [];
  entityExecutionData: EntityExecution[] = [];
  responsibleExecutionData: ResponsibleExecution[] = [];
  
  // Propriétés pour les modals
  selectedProcess: ProcessExecution | null = null;
  processSteps: ProcessStep[] = [];
  
  // Propriétés pour les tableaux PrimeNG
  loading = false;
  globalFilter = '';
  
  // Filtres
  filterItems: FilterItem[] = [];
  
  // Statistiques
  totalProcesses = 0;
  completedProcesses = 0;
  inProgressProcesses = 0;
  delayedProcesses = 0;
  globalExecutionProgress = 0;

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Exécution des Processus - Administration PVCH');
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
          { label: 'Processus RH', value: 'hr_process' },
          { label: 'Processus Formation', value: 'training_process' },
          { label: 'Processus Évaluation', value: 'evaluation_process' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un type...',
        labelText: 'Type de processus',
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
    // Données de test pour les processus
    this.executionData = [
      {
        id: 1,
        processName: 'Processus de recrutement',
        processType: 'hr_process',
        entityName: 'Direction RH',
        status: 'in_progress',
        progress: 65,
        startDate: '2024-01-01',
        expectedEndDate: '2024-03-31',
        responsible: 'Jean Dupont'
      },
      {
        id: 2,
        processName: 'Processus de formation',
        processType: 'training_process',
        entityName: 'Service Formation',
        status: 'completed',
        progress: 100,
        startDate: '2024-01-01',
        expectedEndDate: '2024-02-28',
        responsible: 'Marie Martin'
      }
    ];

    // Données de test pour les entités
    this.entityExecutionData = [
      {
        id: 1,
        entityName: 'Direction RH',
        entityType: 'direction',
        processCount: 3,
        averageProgress: 75,
        globalStatus: 'in_progress',
        lastUpdate: '2024-01-15 10:30:00'
      }
    ];

    // Données de test pour les responsables
    this.responsibleExecutionData = [
      {
        id: 1,
        responsibleName: 'Jean Dupont',
        function: 'Responsable RH',
        processCount: 2,
        averageProgress: 80,
        globalStatus: 'in_progress',
        lastActivity: '2024-01-15 14:20:00'
      }
    ];
  }

  private calculateStatistics(): void {
    this.totalProcesses = this.executionData.length;
    this.completedProcesses = this.executionData.filter(p => p.status === 'completed').length;
    this.inProgressProcesses = this.executionData.filter(p => p.status === 'in_progress').length;
    this.delayedProcesses = this.executionData.filter(p => p.status === 'delayed').length;
    
    const totalProgress = this.executionData.reduce((sum, process) => sum + process.progress, 0);
    this.globalExecutionProgress = this.executionData.length > 0 ? Math.round(totalProgress / this.executionData.length) : 0;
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

  // Méthodes pour les processus
  viewProcessDetails(process: ProcessExecution): void {
    this.selectedProcess = process;
    this.loadProcessSteps(process.id);
    // Ouvrir le modal
    const modal = document.getElementById('processDetailsModal');
    if (modal) {
      // Utiliser Bootstrap pour ouvrir le modal
      (window as any).bootstrap.Modal.getOrCreateInstance(modal).show();
    }
  }

  downloadProcessReport(process: ProcessExecution): void {
    console.log('Téléchargement du rapport pour:', process.processName);
    // Logique de téléchargement à implémenter
  }

  // Méthodes pour les entités
  viewEntityProcesses(entity: EntityExecution): void {
    console.log('Voir les processus de l\'entité:', entity.entityName);
    // Logique à implémenter
  }

  // Méthodes pour les responsables
  viewResponsibleProcesses(responsible: ResponsibleExecution): void {
    console.log('Voir les processus du responsable:', responsible.responsibleName);
    // Logique à implémenter
  }

  // Méthodes utilitaires
  private loadProcessSteps(processId: number): void {
    // Charger les étapes du processus
    this.processSteps = [
      {
        id: 1,
        stepName: 'Initialisation',
        description: 'Démarrage du processus',
        status: 'completed',
        plannedDate: '2024-01-01',
        actualDate: '2024-01-01',
        responsible: 'Jean Dupont'
      },
      {
        id: 2,
        stepName: 'Collecte des données',
        description: 'Récupération des informations',
        status: 'in_progress',
        plannedDate: '2024-01-15',
        actualDate: '2024-01-20',
        responsible: 'Marie Martin'
      },
      {
        id: 3,
        stepName: 'Validation',
        description: 'Contrôle qualité',
        status: 'pending',
        plannedDate: '2024-02-15',
        actualDate: '',
        responsible: 'Pierre Durand'
      }
    ];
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

  getProgressBarClass(progress: number): string {
    if (progress >= 80) return 'bg-success';
    if (progress >= 50) return 'bg-warning';
    return 'bg-danger';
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
