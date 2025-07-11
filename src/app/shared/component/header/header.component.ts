import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileComponent } from './profile/profile.component';
import { ClickOutsideDirective } from '../../directives/outside.directive';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';
import { Menu, NavmenuService } from '../../services/navmenu.service';
import { TranslateModule } from '@ngx-translate/core';
import { MENUAGENT } from '../../services/menu-agent';
import { Router } from '@angular/router';
import { ApplicationService, Application } from 'src/app/presenter/pages/admin/dashboard/data-access/services/dashboard.service';
import { DynamicMenuService } from '../../services/dynamic-menu.service';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, ProfileComponent, ClickOutsideDirective, RouterModule, 
    FormsModule, ReactiveFormsModule, SvgIconComponent, TranslateModule, TooltipModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent {

  public menuItems: Menu[] = [];
  public item: Menu[] = [];
  public searchResult: boolean = false;
  public searchResultEmpty: boolean = false;
  public text: string = '';
  public open = false;
  public moduleList: Application[] = [];
  public showModuleDropdown = false;
  public currentModule: Application | null = null;
  private userProfile: 'agent' | 'vch' = 'agent'; // TODO: Dynamically get user profile if needed

  constructor(
    public navmenu: NavmenuService,
    private router: Router,
    private applicationService: ApplicationService,
    private dynamicMenuService: DynamicMenuService
  ) {
    this.navmenu.item.subscribe((menuItems: Menu[]) =>
      this.item = menuItems
    );
    // Load modules from ApplicationService
    this.applicationService.getApplicationsForProfile(this.userProfile).subscribe(apps => {
      this.moduleList = apps;
      // Set current module based on route or localStorage
      const currentPath = window.location.pathname;
      this.currentModule = this.moduleList.find(m => currentPath.includes(m.id)) || this.moduleList[0];
      
      // Ne pas changer le menu automatiquement si un module est déjà défini dans le localStorage
      const currentModuleId = localStorage.getItem('current-module-id');
      if (currentModuleId && this.moduleList.find(m => m.id === currentModuleId)) {
        // Si un module est déjà défini et qu'il existe dans la liste, ne rien faire
        console.log('Header: Module déjà défini dans localStorage:', currentModuleId);
        this.currentModule = this.moduleList.find(m => m.id === currentModuleId) || this.currentModule;
      } else {
        // Seulement définir le menu si aucun module n'est défini
        if (this.currentModule) {
          console.log('Header: Définition du module par défaut:', this.currentModule.id);
          this.dynamicMenuService.setCurrentModuleMenu(this.currentModule.id);
        }
      }
    });
  }

  openMenu() {
    this.navmenu.closeSidebar = !this.navmenu.closeSidebar;
  }


  openSearch() {
    this.open = !this.open
    this.searchResult = false;
  }

  languageToggle() {
    this.navmenu.language = !this.navmenu.language;
  }

  toggleModuleDropdown() {
    this.showModuleDropdown = !this.showModuleDropdown;
  }

  switchModule(module: Application, event: MouseEvent) {
    event.stopPropagation();
    this.currentModule = module;
    this.showModuleDropdown = false;
    localStorage.setItem('current-module-id', module.id);
    
    // Utiliser la même logique que le dashboard
    let targetModuleId = module.id;
    let targetPath = this.dynamicMenuService.getFirstSubMenuPath(module.id) || this.getDefaultPathForModule(module.id);
    
    console.log('Header: switchModule pour:', module.name, 'avec id:', module.id);
    console.log('Header: targetModuleId:', targetModuleId, 'targetPath:', targetPath);
    
    // Cas particulier : Mes formations
    if (module.id === 'mes-formations') {
      targetModuleId = 'mon-databook';
      targetPath = '/databook/my-courses';
      localStorage.setItem('active-submenu-path', '/databook/my-courses');
    } else if (module.id === 'mon-databook') {
      localStorage.setItem('active-submenu-path', '/databook/my-information');
    } else {
      localStorage.removeItem('active-submenu-path');
    }
    
    // Update sidebar menu for the selected module
    console.log('Header: Mise à jour du menu dynamique pour moduleId:', targetModuleId);
    this.dynamicMenuService.setCurrentModuleMenu(targetModuleId);
    
    // Forcer le rafraîchissement après un court délai
    setTimeout(() => {
      console.log('Header: Force refresh du menu');
      this.navmenu.forceRefresh();
    }, 100);
    
    // Navigate to the target path
    console.log('Header: Navigation vers:', targetPath);
    this.router.navigate([targetPath]);
  }

  searchTerm(term: any) {
    term ? this.addFix() : this.removeFix();
    if (!term) return this.menuItems = [];
    let items: Menu[] = [];
    term = term.toLowerCase();
    this.item.forEach((data) => {
      if (data.title?.toLowerCase().includes(term) && data.type === 'link') {
        items.push(data);
      }
      data.children?.filter(subItems => {
        if (subItems.title?.toLowerCase().includes(term) && subItems.type === 'link') {
          subItems.icon = data.icon
          items.push(subItems);
        }
        subItems.children?.filter(suSubItems => {
          if (suSubItems.title?.toLowerCase().includes(term)) {
            suSubItems.icon = data.icon
            items.push(suSubItems);
          }
        })
        return
      })
      this.checkSearchResultEmpty(items)
      this.menuItems = items
    })
    return
  }

  checkSearchResultEmpty(items: Menu[]) {
    if (!items.length)
      this.searchResultEmpty = true;
    else
      this.searchResultEmpty = false;
  }

  addFix() {
    this.searchResult = true;
    document.body.classList.add('offcanvas')
  }

  removeFix() {
    this.searchResult = false;
    this.text = "";
    document.body.classList.remove('offcanvas')
  }

  clickOutside(): void {
    this.open = false
    this.searchResult = false;
    this.searchResultEmpty = false;
  }

  getDefaultPathForModule(moduleId: string): string {
    switch (moduleId) {
      case 'api-declinaison':
        return '/api-variations/employee/me';
      case 'eia-mi-parcours':
        return '/halfway-campaign/eia/me';
      case 'eia-annuelle':
        return '/final-campaign/eia/me';
      case 'api-eval-mi-parcours':
        return '/halfway-campaign/api/employee/me';
      case 'api-eval-annuelle':
        return '/final-campaign/api/employee/me';
      case 'mon-databook':
        return '/databook/my-information';
      case 'mes-eia':
        return '/history/eia';
      case 'mes-api':
        return '/history/api';
      case 'mes-formations':
        return '/databook/my-courses';
      case 'mes-feedback':
        return '/databook/my-feedback';
      default:
        return '/';
    }
  }

}
