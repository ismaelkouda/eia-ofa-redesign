import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Application, ApplicationService } from '../data-access/services/dashboard.service';
import { CAMPAIGN_STATUS } from '@core/constants/environment-config';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { DatabookComponent } from '../features/databook/databook.component';
import { EiaHistoryComponent } from '../features/eia-history/eia-history.component';
import { StorageService } from '@core/services/storage.service';
import { SignOutUseCase } from '@application/use-cases/auth';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { DIGITAL_SPACE_REPOSITORY } from '@core/tokens/digital-space-repository.token';
import { DigitalSpaceRepositoryImpl } from '@data/repositories/digital-space.repository.impl';
import { GetDigitalSpaceUseCase } from '@application/use-cases/dashboard/get-digital-space.usecase';
import { GetCollaboratorDashboardUseCase } from '@application/use-cases/dashboard/get-collaborator-dashboard.usecase';
import { RouteReuseStrategy } from '@angular/router';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from '../../../../../../environments/environment';
import { CollaboratorDashboardData } from '@domain/models/collaborator-dashboard.model';

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatabookComponent, EiaHistoryComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, 
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    SignOutUseCase,
    HttpClient,
    StorageService,
    GetCollaboratorDashboardUseCase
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
  userProfile: 'agent' | 'vch' = 'agent';
  digitalSpaceData: any = null;
  collaboratorDashboardData: CollaboratorDashboardData | null = null;
  isLoading: boolean = true;
  isLoadingCollaboratorDashboard: boolean = false;
  collaboratorDashboardError: string | null = null;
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

  constructor(
    private applicationService: ApplicationService,
    private router: Router,
    private signOutUseCase: SignOutUseCase,
    private routeReuseStrategy: RouteReuseStrategy,
    private title: Title,
    private storageService: StorageService,
    private cdr: ChangeDetectorRef,
    private getCollaboratorDashboardUseCase: GetCollaboratorDashboardUseCase
  ) {}

  async ngOnInit(): Promise<void> {
    this.title.setTitle('Mon espace - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
    await this.loadUserInfo();
    this.loadApplications();
    this.loadCollaboratorDashboard();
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
    console.log('Dashboard component destroyed and cleaned up');
  }

  async loadUserInfo(): Promise<void> {
    try {
      const userData = await this.storageService.getData('user');
      if (userData) {
        this.user = userData;
        this.cdr.detectChanges();
      }
    } catch (error) {
      console.error('Error loading user info:', error);
    }
  }



  loadApplications(): void {
    if (this.applicationsSubscription) {
      this.applicationsSubscription.unsubscribe();
    }
    
    this.isLoading = true;
    this.userProfile = this.user?.profile === 'vch' ? 'vch' : 'agent';
    console.log('Dashboard: Profil détecté:', this.userProfile, 'pour utilisateur:', this.user?.profile);
    
    // Charger d'abord les données digital space, puis les applications
    this.applicationService.getDigitalSpaceData().subscribe({
      next: (data) => {
        this.digitalSpaceData = data;
        
        // Maintenant charger les applications
        this.applicationsSubscription = this.applicationService.getApplicationsByCategory(this.userProfile).subscribe(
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
        this.applicationsSubscription = this.applicationService.getApplicationsByCategory(this.userProfile).subscribe(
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

  loadCollaboratorDashboard(): void {
    this.isLoadingCollaboratorDashboard = true;
    this.collaboratorDashboardError = null;
    
    this.getCollaboratorDashboardUseCase.execute().subscribe({
      next: (response) => {
        this.collaboratorDashboardData = response.data;
        this.isLoadingCollaboratorDashboard = false;
        this.collaboratorDashboardError = null;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erreur lors du chargement du dashboard collaborateur:', error);
        this.isLoadingCollaboratorDashboard = false;
        this.collaboratorDashboardError = 'Erreur lors du chargement du tableau de bord';
        this.cdr.detectChanges();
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
        
    // Obtenir le chemin par défaut pour ce module
    const defaultPath = this.getDefaultPathForModule(app.id);
    
    // Stocker le module actuel dans le localStorage
    localStorage.setItem('current-module-id', app.id);

    
    this.router.navigate([defaultPath]);
  }

  getDefaultPathForModule(moduleId: string): string {
    // À adapter selon la logique de mapping moduleId -> route
    switch (moduleId) {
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
}