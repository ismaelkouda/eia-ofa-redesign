import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy, ChangeDetectorRef, Type, Input, Injector, Inject } from '@angular/core';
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
import { MENUAGENT } from '@shared/services/menu-agent';
import type { Menu } from '@shared/services/navmenu.service';
import { AutoEvaluationEiaComponent } from 'src/app/presenter/pages/admin/agent/halfway-campaign/eia/auto-evaluation/ui/auto-evaluation.component';
import { MeHalfwayEiaComponent } from 'src/app/presenter/pages/admin/agent/halfway-campaign/eia/me/ui/me-halfway.component';
import { EmployeeHalfwayEiaComponent } from 'src/app/presenter/pages/admin/agent/halfway-campaign/eia/employee/ui/employee-halfway.component';

// Wrapper dynamique pour EmployeeHalfwayEiaComponent
@Component({
  selector: 'app-dynamic-employee-halfway-eia',
  standalone: true,
  imports: [EmployeeHalfwayEiaComponent],
  template: `<app-employee-halfway-eia [type]="type"></app-employee-halfway-eia>`
})
export class DynamicEmployeeHalfwayEiaComponent {
  type: string;
  constructor(@Inject('type') type: string) {
    this.type = type;
  }
}

// Mapping path -> composant ou wrapper avec paramètre
type SubMenuComponentConfig = { component: Type<any>, params?: any };
const SUBMENU_COMPONENTS: { [key: string]: SubMenuComponentConfig } = {
  // Auto-Evaluation
  '/halfway-campaign/eia/auto-evaluation': { component: AutoEvaluationEiaComponent },
  // Moi
  '/halfway-campaign/eia/me': { component: MeHalfwayEiaComponent },
  // Mes N-1
  '/halfway-campaign/eia/employee/n1': { component: DynamicEmployeeHalfwayEiaComponent, params: { type: 'n1' } },
  // Mes N-2
  '/halfway-campaign/eia/employee/n2': { component: DynamicEmployeeHalfwayEiaComponent, params: { type: 'n2' } },
  // Tous mes collaborateurs
  '/halfway-campaign/eia/employee/all-my-collaborators': { component: DynamicEmployeeHalfwayEiaComponent, params: { type: 'all-my-collaborators' } },
  // ... autres mappings ...
};

interface WindowSize {
  width: number;
  height: number;
}

interface WindowPosition {
  x: number;
  y: number;
}

interface AppSubMenu {
  path: string;
  title: string;
  icon?: string;
}

interface AppWindow {
  id: number;
  app: Application;
  isActive: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: WindowPosition;
  size: WindowSize;
  previousSize?: WindowSize;
  previousPosition?: WindowPosition;
  innerWidth?: number;
  innerHeight?: number;
  subMenus?: AppSubMenu[];
  selectedSubMenuIndex?: number;
}

interface UserOption {
  name: string;
  icon: string;
  action?: () => void;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  date: Date;
  read: boolean;
}

interface User {
  email?: string;
  employeeId?: string;
  firstName?: string;
  lastName?: string;
  orgEntity?: {
    code: string;
    name: string;
    fullName: string;
  };
  permissions?: any[];
  profile?: string;
  status?: string;
}

@Component({
  selector: 'app-placeholder',
  standalone: true,
  template: `<div style="padding: 32px; font-size: 20px; color: #888; text-align: center;">Aperçu du composant pour ce sous-menu</div>`
})
export class PlaceholderComponent {}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatabookComponent, EiaHistoryComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Applications groupées par catégorie
  applicationsByCategory: {[key: string]: Application[]} = {};
  
  // Paramètre d'exercice
  currentExercise: string = '2025';
  exerciseSectionTitle: string = 'Exercice en cours';
  historySectionTitle: string = 'Historiques';

  // Notifications
  notifications: Notification[] = [];
  showNotifications = false;
  
  // User menu options
  userOptions: UserOption[] = [
    { name: 'Profil', icon: 'fas fa-user', action: () => this.openUserProfile() },
    { name: 'Paramètres', icon: 'fas fa-cog' },
    { name: 'Aide', icon: 'fas fa-question-circle' },
    { name: 'Déconnexion', icon: 'fas fa-sign-out-alt', action: () => this.logout() }
  ];

  // Open windows
  openWindows: AppWindow[] = [];
  
  // User menu state
  showUserMenu: boolean = false;
  
  // Current time and date
  currentTime: string = '';
  currentDate: string = '';
  
  // User info
  user: User = {};
  lastLogin: string = '';
  passwordValidTo: string = '';
  
  // Computed properties for template optimization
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

  // Window dragging
  private draggingWindow: number | null = null;
  private dragOffset = { x: 0, y: 0 };
  
  // Time subscription
  private timeSubscription?: Subscription;
  private applicationsSubscription?: Subscription;

  showLogoutConfirmation = false;

  constructor(
    private router: Router,
    private applicationService: ApplicationService,
    private title: Title,
    private storageService: StorageService,
    private cdr: ChangeDetectorRef,
    private injector: Injector
  ) {}

  async ngOnInit(): Promise<void> {
    this.title.setTitle('Mon espace - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')

    // Load user information
    await this.loadUserInfo();
    
    // Load applications based on user profile
    this.loadApplications();
    
    // Generate fake notifications
    this.generateFakeNotifications();

    this.passwordValidTo = format(
      new Date(new Date().getTime() + 90 * 24 * 60 * 60 * 1000), 
      'dd/MM/yyyy',
      { locale: fr }
    );
    
    // Update time every 30 seconds instead of every second
    this.updateDateTime();
    this.timeSubscription = interval(30000).subscribe(() => {
      this.updateDateTime();
    });
  }

  ngOnDestroy(): void {
    // Nettoyer toutes les subscriptions
    if (this.timeSubscription) {
      this.timeSubscription.unsubscribe();
    }
    if (this.applicationsSubscription) {
      this.applicationsSubscription.unsubscribe();
    }
    
    // Nettoyer les données
    this.applicationsByCategory = {};
    this.notifications = [];
    this.openWindows = [];
    
    console.log('Dashboard component destroyed and cleaned up');
  }

  // Load user information from storage
  async loadUserInfo(): Promise<void> {
    try {
      const userData = await this.storageService.getData('user');
      if (userData) {
        this.user = userData;
        console.log('User info loaded:', this.user);
        this.cdr.detectChanges();
      } else {
        console.warn('No user data found in storage');
      }
    } catch (error) {
      console.error('Error loading user info:', error);
    }
  }

  // Load applications based on user profile
  loadApplications(): void {
    // Nettoyer la subscription précédente si elle existe
    if (this.applicationsSubscription) {
      this.applicationsSubscription.unsubscribe();
    }

    // Simuler un profil utilisateur (vous pouvez changer entre 'agent' et 'vch' pour tester)
    const userProfile: 'agent' | 'vch' = 'agent'; // Changez ici pour tester différents profils
    
    // Charger les applications depuis le service
    this.applicationsSubscription = this.applicationService.getApplicationsByCategory(userProfile).subscribe(
      (appsByCategory) => {
        this.applicationsByCategory = appsByCategory;
        console.log(`Applications chargées pour le profil ${userProfile}:`, appsByCategory);
        this.cdr.detectChanges();
      },
      (error) => {
        console.error('Erreur lors du chargement des applications:', error);
        // En cas d'erreur, charger des données factices de secours
        this.loadFallbackApplications(userProfile);
        this.cdr.detectChanges();
      }
    );
  }

  // Méthode de secours avec des données factices
  private loadFallbackApplications(profile: 'agent' | 'vch'): void {
    if (profile === 'agent') {
      this.applicationsByCategory = {
        'Exercice en cours': [
          {
            id: 'api-declinaison',
            name: 'API Déclinaison',
            icon: 'assets/icons/api.svg',
            description: 'Gérez les déclinaisons API',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'eia-mi-parcours',
            name: 'EIA Mi-Parcours',
            icon: 'assets/icons/eia.svg',
            description: 'Entretiens individuels annuels mi-parcours',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'eia-annuelle',
            name: 'EIA Annuelle',
            icon: 'assets/icons/eia.svg',
            description: 'Entretiens individuels annuels',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'api-eval-mi-parcours',
            name: 'API Evaluation Mi-Parcours',
            icon: 'assets/icons/api-eval.svg',
            description: 'Évaluations API mi-parcours',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'api-eval-annuelle',
            name: 'API Evaluation Annuelle',
            icon: 'assets/icons/api-eval.svg',
            description: 'Évaluations API annuelles',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          }
        ],
        'Historiques': [
          {
            id: 'mon-databook',
            name: 'Mon DataBook',
            icon: 'assets/icons/databook.svg',
            description: 'Consultez vos données personnelles et professionnelles',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-eia',
            name: 'Mes EIA',
            icon: 'assets/icons/eia-history.svg',
            description: 'Historique de vos entretiens individuels annuels',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-api',
            name: 'Mes API',
            icon: 'assets/icons/api-history.svg',
            description: 'Historique de vos appréciations intermédiaires',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-formations',
            name: 'Mes Formations',
            icon: 'assets/icons/formations.svg',
            description: 'Historique de vos formations',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-feedback',
            name: 'Mes Feedback',
            icon: 'assets/icons/feedback.svg',
            description: 'Historique de vos feedbacks',
            category: 'Historique',
            profiles: ['agent', 'vch']
          }
        ]
      };
    } else {
      this.applicationsByCategory = {
        'Exercice en cours': [
          {
            id: 'api-declinaison',
            name: 'API Déclinaison',
            icon: 'assets/icons/api.svg',
            description: 'Gérez les déclinaisons API',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'eia-mi-parcours',
            name: 'EIA Mi-Parcours',
            icon: 'assets/icons/eia.svg',
            description: 'Entretiens individuels annuels mi-parcours',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'eia-annuelle',
            name: 'EIA Annuelle',
            icon: 'assets/icons/eia.svg',
            description: 'Entretiens individuels annuels',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'api-eval-mi-parcours',
            name: 'API Evaluation Mi-Parcours',
            icon: 'assets/icons/api-eval.svg',
            description: 'Évaluations API mi-parcours',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          },
          {
            id: 'api-eval-annuelle',
            name: 'API Evaluation Annuelle',
            icon: 'assets/icons/api-eval.svg',
            description: 'Évaluations API annuelles',
            category: 'Exercice',
            profiles: ['agent', 'vch']
          }
        ],
        'Historiques': [
          {
            id: 'mon-databook',
            name: 'Mon DataBook',
            icon: 'assets/icons/databook.svg',
            description: 'Consultez vos données personnelles et professionnelles',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-eia',
            name: 'Mes EIA',
            icon: 'assets/icons/eia-history.svg',
            description: 'Historique de vos entretiens individuels annuels',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-api',
            name: 'Mes API',
            icon: 'assets/icons/api-history.svg',
            description: 'Historique de vos appréciations intermédiaires',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-formations',
            name: 'Mes Formations',
            icon: 'assets/icons/formations.svg',
            description: 'Historique de vos formations',
            category: 'Historique',
            profiles: ['agent', 'vch']
          },
          {
            id: 'mes-feedback',
            name: 'Mes Feedback',
            icon: 'assets/icons/feedback.svg',
            description: 'Historique de vos feedbacks',
            category: 'Historique',
            profiles: ['agent', 'vch']
          }
        ],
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

  // Generate fake notifications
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

  // Update current time and date
  updateDateTime(): void {
    const now = new Date();
    this.currentTime = format(now, 'HH:mm', { locale: fr });
    this.currentDate = format(now, 'EEEE d MMMM', { locale: fr });
    this.cdr.detectChanges();
  }
  
  // Toggle user menu dropdown
  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false;
  }

  // Open user profile
  openUserProfile(): void {
    // Simuler l'ouverture d'une application de profil utilisateur
    const profileApp: Application = {
      id: 'user-profile',
      name: 'Mon Profil',
      icon: 'assets/icons/user-profile.png',
      description: 'Consultez et modifiez votre profil',
      profiles: ['agent', 'vch']
    };
    
    this.openApplication(profileApp);
    this.showUserMenu = false;
  }
  

  openApplication(app: Application): void {
    // Check if app is already open
    const existingWindowIndex = this.openWindows.findIndex(
      window => window.app.id === app.id && window.isMinimized
    );
    
    if (existingWindowIndex !== -1) {
      // If minimized, restore it
      this.openWindows[existingWindowIndex].isMinimized = false;
      this.activateWindow(existingWindowIndex);
      return;
    }
    
    // Check if app is already open and not minimized
    const openWindowIndex = this.openWindows.findIndex(
      window => window.app.id === app.id && !window.isMinimized
    );
    
    if (openWindowIndex !== -1) {
      // If already open, just activate it
      this.activateWindow(openWindowIndex);
      return;
    }
    
    // Special logic for Exercise category apps - only one can be open at a time
    if (app.category === 'Exercice' || app.category === 'Exercice en cours') {
      // Close any other open exercise apps
      this.openWindows = this.openWindows.filter(window => {
        if ((window.app.category === 'Exercice' || window.app.category === 'Exercice en cours') && !window.isMinimized) {
          console.log('Closing exercise app:', {
            appId: window.app.id,
            appName: window.app.name,
            timestamp: new Date().toISOString()
          });
          return false; // Remove from array
        }
        return true; // Keep in array
      });
    }

    // Inject subMenus dynamiquement si le module correspond à un menu avec sous-menus dans MENUAGENT
    let subMenus: AppSubMenu[] | undefined = undefined;
    let selectedSubMenuIndex: number | undefined = undefined;
    const menuMatch = MENUAGENT.find((menu: Menu) => menu.title && app.name && menu.title.toLowerCase().replace(/ /g, '') === app.name.toLowerCase().replace(/ /g, ''));
    if (menuMatch && Array.isArray(menuMatch.children) && menuMatch.children.length > 0) {
      subMenus = menuMatch.children.map((child: any) => ({
        path: child.path,
        title: child.title,
        icon: child.icon || undefined
      }));
      selectedSubMenuIndex = 0;
    }

    const newWindow: AppWindow = {
      id: Date.now(),
      app: app,
      isActive: true,
      isMinimized: false,
      isMaximized: true,  // Changed from false to true to open in fullscreen
      position: { x: 100 + (this.openWindows.length * 20) % 100, y: 80 + (this.openWindows.length * 20) % 100 },
      size: { width: 800, height: 600 },
      subMenus,
      selectedSubMenuIndex
    };
    
    this.openWindows.forEach(window => window.isActive = false);
    
    this.openWindows.push(newWindow);
    
    console.log('App opened:', {
      appId: app.id,
      appName: app.name,
      category: app.category,
      timestamp: new Date().toISOString(),
      subMenus
    });
  }
  
  activateWindow(index: number): void {
    if (event && (event.target as HTMLElement).closest('.window-controls')) {
      return;
    }
    
    this.openWindows.forEach(window => window.isActive = false);
    
    this.openWindows[index].isActive = true;
  }
  
  closeWindow(index: number): void {
    if (event) {
      event.stopPropagation();
    }
    
    const app = this.openWindows[index].app;
    console.log('App closed:', {
      appId: app.id,
      appName: app.name,
      timestamp: new Date().toISOString()
    });
    
    this.openWindows.splice(index, 1);
  }
  
  minimizeWindow(index: number): void {
    if (event) {
      event.stopPropagation();
    }
    this.openWindows[index].isMinimized = true;
    
    if (this.openWindows[index].isActive) {
      const visibleWindows = this.openWindows.filter((w, i) => i !== index && !w.isMinimized);
      if (visibleWindows.length > 0) {
        this.openWindows[index].isActive = false;
        visibleWindows[0].isActive = true;
      }
    }
  }
  
  // Maximize or restore a window
  maximizeWindow(index: number): void {
    if (event) {
      event.stopPropagation();
    }
    
    const window = this.openWindows[index];
    
    if (window.isMaximized) {
      // Restore previous size and position
      if (window.previousSize && window.previousPosition) {
        window.size = { ...window.previousSize };
        window.position = { ...window.previousPosition };
      }
    } else {
      // Save current size and position
      window.previousSize = { ...window.size };
      window.previousPosition = { ...window.position };
      
      // Calcul des dimensions disponibles
      const navbarHeight = 50;
      const taskbarHeight = 40;
      const availableWidth = document.documentElement.clientWidth;
      const availableHeight = document.documentElement.clientHeight - navbarHeight - taskbarHeight;
      
      // Set to maximum size
      window.size = { 
        width: availableWidth,
        height: availableHeight
      };
      window.position = { x: 0, y: navbarHeight };
    }
    
    window.isMaximized = !window.isMaximized;
    this.activateWindow(index);
  }
  
  // Start dragging a window
  startDrag(event: MouseEvent, index: number): void {
    // Skip if clicking controls
    if ((event.target as HTMLElement).closest('.window-controls')) {
      return;
    }

    const window = this.openWindows[index];
    
    if (window.isMaximized) {
      if (window.previousSize && window.previousPosition) {
        const newPosition = {
          x: Math.max(0, event.clientX - (window.previousSize.width / 2)),
          y: Math.max(50, event.clientY - 20)
        };
        
        window.isMaximized = false;
        window.size = { ...window.previousSize };
        window.position = newPosition;
        
        this.dragOffset = {
          x: event.clientX - newPosition.x,
          y: event.clientY - newPosition.y
        };
      }
    } else {
      this.dragOffset = {
        x: event.clientX - window.position.x,
        y: event.clientY - window.position.y
      };
    }
    
    this.draggingWindow = index;
    
    // Activer la fenêtre
    this.activateWindow(index);
    
    // Empêcher la sélection de texte pendant le glisser
    event.preventDefault();
  }
  
  // Handle window dragging
  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.draggingWindow !== null) {
      const window = this.openWindows[this.draggingWindow];
      
      // Update window position
      window.position = {
        x: event.clientX - this.dragOffset.x,
        y: event.clientY - this.dragOffset.y
      };
    }
  }
  
  // End window dragging
  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.draggingWindow = null;
  }
  
  // Handle document click to close dropdown
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    // Close user menu if clicked outside
    if (!event.target || !(event.target as HTMLElement).closest('.user-menu')) {
      this.showUserMenu = false;
    }
    
    // Close notifications panel if clicked outside
    if (!event.target || !(event.target as HTMLElement).closest('.notifications')) {
      this.showNotifications = false;
    }
  }
  
  // Méthode pour gérer le toggling de la minimisation des fenêtres dans la barre des tâches
  toggleMinimizeAndActivate(window: AppWindow, index: number): void {
    if (window.isMinimized) {
      window.isMinimized = false;
    }
    this.activateWindow(index);
  }
  
  logout(): void {
    this.showLogoutConfirmation = true;
  }
  
  cancelLogout(): void {
    this.showLogoutConfirmation = false;
  }
  
  confirmLogout(): void {
    this.showLogoutConfirmation = false;
    
    // Clear user data from storage
    this.storageService.clearData().then(() => {
      console.log('User data cleared from storage');
      
      // Navigate to sign-in page
      this.router.navigate(['/auth/sign-in']);
    }).catch((error) => {
      console.error('Error clearing user data:', error);
      
      // Navigate to sign-in page even if clearing fails
      this.router.navigate(['/auth/sign-in']);
    });
  }

  getSubMenuComponent(path: string | undefined): Type<any> {
    if (path && SUBMENU_COMPONENTS[path]) {
      const config = SUBMENU_COMPONENTS[path];
      if (config.component) {
        return config.component;
      }
      if (config.params) {
        return DynamicEmployeeHalfwayEiaComponent;
      }
    }
    return PlaceholderComponent;
  }

  getSubMenuConfig(path: string | undefined): SubMenuComponentConfig {
    if (path && SUBMENU_COMPONENTS[path]) {
      return SUBMENU_COMPONENTS[path];
    }
    return { component: PlaceholderComponent };
  }

  createSubMenuInjector(params: any): Injector {
    return Injector.create({
      providers: [
        { provide: 'type', useValue: params.type }
      ],
      parent: this.injector
    });
  }
}