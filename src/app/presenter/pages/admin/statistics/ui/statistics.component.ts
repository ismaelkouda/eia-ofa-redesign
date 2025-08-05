import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DashboardRepository } from '@domain/services/dashboard.repository';
import { DashboardRepositoryImpl } from '@data/repositories/dashboard.repository.impl';
import { GetCollaboratorDashboardUseCase } from '@application/use-cases/dashboard/get-collaborator-dashboard.usecase';
import { CollaboratorDashboardData } from '@domain/models/collaborator-dashboard.model';

type StatCard = {
  name: string;
  count: number;
  label: string;
  subtitle?: string;
  isPercentage?: boolean;
  icon: string;
  color: string;
};

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  providers: [
    { provide: DashboardRepository, useClass: DashboardRepositoryImpl },
    GetCollaboratorDashboardUseCase
  ],
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss'],
})
export class StatisticsComponent implements OnInit {
  currentDate: Date = new Date();
  isLoading: boolean = true;
  error: string | null = null;
  objectKeys = Object.keys;
  collaboratorDashboardData: CollaboratorDashboardData | null = null;
  isLoadingCollaboratorDashboard: boolean = false;
  collaboratorDashboardError: string | null = null;

  statistics: { [key: string]: StatCard } = {};

  constructor(
    private route: ActivatedRoute,
    private title: Title,
    private getCollaboratorDashboardUseCase: GetCollaboratorDashboardUseCase,
  ) {}

  ngOnInit(): void {
    this.loadCollaboratorDashboard();
    this.route.data.subscribe((data) => {
      const dynamicTitle = data['dynamicTitle'];
      this.title.setTitle(dynamicTitle);
    });
  }



  getIconClass(icon: string): string {
    return `fa fa-${icon}`;
  }

  refreshData(): void {
    this.loadCollaboratorDashboard();
  }

  loadCollaboratorDashboard(): void {
    this.isLoading = true;
    this.isLoadingCollaboratorDashboard = true;
    this.error = null;
    this.collaboratorDashboardError = null;
    
    this.getCollaboratorDashboardUseCase.execute().subscribe({
      next: (response) => {
        this.collaboratorDashboardData = response.data;
        this.statistics = this.mapDataToStatistics(response.data);
        this.isLoading = false;
        this.isLoadingCollaboratorDashboard = false;
        this.collaboratorDashboardError = null;
      },
      error: (error) => {
        console.error('Erreur lors du chargement du dashboard collaborateur:', error);
        this.isLoading = false;
        this.isLoadingCollaboratorDashboard = false;
        this.error = 'Erreur lors du chargement des statistiques';
        this.collaboratorDashboardError = 'Erreur lors du chargement du tableau de bord';
      }
    });
  }

  private mapDataToStatistics(data: CollaboratorDashboardData): { [key: string]: StatCard } {
    return {
      // Bloc 1: Infos Campagne
      totalAgents: {
        name: '',
        count: data.total || 0,
        label: 'Nbre Agents Entité',
        subtitle: 'Total agents',
        color: 'dark-blue',
        icon: 'users',
      },
      totalN1: {
        name: '',
        count: data.totalN1 || 0,
        label: 'Nbre N-1',
        subtitle: 'Agents N-1',
        color: 'dark-orange',
        icon: 'user-tie',
      },
      totalN2: {
        name: '',
        count: data.totalN2 || 0,
        label: 'Nbre N-2',
        subtitle: 'Agents N-2',
        color: 'dark-gray',
        icon: 'user-friends',
      },
      tauxEntite: {
        name: '',
        count: data.totalCompletedPercent || 0,
        label: 'Taux Entité',
        subtitle: "d'exécution",
        isPercentage: true,
        color: 'dark-purple',
        icon: 'percentage',
      },

      // Bloc 2: Mes tâches
      planifiees: {
        name: '',
        count: data.totalPlanned || 0,
        label: 'Nbre Planifiées',
        subtitle: 'Evaluations',
        color: 'dark-green',
        icon: 'calendar-check',
      },
      executees: {
        name: '',
        count: data.totalCompleted || 0,
        label: 'Nbre Exécutées',
        subtitle: 'Evaluations',
        color: 'dark-teal',
        icon: 'clipboard-check',
      },
      validees: {
        name: '',
        count: data.totalValidated || 0,
        label: 'Nbre Validées',
        subtitle: 'Evaluations',
        color: 'dark-indigo',
        icon: 'check-circle',
      },
      tauxExecutees: {
        name: '',
        count: data.totalCompletedPercent || 0,
        label: 'Taux Exécutées',
        subtitle: 'Pourcentage',
        isPercentage: true,
        color: 'dark-cyan',
        icon: 'percentage',
      },

      // Bloc 3: Mon EIA
      executionEia: {
        name: '',
        count: data.myEia?.completed ? 1 : 0,
        label: 'Exécution',
        subtitle: data.myEia?.completed ? 'Ok' : 'Non-Ok',
        color: data.myEia?.completed ? 'success-dark' : 'warning-dark',
        icon: data.myEia?.completed ? 'check-circle' : 'times-circle',
      },
      acceptationEia: {
        name: '',
        count: data.myEia?.accepted ? 1 : 0,
        label: 'Acceptation',
        subtitle: data.myEia?.accepted ? 'Ok' : 'Non-Ok',
        color: data.myEia?.accepted ? 'success-dark' : 'warning-dark',
        icon: data.myEia?.accepted ? 'check-circle' : 'times-circle',
      },
      validationEia: {
        name: '',
        count: data.myEia?.validated ? 1 : 0,
        label: 'Validation',
        subtitle: data.myEia?.validated ? 'Ok' : 'Non-Ok',
        color: data.myEia?.validated ? 'success-dark' : 'warning-dark',
        icon: data.myEia?.validated ? 'check-circle' : 'times-circle',
      },
      approbationEia: {
        name: '',
        count: data.myEia?.approved ? 1 : 0,
        label: 'Approbation',
        subtitle: data.myEia?.approved ? 'Ok' : 'Non-Ok',
        color: data.myEia?.approved ? 'success-dark' : 'warning-dark',
        icon: data.myEia?.approved ? 'check-circle' : 'times-circle',
      },
    };
  }

  // Helper methods for collaborator dashboard
  getMyEiaStatus(): string {
    if (!this.collaboratorDashboardData?.myEia) return 'Non initialisé';
    
    const { completed, accepted, validated, approved } = this.collaboratorDashboardData.myEia;
    
    if (approved) return 'Approuvé';
    if (validated) return 'Validé';
    if (accepted) return 'Accepté';
    if (completed) return 'Terminé';
    
    return 'En cours';
  }

  getMyEiaStatusColor(): string {
    if (!this.collaboratorDashboardData?.myEia) return 'gray';
    
    const { completed, accepted, validated, approved } = this.collaboratorDashboardData.myEia;
    
    if (approved) return 'green';
    if (validated) return 'blue';
    if (accepted) return 'orange';
    if (completed) return 'yellow';
    
    return 'gray';
  }

  getCampaignName(): string {
    return this.collaboratorDashboardData?.campaign?.name || 'Campagne non définie';
  }

  getCampaignStatus(): string {
    return this.collaboratorDashboardData?.campaign?.status || 'inconnu';
  }

  getCampaignPeriod(): string {
    if (!this.collaboratorDashboardData?.campaign) return '';
    
    const { startDate, endDate } = this.collaboratorDashboardData.campaign;
    if (startDate && endDate) {
      return `${startDate} - ${endDate}`;
    }
    return '';
  }

  getCampaignStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'started': 'En cours',
      'completed': 'Terminée',
      'pending': 'En attente',
      'cancelled': 'Annulée',
      'draft': 'Brouillon'
    };
    return statusLabels[status] || status;
  }
}
