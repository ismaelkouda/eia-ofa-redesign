import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription, interval } from 'rxjs';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Application, ApplicationService } from '../data-access/services/dashboard.service';
import { AuthService, User } from 'src/app/application/services/auth/auth.service';
import { CommonModule } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { DatabookComponent } from '../features/databook/databook.component';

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
  imports: [CommonModule, DatabookComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Applications
  applications: Application[] = [];
  
  // User information
  currentUser: User | null = null;
  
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
  
  // Weather data (exemple de données simulées)
  weatherInfo = {
    location: 'Abidjan',
    temperature: 28,
    condition: 'Ensoleillé',
    humidity: 75,
    icon: 'fas fa-sun'
  };
  
  // Window dragging
  private draggingWindow: number | null = null;
  private dragOffset = { x: 0, y: 0 };
  
  // Time subscription
  private timeSubscription?: Subscription;

  showLogoutConfirmation = false;

  constructor(
    private router: Router,
    private applicationService: ApplicationService,
    private authService: AuthService,
    private title: Title
  ) {}

  ngOnInit(): void {
    this.title.setTitle('Mon espace - HR-Perf centralise l\'évaluation de vos talents, mesure le climat social et vous aide à prendre des décisions stratégiques.')
    // Get current user information
    this.currentUser = this.authService.getCurrentUser();
    
    // Load applications based on user profile
    this.loadApplications();
    
    // Generate fake notifications
    this.generateFakeNotifications();
    
    // Set user info
    if (this.currentUser?.lastLogin) {
      this.lastLogin = format(new Date(this.currentUser.lastLogin), 'dd/MM/yyyy HH:mm', { locale: fr });
    } else {
      const now = new Date();
      this.lastLogin = format(now, 'dd/MM/yyyy HH:mm', { locale: fr });
    }
    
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
    this.applicationService.getApplicationsForCurrentProfile().subscribe(apps => {
      this.applications = apps;
    });
  }

  // Generate fake notifications
  generateFakeNotifications(): void {
    if (this.currentUser?.profile === 'vch') {
      this.notifications = [
        {
          id: 1,
          title: 'Nouvelle candidature',
          message: `${this.getRandomName()} a postulé au poste de Développeur Frontend`,
          type: 'info',
          date: new Date(new Date().getTime() - 30 * 60 * 1000),
          read: false
        },
        {
          id: 2,
          title: 'Évaluation terminée',
          message: 'L\'évaluation trimestrielle pour l\'équipe Développement a été complétée',
          type: 'success',
          date: new Date(new Date().getTime() - 4 * 60 * 60 * 1000),
          read: false
        },
        {
          id: 3,
          title: 'Rappel',
          message: 'La campagne d\'évaluation se termine dans 2 jours',
          type: 'warning',
          date: new Date(new Date().getTime() - 1 * 24 * 60 * 60 * 1000),
          read: true
        }
      ];
    } else {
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
  
  // Toggle notifications panel
  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false;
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
  
  // Get random Ivorian name for fake data
  getRandomName(): string {
    const firstNames = ['Kouadio', 'Aminata', 'Seydou', 'Rokia', 'Mamadou', 'Fatoumata', 'Konan', 'Adjoua', 'Yao', 'Affoué'];
    const lastNames = ['Koné', 'Touré', 'Bamba', 'Yao', 'Kouassi', 'N\'Guessan', 'Diallo', 'Bakayoko', 'Coulibaly', 'Konaté'];
    
    return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
  }

  // Open a new application window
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
    
    // Create new window with default position and size
    const newWindow: AppWindow = {
      id: Date.now(),
      app: app,
      isActive: true,
      isMinimized: false,
      isMaximized: false,
      position: { x: 100 + (this.openWindows.length * 20) % 100, y: 80 + (this.openWindows.length * 20) % 100 },
      size: { width: 800, height: 600 }
    };
    
    // Deactivate all other windows
    this.openWindows.forEach(window => window.isActive = false);
    
    // Add new window
    this.openWindows.push(newWindow);
    
    // Log analytics (dans un environnement réel, cela serait envoyé à un service d'analyse)
    console.log('App opened:', {
      appId: app.id,
      appName: app.name,
      userId: this.currentUser?.id,
      userProfile: this.currentUser?.profile,
      timestamp: new Date().toISOString()
    });
  }
  
  // Activate a window and bring to front
  activateWindow(index: number): void {
    // Skip if clicking window controls
    if (event && (event.target as HTMLElement).closest('.window-controls')) {
      return;
    }
    
    // Deactivate all windows
    this.openWindows.forEach(window => window.isActive = false);
    
    // Activate target window
    this.openWindows[index].isActive = true;
  }
  
  // Close a window
  closeWindow(index: number): void {
    // Utiliser stopPropagation pour éviter que le clic ne déclenche aussi toggleMinimizeAndActivate
    if (event) {
      event.stopPropagation();
    }
    
    // Log ou autre logique avant fermeture si nécessaire
    const app = this.openWindows[index].app;
    console.log('App closed:', {
      appId: app.id,
      appName: app.name,
      userId: this.currentUser?.id,
      timestamp: new Date().toISOString()
    });
    
    // Supprimer la fenêtre
    this.openWindows.splice(index, 1);
  }
  
  // Minimize a window
  minimizeWindow(index: number): void {
    if (event) {
      event.stopPropagation();
    }
    this.openWindows[index].isMinimized = true;
    
    // If active window is minimized, activate another window if available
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
  
  // Mark notification as read
  markAsRead(notification: Notification): void {
    notification.read = true;
  }
  
  // Mark all notifications as read
  markAllAsRead(): void {
    this.notifications.forEach(notification => {
      notification.read = true;
    });
  }
  
  // Format notification date
  formatNotificationDate(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 60) {
      return `il y a ${diffMins} minute${diffMins > 1 ? 's' : ''}`;
    } else if (diffHours < 24) {
      return `il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
    } else {
      return `il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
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
    this.authService.logout();
  }
}