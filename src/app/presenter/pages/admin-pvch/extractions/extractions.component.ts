import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { TableModule } from 'primeng/table';
import { TabViewModule } from 'primeng/tabview';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ProgressBarModule } from 'primeng/progressbar';
import { BadgeModule } from 'primeng/badge';
import { CardModule } from 'primeng/card';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FilterComponent } from '../../../components/filter/filter.component';

@Component({
  selector: 'app-extractions',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    TabViewModule,
    ButtonModule,
    InputTextModule,
    DropdownModule,
    ProgressBarModule,
    BadgeModule,
    CardModule,
    DialogModule,
    CalendarModule,
    SelectButtonModule,
    FilterComponent
  ],
  templateUrl: './extractions.component.html',
  styleUrls: ['./extractions.component.scss']
})
export class ExtractionsComponent implements OnInit {
  // Propriétés pour les onglets
  activeTabIndex: number = 0;
  
  // Propriétés pour les données
  activeExtractions: any[] = [];
  extractionHistory: any[] = [];
  extractionTemplates: any[] = [];
  filterItems: any[] = [];
  
  // Propriétés pour l'état
  loading: boolean = false;
  selectedExtraction: any = null;
  extractionSteps: any[] = [];
  
  // Propriétés pour les statistiques
  totalExtractions: number = 0;
  activeExtractionsCount: number = 0;
  completedExtractions: number = 0;
  failedExtractions: number = 0;
  successRate: number = 0;

  // Propriétés pour les filtres
  statusFilter: string = '';
  typeFilter: string = '';
  formatFilter: string = '';
  nameFilter: string = '';
  filteredActiveExtractions: any[] = [];
  filteredExtractionHistory: any[] = [];
  filteredExtractionTemplates: any[] = [];

  constructor(private titleService: Title) {}

  ngOnInit(): void {
    console.log('Extractions Component initialized');
    this.loadData();
    this.initializeFilterItems();
    this.titleService.setTitle('Extractions - Admin PVCH');
  }

  // Méthodes pour charger les données
  loadData(): void {
    this.loading = true;
    // Simulation de chargement des données
    setTimeout(() => {
      this.activeExtractions = [
        {
          id: 1,
          extractionName: 'Extraction EIA 2024',
          dataType: 'eia',
          status: 'in_progress',
          progress: 65,
          requestedBy: 'Admin User',
          requestDate: new Date('2024-01-15'),
          estimatedCompletion: new Date('2024-01-20')
        }
      ];
      
      this.extractionHistory = [
        {
          id: 2,
          extractionName: 'Extraction EIA 2023',
          dataType: 'eia',
          status: 'completed',
          progress: 100,
          requestedBy: 'Admin User',
          requestDate: new Date('2023-12-01'),
          completionDate: new Date('2023-12-05')
        }
      ];
      
      this.extractionTemplates = [
        {
          id: 1,
          templateName: 'Template EIA Standard',
          dataType: 'eia',
          frequency: 'monthly',
          description: 'Template standard pour les extractions EIA'
        }
      ];
      
      this.calculateStatistics();
      this.loading = false;
      
      // Initialiser les données filtrées
      this.filteredActiveExtractions = [...this.activeExtractions];
      this.filteredExtractionHistory = [...this.extractionHistory];
      this.filteredExtractionTemplates = [...this.extractionTemplates];
    }, 1000);
  }

  initializeFilterItems(): void {
    this.filterItems = [
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'En cours', value: 'in_progress' },
          { label: 'Terminées', value: 'completed' },
          { label: 'Échouées', value: 'failed' },
          { label: 'En attente', value: 'pending' }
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
          { label: 'EIA', value: 'eia' },
          { label: 'OFA', value: 'ofa' },
          { label: 'Agents', value: 'agents' },
          { label: 'Entités', value: 'entities' },
          { label: 'Évaluations', value: 'evaluations' },
          { label: 'Campagnes', value: 'campaigns' },
          { label: 'Objectifs', value: 'objectives' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un type...',
        labelText: 'Type de données',
        value: ''
      },
      {
        col: 2,
        data: [
          { label: 'Tous', value: '' },
          { label: 'Excel', value: 'excel' },
          { label: 'CSV', value: 'csv' },
          { label: 'PDF', value: 'pdf' },
          { label: 'JSON', value: 'json' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un format...',
        labelText: 'Format',
        value: ''
      },
      {
        col: 3,
        data: null,
        type: 'input',
        placeholder: 'Rechercher par nom...',
        labelText: 'Nom de l\'extraction',
        value: ''
      }
    ];
  }

  // Méthodes pour les actions
  refreshData(): void {
    this.loadData();
  }

  onFilter(): void {
    // Logique de filtrage avancée
    console.log('Filtrage appliqué sur les extractions');
    
    // Récupérer les valeurs des filtres depuis filterItems
    this.updateFilterValues();
    
    // Appliquer les filtres sur les extractions actives
    this.filteredActiveExtractions = this.activeExtractions.filter(extraction => {
      const statusMatch = !this.statusFilter || extraction.status === this.statusFilter;
      const typeMatch = !this.typeFilter || extraction.dataType === this.typeFilter;
      const nameMatch = !this.nameFilter || 
        extraction.extractionName.toLowerCase().includes(this.nameFilter.toLowerCase()) ||
        extraction.description?.toLowerCase().includes(this.nameFilter.toLowerCase());
      
      return statusMatch && typeMatch && nameMatch;
    });
    
    // Appliquer les filtres sur l'historique
    this.filteredExtractionHistory = this.extractionHistory.filter(extraction => {
      const statusMatch = !this.statusFilter || extraction.status === this.statusFilter;
      const typeMatch = !this.typeFilter || extraction.dataType === this.typeFilter;
      const nameMatch = !this.nameFilter || 
        extraction.extractionName.toLowerCase().includes(this.nameFilter.toLowerCase()) ||
        extraction.description?.toLowerCase().includes(this.nameFilter.toLowerCase());
      
      return statusMatch && typeMatch && nameMatch;
    });
    
    // Appliquer les filtres sur les modèles
    this.filteredExtractionTemplates = this.extractionTemplates.filter(template => {
      const typeMatch = !this.typeFilter || template.dataType === this.typeFilter;
      const nameMatch = !this.nameFilter || 
        template.templateName.toLowerCase().includes(this.nameFilter.toLowerCase()) ||
        template.description?.toLowerCase().includes(this.nameFilter.toLowerCase());
      
      return typeMatch && nameMatch;
    });
    
    console.log('Filtrage terminé', {
      statusFilter: this.statusFilter,
      typeFilter: this.typeFilter,
      nameFilter: this.nameFilter,
      filteredActive: this.filteredActiveExtractions.length,
      filteredHistory: this.filteredExtractionHistory.length,
      filteredTemplates: this.filteredExtractionTemplates.length
    });
  }

  private updateFilterValues(): void {
    // Mettre à jour les valeurs des filtres depuis filterItems
    this.filterItems.forEach(filter => {
      switch (filter.labelText) {
        case 'Statut':
          this.statusFilter = filter.value;
          break;
        case 'Type de données':
          this.typeFilter = filter.value;
          break;
        case 'Format':
          this.formatFilter = filter.value;
          break;
        case 'Nom de l\'extraction':
          this.nameFilter = filter.value;
          break;
      }
    });
  }

  viewExtractionDetails(extraction: any): void {
    this.selectedExtraction = extraction;
    this.extractionSteps = [
      { step: 'Initialisation', status: 'completed', timestamp: new Date() },
      { step: 'Extraction des données', status: 'in_progress', timestamp: new Date() },
      { step: 'Validation', status: 'pending', timestamp: null },
      { step: 'Finalisation', status: 'pending', timestamp: null }
    ];
  }

  cancelExtraction(extraction: any): void {
    if (confirm('Êtes-vous sûr de vouloir annuler cette extraction ?')) {
      console.log('Extraction cancelled:', extraction.id);
    }
  }

  downloadExtraction(extraction: any): void {
    console.log('Downloading extraction:', extraction.id);
  }

  editTemplate(template: any): void {
    console.log('Editing template:', template.id);
  }

  // Méthodes utilitaires
  getDataTypeLabel(dataType: string): string {
    const labels: { [key: string]: string } = {
      'eia': 'EIA',
      'ofa': 'OFA',
      'other': 'Autre'
    };
    return labels[dataType] || dataType;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'in_progress': 'En cours',
      'completed': 'Terminée',
      'failed': 'Échouée',
      'pending': 'En attente'
    };
    return labels[status] || status;
  }

  getStatusBadgeClass(status: string): string {
    const classes: { [key: string]: string } = {
      'in_progress': 'bg-warning',
      'completed': 'bg-success',
      'failed': 'bg-danger',
      'pending': 'bg-secondary'
    };
    return classes[status] || 'bg-secondary';
  }

  getProgressBarClass(progress: number): string {
    if (progress >= 80) return 'bg-success';
    if (progress >= 50) return 'bg-warning';
    return 'bg-info';
  }

  getFrequencyLabel(frequency: string): string {
    const labels: { [key: string]: string } = {
      'daily': 'Quotidienne',
      'weekly': 'Hebdomadaire',
      'monthly': 'Mensuelle',
      'quarterly': 'Trimestrielle',
      'yearly': 'Annuelle'
    };
    return labels[frequency] || frequency;
  }

  calculateStatistics(): void {
    this.totalExtractions = this.activeExtractions.length + this.extractionHistory.length;
    this.activeExtractionsCount = this.activeExtractions.length;
    this.completedExtractions = this.extractionHistory.filter(e => e.status === 'completed').length;
    this.failedExtractions = this.extractionHistory.filter(e => e.status === 'failed').length;
    
    if (this.totalExtractions > 0) {
      this.successRate = Math.round((this.completedExtractions / this.totalExtractions) * 100);
    }
  }
}
