import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AuthService, User } from '../../application/services/auth/auth.service';
import { MENUVCH } from './menu-vch';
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

  // Nouvel observable pour l'état de chargement du menu
  private _isLoading = new BehaviorSubject<boolean>(true);
  public isLoading$ = this._isLoading.asObservable();

  constructor(private authService: AuthService) {
    // Initialiser le menu en fonction du profil utilisateur
    this.initializeMenu();

    // Vérifier l'état de connexion régulièrement
    setInterval(() => {
      const newUser = this.authService.getCurrentUser();
      const oldUserId = this.currentUser?.id;
      const newUserId = newUser?.id;

      // Si l'utilisateur a changé, mettre à jour le menu
      if (oldUserId !== newUserId) {
        this._isLoading.next(true); // Indiquer que le menu est en cours de chargement
        this.currentUser = newUser;
        this.initializeMenu();
      }
    }, 2000); // Vérifier toutes les 2 secondes
  }

  /**
   * Initialise le menu en fonction du profil de l'utilisateur
   */
  private initializeMenu(): void {
    this._isLoading.next(true); // Indiquer que le menu est en cours de chargement

    this.currentUser = this.authService.getCurrentUser();

    // Simule un délai de chargement (vous pouvez le retirer en production)
    setTimeout(() => {
      if (this.currentUser) {
        switch (this.currentUser.profile) {
          case 'vch':
            this.setVchMenu();
            break;
          case 'agent':
            this.setAgentMenu();
            break;
          default:
            this.setDefaultMenu();
            break;
        }
      } else {
        this.setDefaultMenu();
      }

      this._isLoading.next(false); // Indiquer que le menu a fini de charger
    }, 300); // Délai simulé pour le chargement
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
    // Utiliser directement le menu AGENT prédéfini
    this.menuItems = MENUAGENT;
    this.item.next(this.menuItems);
  }

  /**
   * Définit le menu par défaut (minimal)
   */
  private setDefaultMenu(): void {
    // Pour le menu par défaut, juste afficher Databook
    const defaultMenu = MENUAGENT.filter(item => item.id === 1);
    this.menuItems = defaultMenu;
    this.item.next(this.menuItems);
  }

  /**
   * Rafraîchit le menu (utile après changement de profil)
   */
  public refreshMenu(): void {
    this.initializeMenu();
  }

}