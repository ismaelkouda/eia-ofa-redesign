import { Component, OnInit, OnDestroy } from '@angular/core';
import { Menu, NavmenuService } from '../../services/navmenu.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { LayoutService } from '../../services/layout.service';
import { CommonModule } from '@angular/common';
import { FeathericonComponent } from '../feathericon/feathericon.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';
import { TranslateModule } from '@ngx-translate/core';
import { TabService } from '../../services/tab.service';
import { Subscription, interval } from 'rxjs';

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
  ],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit, OnDestroy {
  public menuItems: Menu[] = [];
  public menu: Menu[] = [];
  isLoading = true;
  public margin: number = 0;
  public width: number = window.innerWidth;
  public leftArrow: boolean = false;
  public rightArrow: boolean = true;
  public screenWidth!: number;
  public screenHeight!: number;
  public pined: boolean = false;
  public pinedItem: number[] = [];
  public isMenuLoading: boolean = true; // État de chargement du menu

  // Abonnements
  private userCheckSubscription: Subscription | null = null;
  private menuLoadingSubscription: Subscription | null = null;

  constructor(
    private router: Router,
    public navServices: NavmenuService,
    public layout: LayoutService,
    private tabService: TabService,
  ) {
    if (window.innerWidth < 1185) {
      this.navServices.closeSidebar = true;
    }

    // S'abonner à l'état de chargement du menu
    this.menuLoadingSubscription = this.navServices.isLoading$.subscribe((isLoading) => {
      this.isMenuLoading = isLoading;
    });

    // S'abonner aux changements du menu
    this.navServices.item.subscribe((menuItems: Menu[]) => {
      this.menuItems = menuItems;

      this.router.events.subscribe((event) => {
        if (event instanceof NavigationEnd) {
          menuItems.filter((items) => {
            if (items.path === event.url) {
              this.setNavActive(items);
            }
            if (!items.children) {
              return false;
            }
            items.children.filter((subItems: Menu) => {
              if (subItems.path === event.url) {
                this.setNavActive(subItems);
              }
              if (!subItems.children) {
                return false;
              }
              subItems.children.filter((subSubItems) => {
                if (subSubItems.path === event.url) {
                  this.setNavActive(subSubItems);
                }
              });
              return;
            });
            return;
          });
        }
      });
    });
  }

  ngOnInit() {
    this.screenWidth = window.innerWidth;
    this.screenHeight = window.innerHeight;

    this.navServices.item.subscribe((items) => {
      this.menuItems = items;
    });

    this.navServices.isLoading$.subscribe((loading) => {
      this.isLoading = loading;
    });
  }

  ngOnDestroy(): void {
    // Nettoyer les abonnements
    if (this.userCheckSubscription) {
      this.userCheckSubscription.unsubscribe();
    }
    if (this.menuLoadingSubscription) {
      this.menuLoadingSubscription.unsubscribe();
    }
  }

  setNavActive(item: Menu) {
    this.menuItems.filter((menuItem) => {
      if (menuItem !== item) {
        menuItem.active = false;
      }
      if (menuItem.children && menuItem.children.includes(item)) {
        menuItem.active = true;
      }
      if (menuItem.children) {
        menuItem.children.filter((submenuItems) => {
          if (submenuItems.children && submenuItems.children.includes(item)) {
            menuItem.active = true;
            submenuItems.active = true;
          } else {
            submenuItems.active = false;
          }
        });
      }
    });
  }

  openMenu() {
    this.navServices.closeSidebar = !this.navServices.closeSidebar;
  }

  // Pour navigation horizontale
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
    if (!item.active) {
      this.menuItems.forEach((a: Menu) => {
        if (this.menuItems.includes(item)) {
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

    // Ajouter un onglet si l'élément a un chemin
    if (item.path && item.type === 'link') {
      this.addTab(item);
    }
  }

  // Méthode pour ajouter un onglet
  addTab(item: Menu): void {
    if (item.path && item.title) {
      setTimeout(() => {
        const isTablauDeBord = item.id === 1 && item.path === '/statistics';
        this.tabService.addTab(item.title || '', item.path || '', !isTablauDeBord);
      }, 0);
    }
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
