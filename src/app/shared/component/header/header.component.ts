import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileComponent } from './profile/profile.component';
import { ClickOutsideDirective } from '../../directives/outside.directive';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SvgIconComponent } from '../svg-icon/svg-icon.component';
import { Menu, NavmenuService } from '../../services/navmenu.service';
import { TranslateModule } from '@ngx-translate/core';
import { Router, RouteReuseStrategy } from '@angular/router';
import { ApplicationService, Application } from 'src/app/presenter/pages/admin/dashboard/data-access/services/dashboard.service';
import { DynamicMenuService } from '../../services/dynamic-menu.service';
import { TooltipModule } from 'primeng/tooltip';
import { CustomRouteReuseStrategy } from '../../utils/custom-route-reuse-strategy';
import { ModuleChangeService } from '../../services/module-change.service';
import { HostListener } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { GetDigitalSpaceUseCase } from '@application/use-cases/dashboard/get-digital-space.usecase';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { DIGITAL_SPACE_REPOSITORY } from '@core/tokens/digital-space-repository.token';
import { DigitalSpaceRepositoryImpl } from '@data/repositories/digital-space.repository.impl';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, ProfileComponent, ClickOutsideDirective, RouterModule, 
    FormsModule, ReactiveFormsModule, SvgIconComponent, TranslateModule, TooltipModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  providers: [
    { provide: AUTH_REPOSITORY, useClass: AuthRepositoryImpl },
    { provide: API_BASE_URL, useValue: environment.apiBaseUrl },
    HttpClient
  ]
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
  private userProfile: 'agent' | 'vch' = 'agent';
  public isLoadingModules: boolean = true;

  constructor(
    public navmenu: NavmenuService,
    private router: Router,
    private applicationService: ApplicationService,
    private dynamicMenuService: DynamicMenuService,
    private routeReuseStrategy: RouteReuseStrategy,
    private moduleChangeService: ModuleChangeService
  ) {
    this.navmenu.item.subscribe((menuItems: Menu[]) =>
      this.item = menuItems
    );
    
    // Charger les modules avec un timeout de sécurité
    this.loadModules();
  }

  private loadModules(): void {
    // Timeout plus court pour un affichage plus rapide
    const safetyTimeout = setTimeout(() => {
      if (this.isLoadingModules) {
        console.warn('Header: Timeout de sécurité - arrêt du loading des modules');
        this.isLoadingModules = false;
      }
    }, 2000); // 2 secondes de timeout

    this.applicationService.getApplicationsForProfile(this.userProfile).subscribe({
      next: (apps) => {
        clearTimeout(safetyTimeout); // Annuler le timeout si le chargement réussit
        this.moduleList = apps;
        
        // Détecter le module depuis l'URL actuelle
        const currentPath = window.location.pathname;
        const detectedModuleId = this.detectModuleFromPath(currentPath);
        
        // Priorité : 1. localStorage, 2. détection depuis URL, 3. premier module
        const currentModuleId = localStorage.getItem('current-module-id');
        let targetModuleId = currentModuleId;
        
        if (!targetModuleId && detectedModuleId) {
          targetModuleId = detectedModuleId;
          localStorage.setItem('current-module-id', targetModuleId);
        }
        
        if (!targetModuleId && this.moduleList.length > 0) {
          targetModuleId = this.moduleList[0].id;
          localStorage.setItem('current-module-id', targetModuleId);
        }
        
        // S'assurer que targetModuleId n'est pas null
        if (!targetModuleId) {
          console.warn('Header: Aucun moduleId trouvé, utilisation du premier module disponible');
          targetModuleId = this.moduleList.length > 0 ? this.moduleList[0].id : '';
        }
        
        // Trouver le module correspondant
        this.currentModule = this.moduleList.find(m => m.id === targetModuleId) || this.moduleList[0];
        
        console.log('Header: Module détecté:', this.currentModule?.id, 'pour le chemin:', currentPath);
        
        // Configurer le menu dynamique
        if (this.currentModule) {
          this.dynamicMenuService.setCurrentModuleMenu(this.currentModule.id);
        }
        
        // Initialiser le service de changement de module
        if (this.currentModule && this.routeReuseStrategy instanceof CustomRouteReuseStrategy) {
          this.moduleChangeService.initializeCurrentModule(this.currentModule.id);
        }
        
        this.isLoadingModules = false;
      },
      error: (error) => {
        clearTimeout(safetyTimeout); // Annuler le timeout en cas d'erreur
        console.error('Header: Erreur lors du chargement des modules:', error);
        this.isLoadingModules = false;
      }
    });

    // Timeout de fallback pour s'assurer que le dropdown s'affiche
    setTimeout(() => {
      if (this.isLoadingModules && this.moduleList.length > 0) {
        console.log('Header: Fallback - affichage du dropdown avec les modules disponibles');
        this.isLoadingModules = false;
      }
    }, 1000); // 1 seconde de fallback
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
    
    console.log('Header: Changement de module vers:', module.id);
    
    // Mettre à jour le localStorage
    localStorage.setItem('current-module-id', module.id);
    
    // Configurer le menu dynamique pour ce module
    this.dynamicMenuService.setCurrentModuleMenu(module.id);
    
    // Naviguer vers le chemin par défaut du module
    const defaultPath = this.getDefaultPathForModule(module.id);
    console.log('Header: Navigation vers:', defaultPath);
    this.router.navigate([defaultPath]);
    
    // Notifier le service de changement de module
    this.moduleChangeService.changeModule(module);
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
    this.showModuleDropdown = false;
  }

  closeModuleDropdown(): void {
    this.showModuleDropdown = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const moduleSwitcher = document.querySelector('.module-switcher');
    
    if (this.showModuleDropdown && moduleSwitcher && !moduleSwitcher.contains(target)) {
      this.showModuleDropdown = false;
    }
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

  /**
   * Détecte le module à partir du chemin de l'URL
   */
  private detectModuleFromPath(path: string): string | null {
    // Mapping des chemins vers les moduleIds
    const pathToModuleMap: { [path: string]: string } = {
      '/halfway-campaign/eia/me': 'eia-mi-parcours',
      '/halfway-campaign/eia/auto-evaluation': 'eia-mi-parcours',
      '/halfway-campaign/eia/employee/n1': 'eia-mi-parcours',
      '/halfway-campaign/eia/employee/n2': 'eia-mi-parcours',
      '/halfway-campaign/eia/employee/all-my-collaborators': 'eia-mi-parcours',
      '/halfway-campaign/api/auto-evaluation': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/me': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/n1': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/n2': 'api-eval-mi-parcours',
      '/halfway-campaign/api/employee/all-my-collaborators': 'api-eval-mi-parcours',
      '/final-campaign/eia/me': 'eia-annuelle',
      '/final-campaign/eia/auto-evaluation': 'eia-annuelle',
      '/final-campaign/eia/employee/n1': 'eia-annuelle',
      '/final-campaign/eia/employee/n2': 'eia-annuelle',
      '/final-campaign/eia/employee/all-my-collaborators': 'eia-annuelle',
      '/final-campaign/api/auto-evaluation': 'api-eval-annuelle',
      '/final-campaign/api/employee/me': 'api-eval-annuelle',
      '/final-campaign/api/employee/n1': 'api-eval-annuelle',
      '/final-campaign/api/employee/n2': 'api-eval-annuelle',
      '/final-campaign/api/employee/all-my-collaborators': 'api-eval-annuelle',
      '/api-variations/sir-objectives': 'api-declinaison',
      '/api-variations/employee/me': 'api-declinaison',
      '/api-variations/employee/n1': 'api-declinaison',
      '/api-variations/employee/n2': 'api-declinaison',
      '/api-variations/employee/all-my-collaborators': 'api-declinaison',
      '/databook/my-information': 'mon-databook',
      '/databook/my-career': 'mon-databook',
      '/databook/my-courses': 'mon-databook',
      '/history/eia': 'mes-eia',
      '/history/api': 'mes-api'
    };

    // Chercher une correspondance exacte ou partielle
    for (const [routePath, moduleId] of Object.entries(pathToModuleMap)) {
      if (path === routePath || path.startsWith(routePath + '/')) {
        return moduleId;
      }
    }

    return null;
  }

}
