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
    setTimeout(() => {
      // S'abonner aux changements du menu dynamique
      this.dynamicMenuService.currentModuleMenu$.subscribe(menu => {
        console.log('NavmenuService: Menu dynamique mis à jour', menu);
        this.item.next(menu);
      });

      // Détecter et définir le module depuis l'URL actuelle
      this.dynamicMenuService.detectAndSetModuleFromCurrentUrl();
    }, 0);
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
}
