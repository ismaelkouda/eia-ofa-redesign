import { Component, OnInit, Input, ChangeDetectorRef, OnDestroy, ChangeDetectionStrategy, NgZone } from '@angular/core';
import { Menu, NavmenuService } from '../../services/navmenu.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { LayoutService } from '../../services/layout.service';
import { CommonModule } from '@angular/common';
import { FeathericonComponent } from '../feathericon/feathericon.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';
import { TranslateModule } from '@ngx-translate/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { filter, Subscription } from 'rxjs';
import { WindowNavLinkComponent } from '../window/window-nav-link.component';
import { WindowNavigationService } from '../../services/window-navigation.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [
    CommonModule,
    NgbModule,
    FeathericonComponent,
    SvgIconComponent,
    RouterModule,
    TranslateModule,
    WindowNavLinkComponent,
  ],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SidebarComponent implements OnInit, OnDestroy {
  @Input() menuItems?: Menu[];
  
  public menu: Menu[] = [];
  public margin: number = 0;
  public width: number = window.innerWidth;
  public leftArrow: boolean = false;
  public rightArrow: boolean = true;
  public screenWidth!: number;
  public screenHeight!: number;
  public pined: boolean = false;
  public pinedItem: number[] = [];
  
  private menuSubscription?: Subscription;
  private routerSubscription?: Subscription;
  
  get isInWindow(): boolean {
    return this.windowNavigationService.getActiveWindow() !== null;
  }

  onWindowNavClick(route: string): void {
    // Émettre un événement pour informer le parent (WindowComponent) du changement
    console.log('Navigation dans la fenêtre vers:', route);
  }
  
  constructor(
    private router: Router,
    public navServices: NavmenuService,
    public layout: LayoutService,
    private windowNavigationService: WindowNavigationService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    if (window.innerWidth < 1185) {
      this.navServices.closeSidebar = true;
    }
    this.menu = this.navServices.menuItems;

    // Toujours utiliser le menu dynamique du service
    this.menuSubscription = this.navServices.item.subscribe((menuItems: Menu[]) => {
      console.log('Sidebar: Menu mis à jour', menuItems);
      this.menuItems = menuItems;
      this.menu = menuItems; // Mettre à jour aussi la propriété menu
      this.setupNavigationListener(menuItems);
      
      // Utiliser ngZone.run pour s'assurer que la détection de changement se fait dans le bon contexte
      this.ngZone.run(() => {
        this.cdr.markForCheck();
      });
    });
  }

  ngOnInit() {
    this.screenWidth = window.innerWidth;
    this.screenHeight = window.innerHeight;
    
    // Si menuItems est fourni en input, configurer le listener de navigation
    if (this.menuItems) {
      this.setupNavigationListener(this.menuItems);
    }
  }

  ngOnDestroy() {
    if (this.menuSubscription) {
      this.menuSubscription.unsubscribe();
    }
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  /**
   * Force le rafraîchissement de la sidebar
   */
  public refreshSidebar(): void {
    console.log('Sidebar: Rafraîchissement forcé');
    this.ngZone.run(() => {
      this.cdr.markForCheck();
    });
  }

  private setupNavigationListener(menuItems: Menu[]) {
    // Se désabonner de l'ancien listener s'il existe
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    
    this.routerSubscription = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event) => {
      console.log('Sidebar: Navigation détectée', event.url);
      menuItems.filter((items) => {
        if (this.isUrlMatching(items.path, event.url)) {
          this.setNavActive(items);
        }
        if (!items.children) {
          return false;
        }
        items.children.filter((subItems: Menu) => {
          if (this.isUrlMatching(subItems.path, event.url)) {
            this.setNavActive(subItems);
          }
          if (!subItems.children) {
            return false;
          }
          subItems.children.filter((subSubItems) => {
            if (this.isUrlMatching(subSubItems.path, event.url)) {
              this.setNavActive(subSubItems);
            }
          });
          return;
        });
        return;
      });
      
      // Utiliser ngZone.run pour la détection de changement
      this.ngZone.run(() => {
        this.cdr.markForCheck();
      });
    });
  }

  // Nouvelle méthode pour vérifier si une URL correspond à un chemin de menu
  private isUrlMatching(menuPath: string | undefined, currentUrl: string): boolean {
    if (!menuPath) return false;
    
    // Correspondance exacte
    if (menuPath === currentUrl) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation EIA avec contexte "me"
    if (menuPath.includes('/halfway-campaign/eia/me') && currentUrl.includes('/halfway-campaign/eia/me/view/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/me') && currentUrl.includes('/final-campaign/eia/me/view/')) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation API avec contexte "me"
    if (menuPath.includes('/halfway-campaign/api/me') && currentUrl.includes('/halfway-campaign/api/me/view/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/api/me') && currentUrl.includes('/final-campaign/api/me/view/')) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation API Déclinaison avec contexte "me"
    if (menuPath.includes('/api-variations/employee/me') && currentUrl.includes('/api-variations/employee/me/view/')) {
      return true;
    }
    
    // Correspondance pour les routes de visualisation SIR Objectives avec contexte "me"
    if (menuPath.includes('/api-variations/sir-objectives') && currentUrl.includes('/api-variations/sir-objectives/view/')) {
      return true;
    }
    
    // Correspondance pour les anciennes routes (compatibilité)
    if (menuPath.includes('/halfway-campaign/eia/me') && currentUrl.includes('/halfway-campaign/eia/view/')) {
      return true;
    }
    
    if (menuPath.includes('/final-campaign/eia/me') && currentUrl.includes('/final-campaign/eia/view/')) {
      return true;
    }
    
    // Correspondance partielle pour les routes parent
    if (menuPath.endsWith('/me') && currentUrl.startsWith(menuPath.replace('/me', '/me/view/'))) {
      return true;
    }
    
    return false;
  }

  private isMobile(): boolean {
    return window.innerWidth < 992;
  }

  setNavActive(item: Menu) {
    if (!this.menuItems) return;
    
    console.log('Sidebar: Activation de l\'élément', item.title);
    
    // Réinitialiser tous les états actifs
    this.menuItems.forEach((menuItem) => {
      menuItem.active = false;
      if (menuItem.children) {
        menuItem.children.forEach((subItem) => {
          subItem.active = false;
          if (subItem.children) {
            subItem.children.forEach((subSubItem) => {
              subSubItem.active = false;
            });
          }
        });
      }
    });
    
    // Activer l'élément spécifique et ses parents
    this.activateItemAndParents(item);
    
    // Logique spéciale pour les routes de visualisation
    const currentUrl = this.router.url;
    if (currentUrl.includes('/halfway-campaign/eia/me/view/') || currentUrl.includes('/final-campaign/eia/me/view/') ||
        currentUrl.includes('/halfway-campaign/eia/view/') || currentUrl.includes('/final-campaign/eia/view/')) {
      this.menuItems.forEach((menuItem) => {
        if (menuItem.children) {
          menuItem.children.forEach((subItem) => {
            // Activer le menu parent et l'élément "me" correspondant
            if ((currentUrl.includes('/halfway-campaign/eia/me/view/') || currentUrl.includes('/halfway-campaign/eia/view/')) && 
                subItem.path?.includes('/halfway-campaign/eia/me')) {
              menuItem.active = true;
              subItem.active = true;
            } else if ((currentUrl.includes('/final-campaign/eia/me/view/') || currentUrl.includes('/final-campaign/eia/view/')) && 
                       subItem.path?.includes('/final-campaign/eia/me')) {
              menuItem.active = true;
              subItem.active = true;
            }
          });
        }
      });
    }
    
    // Utiliser ngZone.run pour la détection de changement
    this.ngZone.run(() => {
      this.cdr.markForCheck();
    });
  }

  private activateItemAndParents(item: Menu): void {
    if (!this.menuItems) return;
    
    // Activer l'élément lui-même
    item.active = true;
    
    // Trouver et activer les parents
    this.menuItems.forEach((menuItem) => {
      if (menuItem.children && menuItem.children.includes(item)) {
        menuItem.active = true;
      } else if (menuItem.children) {
        menuItem.children.forEach((subItem) => {
          if (subItem.children && subItem.children.includes(item)) {
            menuItem.active = true;
            subItem.active = true;
          }
        });
      }
    });
  }

  openMenu() {
    this.navServices.closeSidebar = !this.navServices.closeSidebar;
  }

  // For Horizontal Menu

  scrollToLeft() {
    this.rightArrow = true;
    if (this.layout.margin != 0) {
      this.layout.margin = this.layout.margin + 500;
    }

    if (this.layout.margin == 0) {
      this.leftArrow = false;
    }
  }

  scrollToRight() {
    this.leftArrow = true;
    if (this.layout.margin != -3500) {
      this.layout.margin = this.layout.margin - 500;
    }
    if (this.layout.margin == -3500) {
      this.rightArrow = false;
    }
  }

  toggleMenu(item: Menu) {
    if (!this.menuItems) return;
    
    console.log('Sidebar: Toggle menu', item.title);
    
    if (!item.active) {
      this.menuItems.forEach((a: Menu) => {
        if (this.menuItems!.includes(item)) {
          a.active = false;
        }
        if (!a.children) {
          return false;
        }
        a.children.forEach((b: Menu) => {
          if (a.children?.includes(item)) {
            b.active = false;
          }
        });
        return;
      });
    }
    item.active = !item.active;

    if (this.isMobile() && !item.children) {
      this.navServices.closeSidebar = true;
    }
    
    // Utiliser ngZone.run pour la détection de changement
    this.ngZone.run(() => {
      this.cdr.markForCheck();
    });
  }

  isPined(itemid: number) {
    return this.pinedItem.includes(itemid);
  }

  togglePined(id: number): void {
    const index = this.pinedItem.indexOf(id);
    if (index !== -1) {
      this.pinedItem.splice(index, 1);
    } else {
      this.pinedItem.push(id);
    }
    if (this.pinedItem.length <= 0) {
      this.pined = false;
    } else {
      this.pined = true;
    }
  }
}
