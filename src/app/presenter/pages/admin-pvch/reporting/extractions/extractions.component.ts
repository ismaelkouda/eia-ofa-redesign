import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonModule } from 'primeng/button';
import { TabViewModule } from 'primeng/tabview';
import { DropdownModule } from 'primeng/dropdown';
import { FilterComponent } from '@shared/component/filter/filter.component';
import { FilterItem } from '@core/interfaces/filter';

// Interfaces pour les données d'extraction
interface ExtractionRequest {
  id: number;
  requestName: string;
  requestType: 'data' | 'report' | 'analysis';
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  requester: string;
  requestDate: string;
  completionDate?: string;
  priority: 'low' | 'medium' | 'high';
  description: string;
  fileFormat: 'csv' | 'excel' | 'pdf' | 'json';
  dataSource: string;
  dataType?: string;
  extractionName?: string;
  requestedBy?: string;
  progress?: number;
}

interface ExtractionHistory {
  id: number;
  extractionId: number;
  action: 'created' | 'started' | 'completed' | 'failed';
  timestamp: string;
  user: string;
  details: string;
  duration?: number;
}

interface DataSource {
  id: number;
  name: string;
  type: 'database' | 'api' | 'file' | 'external';
  status: 'active' | 'inactive' | 'maintenance';
  lastUpdate: string;
  recordCount: number;
}

interface ExtractionTemplate {
  id: number;
  templateName: string;
  dataType: string;
  frequency: string;
  description: string;
  lastUsed: string;
  usageCount: number;
}

interface ExtractionStep {
  id: number;
  stepName: string;
  status: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  details: string;
}

@Component({
  selector: 'app-extractions',
  templateUrl: './extractions.component.html',
  styleUrls: ['./extractions.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    InputTextModule,
    TooltipModule,
    ButtonModule,
    TabViewModule,
    DropdownModule,
    FilterComponent
  ]
})
export class ExtractionsComponent {
  @ViewChild('dt') dt: any;

  activeTabIndex = 0;
  loading = false;
  globalFilter = '';

  // Données des extractions
  extractionRequests: ExtractionRequest[] = [];
  extractionHistory: ExtractionHistory[] = [];
  dataSources: DataSource[] = [];
  extractionTemplates: ExtractionTemplate[] = [];
  selectedExtraction: ExtractionRequest | null = null;
  selectedDataSource: DataSource | null = null;
  extractionSteps: ExtractionStep[] = [];

  // Formulaire d'extraction
  extractionForm: FormGroup;

  // Statistiques
  totalRequests = 0;
  pendingRequests = 0;
  completedRequests = 0;
  failedRequests = 0;
  averageProcessingTime = 0;
  totalExtractions = 0;
  activeExtractionsCount = 0;
  successRate = 0;
  completedExtractions = 0;
  failedExtractions = 0;

  // Filtres
  filterItems: FilterItem[] = [];

  constructor(private fb: FormBuilder) {
    this.extractionForm = this.fb.group({
      extractionName: ['', Validators.required],
      dataType: ['', Validators.required],
      dataSource: ['', Validators.required],
      fileFormat: ['', Validators.required],
      priority: ['medium', Validators.required],
      description: ['', Validators.required]
    });

    this.initializeFilterItems();
    this.loadMockData();
    this.calculateStatistics();
  }

  initializeFilterItems(): void {
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'En attente', value: 'pending' },
          { label: 'En cours', value: 'in_progress' },
          { label: 'Terminées', value: 'completed' },
          { label: 'Échouées', value: 'failed' }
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
          { label: 'Données', value: 'data' },
          { label: 'Rapport', value: 'report' },
          { label: 'Analyse', value: 'analysis' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un type...',
        labelText: 'Type d\'extraction',
        value: ''
      },
      {
        col: 3,
        data: null,
        type: 'input',
        placeholder: 'Rechercher par nom...',
        labelText: 'Nom de la demande',
        value: ''
      }
    ];
  }

  loadMockData(): void {
    // Demandes d'extraction
    this.extractionRequests = [
      {
        id: 1,
        requestName: 'Extraction données agents Q1',
        requestType: 'data',
        status: 'completed',
        requester: 'Marie Martin',
        requestDate: '2024-01-10',
        completionDate: '2024-01-12',
        priority: 'high',
        description: 'Extraction des données de performance des agents pour le Q1 2024',
        fileFormat: 'excel',
        dataSource: 'Base de données RH',
        dataType: 'agents',
        extractionName: 'Extraction données agents Q1',
        requestedBy: 'Marie Martin',
        progress: 100
      },
      {
        id: 2,
        requestName: 'Rapport mensuel ventes',
        requestType: 'report',
        status: 'in_progress',
        requester: 'Pierre Durand',
        requestDate: '2024-01-15',
        priority: 'medium',
        description: 'Génération du rapport mensuel des ventes',
        fileFormat: 'pdf',
        dataSource: 'Système de vente',
        dataType: 'ventes',
        extractionName: 'Rapport mensuel ventes',
        requestedBy: 'Pierre Durand',
        progress: 65
      },
      {
        id: 3,
        requestName: 'Analyse clients fidèles',
        requestType: 'analysis',
        status: 'pending',
        requester: 'Sophie Bernard',
        requestDate: '2024-01-20',
        priority: 'low',
        description: 'Analyse des clients les plus fidèles',
        fileFormat: 'csv',
        dataSource: 'Base de données clients',
        dataType: 'clients',
        extractionName: 'Analyse clients fidèles',
        requestedBy: 'Sophie Bernard',
        progress: 0
      }
    ];

    // Historique des extractions
    this.extractionHistory = [
      {
        id: 1,
        extractionId: 1,
        action: 'created',
        timestamp: '2024-01-10 09:00:00',
        user: 'Marie Martin',
        details: 'Demande d\'extraction créée',
        duration: undefined
      },
      {
        id: 2,
        extractionId: 1,
        action: 'started',
        timestamp: '2024-01-10 14:30:00',
        user: 'Système',
        details: 'Traitement démarré',
        duration: undefined
      },
      {
        id: 3,
        extractionId: 1,
        action: 'completed',
        timestamp: '2024-01-12 11:15:00',
        user: 'Système',
        details: 'Extraction terminée avec succès',
        duration: 45
      }
    ];

    // Sources de données
    this.dataSources = [
      {
        id: 1,
        name: 'Base de données RH',
        type: 'database',
        status: 'active',
        lastUpdate: '2024-01-20 08:00:00',
        recordCount: 1250
      },
      {
        id: 2,
        name: 'Système de vente',
        type: 'api',
        status: 'active',
        lastUpdate: '2024-01-20 07:30:00',
        recordCount: 890
      },
      {
        id: 3,
        name: 'Base de données clients',
        type: 'database',
        status: 'active',
        lastUpdate: '2024-01-20 06:45:00',
        recordCount: 2100
      }
    ];

    // Modèles d'extraction
    this.extractionTemplates = [
      {
        id: 1,
        templateName: 'Rapport mensuel RH',
        dataType: 'rh',
        frequency: 'monthly',
        description: 'Modèle pour les rapports mensuels RH',
        lastUsed: '2024-01-01',
        usageCount: 12
      },
      {
        id: 2,
        templateName: 'Analyse ventes trimestrielle',
        dataType: 'ventes',
        frequency: 'quarterly',
        description: 'Modèle pour l\'analyse des ventes',
        lastUsed: '2024-01-01',
        usageCount: 4
      }
    ];

    // Étapes d'extraction
    this.extractionSteps = [
      {
        id: 1,
        stepName: 'Validation des données',
        status: 'completed',
        startTime: '2024-01-10 14:30:00',
        endTime: '2024-01-10 14:35:00',
        duration: 5,
        details: 'Validation des données source'
      },
      {
        id: 2,
        stepName: 'Extraction des données',
        status: 'completed',
        startTime: '2024-01-10 14:35:00',
        endTime: '2024-01-10 14:50:00',
        duration: 15,
        details: 'Extraction des données depuis la source'
      },
      {
        id: 3,
        stepName: 'Transformation',
        status: 'completed',
        startTime: '2024-01-10 14:50:00',
        endTime: '2024-01-10 15:00:00',
        duration: 10,
        details: 'Transformation des données'
      },
      {
        id: 4,
        stepName: 'Génération du fichier',
        status: 'completed',
        startTime: '2024-01-10 15:00:00',
        endTime: '2024-01-10 15:15:00',
        duration: 15,
        details: 'Génération du fichier final'
      }
    ];
  }

  calculateStatistics(): void {
    this.totalRequests = this.extractionRequests.length;
    this.pendingRequests = this.extractionRequests.filter(r => r.status === 'pending').length;
    this.completedRequests = this.extractionRequests.filter(r => r.status === 'completed').length;
    this.failedRequests = this.extractionRequests.filter(r => r.status === 'failed').length;

    this.totalExtractions = this.totalRequests;
    this.activeExtractionsCount = this.pendingRequests + this.extractionRequests.filter(r => r.status === 'in_progress').length;
    this.successRate = this.totalRequests > 0 ? Math.round((this.completedRequests / this.totalRequests) * 100) : 0;

    // Calculer le temps de traitement moyen
    const completedExtractions = this.extractionHistory.filter(h => h.action === 'completed' && h.duration);
    if (completedExtractions.length > 0) {
      const totalDuration = completedExtractions.reduce((sum, h) => sum + (h.duration || 0), 0);
      this.averageProcessingTime = Math.round(totalDuration / completedExtractions.length);
    }
  }

  onFilter(): void {
    // Logique de filtrage
    console.log('Filtrage appliqué');
  }

  exportReport(): void {
    // Logique d'export
    console.log('Export du rapport');
  }

  refreshData(): void {
    this.loading = true;
    setTimeout(() => {
      this.loadMockData();
      this.calculateStatistics();
      this.loading = false;
    }, 1000);
  }

  viewExtractionDetails(extraction: ExtractionRequest): void {
    this.selectedExtraction = extraction;
    // Charger l'historique pour cette extraction
    this.loadExtractionHistory(extraction);
  }

  downloadExtraction(extraction: ExtractionRequest): void {
    console.log('Téléchargement de l\'extraction:', extraction.requestName);
  }

  cancelExtraction(extraction: ExtractionRequest): void {
    console.log('Annulation de l\'extraction:', extraction.requestName);
  }

  viewDataSourceDetails(dataSource: DataSource): void {
    this.selectedDataSource = dataSource;
  }

  loadExtractionHistory(extraction: ExtractionRequest): void {
    // Filtrer l'historique pour cette extraction
    console.log('Chargement de l\'historique pour:', extraction.requestName);
  }

  useTemplate(template: ExtractionTemplate): void {
    console.log('Utilisation du modèle:', template.templateName);
    // Logique pour utiliser le modèle
  }

  editTemplate(template: ExtractionTemplate): void {
    console.log('Édition du modèle:', template.templateName);
    // Logique pour éditer le modèle
  }

  submitExtraction(): void {
    if (this.extractionForm.valid) {
      console.log('Soumission de l\'extraction:', this.extractionForm.value);
      // Logique pour soumettre l'extraction
    }
  }

  // Méthodes utilitaires
  getRequestTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'data': 'Données',
      'report': 'Rapport',
      'analysis': 'Analyse'
    };
    return labels[type] || type;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'in_progress': 'En cours',
      'completed': 'Terminée',
      'failed': 'Échouée'
    };
    return labels[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    const classes: { [key: string]: string } = {
      'pending': 'bg-secondary',
      'in_progress': 'bg-warning',
      'completed': 'bg-success',
      'failed': 'bg-danger'
    };
    return classes[status] || 'bg-secondary';
  }

  getPriorityLabel(priority: string): string {
    const labels: { [key: string]: string } = {
      'low': 'Faible',
      'medium': 'Moyenne',
      'high': 'Élevée'
    };
    return labels[priority] || priority;
  }

  getPriorityBadgeClass(priority: string): string {
    const classes: { [key: string]: string } = {
      'low': 'bg-info',
      'medium': 'bg-warning',
      'high': 'bg-danger'
    };
    return classes[priority] || 'bg-info';
  }

  getFileFormatLabel(format: string): string {
    const labels: { [key: string]: string } = {
      'csv': 'CSV',
      'excel': 'Excel',
      'pdf': 'PDF',
      'json': 'JSON'
    };
    return labels[format] || format;
  }

  getDataTypeLabel(dataType: string): string {
    const labels: { [key: string]: string } = {
      'agents': 'Agents',
      'ventes': 'Ventes',
      'clients': 'Clients',
      'rh': 'Ressources Humaines',
      'api': 'API',
      'eia': 'EIA'
    };
    return labels[dataType] || dataType;
  }



  getDataSourceTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'database': 'Base de données',
      'api': 'API',
      'file': 'Fichier',
      'external': 'Externe'
    };
    return labels[type] || type;
  }

  getDataSourceStatusClass(status: string): string {
    const classes: { [key: string]: string } = {
      'active': 'bg-success',
      'inactive': 'bg-secondary',
      'maintenance': 'bg-warning'
    };
    return classes[status] || 'bg-secondary';
  }

  getActionLabel(action: string): string {
    const labels: { [key: string]: string } = {
      'created': 'Créée',
      'started': 'Démarrée',
      'completed': 'Terminée',
      'failed': 'Échouée'
    };
    return labels[action] || action;
  }

  getActionBadgeClass(action: string): string {
    const classes: { [key: string]: string } = {
      'created': 'bg-info',
      'started': 'bg-warning',
      'completed': 'bg-success',
      'failed': 'bg-danger'
    };
    return classes[action] || 'bg-secondary';
  }

  getFrequencyLabel(frequency: string): string {
    const labels: { [key: string]: string } = {
      'monthly': 'Mensuel',
      'quarterly': 'Trimestriel',
      'yearly': 'Annuel',
      'on-demand': 'À la demande'
    };
    return labels[frequency] || frequency;
  }

  getProgressBarClass(progress: number): string {
    if (progress >= 80) return 'bg-success';
    if (progress >= 50) return 'bg-warning';
    return 'bg-info';
  }


}
