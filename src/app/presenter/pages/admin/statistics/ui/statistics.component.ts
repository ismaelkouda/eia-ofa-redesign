import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { DashboardRepository } from '@domain/services/dashboard.repository';
import { DashboardRepositoryImpl } from '@data/repositories/dashboard.repository.impl';
import { GetCollaboratorDashboardUseCase } from '@application/use-cases/dashboard/get-collaborator-dashboard.usecase';
import { CollaboratorDashboardData } from '@domain/models/collaborator-dashboard.model';
import { CampaignContextService } from '@core/services/campaign-context.service';
import { StatisticsService } from '../data-access/services/statistics.service';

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
    private campaignContextService: CampaignContextService,
    private statisticsService: StatisticsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Vérification immédiate : si pas d'activeCampaign, redirection directe
    const immediateCheck = this.performImmediateCheck();
    if (immediateCheck.shouldRedirect) {
      this.router.navigate([immediateCheck.redirectPath]);
      return; // Arrêter l'initialisation
    }

    // S'abonner aux changements d'ID de campagne
    this.campaignContextService.activeCampaignId$.subscribe(campaignId => {
      
      if (campaignId) {
        this.loadCollaboratorDashboard();
      }
    });

    // Écouter les changements de module depuis le header
    window.addEventListener('storage', (event) => {
      if (event.key === 'current-module-id') {
        this.handleModuleChange();
      }
    });

    // Écouter les changements same-window
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = (key: string, value: string) => {
      originalSetItem.call(localStorage, key, value);
      if (key === 'current-module-id') {
        
        setTimeout(() => this.handleModuleChange(), 100); // Petit délai pour laisser le temps au localStorage de se mettre à jour
      }
    };

    // Vérifier l'ID de campagne au démarrage
    const initialCampaignId = this.campaignContextService.getActiveCampaignId();
    
    // Vérifier le localStorage
    const localStorageId = localStorage.getItem('activeCampaignId');

    const checkInterval = setInterval(() => {
      const currentId = localStorage.getItem('activeCampaignId');
      if (currentId && currentId !== localStorageId) {
        
        clearInterval(checkInterval);
        // Ne pas appeler loadCollaboratorDashboard() ici pour éviter le double appel
      }
    }, 200); // Vérifier toutes les 200ms

    if (localStorageId || initialCampaignId) {
      this.loadCollaboratorDashboard();
    } else {
    }

    this.route.data.subscribe((data) => {
      const dynamicTitle = data['dynamicTitle'];
      this.title.setTitle(dynamicTitle);
    });
  }

  /**
   * Vérification immédiate au chargement
   */
  private performImmediateCheck(): { shouldRedirect: boolean; redirectPath: string } {
    const currentModuleId = localStorage.getItem('current-module-id');
    const activeCampaignId = localStorage.getItem('activeCampaignId');
    if (!activeCampaignId) {
      const redirectPath = this.getDefaultPathForModule(currentModuleId);
      return { shouldRedirect: true, redirectPath };
    }
    
    return { shouldRedirect: false, redirectPath: '' };
  }

  /**
   * Gère le changement de module
   */
  private handleModuleChange(): void {
    // Vérifier si le nouveau module a un activeCampaign
    const currentModuleId = localStorage.getItem('current-module-id');
    const activeCampaignId = localStorage.getItem('activeCampaignId');
    if (activeCampaignId) {
      // Le module a un activeCampaign, on peut rester sur /statistics
      this.loadCollaboratorDashboard();
    } else {
      // Le module n'a pas d'activeCampaign, on ne devrait pas être sur /statistics
      this.error = 'Ce module ne dispose pas de campagne active. Veuillez utiliser le menu de navigation pour accéder aux fonctionnalités du module.';
      
      // NE PAS rediriger automatiquement - laisser l'utilisateur choisir
    }
  }

  /**
   * Récupère le chemin par défaut pour un module
   */
  private getDefaultPathForModule(moduleId: string | null): string {
    if (!moduleId) return '/dashboard';
    
    switch (moduleId) {
      // Modules Agent - Exercice en cours
      case 'api-declinaison':
        return '/api-variations/employee/me';
      case 'eia-mi-parcours':
        return '/halfway-campaign/eia/me';
      case 'eia-annuelle':
        return '/final-campaign/eia/me';
      case 'api-eval-mi-parcours':
        return '/halfway-campaign/api/employee/me';
      case 'api-eval-annuelle':
        return '/final-campaign/api/employee/me';
      
      // Modules Agent - Historiques
      case 'mon-databook':
        return '/databook/my-information';
      case 'mes-eia':
        return '/history/eia';
      case 'mes-api':
        return '/history/api';
      case 'mes-formations':
        return '/databook/my-courses';
      case 'mes-feedback':
        return '/databook/my-feedback';
      
      // Modules Administration VCH - Référentiel Agents / Capital Humain
      case 'agents':
        return '/agent-repository/agents';
      case 'agents-entities':
        return '/agent-repository/agents-entities';
      
      // Modules Administration VCH - Reporting
      case 'reporting-campaign-execution':
        return '/reporting/campaign-execution';
      case 'reporting-objectives-declination':
        return '/reporting/objectives-declination';
      case 'reporting-contributive':
        return '/reporting/contributive';
      case 'reporting-execution':
        return '/reporting/execution';
      case 'reporting-reminders':
        return '/reporting/reminders';
      case 'extractions':
        return '/extractions';
      
      // Modules Administration VCH - Référentiel Campagne
      case 'exercises':
        return '/campaign/exercises';
      
      // Modules Administration VCH - Postes & Compétences
      case 'positions-create':
        return '/positions/create';
      case 'positions-skills-assignment':
        return '/positions/skills-assignment';
      case 'skills-create':
        return '/skills/create';
      case 'positions-entity-assignment':
        return '/positions/entity-assignment';
      
      // Modules Administration VCH - Entités Organisationnelles
      case 'entites-organisationnelles':
        return '/entities/list';
      case 'entities-hierarchy':
        return '/entities/hierarchy';
      case 'entities-position-links':
        return '/entities/position-links';
      case 'entities-org-chart':
        return '/entities/org-chart';
      
      // Modules Administration VCH - Paramètres & Sécurité
      case 'security-users':
        return '/parametres-securite/users';
      case 'profiles-authorizations':
        return '/parametres-securite/profiles-authorizations';
      case 'access-log':
        return '/parametres-securite/access-logs';
      
      default:
        return '/dashboard';
    }
  }

  getIconClass(icon: string): string {
    return `fa fa-${icon}`;
  }

  refreshData(): void {
    this.loadCollaboratorDashboard();
  }

  loadCollaboratorDashboard(): void {
    
    // Protection contre les appels multiples simultanés
    if (this.isLoadingCollaboratorDashboard) {
      return;
    }
    
    this.isLoading = true;
    this.isLoadingCollaboratorDashboard = true;
    this.error = null;
    this.collaboratorDashboardError = null;
    
          // Récupérer l'ID de campagne active (priorité au localStorage)
      let campaignId = localStorage.getItem('activeCampaignId');
      
      if (!campaignId) {
        // Fallback vers le service
        campaignId = this.campaignContextService.getActiveCampaignId();
      }
      
      console.info('Campaign ID récupéré (localStorage):', localStorage.getItem('activeCampaignId'));
      console.info('Campaign ID récupéré (service):', this.campaignContextService.getActiveCampaignId());
      console.info('Campaign ID final utilisé:', campaignId);
      
      if (!campaignId) {
        console.warn('Aucun ID de campagne active trouvé, attente...');
        this.error = 'Aucune campagne active sélectionnée. Veuillez d\'abord sélectionner un module depuis le dashboard.';
        this.isLoading = false;
        this.isLoadingCollaboratorDashboard = false;
        return;
      }
    // Utiliser le nouveau service avec campaignId
    this.statisticsService.getCollaboratorDashboardStatistics(campaignId).subscribe({
      next: (response) => {
        this.collaboratorDashboardData = response.data;
        this.statistics = this.mapDataToStatistics(response.data);
        this.isLoading = false;
        this.isLoadingCollaboratorDashboard = false;
        this.collaboratorDashboardError = null;
        this.error = null; // Effacer l'erreur si succès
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

  private mapDataToStatistics(data: any): { [key: string]: StatCard } {
    // Déterminer le label de la dernière section dynamiquement
    const lastSectionKey = Object.keys(data).find(key => key !== 'campaignInfo' && key !== 'MyTasks' && key !== 'myTasks');
    const lastSectionLabel = lastSectionKey ? data[lastSectionKey]?.label || 'Mon Module' : 'Mon Module';
    
    // Vérifier que lastSectionKey existe avant de l'utiliser
    if (!lastSectionKey) {
      console.warn('⚠️ Aucune section dynamique trouvée dans les données API');
    }
    
    // Déterminer le texte du subtitle pour la section "Mes tâches"
    const currentModuleId = localStorage.getItem('current-module-id');
    const taskSubtitle = currentModuleId === 'api-declinaison' ? 'Déclinaisons' : 'Evaluations';
    
    return {
      // Bloc 1: Infos Campagne
      totalAgents: {
        name: '',
        count: data.campaignInfo?.totalAgentsEntity || 0,
        label: 'Collaborateur N-1/N-2',
        subtitle: 'Total agents',
        color: 'dark-blue',
        icon: 'users',
      },
      totalN1: {
        name: '',
        count: data.campaignInfo?.n1Count || 0,
        label: 'Collaborateur N-1',
        subtitle: 'à évaluer',
        color: 'dark-orange',
        icon: 'user-tie',
      },
      totalN2: {
        name: '',
        count: data.campaignInfo?.n2Count || 0,
        label: 'Collaborateur N-2',
        subtitle: 'pour approbation',
        color: 'dark-gray',
        icon: 'user-friends',
      },
      tauxEntite: {
        name: '',
        count: data.campaignInfo?.entityExecutionRatePct || 0,
        label: 'Taux d\'exécution',
        subtitle: "de l'entité",
        isPercentage: true,
        color: 'dark-purple',
        icon: 'percentage',
      },

      // Bloc 2: Mes tâches
      planifiees: {
        name: '',
        count: data.MyTasks?.PlannedCount || 0,
        label: 'Nbre Planifiées',
        subtitle: taskSubtitle,
        color: 'dark-green',
        icon: 'calendar-check',
      },
      executees: {
        name: '',
        count: data.MyTasks?.ExecutedCount || 0,
        label: 'Nbre Exécutées',
        subtitle: taskSubtitle,
        color: 'dark-teal',
        icon: 'clipboard-check',
      },
      validees: {
        name: '',
        count: data.MyTasks?.ValidatedCount || 0,
        label: 'Nbre Validées',
        subtitle: taskSubtitle,
        color: 'dark-indigo',
        icon: 'check-circle',
      },
      tauxExecutees: {
        name: '',
        count: data.MyTasks?.ApprovedCount || 0,
        label: 'Nbre Approuvées',
        subtitle: taskSubtitle,
        color: 'dark-cyan',
        icon: 'check-double',
      },

      // Bloc 3: Section dynamique (myApi, myEia, etc.)
      execution: {
        name: '',
        count: lastSectionKey && data[lastSectionKey]?.execution === 'OK' ? 1 : 0,
        label: 'Exécution',
        subtitle: lastSectionKey && data[lastSectionKey]?.execution === 'OK' ? 'Ok' : 'Non-Ok',
        color: lastSectionKey && data[lastSectionKey]?.execution === 'OK' ? 'success-dark' : 'warning-dark',
        icon: lastSectionKey && data[lastSectionKey]?.execution === 'OK' ? 'check-circle' : 'times-circle',
      },
      acceptation: {
        name: '',
        count: lastSectionKey && data[lastSectionKey]?.acceptance === 'OK' ? 1 : 0,
        label: 'Acceptation',
        subtitle: lastSectionKey && data[lastSectionKey]?.acceptance === 'OK' ? 'Ok' : 'Non-Ok',
        color: lastSectionKey && data[lastSectionKey]?.acceptance === 'OK' ? 'success-dark' : 'warning-dark',
        icon: lastSectionKey && data[lastSectionKey]?.acceptance === 'OK' ? 'check-circle' : 'times-circle',
      },
      validation: {
        name: '',
        count: lastSectionKey && data[lastSectionKey]?.validation === 'OK' ? 1 : 0,
        label: 'Validation',
        subtitle: lastSectionKey && data[lastSectionKey]?.validation === 'OK' ? 'Ok' : 'Non-Ok',
        color: lastSectionKey && data[lastSectionKey]?.validation === 'OK' ? 'success-dark' : 'warning-dark',
        icon: lastSectionKey && data[lastSectionKey]?.validation === 'OK' ? 'check-circle' : 'times-circle',
      },
      approbation: {
        name: '',
        count: lastSectionKey && data[lastSectionKey]?.approval === 'OK' ? 1 : 0,
        label: 'Approbation',
        subtitle: lastSectionKey && data[lastSectionKey]?.approval === 'OK' ? 'Ok' : 'Non-Ok',
        color: lastSectionKey && data[lastSectionKey]?.approval === 'OK' ? 'success-dark' : 'warning-dark',
        icon: lastSectionKey && data[lastSectionKey]?.approval === 'OK' ? 'check-circle' : 'times-circle',
      },
    };
  }

  // Helper methods for collaborator dashboard
  getMyEiaStatus(): string {
    if (!this.collaboratorDashboardData?.myEia) return 'Non initialisé';
    
    const { execution, acceptance, validation, approval } = this.collaboratorDashboardData.myEia;
    
    if (approval === 'OK') return 'Approuvé';
    if (validation === 'OK') return 'Validé';
    if (acceptance === 'OK') return 'Accepté';
    if (execution === 'OK') return 'Terminé';
    
    return 'En cours';
  }

  getMyEiaStatusColor(): string {
    if (!this.collaboratorDashboardData?.myEia) return 'gray';
    
    const { execution, acceptance, validation, approval } = this.collaboratorDashboardData.myEia;
    
    if (approval === 'OK') return 'green';
    if (validation === 'OK') return 'blue';
    if (acceptance === 'OK') return 'orange';
    if (execution === 'OK') return 'yellow';
    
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

  // Méthode pour récupérer l'ID de campagne active
  getActiveCampaignId(): string | null {
    return this.campaignContextService.getActiveCampaignId();
  }

  // Méthode pour vérifier si une campagne est active
  hasActiveCampaign(): boolean {
    return this.campaignContextService.hasActiveCampaign();
  }

  // Méthode pour afficher l'ID de campagne dans le template
  getCampaignIdDisplay(): string {
    const campaignId = this.getActiveCampaignId();
    if (campaignId) {
      return `Campagne ID: ${campaignId.substring(0, 8)}...`;
    }
    return 'Aucune campagne active';
  }

  // Méthode pour récupérer le label de la dernière section dynamiquement
  getLastSectionLabel(): string {
    if (!this.collaboratorDashboardData) return 'Mon Module';
    
    const lastSectionKey = Object.keys(this.collaboratorDashboardData).find(
      key => key !== 'campaignInfo' && key !== 'myTasks'
    );
    
    if (lastSectionKey && (this.collaboratorDashboardData as any)[lastSectionKey]?.label) {
      return (this.collaboratorDashboardData as any)[lastSectionKey].label;
    }
    
    return 'Mon Module';
  }

  // Méthode pour récupérer la clé de la dernière section
  getLastSectionKey(): string | null {
    if (!this.collaboratorDashboardData) return null;
    
    return Object.keys(this.collaboratorDashboardData).find(
      key => key !== 'campaignInfo' && key !== 'myTasks'
    ) || null;
  }

  // Méthode pour récupérer les données de la dernière section
  getLastSectionData(): any {
    if (!this.collaboratorDashboardData) return null;
    
    const lastSectionKey = this.getLastSectionKey();
    if (lastSectionKey) {
      return (this.collaboratorDashboardData as any)[lastSectionKey];
    }
    
    return null;
  }
}
