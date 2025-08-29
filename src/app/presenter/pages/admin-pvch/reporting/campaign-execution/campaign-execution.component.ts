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

// Interfaces pour les campagnes
interface CampaignExecution {
  id: number;
  campaignName: string;
  campaignType: string;
  entityName: string;
  status: string;
  progress: number;
  startDate: string;
  endDate: string;
}

interface EntityExecution {
  id: number;
  entityName: string;
  entityType: string;
  campaignCount: number;
  averageProgress: number;
  globalStatus: string;
}

interface CampaignStep {
  id: number;
  stepName: string;
  description: string;
  status: string;
  plannedDate: string;
  actualDate: string;
}

@Component({
  selector: 'app-campaign-execution',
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
  templateUrl: './campaign-execution.component.html',
  styleUrls: ['./campaign-execution.component.scss']
})
export class CampaignExecutionComponent implements OnInit {
  @ViewChild('dt') dt: any;
  
  // Propriétés pour les onglets
  activeTabIndex = 0;
  
  // Données des tableaux
  campaignExecutionData: CampaignExecution[] = [];
  entityExecutionData: EntityExecution[] = [];
  
  // Propriétés pour les modals
  selectedCampaign: CampaignExecution | null = null;
  campaignSteps: CampaignStep[] = [];
  
  // Propriétés pour les tableaux PrimeNG
  loading = false;
  globalFilter = '';
  
  // Filtres
  filterItems: FilterItem[] = [];

  constructor(private titleService: Title) { }

  ngOnInit(): void {
    this.titleService.setTitle('Exécution des campagnes - Reporting');
    this.initializeFilterItems();
    this.loadMockData();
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
          { label: 'EIA', value: 'eia' },
          { label: 'API', value: 'api' },
          { label: 'Objectifs', value: 'objectives' }
        ],
        type: 'dropdown',
        placeholder: 'Choisir un type...',
        labelText: 'Type de campagne',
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
    // Données de test pour les campagnes
    this.campaignExecutionData = [
      {
        id: 1,
        campaignName: 'Campagne EIA 2024',
        campaignType: 'EIA',
        entityName: 'Direction RH',
        status: 'in_progress',
        progress: 65,
        startDate: '2024-01-01',
        endDate: '2024-03-31'
      },
      {
        id: 2,
        campaignName: 'Campagne API 2024',
        campaignType: 'API',
        entityName: 'Service Formation',
        status: 'completed',
        progress: 100,
        startDate: '2024-01-01',
        endDate: '2024-02-28'
      }
    ];

    // Données de test pour les entités
    this.entityExecutionData = [
      {
        id: 1,
        entityName: 'Direction RH',
        entityType: 'direction',
        campaignCount: 3,
        averageProgress: 75,
        globalStatus: 'in_progress'
      }
    ];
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
      this.loading = false;
    }, 1000);
  }

  // Méthodes pour les campagnes
  viewCampaignDetails(campaign: CampaignExecution): void {
    this.selectedCampaign = campaign;
    this.loadCampaignSteps(campaign.id);
    // Ouvrir le modal
    const modal = document.getElementById('campaignDetailsModal');
    if (modal) {
      // Utiliser Bootstrap pour ouvrir le modal
      (window as any).bootstrap.Modal.getOrCreateInstance(modal).show();
    }
  }

  downloadCampaignReport(campaign: CampaignExecution): void {
    console.log('Téléchargement du rapport pour:', campaign.campaignName);
    // Logique de téléchargement à implémenter
  }

  // Méthodes pour les entités
  viewEntityCampaigns(entity: EntityExecution): void {
    console.log('Voir les campagnes de l\'entité:', entity.entityName);
    // Logique à implémenter
  }

  // Méthodes utilitaires
  private loadCampaignSteps(campaignId: number): void {
    // Charger les étapes de la campagne
    this.campaignSteps = [
      {
        id: 1,
        stepName: 'Initialisation',
        description: 'Démarrage de la campagne',
        status: 'completed',
        plannedDate: '2024-01-01',
        actualDate: '2024-01-01'
      },
      {
        id: 2,
        stepName: 'Collecte des données',
        description: 'Récupération des informations',
        status: 'in_progress',
        plannedDate: '2024-01-15',
        actualDate: '2024-01-20'
      },
      {
        id: 3,
        stepName: 'Validation',
        description: 'Contrôle qualité',
        status: 'pending',
        plannedDate: '2024-02-15',
        actualDate: ''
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
