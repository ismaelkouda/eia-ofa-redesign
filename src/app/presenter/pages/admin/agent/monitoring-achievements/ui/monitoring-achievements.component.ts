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
    private router: Router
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
      
      // Simulation de données - à remplacer par un vrai service
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.overviewStats = {
                    // Métriques principales
            totalObjectives: {
              count: 12,
              label: 'Objectifs',
              subtitle: 'Total assignés',
              color: 'blue',
              icon: 'target'
            },
            totalOkrs: {
              count: 36,
              label: 'OKR',
              subtitle: 'Résultats clés',
              color: 'green',
              icon: 'list-check'
            },
            completedOkrs: {
              count: 28,
              label: 'OKR Renseignés',
              subtitle: 'Réalisations définies',
              color: 'cyan',
              icon: 'check-circle'
            },
            // Métriques par trimestre
            completedQ1: {
              count: 8,
              label: 'Réalisés Q1',
              subtitle: 'Sur 10 objectifs',
              color: 'orange',
              icon: 'check-circle'
            },
            completedQ2: {
              count: 6,
              label: 'Réalisés Q2',
              subtitle: 'Sur 10 objectifs',
              color: 'gray',
              icon: 'check-circle'
            },
            completedQ3: {
              count: 4,
              label: 'Réalisés Q3',
              subtitle: 'Sur 10 objectifs',
              color: 'dark',
              icon: 'check-circle'
            },
            completedQ4: {
              count: 2,
              label: 'Réalisés Q4',
              subtitle: 'Sur 10 objectifs',
              color: 'orange',
              icon: 'check-circle'
            },
            // Alertes
            overdueObjectives: {
              count: 3,
              label: 'En retard',
              subtitle: 'Nécessitent attention',
              color: 'red',
              icon: 'exclamation-triangle'
            },
            notStarted: {
              count: 2,
              label: 'Non commencés',
              subtitle: 'En fin de trimestre',
              color: 'orange',
              icon: 'clock'
            }
      };
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    } finally {
      this.isLoadingStats = false;
    }
  }

  getMainStats(): any[] {
    return [
      this.overviewStats['totalObjectives'],
      this.overviewStats['totalOkrs'],
      this.overviewStats['completedOkrs']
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
    if (this.overviewStats['overdueObjectives']) {
      alerts.push(this.overviewStats['overdueObjectives']);
    }
    if (this.overviewStats['notStarted']) {
      alerts.push(this.overviewStats['notStarted']);
    }
    return alerts;
  }

  navigateToQuarter(quarter: string): void {
    // Navigation vers le trimestre spécifique
    this.router.navigate(['/monitoring-achievements', quarter]);
  }
} 