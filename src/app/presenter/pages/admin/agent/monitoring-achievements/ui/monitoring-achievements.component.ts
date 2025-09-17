import { Component, OnInit, Input, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { ReportingUseCases } from '@application/use-cases/modules/reporting/reporting.usecases';
import { REPORTING_PROVIDERS } from '@domain/services/reporting/reporting.provider';
import { ObjectivesTableComponent } from '@pages/admin/agent/api-variations/sir-objectives/ui/objectives-table/objectives-table.component';
import { StorageService } from '@core/services/storage.service';
import { UserInfoCardComponent } from '@shared/component/user-info-card/user-info-card.component';

@Component({
  selector: 'app-monitoring-achievements',
  standalone: true,
  imports: [ObjectivesTableComponent, UserInfoCardComponent, RouterModule],
  providers: [
    ReportingUseCases,
    ...REPORTING_PROVIDERS
  ],
  templateUrl: './monitoring-achievements.component.html',
  styleUrl: './monitoring-achievements.component.scss',
})
export class MonitoringAchievementsComponent implements OnInit {
  @Input() currentStatus: string = '';
  
  @ViewChild(ObjectivesTableComponent) objectivesTableComponent!: ObjectivesTableComponent;
  
  mainTabs = [
    { key: 'structure', label: 'Objectifs entité' },
    { key: 'api', label: 'Mon API' },
  ];
  selectedMainTab = 'api';
  objectifs: any[] = [];
  user: any = {};
  isLoadingUser = true;
  currentQuarter: string = 'overview';
  pageTitle: string = 'Suivi des réalisations';
  
  // Données pour la vue d'ensemble
  overviewStats: { [key: string]: any } = {};
  isLoadingStats = true;
  

  constructor(
    private title: Title,
    private storageService: StorageService,
    private route: ActivatedRoute,
    private router: Router,
    private reportingUseCases: ReportingUseCases
  ) {
    this.title.setTitle(
      'Suivi des réalisations - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.',
    );
  }

  async ngOnInit() {
    await this.loadUserInfo();
    this.detectCurrentQuarter();
    
    if (this.currentQuarter === 'overview') {
      await this.loadOverviewStats();
    }
  }

  private detectCurrentQuarter(): void {
    // Récupérer le trimestre depuis les données de la route
    this.route.data.subscribe(data => {
      if (data['quarter']) {
        this.currentQuarter = data['quarter'];
        this.updatePageTitle();
      }
    });
  }

  private updatePageTitle(): void {
    const quarterLabels: { [key: string]: string } = {
      'overview': 'Vue d\'ensemble',
      'Q1': 'Réalisations Q1',
      'Q2': 'Réalisations Q2', 
      'Q3': 'Réalisations Q3',
      'Q4': 'Réalisations Q4',
      'ANNUAL': 'Synthèse annuelle'
    };
    
    this.pageTitle = quarterLabels[this.currentQuarter] || 'Suivi des réalisations';
  }

  private async loadUserInfo(): Promise<void> {
    try {
      const userData = await this.storageService.getData('user');
      if (userData) {
        this.user = userData;
      }
    } catch (error) {
      console.error('Erreur lors du chargement des informations utilisateur:', error);
    } finally {
      this.isLoadingUser = false;
    }
  }

  selectMainTab(key: string): void {
    this.selectedMainTab = key;
  }

  getTabTitle(tabKey: string): string {
    const titles: { [key: string]: string } = {
      direction: 'Liste des objectifs direction',
      structure: 'Liste des objectifs de l\'entité',
      api: 'Liste de mes objectifs'
    };
    return titles[tabKey] || 'Liste de mes objectifs';
  }

  refreshTable(): void {
    if (this.objectivesTableComponent) {
      this.objectivesTableComponent.loadObjectivesByTab();
    }
  }

  private async loadOverviewStats(): Promise<void> {
    try {
      this.isLoadingStats = true;
      
      // Appel de l'API réelle
      this.reportingUseCases.getApiAchievementsDashboard().subscribe({
        next: (response: any) => {
          console.log('Dashboard API response:', response);
          this.processDashboardData(response);
          this.isLoadingStats = false;
        },
        error: (error: any) => {
          console.error('Error loading dashboard data:', error);
          this.isLoadingStats = false;
        }
      });
    } catch (error) {
      console.error('Error in loadOverviewStats:', error);
      this.isLoadingStats = false;
    }
  }

  private processDashboardData(response: any): void {
    const data = response?.data || {};
    
    this.overviewStats = {
      // Métriques principales
      totalObjectives: {
        count: data.totalObjectives || 0,
        label: 'Objectifs',
        subtitle: 'Total assignés',
        color: 'blue',
        icon: 'target'
      },
      totalOkrs: {
        count: data.totalOKR || 0,
        label: 'OKR',
        subtitle: 'Résultats clés',
        color: 'green',
              icon: 'list-check'
            },
            okrFilled: {
              count: data.totalOKRAchievementsFilled || 0,
              label: 'Réalisations définies',
              subtitle: 'OKR Renseignés',
              color: 'cyan',
              icon: 'check-circle'
            },
            executionRate: {
              count: data.executionRate || 0,
              label: 'Taux d\'exécution',
              subtitle: 'Pourcentage de réalisation',
              color: 'purple',
              icon: 'percent'
            },
            // Métriques par trimestre
            completedQ1: {
              count: data.totalOKRPeriodOneCompleted || 0,
              label: 'Réalisations Q1',
              subtitle: 'Premier trimestre',
              color: 'orange',
              icon: 'check-circle'
            },
            completedQ2: {
              count: data.totalOKRPeriodTwoCompleted || 0,
              label: 'Réalisations Q2',
              subtitle: 'Deuxième trimestre',
              color: 'blue',
              icon: 'check-circle'
            },
            completedQ3: {
              count: data.totalOKRPeriodThreeCompleted || 0,
              label: 'Réalisations Q3',
              subtitle: 'Troisième trimestre',
              color: 'green',
              icon: 'check-circle'
            },
            completedQ4: {
              count: data.totalOKRPeriodFourCompleted || 0,
              label: 'Réalisations Q4',
              subtitle: 'Quatrième trimestre',
              color: 'purple',
              icon: 'check-circle'
            },
            // Alertes
            waitingOkrs: {
              count: data.totalOKRWaiting || 0,
              label: 'En attente',
              subtitle: 'OKR en attente',
              color: 'yellow',
              icon: 'clock'
            },
            inProgressOkrs: {
              count: data.totalOKRInProgress || 0,
              label: 'En cours',
              subtitle: 'OKR en progression',
              color: 'blue',
              icon: 'play-circle'
            },
            completedOkrs: {
              count: data.totalOKRCompleted || 0,
              label: 'Terminés',
              subtitle: 'OKR complétés',
              color: 'green',
              icon: 'check-circle'
            }
      };
  }

  getMainStats(): any[] {
    return [
      this.overviewStats['totalObjectives'],
      this.overviewStats['totalOkrs'],
      this.overviewStats['okrFilled'],
      this.overviewStats['executionRate']
    ];
  }

  getQuarterStats(): any[] {
    return [
      this.overviewStats['completedQ1'],
      this.overviewStats['completedQ2'],
      this.overviewStats['completedQ3'],
      this.overviewStats['completedQ4']
    ];
  }

  getAlertStats(): any[] {
    const alerts = [];
    if (this.overviewStats['waitingOkrs']) {
      alerts.push(this.overviewStats['waitingOkrs']);
    }
    if (this.overviewStats['inProgressOkrs']) {
      alerts.push(this.overviewStats['inProgressOkrs']);
    }
    if (this.overviewStats['completedOkrs']) {
      alerts.push(this.overviewStats['completedOkrs']);
    }
    return alerts;
  }

  navigateToQuarter(quarter: string): void {
    // Navigation vers le trimestre spécifique
    this.router.navigate(['/monitoring-achievements', quarter]);
  }
} 