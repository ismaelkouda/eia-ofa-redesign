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
        console.log('NavmenuService: Menu dynamique mis à jour', menu);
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
      console.log('NavmenuService: Initialisation du menu dynamique...');
      
      // Attendre que les données digital space soient disponibles
      await this.waitForDigitalSpaceData();
      
      // Construire le menu dynamique depuis l'API
      const dynamicMenu = await this.dynamicMenuService.buildDynamicMenu();
      console.log('NavmenuService: Menu dynamique construit:', dynamicMenu);
      
      if (dynamicMenu.length > 0) {
        console.log('NavmenuService: Menu dynamique initialisé avec succès');
        this.item.next(dynamicMenu);
      } else {
        console.log('NavmenuService: Menu vide, essai de détection depuis l\'URL');
        this.dynamicMenuService.detectAndSetModuleFromCurrentUrl();
      }
    } catch (error) {
      console.warn('NavmenuService: Erreur lors de l\'initialisation du menu dynamique:', error);
      // En cas d'erreur, essayer la détection depuis l'URL
      this.dynamicMenuService.detectAndSetModuleFromCurrentUrl();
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
        console.log('NavmenuService: Données digital space disponibles après', attempts * 100, 'ms');
        return;
      }
      
      if (attempts % 10 === 0) { // Log toutes les secondes
        console.log(`NavmenuService: Attente des données digital space... (tentative ${attempts + 1}/${maxAttempts})`);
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
    console.log('NavmenuService: Force refresh du menu');
    const currentValue = this.item.value;
    this.item.next([...currentValue]); // Émettre une nouvelle référence
  }

  /**
   * Rafraîchit le menu dynamique
   */
  async refreshDynamicMenu(): Promise<void> {
    console.log('NavmenuService: Rafraîchissement du menu dynamique');
    await this.dynamicMenuService.refreshDynamicMenu();
  }

  /**
   * Force la reconstruction du menu dynamique
   */
  async forceRebuildDynamicMenu(): Promise<void> {
    console.log('NavmenuService: Reconstruction forcée du menu dynamique');
    await this.dynamicMenuService.forceRebuildDynamicMenu();
  }
}
