import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StorageService } from '@core/services/storage.service';
import { MENUAGENT } from './menu-agent';
import { MENUVCH } from './menu-vch';
import { DynamicMenuService } from './dynamic-menu.service';

export interface Menu {
  headTitle1?: string;
  level?: number;
  path?: string;
  title?: string;
  icon?: string;
  type?: string;
  active?: boolean;
  id?: number;
  bookmark?: boolean;
  children?: Menu[];
  horizontalList?: boolean;
  items?: Menu[];
}

@Injectable({
  providedIn: 'root',
})
export class NavmenuService {
  public language: boolean = false;
  public closeSidebar: boolean = false;
  public menuItems: Menu[] = [];
  // Observable pour les éléments du menu
  item = new BehaviorSubject<Menu[]>(MENUAGENT);

  // Nouvel observable pour l'état de chargement du menu
  private _isLoading = new BehaviorSubject<boolean>(true);

  constructor(
    private storageService: StorageService,
    private dynamicMenuService: DynamicMenuService
  ) {
    // Initialiser avec un délai pour éviter les problèmes d'initialisation
    setTimeout(async () => {
      // S'abonner aux changements du menu dynamique
      this.dynamicMenuService.currentModuleMenu$.subscribe(menu => {
        this.item.next(menu);
      });

      // Initialiser le menu dynamique
      await this.initializeDynamicMenu();
    }, 0);
  }

  /**
   * Initialise le menu dynamique au démarrage
   */
  private async initializeDynamicMenu(): Promise<void> {
    try {
      // Attendre que les données digital space soient disponibles
      await this.waitForDigitalSpaceData();
      
      // Construire le menu dynamique depuis l'API
      const dynamicMenu = await this.dynamicMenuService.buildDynamicMenu();
      if (dynamicMenu.length > 0) {
        this.item.next(dynamicMenu);
        this.menuItems = dynamicMenu;
      } else {
        // Fallback vers le menu statique
        const fallbackMenu = await this.dynamicMenuService.getMenuForProfile();
        this.item.next(fallbackMenu);
        this.menuItems = fallbackMenu;
      }
    } catch (error) {
      console.warn('NavmenuService: Erreur lors de l\'initialisation du menu dynamique:', error);
      // En cas d'erreur, utiliser le menu statique
      const fallbackMenu = await this.dynamicMenuService.getMenuForProfile();
      this.item.next(fallbackMenu);
      this.menuItems = fallbackMenu;
    }
  }

  /**
   * Attend que les données digital space soient disponibles
   */
  private async waitForDigitalSpaceData(): Promise<void> {
    const maxAttempts = 100; // 10 secondes maximum
    let attempts = 0;
    
    while (attempts < maxAttempts) {
      const digitalSpaceData = localStorage.getItem('digital-space-data');
      if (digitalSpaceData) {
        return;
      }
      
      if (attempts % 10 === 0) { // Log toutes les secondes
        
      }
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }
    
    console.warn('NavmenuService: Timeout - données digital space non disponibles après 10 secondes');
  }

  private async initializeMenu(): Promise<void> {
    this._isLoading.next(true);

    const user = await this.storageService.getData('user');
    const permissions = user?.permissions || [];

    const menu: Menu[] = permissions.map((perm: any) => ({
      title: perm.title,
      path: perm.path,
      icon: perm.icon,
      id: perm.id,
      level: 1,
      type: 'link',
      active: false,
    }));

    this.menuItems = menu;
    this.item.next(menu);
    this._isLoading.next(false);
  }

  /**
   * Force le rafraîchissement du menu en émettant à nouveau les données actuelles
   */
  forceRefresh(): void {
    const currentValue = this.item.value;
    this.item.next([...currentValue]); // Émettre une nouvelle référence
  }

  /**
   * Rafraîchit le menu dynamique
   */
  async refreshDynamicMenu(): Promise<void> {
    await this.dynamicMenuService.refreshDynamicMenu();
  }

  /**
   * Force la reconstruction du menu dynamique
   */
  async forceRebuildDynamicMenu(): Promise<void> {
    await this.initializeDynamicMenu();
  }

  /**
   * Reconstruit le menu depuis l'API Digital Space
   */
  async rebuildMenuFromAPI(): Promise<void> {
    try {
      const dynamicMenu = await this.dynamicMenuService.buildDynamicMenu();
      if (dynamicMenu.length > 0) {
        this.item.next(dynamicMenu);
        this.menuItems = dynamicMenu;
      }
    } catch (error) {
      console.error('Erreur lors de la reconstruction du menu depuis l\'API:', error);
    }
  }
}
