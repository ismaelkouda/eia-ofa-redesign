import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import {
  StatisticsService,
  StatisticsSummary,
} from '@pages/admin/statistics/data-access/services/statistics.service';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [CommonModule, RouterModule, DatePipe],
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.scss'],
})
export class StatisticsComponent implements OnInit {
  currentDate: Date = new Date();
  isLoading: boolean = true;
  error: string | null = null;

  summaryData: StatisticsSummary | null = null;

  statistics = {
    sectors: {
      count: 0,
      icon: 'building',
      color: 'blue',
      label: 'Structures',
    },
    employees: {
      count: 0,
      icon: 'users',
      color: 'purple',
      label: 'Agents',
    },
    competencies: {
      count: 0,
      icon: 'star',
      color: 'teal',
      label: 'Compétences',
    },
    openPositions: {
      count: 0,
      icon: 'briefcase',
      color: 'orange',
      label: 'Postes ouverts',
    },
    evaluationsFilled: {
      count: 0,
      icon: 'clipboard-check',
      color: 'green',
      label: 'Évaluations remplies',
    },
    pendingEvaluations: {
      count: 0,
      icon: 'exclamation-circle',
      color: 'purple',
      label: 'Évaluations en attente',
    },
    contractsGenerated: {
      count: 0,
      icon: 'file-contract',
      color: 'blue',
      label: 'Contrats générés',
    },
    trainingInProgress: {
      count: 0,
      icon: 'graduation-cap',
      color: 'red',
      label: 'Formations en cours',
    },
  };

  constructor(
    private route: ActivatedRoute,
    private title: Title,
  ) {}

  ngOnInit(): void {
    this.loadDashboardStatistics();
    this.route.data.subscribe((data) => {
      this.title.setTitle(data['title']);
    });
  }

  loadDashboardStatistics(): void {
    this.isLoading = true;
    this.error = null;

    // Utiliser des données fictives pour la démo
    setTimeout(() => {
      const mockData: StatisticsSummary = {
        sectors: 12,
        employees: 243,
        competencies: 78,
        openPositions: 15,
        evaluationsFilled: 186,
        pendingEvaluations: 57,
        contractsGenerated: 35,
        trainingInProgress: 23,
        lastUpdated: new Date(),
      };

      this.summaryData = mockData;
      this.currentDate = mockData.lastUpdated;
      this.updateStatisticsDisplay(mockData);
      this.isLoading = false;
    }, 1000);

    // En cas d'intégration avec un API réel
    /*
    this.statisticsService.getDashboardStatistics().subscribe({
      next: (data) => {
        this.summaryData = data;
        this.currentDate = data.lastUpdated;
        this.updateStatisticsDisplay(data);
        this.isLoading = false;
      },
      error: (err) => {
        this.error = 'Erreur lors du chargement des statistiques. Veuillez réessayer.';
        this.isLoading = false;
        console.error('Error loading dashboard statistics:', err);
      }
    });
    */
  }

  updateStatisticsDisplay(data: StatisticsSummary): void {
    this.statistics.sectors.count = data.sectors;
    this.statistics.employees.count = data.employees;
    this.statistics.competencies.count = data.competencies;
    this.statistics.openPositions.count = data.openPositions;
    this.statistics.evaluationsFilled.count = data.evaluationsFilled;
    this.statistics.pendingEvaluations.count = data.pendingEvaluations;
    this.statistics.contractsGenerated.count = data.contractsGenerated;
    this.statistics.trainingInProgress.count = data.trainingInProgress;
  }

  getIconClass(icon: string): string {
    return `fa fa-${icon}`;
  }

  refreshData(): void {
    this.loadDashboardStatistics();
  }
}
