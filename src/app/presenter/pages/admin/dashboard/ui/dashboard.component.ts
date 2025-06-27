import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Application, ApplicationService } from '../data-access/services/dashboard.service';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { DatabookComponent } from '../features/databook/databook.component';
import { EiaHistoryComponent } from '../features/eia-history/eia-history.component';

interface WindowSize {
  width: number;
  height: number;
}

interface WindowPosition {
  x: number;
  y: number;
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
  innerWidth?: number; // Ajoutez cette propriété
  innerHeight?: number; // Ajoutez cette propriété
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

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DatabookComponent, EiaHistoryComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Applications
  applications: Application[] = [];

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
  lastLogin: string = '';
  passwordValidTo: string = '';
  

  // Window dragging
  private draggingWindow: number | null = null;
  private dragOffset = { x: 0, y: 0 };
  
  // Time subscription
  private timeSubscription?: Subscription;

  showLogoutConfirmation = false;

  constructor(
    private router: Router,
    private applicationService: ApplicationService,
    private title: Title
  ) {}

  ngOnInit(): void {
    this.title.setTitle('Mon espace - HrValue centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')

    // Load applications based on user profile
    this.loadApplications();
    
    // Generate fake notifications
    this.generateFakeNotifications();

    this.passwordValidTo = format(
      new Date(new Date().getTime() + 90 * 24 * 60 * 60 * 1000), 
      'dd/MM/yyyy',
      { locale: fr }
    );
    
    // Update time every second
    this.updateDateTime();
    this.timeSubscription = interval(1000).subscribe(() => {
      this.updateDateTime();
    });
  }

  ngOnDestroy(): void {
    if (this.timeSubscription) {
      this.timeSubscription.unsubscribe();
    }
  }

  // Load applications based on user profile
  loadApplications(): void {
    // Simuler un profil utilisateur (vous pouvez changer entre 'agent' et 'vch' pour tester)
    const userProfile: 'agent' | 'vch' = 'agent'; // Changez ici pour tester différents profils
    
    // Charger les applications depuis le service
    this.applicationService.getApplicationsForProfile(userProfile).subscribe(
      (apps) => {
        this.applications = apps;
        console.log(`Applications chargées pour le profil ${userProfile}:`, apps);
      },
      (error) => {
        console.error('Erreur lors du chargement des applications:', error);
        // En cas d'erreur, charger des données factices de secours
        this.loadFallbackApplications(userProfile);
      }
    );
  }

  // Méthode de secours avec des données factices
  private loadFallbackApplications(profile: 'agent' | 'vch'): void {
    if (profile === 'agent') {
      this.applications = [
        {
          id: 'databook',
          name: 'DataBook',
          icon: 'assets/icons/databook.svg',
          description: 'Consultez vos données personnelles et professionnelles',
          category: 'Personnel',
          profiles: ['agent']
        },
        {
          id: 'historique-eia',
          name: 'Historique EIA',
          icon: 'assets/icons/history.png',
          description: 'Consultez l\'historique de vos entretiens individuels annuels',
          category: 'Évaluations',
          profiles: ['agent']
        },
        {
          id: 'campagnes',
          name: 'Campagnes',
          icon: 'assets/icons/campaign.svg',
          description: 'Participez aux campagnes d\'évaluation en cours',
          category: 'Évaluations',
          profiles: ['agent']
        },
        {
          id: 'evaluation-eia-agent',
          name: 'Évaluation EIA',
          icon: 'assets/icons/evaluation.svg',
          description: 'Participez à vos évaluations d\'entretien individuel annuel',
          category: 'Évaluations',
          profiles: ['agent']
        },
        {
          id: 'proposition-ofa-agent',
          name: 'Proposition OFA',
          icon: 'assets/icons/proposal.svg',
          description: 'Proposez des offres de formation et actions',
          category: 'Formation',
          profiles: ['agent']
        }
      ];
    } else {
      this.applications = [
        {
          id: 'parametrage',
          name: 'Paramétrage',
          icon: 'assets/icons/settings.svg',
          description: 'Configurez les paramètres du système',
          category: 'Administration',
          profiles: ['vch']
        },
        {
          id: 'structure-organisationnelle',
          name: 'Structure organisationnelle',
          icon: 'assets/icons/organization.svg',
          description: 'Gérez la structure organisationnelle de l\'entreprise',
          category: 'Organisation',
          profiles: ['vch']
        },
        {
          id: 'capital-humain',
          name: 'Capital Humain',
          icon: 'assets/icons/users.svg',
          description: 'Gérez le capital humain de l\'entreprise',
          category: 'RH',
          profiles: ['vch']
        },
        {
          id: 'gestion-campagnes',
          name: 'Gestion des Campagnes',
          icon: 'assets/icons/campaign.svg',
          description: 'Créez et gérez les campagnes d\'évaluation',
          category: 'Évaluations',
          profiles: ['vch']
        },
        {
          id: 'analyse-ofa',
          name: 'Analyse OFA',
          icon: 'assets/icons/analysis.svg',
          description: 'Analysez les offres de formation et actions',
          category: 'Formation',
          profiles: ['vch']
        }
      ];
    }
    
    console.log(`Données factices chargées pour le profil ${profile}:`, this.applications);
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
    
    const newWindow: AppWindow = {
      id: Date.now(),
      app: app,
      isActive: true,
      isMinimized: false,
      isMaximized: true,  // Changed from false to true to open in fullscreen
      position: { x: 100 + (this.openWindows.length * 20) % 100, y: 80 + (this.openWindows.length * 20) % 100 },
      size: { width: 800, height: 600 }
    };
    
    this.openWindows.forEach(window => window.isActive = false);
    
    this.openWindows.push(newWindow);
    
    console.log('App opened:', {
      appId: app.id,
      appName: app.name,
      timestamp: new Date().toISOString()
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
  
  // Get unread notifications count
  getUnreadNotificationsCount(): number {
    return this.notifications.filter(n => !n.read).length;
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
  }
}