import { Component, HostListener, OnInit, AfterViewInit } from '@angular/core';
import { LayoutService } from '../../../../shared/services/layout.service';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from '../../header/header.component';
import { SidebarComponent } from '../../sidebar/sidebar.component';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { FooterComponent } from '../../footer/footer.component';
import { NavmenuService } from '../../../services/navmenu.service';
import { TabsComponent } from '../../tabs/tabs.component';
import { TabService } from '../../../services/tab.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-content',
  standalone: true,
  imports: [CommonModule, HeaderComponent, SidebarComponent, RouterOutlet, FooterComponent, TabsComponent],
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.scss']
})
export class ContentComponent implements OnInit, AfterViewInit {

  public innerWidth!: number;
  showTabs = false;
  constructor(
    public layout: LayoutService, 
    public navmenu: NavmenuService,
    private router: Router
  ) {
    
    this.router.events
    .pipe(filter(event => event instanceof NavigationEnd))
    .subscribe(() => {
      setTimeout(() => {
        this.showTabs = true;
      }, 2500);
    });    

    if (window.innerWidth < 1185) {
      navmenu.closeSidebar = true;
    }

    if (window.innerWidth <= 992) {
      this.layout.config.settings.sidebar_type = 'compact-wrapper'
    } else {
      this.layout.config.settings.sidebar_type = this.layout.config.settings.sidebar_type;
    }
  }
  
  ngOnInit() {
    // S'assurer que la route initiale est "/statistics" si aucune route n'est spécifiée
    if (this.router.url === '/') {
      this.router.navigate(['/statistics']);
    }
  }
  
  ngAfterViewInit() {
    // Si nécessaire, forcer une mise à jour de la vue après le rendu complet
    setTimeout(() => {
      // Cette ligne force une détection de changements
      // qui peut aider à s'assurer que tous les éléments sont correctement rendus
      window.dispatchEvent(new Event('resize'));
    }, 100);
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    if (window.innerWidth < 1185) {
      this.navmenu.closeSidebar = true;
    } else {
      this.navmenu.closeSidebar = false;
    }

    if (window.innerWidth <= 992) {
      this.layout.config.settings.sidebar_type = 'compact-wrapper';
    } else {
      this.layout.config.settings.sidebar_type = this.layout.config.settings.sidebar_type;
    }
  }
}