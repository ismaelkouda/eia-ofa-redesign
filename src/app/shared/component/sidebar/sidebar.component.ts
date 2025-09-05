import { Component, OnInit, OnDestroy, Input, ChangeDetectionStrategy, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FeathericonComponent } from '../feathericon/feathericon.component';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';
import { RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { WindowNavLinkComponent } from '../window/window-nav-link.component';
import { NavmenuService, Menu } from '../../services/navmenu.service';
import { LayoutService } from '../../services/layout.service';
import { WindowNavigationService } from '../../services/window-navigation.service';
import { Subscription, BehaviorSubject, debounceTime, distinctUntilChanged, filter } from 'rxjs';
import { MENUAGENT } from '../../services/menu-agent';
import { MENUVCH } from '../../services/menu-vch';
import { ModuleChangeService } from '../../services/module-change.service';
import { StorageService } from '@core/services/storage.service';
import { DynamicMenuService } from '../../services/dynamic-menu.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    NgbModule,
    FeathericonComponent,
    SvgIconComponent,
    RouterModule,
    TranslateModule,
    WindowNavLinkComponent,
  ],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input() menuItems?: Menu[];
  
  public menu: Menu[] = [];
  public margin: number = 0;
  public width: number = window.innerWidth;
  public leftArrow: boolean = false;
  public rightArrow: boolean = true;
  public screenWidth!: number;
  public screenHeight!: number;
  public pined: boolean = false;
  public pinedItem: number[] = [];
  public currentModule: any = null; // Pour stocker le module actif
  private lastModuleId: string | null = null; // Pour éviter les appels redondants
  
  private menuSubscription?: Subscription;
  private routerSubscription?: Subscription;
  private moduleChangeSubscription?: Subscription;
  private moduleMenuSubscription?: Subscription;
  
  get isInWindow(): boolean {
    return this.windowNavigationService.getActiveWindow() !== null;
  }

  onWindowNavClick(route: string): void {
    // Émettre un événement pour informer le parent (WindowComponent) du changement
    console.log('Navigation dans la fenêtre vers:', route);
  }
  
  constructor(
    private router: Router,
    public navServices: NavmenuService,
    public layout: LayoutService,
    private windowNavigationService: WindowNavigationService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private moduleChangeService: ModuleChangeService,
    private storageService: StorageService,
    private dynamicMenuService: DynamicMenuService
  ) {
    if (window.innerWidth < 1185) {
      this.navServices.closeSidebar = true;
    }
    this.menu = this.navServices.menuItems;

    // Toujours utiliser le menu dynamique du service avec debounce
    this.menuSubscription = this.navServices.item.pipe(
      debounceTime(100), // Attendre 100ms avant de traiter
      distinctUntilChanged() // Ne traiter que si les données ont changé
    ).subscribe((menuItems: Menu[]) => {
      console.log('Sidebar: Menu mis à jour', menuItems);
      this.menuItems = menuItems;
      this.menu = menuItems;
      this.setupNavigationListener(menuItems);
      
      this.ngZone.run(() => {
        this.cdr.markForCheck();
      });
    });

    // Ajouter un listener pour les changements de route avec debounce
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      debounceTime(50), // Attendre 50ms avant de traiter
      distinctUntilChanged((prev, curr) => prev.url === curr.url) // Ne traiter que si l'URL a changé
    ).subscribe(() => {
      console.log('Sidebar: Route changed, triggering change detection');
      
      // Vider le cache quand on change de route
      const newModuleId = localStorage.getItem('current-module-id');
      if (newModuleId !== this.lastModuleId) {
        this.clearSubMenusCache();
        this.lastModuleId = newModuleId;
      }
      
      // Mettre à jour les sous-menus
      this.updateSubMenus();
      
      this.ngZone.run(() => {
        this.cdr.markForCheck();
      });
    });

    // Écouter les changements de module via le DynamicMenuService
    this.moduleMenuSubscription = this.dynamicMenuService.currentModuleMenu$.subscribe((menuItems: Menu[]) => {
      console.log('Sidebar: Module changed, updating menu:', menuItems);
      this.menuItems = menuItems;
      this.menu = menuItems;
      
      // Vider le cache des sous-menus car le module a changé
      this.clearSubMenusCache();
      
      // Mettre à jour les sous-menus pour le nouveau module
      this.updateSubMenus();
      
      this.ngZone.run(() => {
        this.cdr.markForCheck();
      });
    });
  }

  ngOnInit() {
    this.screenWidth = window.innerWidth;
    this.screenHeight = window.innerHeight;
    
    // Si menuItems est fourni en input, configurer le listener de navigation
    if (this.menuItems) {
      this.setupNavigationListener(this.menuItems);
    }
    
    // Initialiser les sous-menus
    this.updateSubMenus();
  }

  ngOnDestroy(): void {
    if (this.menuSubscription) {
      this.menuSubscription.unsubscribe();
    }
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    if (this.moduleMenuSubscription) {
      this.moduleMenuSubscription.unsubscribe();
    }
  }

  /**
   * Force le rafraîchissement de la sidebar
   */
  public refreshSidebar(): void {
    console.log('Sidebar: Rafraîchissement forcé');
    this.ngZone.run(() => {
      this.cdr.markForCheck();
    });
  }

  private setupNavigationListener(menuItems: Menu[]) {
    // Se désabonner de l'ancien listener s'il existe
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    
    this.routerSubscription = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event) => {
      console.log('Sidebar: Navigation détectée', event.url);
      menuItems.filter((items) => {
        if (this.isUrlMatching(items.path, event.url)) {
          this.setNavActive(items);
        }
        if (!items.children) {
          return false;
        }
        items.children.filter((subItems: Menu) => {
          if (this.isUrlMatching(subItems.path, event.url)) {
            this.setNavActive(subItems);
          }
          if (!subItems.children) {
            return false;
          }
          subItems.children.filter((subSubItems) => {
            if (this.isUrlMatching(subSubItems.path, event.url)) {
              this.setNavActive(subSubItems);
            }
          });
          return;
        });
        return;
      });
      
      // Utiliser ngZone.run pour la détection de changement
      this.ngZone.run(() => {
        this.cdr.markForCheck();
      });
    });
  }

  // Nouvelle méthode pour vérifier si une URL correspond à un chemin de menu
  private isUrlMatching(menuPath: string | undefined, currentUrl: string): boolean {
    if (!menuPath) return false;
    
    // Correspondance exacte
    if (menuPath === currentUrl) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation EIA avec contexte "me"
    if (menuPath.includes('/halfway-campaign/eia/me') && currentUrl.includes('/halfway-campaign/eia/me/view/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/me') && currentUrl.includes('/final-campaign/eia/me/view/')) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation API avec contexte "me"
    if (menuPath.includes('/halfway-campaign/api/me') && currentUrl.includes('/halfway-campaign/api/me/view/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/api/me') && currentUrl.includes('/final-campaign/api/me/view/')) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation API Déclinaison avec contexte "me"
    if (menuPath.includes('/api-variations/employee/me') && currentUrl.includes('/api-variations/employee/me/view/')) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation SIR Objectives avec contexte "me"
    if (menuPath.includes('/api-variations/sir-objectives') && currentUrl.includes('/api-variations/sir-objectives/view/')) {
      return true;
    }
    
    // Correspondance pour les anciennes routes (compatibilité)
    if (menuPath.includes('/halfway-campaign/eia/me') && currentUrl.includes('/halfway-campaign/eia/view/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/me') && currentUrl.includes('/final-campaign/eia/view/')) {
      return true;
    }
    
    // Correspondance pour les routes d'évaluation EIA avec query params
    if (menuPath.includes('/halfway-campaign/eia/me') && 
        (currentUrl.includes('/halfway-campaign/eia/view/') && 
         (currentUrl.includes('typeSheet=normal') || currentUrl.includes('typeSheet=simulated')))) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/me') && 
        (currentUrl.includes('/final-campaign/eia/view/') && 
         (currentUrl.includes('typeSheet=normal') || currentUrl.includes('typeSheet=simulated')))) {
      return true;
    }
    
    // Correspondance pour les nouvelles routes d'évaluation EIA
    if (menuPath.includes('/halfway-campaign/eia/me') && currentUrl.includes('/halfway-campaign/eia/evaluation/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/me') && currentUrl.includes('/final-campaign/eia/evaluation/')) {
      return true;
    }
    
    // Correspondance pour activer le menu "Mes N-1" sur les routes d'évaluation EIA
    if (menuPath.includes('/halfway-campaign/eia/employee/n1') && currentUrl.includes('/halfway-campaign/eia/evaluation/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/employee/n1') && currentUrl.includes('/final-campaign/eia/evaluation/')) {
      return true;
    }
    
    // Correspondance pour les nouvelles routes avec contexte
    if (menuPath.includes('/halfway-campaign/eia/employee/n1') && currentUrl.includes('/halfway-campaign/eia/employee/n1/evaluation/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/employee/n1') && currentUrl.includes('/final-campaign/eia/employee/n1/evaluation/')) {
      return true;
    }
    
    if (menuPath.includes('/halfway-campaign/eia/employee/n2') && currentUrl.includes('/halfway-campaign/eia/employee/n2/evaluation/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/employee/n2') && currentUrl.includes('/final-campaign/eia/employee/n2/evaluation/')) {
      return true;
    }
    
    if (menuPath.includes('/halfway-campaign/eia/employee/all-my-collaborators') && currentUrl.includes('/halfway-campaign/eia/employee/all-my-collaborators/evaluation/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/employee/all-my-collaborators') && currentUrl.includes('/final-campaign/eia/employee/all-my-collaborators/evaluation/')) {
      return true;
    }
    
    // Correspondance partielle pour les routes parent
    if (menuPath.endsWith('/me') && currentUrl.startsWith(menuPath.replace('/me', '/me/view/'))) {
      return true;
    }
    
    return false;
  }

  private isMobile(): boolean {
    return window.innerWidth < 992;
  }

  setNavActive(item: Menu) {
    if (!this.menuItems) return;
    
    console.log('Sidebar: Activation de l\'élément', item.title);
    
    // Réinitialiser tous les états actifs
    this.menuItems.forEach((menuItem) => {
      menuItem.active = false;
      if (menuItem.children) {
        menuItem.children.forEach((subItem) => {
          subItem.active = false;
          if (subItem.children) {
            subItem.children.forEach((subSubItem) => {
              subSubItem.active = false;
            });
          }
        });
      }
    });
    
    // Activer l'élément spécifique et ses parents
    this.activateItemAndParents(item);
    
    // Logique spéciale pour les routes de visualisation et d'évaluation
    const currentUrl = this.router.url;
    if (currentUrl.includes('/halfway-campaign/eia/me/view/') || currentUrl.includes('/final-campaign/eia/me/view/') ||
        currentUrl.includes('/halfway-campaign/eia/view/') || currentUrl.includes('/final-campaign/eia/view/') ||
        currentUrl.includes('/halfway-campaign/eia/evaluation/') || currentUrl.includes('/final-campaign/eia/evaluation/')) {
      this.menuItems.forEach((menuItem) => {
        if (menuItem.children) {
          menuItem.children.forEach((subItem) => {
            // Activer le menu parent et l'élément "me" correspondant
            if ((currentUrl.includes('/halfway-campaign/eia/me/view/') || currentUrl.includes('/halfway-campaign/eia/view/') || 
                 currentUrl.includes('/halfway-campaign/eia/evaluation/')) && 
                subItem.path?.includes('/halfway-campaign/eia/me')) {
              menuItem.active = true;
              subItem.active = true;
            } else if ((currentUrl.includes('/final-campaign/eia/me/view/') || currentUrl.includes('/final-campaign/eia/view/') || 
                       currentUrl.includes('/final-campaign/eia/evaluation/')) && 
                       subItem.path?.includes('/final-campaign/eia/me')) {
              menuItem.active = true;
              subItem.active = true;
            }
          });
        }
      });
    }
    
    // Utiliser ngZone.run pour la détection de changement
    this.ngZone.run(() => {
      this.cdr.markForCheck();
    });
  }

  private activateItemAndParents(item: Menu): void {
    if (!this.menuItems) return;
    
    // Activer l'élément lui-même
    item.active = true;
    
    // Trouver et activer les parents
    this.menuItems.forEach((menuItem) => {
      if (menuItem.children && menuItem.children.includes(item)) {
        menuItem.active = true;
      } else if (menuItem.children) {
        menuItem.children.forEach((subItem) => {
          if (subItem.children && subItem.children.includes(item)) {
            menuItem.active = true;
            subItem.active = true;
          }
        });
      }
    });
  }

  openMenu() {
    this.navServices.closeSidebar = !this.navServices.closeSidebar;
  }

  // For Horizontal Menu

  scrollToLeft() {
    this.rightArrow = true;
    if (this.layout.margin != 0) {
      this.layout.margin = this.layout.margin + 500;
    }

    if (this.layout.margin == 0) {
      this.leftArrow = false;
    }
  }

  scrollToRight() {
    this.leftArrow = true;
    if (this.layout.margin != -3500) {
      this.layout.margin = this.layout.margin - 500;
    }
    if (this.layout.margin == -3500) {
      this.rightArrow = false;
    }
  }

  toggleMenu(item: Menu) {
    if (!this.menuItems) return;
    
    console.log('Sidebar: Toggle menu', item.title);
    
    if (!item.active) {
      this.menuItems.forEach((a: Menu) => {
        if (this.menuItems!.includes(item)) {
          a.active = false;
        }
        if (!a.children) {
          return false;
        }
        a.children.forEach((b: Menu) => {
          if (a.children?.includes(item)) {
            b.active = false;
          }
        });
        return;
      });
    }
    item.active = !item.active;

    if (this.isMobile() && !item.children) {
      this.navServices.closeSidebar = true;
    }
    
    // Utiliser ngZone.run pour la détection de changement
    this.ngZone.run(() => {
      this.cdr.markForCheck();
    });
  }

  isPined(itemid: number) {
    return this.pinedItem.includes(itemid);
  }

  togglePined(id: number): void {
    const index = this.pinedItem.indexOf(id);
    if (index !== -1) {
      this.pinedItem.splice(index, 1);
    } else {
      this.pinedItem.push(id);
    }
    if (this.pinedItem.length <= 0) {
      this.pined = false;
    } else {
      this.pined = true;
    }
  }

  // Cache pour les sous-menus
  private subMenusCache: { [key: string]: any[] } = {};
  
  // Propriété observable pour les sous-menus actuels
  public currentSubMenus: any[] = [];

  // Méthode pour mettre à jour les sous-menus
  private async updateSubMenus(): Promise<void> {
    try {
      const subMenus = await this.getCurrentModuleSubMenus();
      this.currentSubMenus = subMenus;
      this.cdr.markForCheck();
    } catch (error) {
      console.error('Sidebar: Erreur lors de la mise à jour des sous-menus:', error);
      this.currentSubMenus = [];
    }
  }

  // Nouvelle méthode pour récupérer les sous-menus du module actif
  async getCurrentModuleSubMenus(): Promise<any[]> {
    const currentPath = this.router.url;
    const currentModuleId = localStorage.getItem('current-module-id');
    
    console.log('🔍 Sidebar: getCurrentModuleSubMenus() appelée');
    console.log('📍 Current path:', currentPath);
    console.log('🆔 Current module ID:', currentModuleId);
    
    // Vérifier si on a déjà calculé les sous-menus pour ce module
    if (currentModuleId && this.subMenusCache[currentModuleId]) {
      console.log('💾 Sidebar: Retourne les sous-menus du cache pour:', currentModuleId);
      return this.subMenusCache[currentModuleId];
    }
    
    // Si on est sur le dashboard et qu'aucun module n'est sélectionné, ne pas afficher de sous-menus
    if ((currentPath === '/dashboard' || currentPath === '/statistics') && !currentModuleId) {
      console.log('❌ Sidebar: On dashboard, no submenus');
      return [];
    }
    
    // Si un module est sélectionné, utiliser le DynamicMenuService
    if (currentModuleId) {
      console.log('Sidebar: Current module ID:', currentModuleId);
      
      // Utiliser le DynamicMenuService pour récupérer les sous-menus
      const subMenus = await this.dynamicMenuService.getSubMenusWithAPI(currentModuleId);
      
      if (subMenus && subMenus.length > 0) {
        console.log('✅ Sidebar: Sous-menus trouvés:', subMenus);
        
        // Ajouter la propriété isNew si nécessaire
        const processedSubMenus = subMenus.map((item: any) => ({
          ...item,
          isNew: item.path ? this.isNewMenuItem(item.path) : false
        }));
        
        // Mettre en cache les sous-menus
        this.subMenusCache[currentModuleId] = processedSubMenus;
        return processedSubMenus;
      } else {
        console.log('Sidebar: Aucun sous-menu trouvé pour le module:', currentModuleId);
      }
    }
    
    console.log('Sidebar: Aucun module actif, retourne un tableau vide');
    return [];
  }

  // Méthode pour déterminer si "Tableau de bord" doit être affiché
  shouldShowDashboard(): boolean {
    const currentModuleId = localStorage.getItem('current-module-id');
    const activeCampaignId = localStorage.getItem('activeCampaignId');
    
    // Si aucun module n'est sélectionné, ne pas afficher le tableau de bord
    if (!currentModuleId) {
      return false;
    }
    
    // Si le module a un activeCampaignId, afficher le tableau de bord
    if (activeCampaignId) {
      return true;
    }
    
    // Vérifier si le module actuel a un activeCampaign dans les données du dashboard
    // Cette logique peut être étendue selon vos besoins
    return false;
  }


  private clearSubMenusCache(): void {
    this.subMenusCache = {};
  }

  // Méthode pour obtenir le profil utilisateur
  private getUserProfile(): 'agent' | 'vch' {
    try {
      // Utiliser une méthode synchrone ou une valeur par défaut
      const userData = localStorage.getItem('user');
      console.log('Sidebar: User data from localStorage:', userData);
      
      if (userData) {
        const user = JSON.parse(userData);
        console.log('Sidebar: Parsed user object:', user);
        console.log('Sidebar: User isAdmin:', user?.isAdmin);
        
        // Utiliser la propriété isAdmin pour déterminer le profil
        const profile = user?.isAdmin === true ? 'vch' : 'agent';
        console.log('Sidebar: Determined profile:', profile);
        return profile;
      }
      
      console.log('Sidebar: No user data found, defaulting to agent');
      return 'agent'; // Par défaut
    } catch (error) {
      console.warn('Sidebar: Erreur lors de la récupération du profil utilisateur:', error);
      return 'agent'; // Par défaut
    }
  }

  private isNewMenuItem(path: string): boolean {
    const newMenus = [
      '/api-variations/sir-objectives',
      '/halfway-campaign/eia/auto-evaluation'
    ];
    return newMenus.includes(path);
  }

  getIconForPath(path: string | undefined): string {
    if (!path) return 'fas fa-circle';
    
    const iconMap: { [key: string]: string } = {
      // API Déclinaison
      '/api-variations/sir-objectives': 'fas fa-bullseye text-white',
      '/api-variations/employee/me': 'fas fa-user',
      '/api-variations/employee/n1': 'fas fa-users',
      '/api-variations/employee/n2': 'fas fa-users',
      '/api-variations/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // EIA Mi-Parcours
      '/halfway-campaign/eia/auto-evaluation': 'fas fa-clipboard-check',
      '/halfway-campaign/eia/me': 'fas fa-user',
      '/halfway-campaign/eia/employee/n1': 'fas fa-users',
      '/halfway-campaign/eia/employee/n2': 'fas fa-users',
      '/halfway-campaign/eia/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // API Mi-Parcours
      '/halfway-campaign/api/auto-evaluation': 'fas fa-clipboard-check',
      '/halfway-campaign/api/employee/me': 'fas fa-user',
      '/halfway-campaign/api/employee/n1': 'fas fa-users',
      '/halfway-campaign/api/employee/n2': 'fas fa-users',
      '/halfway-campaign/api/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // EIA Finale
      '/final-campaign/eia/auto-evaluation': 'fas fa-clipboard-check',
      '/final-campaign/eia/me': 'fas fa-user',
      '/final-campaign/eia/employee/n1': 'fas fa-users',
      '/final-campaign/eia/employee/n2': 'fas fa-users',
      '/final-campaign/eia/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // API Finale
      '/final-campaign/api/auto-evaluation': 'fas fa-clipboard-check',
      '/final-campaign/api/employee/me': 'fas fa-user',
      '/final-campaign/api/employee/n1': 'fas fa-users',
      '/final-campaign/api/employee/n2': 'fas fa-users',
      '/final-campaign/api/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // Historiques
      '/databook/my-information': 'fas fa-info-circle',
      '/databook/my-career': 'fas fa-briefcase',
      '/databook/my-courses': 'fas fa-graduation-cap',
      '/history/eia': 'fas fa-history',
      '/history/api': 'fas fa-chart-line',
      
      // Suivi des réalisations
      '/monitoring-achievements/overview': 'fas fa-chart-pie',
      '/monitoring-achievements/q1': 'fas fa-calendar-check',
      '/monitoring-achievements/q2': 'fas fa-calendar-check',
      '/monitoring-achievements/q3': 'fas fa-calendar-check',
      '/monitoring-achievements/q4': 'fas fa-calendar-check',
      '/monitoring-achievements/annual': 'fas fa-chart-bar',
      
      // Modules Administration VCH
      '/agent-repository/agents': 'fas fa-users',
      '/agent-repository/agents-entities': 'fas fa-link',
      '/structures': 'fas fa-sitemap',
      '/reporting': 'fas fa-chart-bar',
      '/campaign-parametrage': 'fas fa-cog',
      '/reporting/campaign-execution': 'fas fa-chart-line',
      '/reporting/objectives-declination': 'fas fa-bullseye',
      '/reporting/contributive': 'fas fa-chart-pie',
      '/reporting/execution': 'fas fa-tasks',
      '/reporting/reminders': 'fas fa-bell',
      '/extractions': 'fas fa-download',
      '/positions/create': 'fas fa-briefcase',
      '/positions/skills-assignment': 'fas fa-tags',
      '/skills/create': 'fas fa-star',
      '/positions/entity-assignment': 'fas fa-building',
      '/entities/list': 'fas fa-list',
      '/entities/hierarchy': 'fas fa-sitemap',
      '/entities/position-links': 'fas fa-link',
      '/entities/org-chart': 'fas fa-project-diagram',
      '/security/users': 'fas fa-user-shield',
      '/security/profiles': 'fas fa-user-cog',
      '/security/access-log': 'fas fa-clipboard-list',
    };
    
    return iconMap[path] || 'fas fa-circle';
  }
}
