import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Menu } from './navmenu.service';
import { MENUAGENT } from './menu-agent';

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

  // Mapping entre les IDs des modules du dashboard et les titres du menu
  private moduleMappings: ModuleMapping[] = [
    { moduleId: 'api-declinaison', menuTitle: 'Déclinaison API', defaultPath: '/api-variations/sir-objectives' },
    { moduleId: 'eia-mi-parcours', menuTitle: 'EIA Mi-Parcours', defaultPath: '/halfway-campaign/eia/auto-evaluation' },
    { moduleId: 'eia-annuelle', menuTitle: 'Evaluation EIA', defaultPath: '/final-campaign/eia/auto-evaluation' },
    { moduleId: 'api-eval-mi-parcours', menuTitle: 'API Mi-Parcours', defaultPath: '/halfway-campaign/api/auto-evaluation' },
    { moduleId: 'api-eval-annuelle', menuTitle: 'Evaluation API', defaultPath: '/final-campaign/api/auto-evaluation' },
    { moduleId: 'mon-databook', menuTitle: 'Mon Databook', defaultPath: '/databook/my-information' },
    { moduleId: 'mes-eia', menuTitle: 'Mes EIA', defaultPath: '/history/eia' },
    { moduleId: 'mes-api', menuTitle: 'Mes API', defaultPath: '/history/api' }
  ];

  constructor() {}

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
  setCurrentModuleMenu(moduleId: string): void {
    console.log('DynamicMenuService: setCurrentModuleMenu appelé avec moduleId:', moduleId);
    
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    console.log('DynamicMenuService: Mapping trouvé:', mapping);
    
    if (!mapping) {
      console.warn('DynamicMenuService: Aucun mapping trouvé pour moduleId:', moduleId);
      // Si aucun mapping trouvé, afficher le menu complet
      this.currentModuleMenu.next(MENUAGENT);
      return;
    }

    // Filtrer le menu pour ne garder que le module correspondant
    const filteredMenu = MENUAGENT.filter(item => {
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
  resetToFullMenu(): void {
    this.currentModuleMenu.next(MENUAGENT);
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
      '/history/api': 'mes-api'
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
      console.log('DynamicMenuService: Aucun module détecté depuis l\'URL, affichage du menu complet');
      this.resetToFullMenu();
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
  hasSubMenus(moduleId: string): boolean {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    if (!mapping) return false;

    const menuItem = MENUAGENT.find(item => item.title === mapping.menuTitle);
    return !!(menuItem && menuItem.children && menuItem.children.length > 0);
  }

  /**
   * Obtient les sous-menus d'un module
   */
  getSubMenus(moduleId: string): Menu[] {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    if (!mapping) return [];

    const menuItem = MENUAGENT.find(item => item.title === mapping.menuTitle);
    return menuItem && menuItem.children ? menuItem.children : [];
  }

  /**
   * Retourne le path du premier sous-menu du module, ou null si aucun sous-menu
   */
  getFirstSubMenuPath(moduleId: string): string | null {
    const mapping = this.moduleMappings.find(m => m.moduleId === moduleId);
    if (!mapping) return null;
    const menuItem = MENUAGENT.find(item => item.title === mapping.menuTitle);
    if (menuItem && menuItem.children && menuItem.children.length > 0) {
      return menuItem.children[0].path ?? null;
    }
    return null;
  }
} 