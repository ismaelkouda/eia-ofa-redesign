import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Menu } from './navmenu.service';
import { StorageService } from '@core/services/storage.service';
import { MENUAGENT } from './menu-agent';
import { MENUVCH } from './menu-vch';

export interface ModuleMapping {
  moduleId: string;
  menuTitle: string;
  defaultPath: string;
}

@Injectable({
  providedIn: 'root'
})
export class DynamicMenuService {
  private currentModuleMenu = new BehaviorSubject<Menu[]>([]);
  public currentModuleMenu$ = this.currentModuleMenu.asObservable();
  
  // Écouter les changements dans le localStorage
  private storageListener: any;

  // Mapping entre les IDs des modules du dashboard et les titres du menu
  private moduleMappings: ModuleMapping[] = [
    // Modules Agent
    { moduleId: 'api-declinaison', menuTitle: 'Déclinaison API', defaultPath: '/api-variations/sir-objectives' },
    { moduleId: 'eia-mi-parcours', menuTitle: 'EIA Mi-Parcours', defaultPath: '/halfway-campaign/eia/auto-evaluation' },
    { moduleId: 'eia-annuelle', menuTitle: 'Evaluation EIA', defaultPath: '/final-campaign/eia/auto-evaluation' },
    { moduleId: 'api-eval-mi-parcours', menuTitle: 'API Mi-Parcours', defaultPath: '/halfway-campaign/api/auto-evaluation' },
    { moduleId: 'api-eval-annuelle', menuTitle: 'Evaluation API', defaultPath: '/final-campaign/api/auto-evaluation' },
    { moduleId: 'mon-databook', menuTitle: 'Mon Databook', defaultPath: '/databook/my-information' },
    { moduleId: 'mes-eia', menuTitle: 'Mes EIA', defaultPath: '/history/eia' },
    { moduleId: 'mes-api', menuTitle: 'Mes API', defaultPath: '/history/api' },
    { moduleId: 'mes-formations', menuTitle: 'Mes Formations', defaultPath: '/databook/my-courses' },
    { moduleId: 'mes-feedback', menuTitle: 'Mes Feedback', defaultPath: '/databook/my-feedback' },
    { moduleId: 'suivi-des-realisations', menuTitle: 'API Réalisations', defaultPath: '/monitoring-achievements/overview' },
    
    // Modules VCH - Applications par défaut (fallback)
    { moduleId: 'agents', menuTitle: 'Référentiel Agents / Capital Humain', defaultPath: '/agent-repository/agents' },
    { moduleId: 'agents-entities', menuTitle: 'Référentiel Agents / Capital Humain', defaultPath: '/agent-repository/agents-entities' },
    { moduleId: 'structures', menuTitle: 'Entités Organisationnelles', defaultPath: '/entities/list' },
    { moduleId: 'reporting', menuTitle: 'Reporting', defaultPath: '/reporting/campaign-execution' },
    { moduleId: 'campaign-parametrage', menuTitle: 'Référentiel Campagne', defaultPath: '/campaign/parametrage' },
    { moduleId: 'job-skills', menuTitle: 'Postes & Compétences', defaultPath: '/positions/create' },
    { moduleId: 'agent-objectives', menuTitle: 'Référentiel Agents / Capital Humain', defaultPath: '/agents' },
    { moduleId: 'exercises', menuTitle: 'Référentiel Campagne', defaultPath: '/campaign/exercises' },
    { moduleId: 'evaluation-tracking', menuTitle: 'Reporting', defaultPath: '/reporting/campaign-execution' },
    { moduleId: 'hierarchy-assignment', menuTitle: 'Entités Organisationnelles', defaultPath: '/entities/hierarchy' },
    { moduleId: 'transferred-agents', menuTitle: 'Référentiel Agents / Capital Humain', defaultPath: '/agents' },
    { moduleId: 'interview-planner', menuTitle: 'Référentiel Campagne', defaultPath: '/campaign/parametrage' },
    
    // Modules VCH - API réels
    { moduleId: 'referentiel-agents-capital-humain', menuTitle: 'Référentiel Agents / Capital Humain', defaultPath: '/agents' },
    { moduleId: 'referentiel-campagne', menuTitle: 'Référentiel Campagne', defaultPath: '/campaign/parametrage' },
    { moduleId: 'postes-competences', menuTitle: 'Postes & Compétences', defaultPath: '/positions/create' },
    { moduleId: 'entites-organisationnelles', menuTitle: 'Entités Organisationnelles', defaultPath: '/entities/list' },
    { moduleId: 'parametres-securite', menuTitle: 'Paramètres & Sécurité', defaultPath: '/parametres-securite/users' },
    
    // Modules de reporting individuels
    { moduleId: 'reporting-campaign-execution', menuTitle: 'Reporting', defaultPath: '/reporting/campaign-execution' },
    { moduleId: 'reporting-objectives-declination', menuTitle: 'Reporting', defaultPath: '/reporting/objectives-declination' },
    { moduleId: 'reporting-contributive', menuTitle: 'Reporting', defaultPath: '/reporting/contributive' },
    { moduleId: 'reporting-execution', menuTitle: 'Reporting', defaultPath: '/reporting/execution' },
    { moduleId: 'reporting-reminders', menuTitle: 'Reporting', defaultPath: '/reporting/reminders' },
    { moduleId: 'extractions', menuTitle: 'Reporting', defaultPath: '/extractions' },
    { moduleId: 'profiles-authorizations', menuTitle: 'Paramètres & Sécurité', defaultPath: '/parametres-securite/profiles-authorizations' }
  ];

  constructor(private storage: StorageService) {
    // Écouter les changements dans le localStorage
    this.setupStorageListener();
  }

  /**
   * Obtient le profil utilisateur depuis le localStorage
   */
  private async getUserProfile(): Promise<'agent' | 'vch'> {
    try {
      const user = await this.storage.getData('user');
  
      if (!user) {
        this.refreshMenuIfUserAvailable?.();
        return 'agent';
      }
  
      // user est déjà l'objet (pas besoin de JSON.parse)
      const toBool = (v: any) =>
        v === true || v === 1 || v === '1' || (typeof v === 'string' && v.toLowerCase() === 'true');
  
      const isAdmin =
        toBool(user?.isAdmin) ||
        toBool(user?.is_admin) ||
        (typeof user?.profile === 'string' && /admin/i.test(user.profile));
  
      return isAdmin ? 'vch' : 'agent';
    } catch (error) {
      return 'agent';
    }
  }

  /**
   * Rafraîchit le menu si l'utilisateur est maintenant disponible
   */
  private refreshMenuIfUserAvailable(): void {
    const userData = localStorage.getItem('user');
    if (userData) {
      const user = JSON.parse(userData);
      const newProfile = user?.isAdmin === true ? 'vch' : 'agent';
      
      // Reconstruire le menu dynamique
      this.buildDynamicMenu().then((menu: Menu[]) => {
        this.currentModuleMenu.next(menu);
      });
    }
  }

  /**
   * Obtient le chemin par défaut pour un module donné
   */
  getDefaultPathForModule(moduleId: string): string {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    return mapping ? mapping.defaultPath : '/dashboard';
  }

  /**
   * Filtre le menu pour n'afficher que les éléments du module spécifié
   */
  async setCurrentModuleMenu(moduleId: string): Promise<void> {
    
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    
    if (!mapping) {
      // Si aucun mapping trouvé, afficher le menu complet selon le profil
      const menuForProfile = await this.getMenuForProfile();
      this.currentModuleMenu.next(menuForProfile);
      return;
    }

    // Obtenir le menu approprié selon le profil utilisateur
    const menuForProfile = await this.getMenuForProfile();

    // Filtrer le menu pour ne garder que le module correspondant
    
    const filteredMenu = menuForProfile.filter((item: Menu) => {
      // Ne pas garder les titres de section s'il n'y a pas de contenu
      if (item.headTitle1) {
        return false;
      }
      
      // Garder le module correspondant
      if (item.title === mapping.menuTitle) {
        return true;
      }
      
      // Garder le tableau de bord pour la navigation
      if (item.title === 'Tableau de bord') {
        return true;
      }
      
      return false;
    });
    
    this.currentModuleMenu.next(filteredMenu);
  }

  /**
   * Réinitialise le menu pour afficher tous les modules
   */
  async resetToFullMenu(): Promise<void> {
    // Construire le menu dynamique depuis l'API
    const dynamicMenu = await this.buildDynamicMenu();
    this.currentModuleMenu.next(dynamicMenu);
  }

  /**
   * Restaure le menu dynamique à partir du module courant stocké dans le localStorage
   */
  restoreMenuFromStorage(): void {
    const moduleId = localStorage.getItem('current-module-id');
    if (moduleId) {
      this.setCurrentModuleMenu(moduleId);
    } else {
      // Si aucun moduleId n'est défini, essayer de le détecter depuis l'URL actuelle
      const currentPath = window.location.pathname;
      const detectedModuleId = this.detectModuleFromPath(currentPath);
      
      if (detectedModuleId) {
        this.setCurrentModuleMenu(detectedModuleId);
      } else {
        this.resetToFullMenu();
      }
    }
  }

  /**
   * Détecte le module à partir du chemin de l'URL
   */
  private detectModuleFromPath(path: string): string | null {
    // Mapping des chemins vers les moduleIds
    const pathToModuleMap: { [path: string]: string } = {
      '/halfway-campaign/eia/me': 'eia-mi-parcours',
      '/halfway-campaign/eia/auto-evaluation': 'eia-mi-parcours',
      '/halfway-campaign/eia/employee/n1': 'eia-mi-parcours',
      '/halfway-campaign/eia/employee/n2': 'eia-mi-parcours',
      '/halfway-campaign/eia/employee/all-my-collaborators': 'eia-mi-parcours',
      '/halfway-campaign/api/auto-evaluation': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/me': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/n1': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/n2': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/all-my-collaborators': 'api-eval-mi-parcours',
      '/final-campaign/eia/me': 'eia-annuelle',
      '/final-campaign/eia/auto-evaluation': 'eia-annuelle',
      '/final-campaign/eia/employee/n1': 'eia-annuelle',
      '/final-campaign/eia/employee/n2': 'eia-annuelle',
      '/final-campaign/eia/employee/all-my-collaborators': 'eia-annuelle',
      '/final-campaign/api/auto-evaluation': 'api-eval-annuelle',
      '/final-campaign/api/employee/me': 'api-eval-annuelle',
      '/final-campaign/api/employee/n1': 'api-eval-annuelle',
      '/final-campaign/api/employee/n2': 'api-eval-annuelle',
      '/final-campaign/api/employee/all-my-collaborators': 'api-eval-annuelle',
      '/api-variations/sir-objectives': 'api-declinaison',
      '/api-variations/employee/me': 'api-declinaison',
      '/api-variations/employee/n1': 'api-declinaison',
      '/api-variations/employee/n2': 'api-declinaison',
      '/api-variations/employee/all-my-collaborators': 'api-declinaison',
      '/databook/my-information': 'mon-databook',
      '/databook/my-career': 'mon-databook',
      '/databook/my-courses': 'mon-databook',
      '/history/eia': 'mes-eia',
      '/history/api': 'mes-api',
      '/monitoring-achievements/overview': 'suivi-des-realisations',
      '/monitoring-achievements/q1': 'suivi-des-realisations',
      '/monitoring-achievements/q2': 'suivi-des-realisations',
      '/monitoring-achievements/q3': 'suivi-des-realisations',
      '/monitoring-achievements/q4': 'suivi-des-realisations',
      '/monitoring-achievements/annual': 'suivi-des-realisations',
    };

    // Chercher une correspondance exacte ou partielle
    for (const [routePath, moduleId] of Object.entries(pathToModuleMap)) {
      if (path === routePath || path.startsWith(routePath + '/')) {
        return moduleId;
      }
    }

    return null;
  }

  /**
   * Vérifie si on est sur le dashboard
   */
  isOnDashboard(): boolean {
    return window.location.pathname === '/dashboard';
  }

  /**
   * Force la détection du module depuis l'URL actuelle et met à jour le menu
   */
  detectAndSetModuleFromCurrentUrl(): void {
    const currentPath = window.location.pathname;
    const detectedModuleId = this.detectModuleFromPath(currentPath);
    
    if (detectedModuleId) {
      this.setCurrentModuleMenu(detectedModuleId);
      // Mettre à jour le localStorage
      localStorage.setItem('current-module-id', detectedModuleId);
    } else {
      this.resetToFullMenu();
    }
  }

  /**
   * Met à jour le menu dynamique en temps réel
   */
  public async refreshDynamicMenu(): Promise<void> {
    const dynamicMenu = await this.buildDynamicMenu();
    this.currentModuleMenu.next(dynamicMenu);
  }

  /**
   * Force la reconstruction du menu dynamique depuis les données API
   */
  public async forceRebuildDynamicMenu(): Promise<void> {
    // Vérifier que les données sont disponibles
    const digitalSpaceData = localStorage.getItem('digital-space-data');
    if (!digitalSpaceData) {
      console.warn('DynamicMenuService: Pas de données digital space disponibles pour la reconstruction');
      return;
    }

    try {
      const response = JSON.parse(digitalSpaceData);
      const dynamicMenu = await this.buildDynamicMenu();
      this.currentModuleMenu.next(dynamicMenu);
    } catch (error) {
      console.error('DynamicMenuService: Erreur lors de la reconstruction du menu:', error);
    }
  }

  /**
   * Obtient le titre du module à partir de son ID
   */
  getModuleTitle(moduleId: string): string {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    return mapping ? mapping.menuTitle : 'Module inconnu';
  }

  /**
   * Vérifie si un module a des sous-menus
   */
  async hasSubMenus(moduleId: string): Promise<boolean> {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    if (!mapping) return false;

    const menuForProfile = await this.getMenuForProfile();
    const menuItem = menuForProfile.find((item: Menu) => item.title === mapping.menuTitle);
    return !!(menuItem && menuItem.children && menuItem.children.length > 0);
  }

  /**
   * Obtient les sous-menus d'un module
   */
  async getSubMenus(moduleId: string): Promise<Menu[]> {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    if (!mapping) return [];

    const menuForProfile = await this.getMenuForProfile();
    const menuItem = menuForProfile.find((item: Menu) => item.title === mapping.menuTitle);
    const children = menuItem && menuItem.children ? menuItem.children : [];
    return children;
  }

  /**
   * Retourne le path du premier sous-menu du module, ou null si aucun sous-menu
   */
  async getFirstSubMenuPath(moduleId: string): Promise<string | null> {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    if (!mapping) return null;
    const menuForProfile = await this.getMenuForProfile();
    const menuItem = menuForProfile.find((item: Menu) => item.title === mapping.menuTitle);
    if (menuItem && menuItem.children && menuItem.children.length > 0) {
      return menuItem.children[0].path ?? null;
    }
    return null;
  }

  /**
   * Récupère les routes depuis l'API pour un module donné
   */
  getRoutesFromAPI(moduleId: string): any[] | null {
    try {
      const digitalSpaceData = localStorage.getItem('digital-space-data');
      if (!digitalSpaceData) {
        return null;
      }

      const data = JSON.parse(digitalSpaceData);

      // Chercher le module dans les modules
      if (data.modules) {
        for (const category of Object.keys(data.modules)) {
          const categoryData = data.modules[category];
          if (categoryData && categoryData.items && Array.isArray(categoryData.items)) {
            const module = categoryData.items.find((m: any) => m.id === moduleId);
            if (module && module.routes && Array.isArray(module.routes)) {
              // Filtrer seulement les routes avec active: true
              return module.routes.filter((route: any) => route.active === true);
            }
          }
        }
      }

      return null;
    } catch (error) {
      console.error('Erreur lors de la récupération des routes depuis l\'API:', error);
      return null;
    }
  }

  /**
   * Obtient les sous-menus d'un module depuis l'API
   */
  async getSubMenusWithAPI(moduleId: string): Promise<any[]> {
    // Essayer d'abord de récupérer les routes depuis l'API
    const apiRoutes = this.getRoutesFromAPI(moduleId);
    if (apiRoutes && apiRoutes.length > 0) {
      return apiRoutes;
    }

    // Fallback: utiliser les menus statiques
    return await this.getSubMenus(moduleId);
  }


  /**
   * Obtient le menu pour le profil utilisateur actuel
   */
  public async getMenuForProfile(): Promise<Menu[]> {
    const userProfile = await this.getUserProfile();
    return userProfile === 'vch' ? MENUVCH : MENUAGENT;
  }

  /**
   * Construit le menu dynamique selon le profil utilisateur
   */
  public async buildDynamicMenu(): Promise<Menu[]> {
    const userProfile = await this.getUserProfile();
    return userProfile === 'vch' ? MENUVCH : MENUAGENT;
  }

  /**
   * Obtient le menu pour le profil utilisateur actuel
   */
  public async getMenuForProfile(): Promise<Menu[]> {
    const userProfile = await this.getUserProfile();
    return userProfile === 'vch' ? MENUVCH : MENUAGENT;
  }

  /**
   * Force la mise à jour du menu selon le profil utilisateur actuel
   */
  public async refreshMenuForCurrentUser(): Promise<void> {
    const userProfile = await this.getUserProfile();
    const menuForProfile = userProfile === 'vch' ? MENUVCH : MENUAGENT;
    this.currentModuleMenu.next(menuForProfile);
  }

  /**
   * Configure l'écouteur pour les changements dans le localStorage
   */
  private setupStorageListener(): void {
    // Écouter les changements dans le localStorage
    window.addEventListener('storage', (event) => {
      if (event.key === 'user') {
        this.refreshMenuForCurrentUser();
      }
    });

    // Écouter aussi les changements locaux (même fenêtre)
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function(key, value) {
      originalSetItem.call(this, key, value);
      if (key === 'user') {
        // Déclencher un événement personnalisé
        window.dispatchEvent(new CustomEvent('localStorageUserChanged', { detail: value }));
      }
    };

    // Écouter l'événement personnalisé
    window.addEventListener('localStorageUserChanged', () => {
      this.refreshMenuForCurrentUser();
    });
  }

  /**
   * Construit le menu dynamique complet depuis l'API Digital Space
   */
  async buildDynamicMenu(): Promise<Menu[]> {
    try {
      const digitalSpaceData = localStorage.getItem('digital-space-data');
      if (!digitalSpaceData) {
        console.warn('Digital Space data not available, using fallback menu');
        return this.getFallbackMenu();
      }

      const data = JSON.parse(digitalSpaceData);
      const menu: Menu[] = [];

      // Ajouter le tableau de bord
      menu.push({
        id: 0,
        level: 1,
        title: 'Tableau de bord',
        icon: 'home',
        path: '/statistics',
        type: 'link',
        active: true,
      });

      // Traiter chaque catégorie de modules
      if (data.modules) {
        for (const [categoryKey, categoryData] of Object.entries(data.modules)) {
          const category = categoryData as any;
          
          // Vérifier si la catégorie est visible
          if (!category.visible) {
            continue;
          }

          // Ajouter le titre de la catégorie
          if (category.title) {
            menu.push({
              headTitle1: category.title.toUpperCase(),
            });
          }

          // Traiter chaque module de la catégorie
          if (category.items && Array.isArray(category.items)) {
            for (const module of category.items) {
              // Vérifier si le module est visible et actif
              if (!module.visible || !module.active) {
                continue;
              }

              // Récupérer les routes actives du module
              const activeRoutes = (module.routes && Array.isArray(module.routes)) ? 
                module.routes.filter((route: any) => route && route.active === true) : [];

              if (activeRoutes.length === 0) {
                continue;
              }

              // Créer l'entrée du menu pour le module
              const menuItem: Menu = {
                id: this.generateMenuId(module.id),
                level: 1,
                title: module.name || 'Module',
                icon: this.getIconFromPath(module.icon),
                type: activeRoutes.length > 1 ? 'sub' : 'link',
                active: false,
                children: activeRoutes.map((route: any) => ({
                  path: route.path,
                  title: route.title,
                  type: 'link',
                  active: true,
                  level: 2,
                })),
              };

              // Si c'est un lien simple (une seule route), utiliser le path directement
              if (activeRoutes.length === 1) {
                menuItem.path = activeRoutes[0].path;
                menuItem.type = 'link';
                delete menuItem.children;
              }

              menu.push(menuItem);
            }
          }
        }
      }

      return menu;
    } catch (error) {
      console.error('Erreur lors de la construction du menu dynamique:', error);
      return this.getFallbackMenu();
    }
  }

  /**
   * Génère un ID unique pour le menu
   */
  private generateMenuId(moduleId: string): number {
    // Convertir l'ID du module en nombre simple
    let hash = 0;
    for (let i = 0; i < moduleId.length; i++) {
      const char = moduleId.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convertir en 32bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Extrait l'icône du chemin de l'icône
   */
  private getIconFromPath(iconPath: string | undefined): string {
    if (!iconPath) return 'home';
    
    // Extraire le nom de l'icône du chemin
    const iconName = iconPath.split('/').pop()?.replace('.svg', '') || 'home';
    
    // Mapping des icônes vers les icônes Feather
    const iconMapping: { [key: string]: string } = {
      'api-declinaison': 'calendar',
      'eia-mi-parcours': 'user-check',
      'eia-annuelle': 'user-check',
      'api-evaluation-mi': 'bar-chart-2',
      'api-evaluation-annuelle': 'bar-chart-2',
      'mon-databook': 'book',
      'mes-eia': 'file-text',
      'mes-api': 'file-text',
      'mes-formations': 'book-open',
      'mes-feedback': 'message-circle',
      'suivi-des-realisations': 'trending-up',
    };

    return iconMapping[iconName] || 'home';
  }

  /**
   * Retourne le menu de fallback en cas d'erreur
   */
  private getFallbackMenu(): Menu[] {
    // Retourner le menu agent par défaut
    return MENUAGENT;
  }
} 