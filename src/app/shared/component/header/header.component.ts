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
import { StorageService } from '@core/services/storage.service';
import { TooltipModule } from 'primeng/tooltip';
import { CustomRouteReuseStrategy } from '../../utils/custom-route-reuse-strategy';
import { ModuleChangeService } from '../../services/module-change.service';
import { HostListener } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AUTH_REPOSITORY } from '@domain/services/auth.token';
import { AuthRepositoryImpl } from '@data/repositories/auth.repository.impl';
import { API_BASE_URL } from '@core/tokens/api-base-url.token';
import { environment } from '../../../../environments/environment';
import { CampaignContextService } from '@core/services/campaign-context.service';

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
    HttpClient,
    StorageService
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
    private moduleChangeService: ModuleChangeService,
    private storageService: StorageService
  ) {
    this.navmenu.item.subscribe((menuItems: Menu[]) =>
      this.item = menuItems
    );
    
    // Écouter les changements de localStorage pour détecter les changements de profil
    this.setupStorageListener();
    
    // Charger les modules avec un timeout de sécurité
    this.loadModules();
  }

  private async loadModules(): Promise<void> {
    // Détecter le profil utilisateur avant de charger les modules
    await this.detectUserProfile();
    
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
        
        console.log('Header: Chemin actuel:', currentPath);
        console.log('Header: Module détecté depuis URL:', detectedModuleId);
        console.log('Header: Liste des modules disponibles:', this.moduleList.map(m => ({ id: m.id, name: m.name })));
        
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
    console.log('Header: Module activeCampaign:', module.activeCampaign);
    
    // Mettre à jour le localStorage
    localStorage.setItem('current-module-id', module.id);
    
    // Configurer le menu dynamique pour ce module
    this.dynamicMenuService.setCurrentModuleMenu(module.id);
    
    // Notifier le service de changement de module (sans redirection)
    this.moduleChangeService.changeModule(module);
    
    // Logique de redirection selon activeCampaign
    if (module.activeCampaign && module.activeCampaign.id) {
      // Module avec activeCampaign - rediriger vers statistics
      console.log('Header: Module avec activeCampaign, redirection vers /statistics');
      localStorage.setItem('activeCampaignId', module.activeCampaign.id);
      this.router.navigate(['/statistics']);
    } else {
      // Module sans activeCampaign - rediriger vers la première route du module
      console.log('Header: Module sans activeCampaign, redirection vers la première route');
      localStorage.removeItem('activeCampaignId');
      const defaultPath = this.getDefaultPathForModule(module.id);
      console.log('Header: Navigation vers:', defaultPath);
      console.log('Header: URL actuelle avant navigation:', this.router.url);
      
      this.router.navigateByUrl(defaultPath).then(success => {
        console.log('Header: Navigation réussie:', success);
        console.log('Header: URL après navigation:', this.router.url);
      }).catch(error => {
        console.error('Header: Erreur de navigation:', error);
      });
    }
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
      // Modules Agent - Exercice en cours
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
      
      // Modules Agent - Historiques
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
      
      // Modules Agent - Suivi des réalisations
      case 'suivi-des-realisations':
        return '/monitoring-achievements/overview';
      case 'suivi-des-realisations-overview':
        return '/monitoring-achievements/overview';
      case 'suivi-des-realisations-q1':
        return '/monitoring-achievements/q1';
      case 'suivi-des-realisations-q2':
        return '/monitoring-achievements/q2';
      case 'suivi-des-realisations-q3':
        return '/monitoring-achievements/q3';
      case 'suivi-des-realisations-q4':
        return '/monitoring-achievements/q4';
      case 'suivi-des-realisations-annual':
        return '/monitoring-achievements/annual';
      
      // Modules Administration VCH - Référentiel Agents / Capital Humain
      case 'agents':
        return '/agent-repository/agents';
      case 'agents-entities':
        return '/agent-repository/agents-entities';
      
      // Modules Administration VCH - Reporting
      case 'reporting-campaign-execution':
        return '/reporting/campaign-execution';
      case 'reporting-objectives-declination':
        return '/reporting/objectives-declination';
      case 'reporting-contributive':
        return '/reporting/contributive';
      case 'reporting-execution':
        return '/reporting/execution';
      case 'reporting-reminders':
        return '/reporting/reminders';
      case 'extractions':
        return '/extractions';
      
      // Modules Administration VCH - Référentiel Campagne
      case 'exercises':
        return '/campaign/exercises';
      
      // Modules Administration VCH - Postes & Compétences
      case 'positions-create':
        return '/positions/create';
      case 'positions-skills-assignment':
        return '/positions/skills-assignment';
      case 'skills-create':
        return '/skills/create';
      case 'positions-entity-assignment':
        return '/positions/entity-assignment';
      
      // Modules Administration VCH - Entités Organisationnelles
      case 'entities-list':
        return '/entities/list';
      case 'entities-hierarchy':
        return '/entities/hierarchy';
      case 'entities-position-links':
        return '/entities/position-links';
      case 'entities-org-chart':
        return '/entities/org-chart';
      
      // Modules Administration VCH - Paramètres & Sécurité
      case 'security-users':
        return '/security/users';
      case 'profiles-authorizations':
        return '/security/profiles';
      case 'access-log':
        return '/security/access-log';
      
      default:
        return '/';
    }
  }

  /**
   * Configure l'écoute des changements de localStorage
   */
  private setupStorageListener(): void {
    // Écouter les changements cross-tab
    window.addEventListener('storage', (event) => {
      if (event.key === 'user') {
        console.log('Header: Changement de profil détecté (cross-tab)');
        this.refreshModulesForNewProfile();
      }
    });

    // Écouter les changements same-window en surchargeant localStorage.setItem
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = (key: string, value: string) => {
      originalSetItem.call(localStorage, key, value);
      if (key === 'user') {
        console.log('Header: Changement de profil détecté (same-window)');
        // Dispatch un événement personnalisé
        window.dispatchEvent(new CustomEvent('localStorageUserChanged'));
      }
    };

    // Écouter l'événement personnalisé
    window.addEventListener('localStorageUserChanged', () => {
      this.refreshModulesForNewProfile();
    });
  }

  /**
   * Rafraîchit les modules pour le nouveau profil
   */
  private async refreshModulesForNewProfile(): Promise<void> {
    await this.detectUserProfile();
    this.isLoadingModules = true;
    await this.loadModules();
  }


  private async detectUserProfile(): Promise<void> {
    try {
      const user = await this.storageService.getData('user');
      console.info('Header: User from IDB:', user);

      if (!user) {
        console.info('Header: Pas de données utilisateur.');
        return;
      }

      const toBool = (v: any) =>
        v === true || v === 1 || v === '1' || (typeof v === 'string' && v.toLowerCase() === 'true');

      const isAdmin =
        toBool(user?.isAdmin) ||
        toBool(user?.is_admin) ||
        (typeof user?.profile === 'string' && /admin/i.test(user.profile));

      console.info('Header: isAdmin =', isAdmin, ' (raw:', user?.isAdmin, ')');
      this.userProfile = isAdmin ? 'vch' : 'agent';
      console.log('Header: Profil détecté:', this.userProfile);
    } catch (error) {
      console.warn('Header: Erreur lors de la détection du profil utilisateur:', error);
    }
  }


  private detectModuleFromPath(path: string): string | null {
    console.log('Header: detectModuleFromPath appelé avec le chemin:', path);
    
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
      '/databook/my-courses': 'mes-formations',
      '/history/eia': 'mes-eia',
      '/history/api': 'mes-api',
      
      // Suivi des réalisations
      '/monitoring-achievements/overview': 'suivi-des-realisations',
      '/monitoring-achievements/q1': 'suivi-des-realisations',
      '/monitoring-achievements/q2': 'suivi-des-realisations',
      '/monitoring-achievements/q3': 'suivi-des-realisations',
      '/monitoring-achievements/q4': 'suivi-des-realisations',
      '/monitoring-achievements/annual': 'suivi-des-realisations',
      
      // Routes Administration VCH - Référentiel Agents / Capital Humain
      '/agent-repository/agents': 'agents',
      '/agent-repository/agents-entities': 'agents-entities',
      
      // Routes Administration VCH - Reporting
      '/reporting/campaign-execution': 'reporting-campaign-execution',
      '/reporting/objectives-declination': 'reporting-objectives-declination',
      '/reporting/contributive': 'reporting-contributive',
      '/reporting/execution': 'reporting-execution',
      '/reporting/reminders': 'reporting-reminders',
      '/extractions': 'extractions',
      
      // Routes Administration VCH - Référentiel Campagne
      '/campaign/exercises': 'exercises',
      
      // Routes Administration VCH - Postes & Compétences
      '/positions/create': 'positions-create',
      '/positions/skills-assignment': 'positions-skills-assignment',
      '/skills/create': 'skills-create',
      '/positions/entity-assignment': 'positions-entity-assignment',
      
      // Routes Administration VCH - Entités Organisationnelles
      '/entities/list': 'entities-list',
      '/entities/hierarchy': 'entities-hierarchy',
      '/entities/position-links': 'entities-position-links',
      '/entities/org-chart': 'entities-org-chart',
      
      // Routes Administration VCH - Paramètres & Sécurité
      '/security/users': 'security-users',
      '/security/profiles': 'profiles-authorizations',
      '/security/access-log': 'access-log'
    };

    // Chercher une correspondance exacte ou partielle
    for (const [routePath, moduleId] of Object.entries(pathToModuleMap)) {
      if (path === routePath || path.startsWith(routePath + '/')) {
        console.log('Header: Correspondance trouvée:', routePath, '->', moduleId);
        return moduleId;
      }
    }

    console.log('Header: Aucune correspondance trouvée pour le chemin:', path);
    return null;
  }

}
