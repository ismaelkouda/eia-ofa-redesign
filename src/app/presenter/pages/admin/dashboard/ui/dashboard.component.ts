import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Application, ApplicationService } from '../data-access/services/dashboard.service';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { DatabookComponent } from '../features/databook/databook.component';
import { EiaHistoryComponent } from '../features/eia-history/eia-history.component';
import { StorageService } from '@core/services/storage.service';
import { DynamicMenuService } from '@shared/services/dynamic-menu.service';
import { NavmenuService } from '@shared/services/navmenu.service';
import { SignOutUseCase } from '@application/use-cases/auth';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
// Suppression de WindowComponent et WindowNavigationService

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
  providers: [{ provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl }, SignOutUseCase]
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

  constructor(
    private router: Router,
    private applicationService: ApplicationService,
    private title: Title,
    private storageService: StorageService,
    private cdr: ChangeDetectorRef,
    private dynamicMenuService: DynamicMenuService,
    private navmenu: NavmenuService, // Ajout injection NavmenuService
    private signOutUseCase: SignOutUseCase // Ajout injection SignOutUseCase
  ) {}

  async ngOnInit(): Promise<void> {
    this.title.setTitle('Mon espace - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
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
    const userProfile: 'agent' | 'vch' = 'agent'; // À adapter selon l'utilisateur connecté
    this.applicationsSubscription = this.applicationService.getApplicationsByCategory(userProfile).subscribe(
      (appsByCategory) => {
        this.applicationsByCategory = appsByCategory;
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Erreur lors du chargement des applications:', error);
        this.loadFallbackApplications(userProfile);
        this.cdr.detectChanges();
      }
    );
  }

  private loadFallbackApplications(profile: 'agent' | 'vch'): void {
    if (profile === 'agent') {
      // Profil agent : Exercice en cours + Historiques avec icônes adaptées
      this.applicationsByCategory = {
        'Exercice en cours': [
          {
            id: 'api-declinaison',
            name: 'API Déclinaison',
            icon: 'assets/icons/api-declinaison.svg',
            description: 'Gérez les déclinaisons API',
            category: 'Exercice',
            profiles: ['agent']
          },
          {
            id: 'eia-mi-parcours',
            name: 'EIA Mi-Parcours',
            icon: 'assets/icons/eia-mi-parcours.svg',
            description: 'Entretiens individuels annuels mi-parcours',
            category: 'Exercice',
            profiles: ['agent']
          },
          {
            id: 'eia-annuelle',
            name: 'EIA Annuelle',
            icon: 'assets/icons/eia-annuelle.svg',
            description: 'Entretiens individuels annuels',
            category: 'Exercice',
            profiles: ['agent']
          },
          {
            id: 'api-eval-mi-parcours',
            name: 'API Mi-Parcours',
            icon: 'assets/icons/api-evaluation-mi.svg',
            description: 'Évaluations API mi-parcours',
            category: 'Exercice',
            profiles: ['agent']
          },
          {
            id: 'api-eval-annuelle',
            name: 'API Annuelle',
            icon: 'assets/icons/api-evaluation-annuelle.svg',
            description: 'Évaluations API annuelles',
            category: 'Exercice',
            profiles: ['agent']
          }
        ],
        'Historiques': [
          {
            id: 'mon-databook',
            name: 'Mon DataBook',
            icon: 'assets/icons/mon-databook.svg',
            description: 'Consultez vos données personnelles et professionnelles',
            category: 'Historique',
            profiles: ['agent']
          },
          {
            id: 'mes-eia',
            name: 'Mes EIA',
            icon: 'assets/icons/mes-eia.svg',
            description: 'Historique de vos entretiens individuels annuels',
            category: 'Historique',
            profiles: ['agent']
          },
          {
            id: 'mes-api',
            name: 'Mes API',
            icon: 'assets/icons/mes-api.svg',
            description: 'Historique de vos appréciations intermédiaires',
            category: 'Historique',
            profiles: ['agent']
          },
          {
            id: 'mes-formations',
            name: 'Mes Formations',
            icon: 'assets/icons/mes-formations.svg',
            description: 'Historique de vos formations',
            category: 'Historique',
            profiles: ['agent']
          },
          {
            id: 'mes-feedback',
            name: 'Mes Feedback',
            icon: 'assets/icons/mes-feedback.svg',
            description: 'Historique de vos feedbacks',
            category: 'Historique',
            profiles: ['agent']
          }
        ]
      };
    } else {
      // Profil vch : Administration uniquement (inchangé)
      this.applicationsByCategory = {
        'Administration': [
          {
            id: 'structure-organisationnelle',
            name: 'Structure organisationnelle',
            icon: 'assets/icons/organization.svg',
            description: 'Gérez la structure organisationnelle de l\'entreprise',
            category: 'Administration',
            profiles: ['vch']
          },
          {
            id: 'campagnes',
            name: 'Campagnes',
            icon: 'assets/icons/campaign.svg',
            description: 'Gérez les campagnes d\'évaluation',
            category: 'Administration',
            profiles: ['vch']
          },
          {
            id: 'reporting',
            name: 'Reporting',
            icon: 'assets/icons/reporting.svg',
            description: 'Générez et consultez les rapports',
            category: 'Administration',
            profiles: ['vch']
          },
          {
            id: 'parametrage',
            name: 'Paramétrage',
            icon: 'assets/icons/settings.svg',
            description: 'Configurez les paramètres du système',
            category: 'Administration',
            profiles: ['vch']
          },
          {
            id: 'referentiel-agents',
            name: 'Référentiel agents',
            icon: 'assets/icons/agents.svg',
            description: 'Gérez le référentiel des agents',
            category: 'Administration',
            profiles: ['vch']
          }
        ]
      };
    }
    
    console.log(`Données factices chargées pour le profil ${profile}:`, this.applicationsByCategory);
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
    
    console.log('Dashboard: openApplication appelé pour:', app.name, 'avec id:', app.id);
    
    let targetModuleId = app.id;
    let targetPath = this.dynamicMenuService.getFirstSubMenuPath(app.id) || this.getDefaultPathForModule(app.id);
    
    console.log('Dashboard: targetModuleId:', targetModuleId, 'targetPath:', targetPath);
    
    // Cas particulier : Mes formations
    if (app.id === 'mes-formations') {
      targetModuleId = 'mon-databook';
      targetPath = '/databook/my-courses';
      localStorage.setItem('active-submenu-path', '/databook/my-courses');
    } else if (app.id === 'mon-databook') {
      localStorage.setItem('active-submenu-path', '/databook/my-information');
    } else {
      localStorage.removeItem('active-submenu-path');
    }
    
    localStorage.setItem('current-module-id', targetModuleId);
    
    console.log('Dashboard: Mise à jour du menu dynamique pour moduleId:', targetModuleId);
    this.dynamicMenuService.setCurrentModuleMenu(targetModuleId);
    
    // Forcer le rafraîchissement après un court délai pour s'assurer que les changements sont appliqués
    setTimeout(() => {
      console.log('Dashboard: Force refresh du menu');
      this.navmenu.forceRefresh();
    }, 100);
    
    console.log('Dashboard: Navigation vers:', targetPath);
    this.router.navigate([targetPath]);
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
}