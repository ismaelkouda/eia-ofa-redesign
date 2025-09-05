import { Injectable } from '@angular/core';
import { Router, RouteReuseStrategy } from '@angular/router';
import { CustomRouteReuseStrategy } from '../utils/custom-route-reuse-strategy';
import { DynamicMenuService } from './dynamic-menu.service';
import { NavmenuService } from './navmenu.service';
import { Application } from 'src/app/presenter/pages/admin/dashboard/data-access/services/dashboard.service';

@Injectable({
  providedIn: 'root'
})
export class ModuleChangeService {

  constructor(
    private router: Router,
    private routeReuseStrategy: RouteReuseStrategy,
    private dynamicMenuService: DynamicMenuService,
    private navmenu: NavmenuService
  ) {}

  /**
   * Change de module et force la reconstruction des composants
   */
  changeModule(module: Application): void {
    console.log('ModuleChangeService: Changement de module vers:', module.name, 'avec id:', module.id);
    
    // Mettre à jour le module dans le localStorage
    localStorage.setItem('current-module-id', module.id);
    
    // Mettre à jour le module dans le RouteReuseStrategy
    if (this.routeReuseStrategy instanceof CustomRouteReuseStrategy) {
      this.routeReuseStrategy.setCurrentModule(module.id);
    }
    
    // Mettre à jour le menu dynamique
    this.dynamicMenuService.setCurrentModuleMenu(module.id);
    
    // Forcer le rafraîchissement du menu
    setTimeout(() => {
      console.log('ModuleChangeService: Force refresh du menu');
      this.navmenu.forceRefresh();
    }, 100);
    
    // NE PAS faire de redirection ici - laisser le Header Component gérer cela
    console.log('ModuleChangeService: Module configuré, redirection gérée par le Header Component');
  }

  /**
   * Initialise le module actuel
   */
  initializeCurrentModule(moduleId: string): void {
    console.log('ModuleChangeService: Initialisation du module:', moduleId);
    
    if (this.routeReuseStrategy instanceof CustomRouteReuseStrategy) {
      this.routeReuseStrategy.setCurrentModule(moduleId);
    }
  }

} 