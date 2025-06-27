import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DashboardRepository } from '@domain/services/dashboard.repository';
import { DashboardRepositoryImpl } from '@data/repositories/dashboard.repository.impl';
import { DashboardComponent } from '../../dashboard/ui/dashboard.component';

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
  imports: [CommonModule, RouterModule, DatePipe, DashboardComponent],
  providers: [{ provide: DashboardRepository, useClass: DashboardRepositoryImpl }],
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss'],
})
export class StatisticsComponent implements OnInit {
  currentDate: Date = new Date();
  isLoading: boolean = true;
  error: string | null = null;
  objectKeys = Object.keys;

  statistics: { [key: string]: StatCard } = {
    agents: {
      name: '',
      count: 0,
      label: '#Agents',
      subtitle: 'dans la structure',
      color: 'white',
      icon: 'users',
    },
    campaign: {
      name: 'API 2025',
      count: 0,
      label: 'Campagne',
      subtitle: 'active',
      color: 'purple',
      icon: 'bullhorn',
    },
    agentsN1: {
      name: '',
      count: 0,
      label: '#Agents N-1',
      subtitle: 'à évaluer',
      color: 'orange',
      icon: 'user-tie',
    },
    agentsN2: {
      name: '',
      count: 0,
      label: '#Agents N-2',
      subtitle: 'à approuver',
      color: 'dark',
      icon: 'user-friends',
    },
    tauxExecution: {
      name: '',
      count: 0,
      label: 'Taux',
      subtitle: "d'execution",
      isPercentage: true,
      color: 'dark',
      icon: 'percentage',
    },
    planifiees: {
      name: '',
      count: 0,
      label: '#Planifiées',
      subtitle: '',
      color: 'green',
      icon: 'calendar-check',
    },
    effectuees: {
      name: '',
      count: 0,
      label: '#Effectuées',
      subtitle: 'Evaluations',
      color: 'blue',
      icon: 'clipboard-check',
    },
    acceptees: {
      name: '',
      count: 0,
      label: 'Acceptées',
      subtitle: 'Evaluations',
      color: 'green',
      icon: 'thumbs-up',
    },
    validees: {
      name: '',
      count: 0,
      label: 'Validées',
      subtitle: 'Evaluations',
      color: 'green',
      icon: 'check-circle',
    },
    approuvees: {
      name: '',
      count: 0,
      label: 'Approuvées',
      subtitle: 'Evaluations',
      color: 'orange',
      icon: 'award',
    },
  };

  constructor(
    private route: ActivatedRoute,
    private title: Title,
    private dashboardRepository: DashboardRepository,
  ) {}

  ngOnInit(): void {
    this.loadDashboardStatistics();
    this.route.data.subscribe((data) => {
      const dynamicTitle = data['dynamicTitle'];
      this.title.setTitle(dynamicTitle);
    });
  }

  loadDashboardStatistics(): void {
    this.isLoading = true;
    this.error = null;

    const campaignId = 6;

    this.dashboardRepository.getStatisticsByCampaign(campaignId).subscribe({
      next: (data) => {
        this.statistics = this.mapResponseToStatistics(data);
        this.isLoading = false;
      },
      error: () => {
        this.error = 'Erreur lors du chargement des statistiques';
        this.isLoading = false;
      },
    });
  }

  private mapResponseToStatistics(data: any): { [key: string]: StatCard } {
    return {
      agents: {
        name: '',
        count: data?.nombre_fiche ?? 0,
        label: 'Agents',
        subtitle: 'dans la structure',
        color: 'white',
        icon: 'users',
      },
      agentsN1: {
        name: '',
        count: data?.nb_n_moins_un ?? 0,
        label: 'Agents N-1',
        color: 'orange',
        icon: 'user-tie',
      },
      agentsN2: {
        name: '',
        count: data?.nb_n_moins_deux ?? 0,
        label: 'Agents N-2',
        color: 'dark',
        icon: 'user-friends',
      },
      planifiees: {
        name: '',
        count: data?.planifier ?? 0,
        label: 'Planifiées',
        subtitle: 'Evaluations',
        color: 'green',
        icon: 'calendar-check',
      },
      effectuees: {
        name: '',
        count: data?.effectuer ?? 0,
        label: 'Effectuées',
        subtitle: 'Evaluations',
        color: 'blue',
        icon: 'clipboard-check',
      },
      acceptees: {
        name: '',
        count: data?.accepter ?? 0,
        label: 'Acceptées',
        subtitle: 'Evaluations',
        color: 'green',
        icon: 'thumbs-up',
      },
      validees: {
        name: '',
        count: data?.valider ?? 0,
        label: 'Validées',
        subtitle: 'Evaluations',
        color: 'green',
        icon: 'check-circle',
      },
      approuvees: {
        name: '',
        count: data?.approuver ?? 0,
        label: 'Approuvées',
        subtitle: 'Evaluations',
        color: 'orange',
        icon: 'award',
      },
      tauxExecution: {
        name: '',
        count: Math.round((data?.taux ?? 0) * 100),
        label: 'Taux',
        subtitle: "d'execution",
        isPercentage: true,
        color: 'dark',
        icon: 'percentage',
      },
    };
  }

  getIconClass(icon: string): string {
    return `fa fa-${icon}`;
  }

  refreshData(): void {
    this.loadDashboardStatistics();
  }
}
