import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

export interface WindowNavigation {
  windowId: string;
  currentRoute: string;
}

@Injectable({
  providedIn: 'root'
})
export class WindowNavigationService {
  private activeWindow = new BehaviorSubject<string | null>(null);
  public activeWindow$ = this.activeWindow.asObservable();

  private windowRoutes = new BehaviorSubject<Map<string, string>>(new Map());
  public windowRoutes$ = this.windowRoutes.asObservable();

  constructor(private router: Router) {}

  setActiveWindow(windowId: string): void {
    this.activeWindow.next(windowId);
  }

  navigateInWindow(windowId: string, route: string): void {
    // Mettre à jour la route de la fenêtre
    const currentRoutes = this.windowRoutes.value;
    currentRoutes.set(windowId, route);
    this.windowRoutes.next(new Map(currentRoutes));

    // Naviguer dans la fenêtre active
    if (this.activeWindow.value === windowId) {
      this.router.navigate([route]);
    }
  }

  getWindowRoute(windowId: string): string | undefined {
    return this.windowRoutes.value.get(windowId);
  }

  getActiveWindow(): string | null {
    return this.activeWindow.value;
  }
} 