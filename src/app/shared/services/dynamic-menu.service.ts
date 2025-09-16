import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Menu } from './navmenu.service';
import { StorageService } from '@core/services/storage.service';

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
    { moduleId: 'suivi-des-realisations', menuTitle: 'Suivi des réalisations', defaultPath: '/monitoring-achievements/overview' },
    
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
    { moduleId: 'parametres-securite', menuTitle: 'Paramètres & Sécurité', defaultPath: '/security/users' },
    
    // Modules de reporting individuels
    { moduleId: 'reporting-campaign-execution', menuTitle: 'Reporting', defaultPath: '/reporting/campaign-execution' },
    { moduleId: 'reporting-objectives-declination', menuTitle: 'Reporting', defaultPath: '/reporting/objectives-declination' },
    { moduleId: 'reporting-contributive', menuTitle: 'Reporting', defaultPath: '/reporting/contributive' },
    { moduleId: 'reporting-execution', menuTitle: 'Reporting', defaultPath: '/reporting/execution' },
    { moduleId: 'reporting-reminders', menuTitle: 'Reporting', defaultPath: '/reporting/reminders' },
    { moduleId: 'extractions', menuTitle: 'Reporting', defaultPath: '/extractions' },
    { moduleId: 'profiles-authorizations', menuTitle: 'Paramètres & Sécurité', defaultPath: '/security/profiles' }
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
      console.info('DynamicMenuService: User from IDB:', user);
  
      if (!user) {
        console.info('DynamicMenuService: Pas de données utilisateur.');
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
  
      console.info('DynamicMenuService: isAdmin =', isAdmin, ' (raw:', user?.isAdmin, ')');
      return isAdmin ? 'vch' : 'agent';
    } catch (error) {
      console.warn('DynamicMenuService: Erreur getUserProfile:', error);
      return 'agent';
    }
  }
  

  /**
   * Rafraîchit le menu si l'utilisateur est maintenant disponible
   */
  private refreshMenuIfUserAvailable(): void {
    const userData = localStorage.getItem('user');
    if (userData) {
      console.info('DynamicMenuService: Utilisateur maintenant disponible, rafraîchissement du menu');
      const user = JSON.parse(userData);
      const newProfile = user?.isAdmin === true ? 'vch' : 'agent';
      
      // Reconstruire le menu dynamique
      this.buildDynamicMenu().then(menu => {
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
    console.log('DynamicMenuService: setCurrentModuleMenu appelé avec moduleId:', moduleId);
    
    // Construire le menu dynamique depuis l'API
    const dynamicMenu = await this.buildDynamicMenu();
    if (dynamicMenu.length === 0) {
      console.log('DynamicMenuService: Aucun menu dynamique disponible');
      this.currentModuleMenu.next([]);
      return;
    }
    
    // Pour l'instant, afficher le menu complet au lieu de le filtrer
    // Cela permet de voir tous les modules actifs
    console.log('DynamicMenuService: Affichage du menu complet depuis l\'API');
    this.currentModuleMenu.next(dynamicMenu);
  }

  /**
   * Réinitialise le menu pour afficher tous les modules
   */
  async resetToFullMenu(): Promise<void> {
    // Construire le menu dynamique depuis l'API
    const dynamicMenu = await this.buildDynamicMenu();
    console.log('DynamicMenuService: Menu dynamique complet depuis l\'API:', dynamicMenu);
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
      console.log('DynamicMenuService: Module détecté depuis l\'URL:', detectedModuleId);
      this.setCurrentModuleMenu(detectedModuleId);
      // Mettre à jour le localStorage
      localStorage.setItem('current-module-id', detectedModuleId);
    } else {
      console.log('DynamicMenuService: Aucun module détecté depuis l\'URL, affichage du menu complet depuis l\'API');
      this.resetToFullMenu();
    }
  }

  /**
   * Met à jour le menu dynamique en temps réel
   */
  public async refreshDynamicMenu(): Promise<void> {
    console.log('DynamicMenuService: Rafraîchissement du menu dynamique');
    const dynamicMenu = await this.buildDynamicMenu();
    console.log('DynamicMenuService: Menu dynamique construit:', dynamicMenu);
    this.currentModuleMenu.next(dynamicMenu);
  }

  /**
   * Force la reconstruction du menu dynamique depuis les données API
   */
  public async forceRebuildDynamicMenu(): Promise<void> {
    console.log('DynamicMenuService: Reconstruction forcée du menu dynamique');
    
    // Vérifier que les données sont disponibles
    const digitalSpaceData = localStorage.getItem('digital-space-data');
    if (!digitalSpaceData) {
      console.warn('DynamicMenuService: Pas de données digital space disponibles pour la reconstruction');
      return;
    }

    try {
      const response = JSON.parse(digitalSpaceData);
      console.log('DynamicMenuService: Données digital space disponibles:', response);
      
      const dynamicMenu = await this.buildDynamicMenu();
      console.log('DynamicMenuService: Menu dynamique reconstruit:', dynamicMenu);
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
   * Récupère les routes depuis l'API pour un module donné
   */
  getRoutesFromAPI(moduleId: string): any[] | null {
    try {
      const data = this.loadDigitalSpaceData();
      if (!data?.modules) {
        console.log('DynamicMenuService: Pas de données digital space disponibles');
        return null;
      }

      for (const categoryKey of Object.keys(data.modules)) {
        const items = data.modules[categoryKey]?.items ?? [];
        const module = items.find((m: any) => m?.id === moduleId);
        if (!module) continue;

        const allRoutes = Array.isArray(module.routes) ? module.routes : [];
        const activeRoutes = allRoutes.filter((r: any) => this.toBool(r?.active));
        console.log(`DynamicMenuService: Module ${moduleId} - ${activeRoutes.length} routes actives sur ${allRoutes.length} total`);
        return activeRoutes;
      }

      console.log('DynamicMenuService: Module non trouvé dans les données API');
      return null;
    } catch (error) {
      console.warn('DynamicMenuService: Erreur lors de la récupération des routes API:', error);
      return null;
    }
  }

  /**
   * Obtient les sous-menus d'un module depuis l'API
   */
  async getSubMenusWithAPI(moduleId: string): Promise<any[]> {
    // Vérifier si les données digital space sont disponibles
    if (!this.isDigitalSpaceDataAvailable()) {
      console.log('DynamicMenuService: Données digital space non disponibles pour les sous-menus');
      return [];
    }

    // Récupérer les routes depuis l'API
    const apiRoutes = this.getRoutesFromAPI(moduleId);
    if (apiRoutes && apiRoutes.length > 0) {
      console.log('DynamicMenuService: Routes trouvées dans l\'API:', apiRoutes);
      return apiRoutes;
    }

    console.log('DynamicMenuService: Aucune route trouvée dans l\'API pour le module:', moduleId);
    return [];
  }

  /**
   * Récupère tous les modules actifs depuis l'API digital space
   */
  async getActiveModulesFromAPI(): Promise<any[]> {
    try {
      const data = this.loadDigitalSpaceData();
      if (!data?.modules) {
        console.log('DynamicMenuService: Pas de données digital space disponibles');
        return [];
      }

      const userProfile = await this.getUserProfile();
      const envKey = data.environment;
      const envCfg = data.environment_config?.[envKey];
      const allowedIds: string[] = Array.isArray(envCfg?.visible_modules) && envCfg.visible_modules.length > 0
        ? envCfg.visible_modules
        : []; // si "full" et liste vide => pas de restriction par id

      console.log('DynamicMenuService: Filtrage par environnement:', envKey);
      console.log('DynamicMenuService: Modules autorisés:', allowedIds);
      console.log('DynamicMenuService: Profil utilisateur:', userProfile);

      const activeModules: any[] = [];

      for (const categoryKey of Object.keys(data.modules)) {
        const category = data.modules[categoryKey];
        const items = Array.isArray(category?.items) ? category.items : [];
        
        items.forEach((m: any) => {
          const isActive = this.toBool(m?.active) && this.toBool(m?.visible);
          const okProfile = Array.isArray(m?.profiles) ? m.profiles.includes(userProfile) : true;
          const okEnv = allowedIds.length > 0 ? allowedIds.includes(m.id) : true;
          
          if (isActive && okProfile && okEnv) {
            activeModules.push(m);
            console.log(`DynamicMenuService: Module inclus: ${m.name} (${m.id})`);
          } else {
            console.log(`DynamicMenuService: Module exclu: ${m.name} (${m.id}) - active:${isActive}, profile:${okProfile}, env:${okEnv}`);
          }
        });
      }

      console.log('DynamicMenuService: Total modules actifs trouvés:', activeModules.length);
      return activeModules;
    } catch (error) {
      console.warn('DynamicMenuService: Erreur lors de la récupération des modules actifs:', error);
      return [];
    }
  }

  /**
   * Récupère un objet data cohérent à partir du localStorage
   */
  private loadDigitalSpaceData(): any | null {
    const raw = localStorage.getItem('digital-space-data');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw);
      // Supporte les 2 formes:  { data: {...} }  OU  {...} (déjà data)
      const data = parsed?.data ?? parsed;
      return data ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Booléen robuste pour flags venant de l'API
   */
  private toBool(v: any): boolean {
    return v === true || v === 1 || v === '1' || (typeof v === 'string' && v.toLowerCase() === 'true');
  }

  /**
   * Vérifie si les données digital space sont disponibles
   */
  private isDigitalSpaceDataAvailable(): boolean {
    return this.loadDigitalSpaceData() !== null;
  }


  /**
   * Construit le menu principal dynamique basé sur les modules actifs de l'API
   */
  async buildDynamicMenu(): Promise<Menu[]> {
    console.log('DynamicMenuService: buildDynamicMenu() appelé');
    
    // Vérifier si les données digital space sont disponibles
    if (!this.isDigitalSpaceDataAvailable()) {
      console.log('DynamicMenuService: Données digital space non disponibles, retour d\'un menu vide');
      return [];
    }
    
    const activeModules = await this.getActiveModulesFromAPI();
    console.log('DynamicMenuService: Modules actifs récupérés:', activeModules.length);
    
    if (activeModules.length === 0) {
      console.log('DynamicMenuService: Aucun module actif trouvé, retour d\'un menu vide');
      return [];
    }

    const dynamicMenu: Menu[] = [];

    // Ajouter le tableau de bord
    dynamicMenu.push({
      id: 0,
      level: 1,
      title: 'Tableau de bord',
      icon: 'home',
      path: '/statistics',
      type: 'link',
      active: true,
    });

    // Grouper les modules par catégorie
    const modulesByCategory: { [key: string]: any[] } = {};
    activeModules.forEach(module => {
      const category = module.category || 'Autres';
      if (!modulesByCategory[category]) {
        modulesByCategory[category] = [];
      }
      modulesByCategory[category].push(module);
    });

    // Construire le menu par catégorie
    Object.keys(modulesByCategory).forEach(category => {
      const categoryModules = modulesByCategory[category];
      
      // Ajouter le titre de section
      dynamicMenu.push({
        headTitle1: category.toUpperCase(),
      });

      // Ajouter chaque module de la catégorie
      categoryModules.forEach((module, index) => {
        const allRoutes = Array.isArray(module.routes) ? module.routes : [];
        const activeRoutes = allRoutes.filter((route: any) => this.toBool(route?.active));

        // Ne pas afficher les modules sans routes actives
        if (activeRoutes.length === 0) {
          console.log(`DynamicMenuService: Module ${module.name} ignoré (aucune route active)`);
          return;
        }

        const menuItem: Menu = {
          id: index + 1,
          level: 1,
          title: module.name,
          icon: this.getIconNameFromPath(module.icon),
          type: 'sub',
          active: false,
          children: activeRoutes.map((route: any) => ({
            path: route.path,
            title: route.title,
            type: 'link',
            active: false
          }))
        };
        
        dynamicMenu.push(menuItem);
      });
    });

    console.log('DynamicMenuService: Menu dynamique construit depuis l\'API:', dynamicMenu);
    console.log('DynamicMenuService: Nombre d\'éléments dans le menu:', dynamicMenu.length);
    return dynamicMenu;
  }

  /**
   * Extrait le nom de l'icône depuis le chemin
   */
  private getIconNameFromPath(iconPath: string): string {
    if (!iconPath) return 'circle';
    
    // Extraire le nom du fichier sans extension
    const fileName = iconPath.split('/').pop() || '';
    const iconName = fileName.replace('.svg', '');
    
    // Mapping des noms d'icônes vers les icônes Feather
    const iconMapping: { [key: string]: string } = {
      'api-declinaison': 'calendar',
      'eia-mi-parcours': 'users',
      'eia-annuelle': 'user-check',
      'api-evaluation-mi': 'bar-chart-2',
      'api-evaluation-annuelle': 'bar-chart-2',
      'mon-databook': 'book',
      'mes-eia': 'file-text',
      'mes-api': 'file-text',
      'suivi-des-realisations': 'trending-up',
      'mes-formations': 'book-open',
      'mes-feedback': 'message-circle'
    };

    return iconMapping[iconName] || 'circle';
  }

  /**
   * Force la mise à jour du menu selon le profil utilisateur actuel
   */
  public async refreshMenuForCurrentUser(): Promise<void> {
    console.info('DynamicMenuService: Rafraîchissement forcé du menu depuis l\'API');
    
    // Construire le menu dynamique depuis l'API
    const dynamicMenu = await this.buildDynamicMenu();
    console.log('DynamicMenuService: Menu dynamique construit:', dynamicMenu);
    this.currentModuleMenu.next(dynamicMenu);
  }

  /**
   * Configure l'écouteur pour les changements dans le localStorage
   */
  private setupStorageListener(): void {
    // Écouter les changements dans le localStorage
    window.addEventListener('storage', (event) => {
      if (event.key === 'user') {
        console.info('DynamicMenuService: Changement détecté dans localStorage user');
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
      console.info('DynamicMenuService: Événement localStorageUserChanged détecté');
      this.refreshMenuForCurrentUser();
    });
  }
} 