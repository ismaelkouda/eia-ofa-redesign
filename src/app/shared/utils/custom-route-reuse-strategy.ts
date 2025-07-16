import { RouteReuseStrategy, ActivatedRouteSnapshot, DetachedRouteHandle } from '@angular/router';

export class CustomRouteReuseStrategy implements RouteReuseStrategy {
  private storedRoutes = new Map<string, DetachedRouteHandle>();
  private currentModule: string = '';

  // Détermine si la route doit être détachée pour être réutilisée plus tard
  shouldDetach(route: ActivatedRouteSnapshot): boolean {
    // Ne détacher que si reuseComponent est explicitement true ET qu'on est dans le même module
    const shouldReuse = route.data?.['reuseComponent'] === true;
    const routeModule = this.getModuleFromRoute(route);
    const sameModule = routeModule === this.currentModule;
    
    console.log('RouteReuseStrategy: shouldDetach', {
      path: route.routeConfig?.path,
      shouldReuse,
      routeModule,
      currentModule: this.currentModule,
      sameModule,
      result: shouldReuse && sameModule
    });
    
    return shouldReuse && sameModule;
  }

  // Stocke le composant détaché
  store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle): void {
    const id = this.getRouteId(route);
    if (id) {
      console.log('RouteReuseStrategy: store', id);
      this.storedRoutes.set(id, handle);
    }
  }

  // Détermine si une route doit être réutilisée
  shouldAttach(route: ActivatedRouteSnapshot): boolean {
    const id = this.getRouteId(route);
    const routeModule = this.getModuleFromRoute(route);
    const sameModule = routeModule === this.currentModule;
    const hasStoredRoute = !!id && !!this.storedRoutes.get(id);
    
    console.log('RouteReuseStrategy: shouldAttach', {
      path: route.routeConfig?.path,
      id,
      routeModule,
      currentModule: this.currentModule,
      sameModule,
      hasStoredRoute,
      result: hasStoredRoute && sameModule
    });
    
    return hasStoredRoute && sameModule;
  }

  // Récupère le composant stocké
  retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    const id = this.getRouteId(route);
    if (!id) return null;
    const handle = this.storedRoutes.get(id) || null;
    console.log('RouteReuseStrategy: retrieve', id, !!handle);
    return handle;
  }

  // Détermine si le même composant doit être réutilisé pour une nouvelle route
  shouldReuseRoute(future: ActivatedRouteSnapshot, curr: ActivatedRouteSnapshot): boolean {
    const sameRoute = future.routeConfig === curr.routeConfig;
    const futureModule = this.getModuleFromRoute(future);
    const currModule = this.getModuleFromRoute(curr);
    const sameModule = futureModule === currModule;
    
    console.log('RouteReuseStrategy: shouldReuseRoute', {
      futurePath: future.routeConfig?.path,
      currPath: curr.routeConfig?.path,
      sameRoute,
      futureModule,
      currModule,
      sameModule,
      result: sameRoute && sameModule
    });
    
    return sameRoute && sameModule;
  }

  // Met à jour le module actuel
  setCurrentModule(moduleId: string): void {
    console.log('RouteReuseStrategy: setCurrentModule', moduleId);
    if (this.currentModule !== moduleId) {
      console.log('RouteReuseStrategy: Module changed, clearing stored routes');
      this.clearAllHandles();
      this.currentModule = moduleId;
    }
  }

  // Supprime un composant stocké (à appeler lors de la fermeture d'un onglet)
  clearHandle(path: string): void {
    const routesToDelete: string[] = [];
    
    this.storedRoutes.forEach((handle, key) => {
      if (key.includes(path)) {
        routesToDelete.push(key);
      }
    });
    
    routesToDelete.forEach(key => {
      this.storedRoutes.delete(key);
    });
  }

  // Force le nettoyage de toutes les routes stockées (à appeler lors du changement de module)
  clearAllHandles(): void {
    console.log('CustomRouteReuseStrategy: Nettoyage de toutes les routes stockées');
    this.storedRoutes.clear();
  }

  // Génère un ID unique pour une route
  private getRouteId(route: ActivatedRouteSnapshot): string | null {
    if (!route.routeConfig) return null;
    
    // Construire le chemin complet incluant les paramètres
    let path = route.routeConfig.path || '';
    
    // Ajouter les paramètres pour distinguer les routes avec des paramètres différents
    if (route.params && Object.keys(route.params).length > 0) {
      path += '?' + Object.entries(route.params)
        .map(([key, value]) => `${key}=${value}`)
        .join('&');
    }
    
    return path;
  }

  // Extrait le module depuis une route
  private getModuleFromRoute(route: ActivatedRouteSnapshot): string {
    const url = route.url.map(segment => segment.path).join('/');
    
    if (url.includes('halfway-campaign')) return 'halfway-campaign';
    if (url.includes('final-campaign')) return 'final-campaign';
    if (url.includes('api-variations')) return 'api-variations';
    if (url.includes('databook')) return 'databook';
    if (url.includes('history')) return 'history';
    if (url.includes('statistics')) return 'statistics';
    if (url.includes('dashboard')) return 'dashboard';
    
    return 'default';
  }
}