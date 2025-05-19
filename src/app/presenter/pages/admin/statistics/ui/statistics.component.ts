import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DashboardRepository } from '@domain/services/dashboard.repository';
import { DashboardRepositoryImpl } from '@data/repositories/dashboard.repository.impl';

type StatCard = {
  count: number;
  label: string;
  subtitle?: string;
  isPercentage?: boolean;
  color: string;
};

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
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
      count: 0,
      label: 'Agents',
      subtitle: 'dans la structure',
      color: 'white',
    },
    agentsN1: { count: 0, label: 'Agents N-1', color: 'orange' },
    agentsN2: { count: 0, label: 'Agents N-2', color: 'dark' },
    planifiees: { count: 0, label: 'Planifiées', subtitle: 'Evaluations', color: 'green' },
    effectuees: { count: 0, label: 'Effectuées', subtitle: 'Evaluations', color: 'blue' },
    acceptees: { count: 0, label: 'Acceptées', subtitle: 'Evaluations', color: 'green' },
    validees: { count: 0, label: 'Validées', subtitle: 'Evaluations', color: 'green' },
    approuvees: { count: 0, label: 'Approuvées', subtitle: 'Evaluations', color: 'orange' },
    tauxExecution: {
      count: 0,
      label: 'Taux',
      subtitle: "d'execution",
      isPercentage: true,
      color: 'dark',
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

  private mapResponseToStatistics(data: any) {
    return {
      agents: {
        count: data?.nombre_fiche ?? 0,
        label: 'Agents',
        subtitle: 'dans la structure',
        color: 'white',
      },
      agentsN1: {
        count: data?.nb_n_moins_un ?? 0,
        label: 'Agents N-1',
        color: 'orange',
      },
      agentsN2: {
        count: data?.nb_n_moins_deux ?? 0,
        label: 'Agents N-2',
        color: 'dark',
      },
      planifiees: {
        count: data?.planifier ?? 0,
        label: 'Planifiées',
        subtitle: 'Evaluations',
        color: 'green',
      },
      effectuees: {
        count: data?.effectuer ?? 0,
        label: 'Effectuées',
        subtitle: 'Evaluations',
        color: 'blue',
      },
      acceptees: {
        count: data?.accepter ?? 0,
        label: 'Acceptées',
        subtitle: 'Evaluations',
        color: 'green',
      },
      validees: {
        count: data?.valider ?? 0,
        label: 'Validées',
        subtitle: 'Evaluations',
        color: 'green',
      },
      approuvees: {
        count: data?.approuver ?? 0,
        label: 'Approuvées',
        subtitle: 'Evaluations',
        color: 'orange',
      },
      tauxExecution: {
        count: Math.round((data?.taux ?? 0) * 100),
        label: 'Taux',
        subtitle: "d'execution",
        isPercentage: true,
        color: 'dark',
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
