import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { MENUVCH } from './menu-vch';
import { AuthService, User } from '../../application/services/auth/auth.service';
import { MENUAGENT } from './menu-agent';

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
  private currentUser: User | null = null;

  // Observable pour les éléments du menu
  item = new BehaviorSubject<Menu[]>([]);

  constructor(private authService: AuthService) {
    // Initialiser le menu en fonction du profil utilisateur
    this.initializeMenu();

    // Vérifier l'état de connexion régulièrement
    // Note: Idéalement, l'AuthService devrait émettre un événement lorsque l'état de connexion change
    setInterval(() => {
      const newUser = this.authService.getCurrentUser();
      const oldUserId = this.currentUser?.id;
      const newUserId = newUser?.id;

      // Si l'utilisateur a changé, mettre à jour le menu
      if (oldUserId !== newUserId) {
        this.currentUser = newUser;
        this.initializeMenu();
      }
    }, 2000); // Vérifier toutes les 2 secondes
  }

  /**
   * Initialise le menu en fonction du profil de l'utilisateur
   */
  private initializeMenu(): void {
    this.currentUser = this.authService.getCurrentUser();

    if (this.currentUser) {
      switch (this.currentUser.profile) {
        case 'vch':
          this.setVchMenu();
          break;
        case 'agent':
          this.setAgentMenu();
          break;
      }
    }
  }

  /**
   * Définit le menu pour le profil VCH (accès complet)
   */
  private setVchMenu(): void {
    this.menuItems = MENUVCH;
    this.item.next(this.menuItems);
  }

  /**
   * Définit le menu pour le profil agent (accès limité)
   */
  private setAgentMenu(): void {
    this.menuItems = MENUAGENT;
    this.item.next(this.menuItems);
  }


  /**
   * Rafraîchit le menu (utile après changement de profil)
   */
  public refreshMenu(): void {
    this.initializeMenu();
  }

}