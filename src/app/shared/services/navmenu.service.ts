import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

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
  providedIn: 'root'
})
export class NavmenuService {
  public language: boolean = false;
  public closeSidebar: boolean = false;
  public menuItems: Menu[] = [];
  // Observable pour les éléments du menu
  item = new BehaviorSubject<Menu[]>([]);

  // Nouvel observable pour l'état de chargement du menu
  private _isLoading = new BehaviorSubject<boolean>(true);
  public isLoading$ = this._isLoading.asObservable();

  constructor() {
    this.initializeMenu();
  }

  private initializeMenu(): void {
    this._isLoading.next(true);
  }

  /**
   * Rafraîchit le menu (utile après changement de profil)
   */
  public refreshMenu(): void {
    this.initializeMenu();
  }

}