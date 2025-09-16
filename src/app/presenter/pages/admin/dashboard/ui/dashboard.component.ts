import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { filter } from 'rxjs/operators';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Application, ApplicationService } from '../data-access/services/dashboard.service';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';

import { EiaHistoryComponent } from '../features/eia-history/eia-history.component';
import { StorageService } from '@core/services/storage.service';
import { SignOutUseCase } from '@application/use-cases/auth';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { RouteReuseStrategy } from '@angular/router';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from '../../../../../../environments/environment';
import { CampaignContextService } from '@core/services/campaign-context.service';
import { NavmenuService } from '@shared/services/navmenu.service';

type UserProfile = 'agent' | 'vch';

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, EiaHistoryComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, 
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    SignOutUseCase,
    HttpClient,
    StorageService,
    CampaignContextService,
    NavmenuService
  ]
})
export class DashboardComponent implements OnInit, OnDestroy {
  applicationsByCategory: {[key: string]: Application[]} = {};
  currentExercise: string = '2025';
  exerciseSectionTitle: string = 'Exercice en cours';
  historySectionTitle: string = 'Historiques';
  notifications: any[] = [];
  showNotifications = false;
  userOptions: any[] = [
    { name: 'Profil', icon: 'fas fa-user', action: () => this.openUserProfile() },
    { name: 'Paramètres', icon: 'fas fa-cog' },
    { name: 'Aide', icon: 'fas fa-question-circle' },
    { name: 'Déconnexion', icon: 'fas fa-sign-out-alt', action: () => this.logout() }
  ];
  showUserMenu: boolean = false;
  currentTime: string = '';
  currentDate: string = '';
  user: any = {};
  lastLogin: string = '';
  passwordValidTo: string = '';
  showLogoutConfirmation = false;
  userProfile: UserProfile = 'agent';
  digitalSpaceData: any = null;
  isLoading: boolean = true;
  private timeSubscription?: Subscription;
  private applicationsSubscription?: Subscription;
  
  get userDisplayName(): string {
    if (this.user.firstName && this.user.lastName) {
      return `${this.user.firstName} ${this.user.lastName}`;
    } else if (this.user.firstName) {
      return this.user.firstName;
    } else if (this.user.lastName) {
      return this.user.lastName;
    } else if (this.user.email) {
      return this.user.email;
    } else {
      return 'Utilisateur';
    }
  }
  get userEmail(): string {
    return this.user.email || '';
  }
  get userType(): string {
    return this.user.profile || this.user.orgEntity?.name || 'Utilisateur';
  }
  get userOrganization(): string {
    return this.user.orgEntity?.fullName || this.user.orgEntity?.name || '';
  }
  get userEmployeeId(): string {
    return this.user.employeeId || '';
  }
  get unreadNotificationsCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  get categoriesCount(): number {
    return this.applicationsByCategory ? Object.keys(this.applicationsByCategory).length : 0;
  }

  get categoriesList(): string {
    return this.applicationsByCategory ? Object.keys(this.applicationsByCategory).join(', ') : 'Aucune';
  }

  get totalModulesCount(): number {
    if (!this.applicationsByCategory) return 0;
    return Object.values(this.applicationsByCategory).reduce((total: number, apps: any) => total + apps.length, 0);
  }

  get currentUserProfile(): UserProfile {
    return this.userProfile;
  }

  constructor(
    private applicationService: ApplicationService,
    private router: Router,
    private signOutUseCase: SignOutUseCase,
    private routeReuseStrategy: RouteReuseStrategy,
    private title: Title,
    private storageService: StorageService,
    private cdr: ChangeDetectorRef,
    private campaignContextService: CampaignContextService,
    private navmenuService: NavmenuService
  ) {}

  async ngOnInit(): Promise<void> {
    this.title.setTitle('Mon espace - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
    
    // Écouter les changements de route pour recharger les données utilisateur
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.reloadUserData();
    });
    
    await this.loadUserInfo();
    this.loadApplications();
    this.generateFakeNotifications();
    this.passwordValidTo = format(
      new Date(new Date().getTime() + 90 * 24 * 60 * 60 * 1000), 
      'dd/MM/yyyy',
      { locale: fr }
    );
    this.updateDateTime();
    this.timeSubscription = interval(30000).subscribe(() => {
      this.updateDateTime();
    });
  }

  ngOnDestroy(): void {
    if (this.timeSubscription) {
      this.timeSubscription.unsubscribe();
    }
    if (this.applicationsSubscription) {
      this.applicationsSubscription.unsubscribe();
    }
    this.applicationsByCategory = {};
    this.notifications = [];
    // Ne pas effacer l'ID de campagne lors de la navigation
    // L'ID doit persister pour le composant Statistics
    // this.campaignContextService.clearActiveCampaignId(); // Commenté pour éviter la perte d'ID

    console.info(this.userProfile);
  }

  async loadUserInfo(): Promise<void> {
    try {
      const userData = await this.storageService.getData('user');
      if (userData) {
        this.user = userData;
        this.cdr.detectChanges();
        
        // Forcer la mise à jour du menu une fois que l'utilisateur est chargé
        console.log('Dashboard: Utilisateur chargé, profil:', this.user?.isAdmin ? 'vch' : 'agent');
      }
    } catch (error) {
      console.error('Error loading user info:', error);
    }
  }

  reloadUserData(): void {
    // Recharger les données utilisateur et les applications
    this.loadUserInfo().then(() => {
      this.loadApplications();
      this.cdr.detectChanges();
    });
  }


  loadApplications(): void {
    if (this.applicationsSubscription) {
      this.applicationsSubscription.unsubscribe();
    }
    
    this.isLoading = true;
    this.userProfile = (this.user?.profile === 'vch' ? 'vch' : 'agent') as UserProfile;
    
    // Charger d'abord les données digital space, puis les applications
    this.applicationService.getDigitalSpaceData().subscribe({
      next: (data) => {
        this.digitalSpaceData = data;
        
        // Rafraîchir le menu dynamique après le chargement des données digital space
        console.log('Dashboard: Données digital space chargées, rafraîchissement du menu...');
        this.navmenuService.forceRebuildDynamicMenu().then(() => {
          console.log('Dashboard: Menu dynamique rafraîchi après chargement des données digital space');
        }).catch(error => {
          console.warn('Dashboard: Erreur lors du rafraîchissement du menu dynamique:', error);
        });
        
        // Maintenant charger toutes les applications visibles selon l'API
        this.applicationsSubscription = this.applicationService.getAllVisibleApplications().subscribe(
          (appsByCategory) => {
            this.applicationsByCategory = appsByCategory;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          (error) => {
            console.error('Erreur lors du chargement des applications:', error);
            this.applicationsByCategory = {};
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        );
      },
      error: (error) => {
        console.error('Erreur lors du chargement des données digital space:', error);
        // En cas d'erreur, essayer de charger les applications quand même
        this.applicationsSubscription = this.applicationService.getAllVisibleApplications().subscribe(
          (appsByCategory) => {
            this.applicationsByCategory = appsByCategory;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          (error) => {
            console.error('Erreur lors du chargement des applications:', error);
            this.applicationsByCategory = {};
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        );
      }
    });
  }



  generateFakeNotifications(): void {
    this.notifications = [
      {
        id: 1,
        title: 'Évaluation en attente',
        message: 'Votre évaluation trimestrielle est en attente de validation',
        type: 'info',
        date: new Date(new Date().getTime() - 2 * 60 * 60 * 1000),
        read: false
      },
      {
        id: 2,
        title: 'Nouvelle formation disponible',
        message: 'Une nouvelle formation "Angular Avancé" est disponible',
        type: 'info',
        date: new Date(new Date().getTime() - 2 * 24 * 60 * 60 * 1000),
        read: true
      }
    ];
  }

  updateDateTime(): void {
    const now = new Date();
    this.currentTime = format(now, 'HH:mm', { locale: fr });
    this.currentDate = format(now, 'EEEE d MMMM', { locale: fr });
    this.cdr.detectChanges();
  }
  
  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }

  openUserProfile(): void {
    // Redirige vers la page profil utilisateur
    this.router.navigate(['/profil']);
    this.showUserMenu = false;
  }
  
  openApplication(app: Application, event?: MouseEvent): void {
    event?.preventDefault();
    event?.stopPropagation();
        
    console.log('=== DEBUG openApplication ===');
    console.log('Application:', app);
    console.log('activeCampaign:', app.activeCampaign);
    
    // Stocker le module actuel dans le localStorage
    localStorage.setItem('current-module-id', app.id);

    // Stocker l'ID de campagne active si disponible
    if (app.activeCampaign && app.activeCampaign.id) {
      // Sauvegarder dans le service ET directement dans le localStorage
      this.campaignContextService.setActiveCampaignId(app.activeCampaign.id);
      localStorage.setItem('activeCampaignId', app.activeCampaign.id);
      
      console.log('✅ Campaign ID stored successfully:', app.activeCampaign.id);
      console.log('✅ Campaign ID saved in localStorage:', app.activeCampaign.id);
      
      // Vérifier que l'ID est bien sauvegardé
      const storedId = this.campaignContextService.getActiveCampaignId();
      console.log('✅ Campaign ID verified in service:', storedId);
      
      // Vérifier le localStorage
      const localStorageId = localStorage.getItem('activeCampaignId');
      console.log('✅ Campaign ID in localStorage:', localStorageId);
      
      // Rediriger seulement si l'ID est bien sauvegardé
      if (localStorageId === app.activeCampaign.id) {
        console.log('✅ Campaign ID confirmé, redirection vers /statistics');
        console.log('🔄 AVANT navigation - localStorage:', localStorage.getItem('activeCampaignId'));
        this.router.navigate(['/statistics']);
      } else {
        console.error('❌ Erreur: Campaign ID non sauvegardé correctement');
        // Vérification immédiate et redirection
        this.ensureCampaignIdAndRedirect(app.activeCampaign.id, app.id);
      }
    } else {
      // Module sans campagne active (historiques, administration)
      this.campaignContextService.clearActiveCampaignId();
      localStorage.removeItem('activeCampaignId');
      console.log('ℹ️ Module sans campagne active, redirection vers la première route');
      
      // Rediriger vers la première route du module au lieu de /statistics
      const firstRoute = this.getDefaultPathForModule(app.id);
      if (firstRoute) {
        console.log('🔄 Redirection vers la première route du module:', firstRoute);
        this.router.navigate([firstRoute]);
      } else {
        console.log('⚠️ Aucune route trouvée, redirection vers /statistics par défaut');
        this.router.navigate(['/statistics']);
      }
    }
  }

  private ensureCampaignIdAndRedirect(campaignId: string, moduleId: string): void {
    // Vérification immédiate
    const currentId = localStorage.getItem('activeCampaignId');
    
    if (currentId === campaignId) {
      console.log('✅ Campaign ID confirmé après vérification immédiate');
      this.router.navigate(['/statistics']);
    } else {
      // Forcer la sauvegarde et rediriger
      console.log('🔄 Forçage de la sauvegarde du Campaign ID');
      this.campaignContextService.setActiveCampaignId(campaignId);
      localStorage.setItem('activeCampaignId', campaignId);
      
      // Vérification finale
      const finalId = localStorage.getItem('activeCampaignId');
      if (finalId === campaignId) {
        console.log('✅ Campaign ID confirmé après forçage, redirection vers /statistics');
        this.router.navigate(['/statistics']);
      } else {
        console.error('❌ Échec critique de sauvegarde du Campaign ID');
        // Redirection d'urgence
        this.router.navigate(['/statistics']);
      }
    }
  }

  getDefaultPathForModule(moduleId: string): string {
    // D'abord, essayer de trouver le module dans les données de l'API
    if (this.digitalSpaceData?.modules) {
      // Parcourir toutes les catégories pour trouver le module
      for (const category of Object.values(this.digitalSpaceData.modules) as any[]) {
        if (category.items && Array.isArray(category.items)) {
          const module = category.items.find((item: any) => item.id === moduleId);
          if (module && module.routes && module.routes.length > 0) {
            // Retourner la première route active ou la première route disponible
            const activeRoute = module.routes.find((route: any) => route.active === true);
            if (activeRoute) {
              return activeRoute.path;
            }
            return module.routes[0].path;
          }
        }
      }
    }
    
    // Si pas de route trouvée dans l'API, utiliser le mapping par défaut
    switch (moduleId) {
      // Modules Exercice en cours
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
      
      // Modules Historiques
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
      case 'suivi-des-realisations':
        return '/monitoring-achievements/overview';
      
      // Modules Administration (VCH)
      case 'agents':
        return '/agent-repository/agents';
      case 'agents-entities':
        return '/agent-repository/agents-entities';
      case 'structures':
        return '/initialization/structures';
      case 'job-skills':
        return '/initialization/job-skills';
      case 'agent-objectives':
        return '/initialization/agent-objectives';
      case 'exercises':
        return '/initialization/exercises';
      case 'evaluation-tracking':
        return '/initialization/evaluation-tracking';
      case 'hierarchy-assignment':
        return '/initialization/hierarchy-assignment';
      case 'transferred-agents':
        return '/initialization/transferred-agents';
      case 'interview-planner':
        return '/initialization/interview-planner';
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
      case 'campaign-parametrage':
        return '/campaign/parametrage';
      case 'profiles-authorizations':
        return '/settings-security/profiles-authorizations';
      
      default:
        return '/';
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!event.target || !(event.target as HTMLElement).closest('.user-menu')) {
      this.showUserMenu = false;
    }
    if (!event.target || !(event.target as HTMLElement).closest('.notifications')) {
      this.showNotifications = false;
    }
  }
  
  logout(): void {
    this.showLogoutConfirmation = true;
  }
  cancelLogout(): void {
    this.showLogoutConfirmation = false;
  }
  confirmLogout(): void {
    this.showLogoutConfirmation = false;
    this.signOutUseCase.execute().subscribe({
      next: async () => {
        await this.storageService.deleteData('token');
        await this.storageService.deleteData('user');
        this.router.navigate(['/auth/sign-in']);
      },
      error: () => {
        this.showLogoutConfirmation = false;
      },
    });
  }

  // Méthodes pour gérer les statuts des modules
  getStatusIcon(status: string): string {
    if (this.digitalSpaceData?.campaign_status?.[status]?.icon) {
      return `fa-${this.digitalSpaceData.campaign_status[status].icon}`;
    }
    return 'fa-circle';
  }

  getStatusLabel(status: string): string {
    return this.digitalSpaceData?.campaign_status?.[status]?.label || 'Inconnu';
  }

  getStatusColor(status: string): string {
    return this.digitalSpaceData?.campaign_status?.[status]?.color || 'gray';
  }

  // Méthode pour récupérer l'ID de campagne active
  getActiveCampaignId(): string | null {
    return this.campaignContextService.getActiveCampaignId();
  }

  // Méthode pour vérifier si une campagne est active
  hasActiveCampaign(): boolean {
    return this.campaignContextService.hasActiveCampaign();
  }


}