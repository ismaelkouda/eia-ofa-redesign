import { Injectable } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { BehaviorSubject, filter } from 'rxjs';

export interface WindowRoute {
  windowId: string;
  currentRoute: string;
  moduleId: string;
}

@Injectable({
  providedIn: 'root'
})
export class WindowRoutingService {
  private windowRoutes = new BehaviorSubject<WindowRoute[]>([]);
  public windowRoutes$ = this.windowRoutes.asObservable();

  constructor(private router: Router) {
    // Écouter les changements de route pour mettre à jour les routes des fenêtres
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event) => {
      this.updateWindowRoute(event.url);
    });
  }

  registerWindow(windowId: string, moduleId: string, initialRoute: string): void {
    const currentRoutes = this.windowRoutes.value;
    const existingIndex = currentRoutes.findIndex(wr => wr.windowId === windowId);
    
    if (existingIndex !== -1) {
      // Mettre à jour la fenêtre existante
      currentRoutes[existingIndex].currentRoute = initialRoute;
    } else {
      // Ajouter une nouvelle fenêtre
      currentRoutes.push({
        windowId,
        currentRoute: initialRoute,
        moduleId
      });
    }
    
    this.windowRoutes.next([...currentRoutes]);
  }

  unregisterWindow(windowId: string): void {
    const currentRoutes = this.windowRoutes.value;
    const filteredRoutes = currentRoutes.filter(wr => wr.windowId !== windowId);
    this.windowRoutes.next(filteredRoutes);
  }

  updateWindowRoute(url: string): void {
    // Cette méthode sera appelée quand une navigation se produit
    // Elle peut être étendue pour gérer les routes spécifiques aux fenêtres
    console.log('Route updated:', url);
  }

  getWindowRoute(windowId: string): WindowRoute | undefined {
    return this.windowRoutes.value.find(wr => wr.windowId === windowId);
  }

  getAllWindowRoutes(): WindowRoute[] {
    return this.windowRoutes.value;
  }
} 