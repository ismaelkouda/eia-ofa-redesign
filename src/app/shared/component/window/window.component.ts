import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, HostListener, Type, Injector } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MENUAGENT } from '@shared/services/menu-agent';

// Importation dynamique des composants (corrigé avec les bons exports)
import { AutoEvaluationEiaFinalComponent } from '@presenter/pages/admin/agent/final-campaign/eia/auto-evaluation/ui/auto-evaluation.component';
import { AutoEvaluationEiaComponent } from '@presenter/pages/admin/agent/halfway-campaign/eia/auto-evaluation/ui/auto-evaluation.component';
import { AutoEvaluationFinalApiComponent } from '@presenter/pages/admin/agent/final-campaign/api/auto-evaluation/ui/auto-evaluation.component';
import { AutoEvaluationComponent as AutoEvaluationApiHalfwayComponent } from '@presenter/pages/admin/agent/halfway-campaign/api/auto-evaluation/ui/auto-evaluation.component';
import { EmployeeMeComponent } from '@presenter/pages/admin/agent/api-variations/employees/ui/employee-me/employee-me.component';
import { EmployeeComponent } from '@presenter/pages/admin/agent/api-variations/employees/ui/employee.component';
import { EmployeeListComponent } from '@presenter/pages/admin/agent/api-variations/employees/ui/employee-list/employee-list.component';
import { MeFinalEiaComponent } from '@presenter/pages/admin/agent/final-campaign/eia/me/ui/me-final.component';
import { MeHalfwayEiaComponent } from '@presenter/pages/admin/agent/halfway-campaign/eia/me/ui/me-halfway.component';
import { EmployeeHalfwayEiaComponent } from '@presenter/pages/admin/agent/halfway-campaign/eia/employee/ui/employee-halfway.component';
import { EmployeeFinalEiaComponent } from '@presenter/pages/admin/agent/final-campaign/eia/employee/ui/employee-final.component';
import { EmployeeHalfwayComponent } from '@presenter/pages/admin/agent/halfway-campaign/api/employee/ui/employee-halfway.component';
import { EmployeeFinalApiComponent } from '@presenter/pages/admin/agent/final-campaign/api/employee/ui/employee-final.component';
import { EiaHistoryComponent } from '@presenter/pages/admin/dashboard/features/eia-history/eia-history.component';
import { ApiHistoryComponent } from '@presenter/pages/admin/dashboard/features/api-history/api-history.component';
import { ComponentWrapperComponent } from './component-wrapper.component';
import { MyInformationComponent } from '@pages/admin/databook/my-information/my-information.component';
import { MyCareerComponent } from '@pages/admin/databook/my-career/my-career.component';
import { MyCoursesComponent } from '@pages/admin/databook/my-courses/my-courses.component';
import { MyEiaComponent } from 'src/app/shared/component/my-eia/my-eia.component';

export interface WindowConfig {
  id: string;
  title: string;
  icon: string;
  moduleId: string;
  basePath: string;
  isActive: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

interface SubMenuItem {
  title: string;
  path: string;
  component: Type<any> | null;
  type?: string;
}

@Component({
  selector: 'app-window',
  standalone: true,
  imports: [CommonModule, ComponentWrapperComponent],
  template: `
    <div 
      class="window-container"
      [ngClass]="{
        'minimized': config.isMinimized,
        'maximized': config.isMaximized,
        'active': config.isActive
      }"
      [ngStyle]="{
        'z-index': 9999,
        'pointer-events': 'auto',
        'top': config.isMaximized ? '0px' : config.position.y + 'px',
        'left': config.isMaximized ? '0px' : config.position.x + 'px',
        'width': config.isMaximized ? '100vw' : config.size.width + 'px',
        'height': config.isMaximized ? '100vh' : config.size.height + 'px'
      }"
      (mousedown)="activateWindow()"
    >
      <!-- Window Header -->
      <div class="window-header" (mousedown)="startDrag($event)">
        <div class="window-title">
          <img [src]="config.icon" class="window-icon" [alt]="config.title">
          <span>{{ config.title }}</span>
        </div>
        <div class="window-controls" (mousedown)="$event.stopPropagation()">
          <button class="control-btn minimize" (click)="minimizeWindow()" title="Minimiser">
            <i class="fas fa-window-minimize"></i>
          </button>
          <button class="control-btn maximize" (click)="maximizeWindow()" title="Maximiser">
            <i class="fas" [ngClass]="config.isMaximized ? 'fa-window-restore' : 'fa-window-maximize'"></i>
          </button>
          <button class="control-btn close" (click)="closeWindow()" title="Fermer">
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- Window Layout with Dynamic Sidebar and Content -->
      <div class="window-layout">
        <div class="window-sidebar">
          <ul class="module-menu">
            <li *ngFor="let item of subMenus"
                [class.active]="selectedMenu?.path === item.path"
                (click)="selectMenu(item)">
              <i [class]="getIconForPath(item.path)"></i>
              <span class="menu-item-text">{{ item.title }}</span>
            </li>
          </ul>
        </div>
        <div class="window-content">
          <ng-container *ngIf="selectedMenu?.component as component">
            <app-component-wrapper 
              [component]="component"
              [injector]="createInjector(selectedMenu)">
            </app-component-wrapper>
          </ng-container>
          <div *ngIf="!selectedMenu?.component">
            <p>Sélectionnez une option dans le menu.</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .window-container {
      position: fixed;
      background: #fff;
      border-radius: 8px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: all 0.3s ease;
      border: 1px solid #e2e8f0;
      z-index: 9999 !important;
      pointer-events: auto !important;
    }
    .window-container.active {
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
      border-color: #3b82f6;
    }
    .window-container.minimized {
      height: 50px !important;
      overflow: hidden;
    }
    .window-container.maximized {
      border-radius: 0;
    }
    .window-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 16px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      cursor: move;
      user-select: none;
      min-height: 50px;
      pointer-events: auto !important;
    }
    .window-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #1e293b;
    }
    .window-icon {
      width: 20px;
      height: 20px;
    }
    .window-controls {
      display: flex;
      gap: 4px;
      pointer-events: auto !important;
    }
    .control-btn {
      width: 32px;
      height: 32px;
      border: none;
      background: transparent;
      border-radius: 4px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #64748b;
      transition: all 0.2s ease;
      pointer-events: auto !important;
    }
    .control-btn:hover {
      background: #e2e8f0;
      color: #1e293b;
    }
    .control-btn.close:hover {
      background: #ef4444;
      color: white;
    }
    .window-layout {
      display: flex;
      height: 100%;
    }
    .window-sidebar {
      width: 260px;
      background: #1a1a1a;
      border-right: 1px solid #333;
      overflow-y: auto;
      padding: 0;
      color: #e0e0e0;
      pointer-events: auto !important;
      transition: all 0.3s ease;
      border-radius: 0 12px 12px 0;
      box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
    }

    .module-menu {
      list-style: none;
      margin: 0;
      padding: 16px 0;
    }
    .module-menu li {
      padding: 16px 24px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 14px;
      font-weight: 500;
      border-left: 4px solid transparent;
      transition: all 0.3s ease;
      margin: 4px 12px;
      border-radius: 8px;
      position: relative;
    }
    .module-menu li i {
      width: 16px;
      font-size: 14px;
      text-align: center;
    }
    .module-menu li:hover {
      background: rgba(34, 197, 94, 0.1);
      border-left: 4px solid #22c55e;
      color: #22c55e;
      transform: translateX(4px);
    }
    .module-menu li.active {
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
      border-left: 4px solid #15803d;
      color: #fff;
      box-shadow: 0 4px 12px rgba(34, 197, 94, 0.3);
      transform: translateX(4px);
    }
    .menu-item-text {
      font-weight: 500;
      letter-spacing: 0.3px;
    }
    .window-content {
      flex: 1;
      overflow-y: auto;
      background: #fafafa;
      padding: 32px 40px;
      pointer-events: auto !important;
      border-radius: 0 0 12px 0;
    }
    @media (max-width: 768px) {
      .window-sidebar {
        width: 200px;
      }
      .module-menu li {
        padding: 12px 16px;
        font-size: 13px;
      }
      .window-content {
        padding: 20px 16px;
      }
    }
  `]
})
export class WindowComponent implements OnInit, OnDestroy {
  @Input() config!: WindowConfig;
  @Output() windowActivated = new EventEmitter<string>();
  @Output() windowClosed = new EventEmitter<string>();
  @Output() windowMinimized = new EventEmitter<string>();
  @Output() windowMaximized = new EventEmitter<string>();

  isDragging = false;
  dragOffset = { x: 0, y: 0 };

  subMenus: SubMenuItem[] = [];
  selectedMenu: SubMenuItem | null = null;

  constructor(private injector: Injector) {}

  // Mapping route -> composant (complet pour tous les modules)
  private routeComponentMap: { [route: string]: Type<any> | undefined } = {
    // API Déclinaison
    '/api-variations/sir-objectives': EmployeeMeComponent,
    '/api-variations/employee/me': EmployeeMeComponent,
    '/api-variations/employee/n1': EmployeeListComponent,
    '/api-variations/employee/n2': EmployeeListComponent,
    '/api-variations/employee/all-my-collaborators': EmployeeListComponent,
    
    // EIA Mi-Parcours
    '/halfway-campaign/eia/auto-evaluation': AutoEvaluationEiaComponent,
    '/halfway-campaign/eia/me': MeHalfwayEiaComponent,
    '/halfway-campaign/eia/me/view': MyEiaComponent, // Ajout de la route manquante
    '/halfway-campaign/eia/employee/n1': EmployeeHalfwayEiaComponent,
    '/halfway-campaign/eia/employee/n2': EmployeeHalfwayEiaComponent,
    '/halfway-campaign/eia/employee/all-my-collaborators': EmployeeHalfwayEiaComponent,
    
    // API Mi-Parcours
    '/halfway-campaign/api/auto-evaluation': AutoEvaluationApiHalfwayComponent,
    '/halfway-campaign/api/employee/me': EmployeeHalfwayComponent,
    '/halfway-campaign/api/employee/n1': EmployeeListComponent,
    '/halfway-campaign/api/employee/n2': EmployeeListComponent,
    '/halfway-campaign/api/employee/all-my-collaborators': EmployeeListComponent,
    
    // EIA Finale
    '/final-campaign/eia/auto-evaluation': AutoEvaluationEiaFinalComponent,
    '/final-campaign/eia/me': MeFinalEiaComponent,
    '/final-campaign/eia/me/view': MyEiaComponent, // Ajout de la route manquante
    '/final-campaign/eia/employee/n1': EmployeeFinalEiaComponent,
    '/final-campaign/eia/employee/n2': EmployeeFinalEiaComponent,
    '/final-campaign/eia/employee/all-my-collaborators': EmployeeFinalEiaComponent,
    
    // API Finale
    '/final-campaign/api/auto-evaluation': AutoEvaluationFinalApiComponent,
    '/final-campaign/api/employee/me': EmployeeFinalApiComponent,
    '/final-campaign/api/employee/n1': EmployeeListComponent,
    '/final-campaign/api/employee/n2': EmployeeListComponent,
    '/final-campaign/api/employee/all-my-collaborators': EmployeeListComponent,
    
    // Historiques
    '/databook/my-information': MyInformationComponent,
    '/databook/my-career': MyCareerComponent,
    '/databook/my-courses': MyCoursesComponent,
    '/history/eia': EiaHistoryComponent,
    '/history/api': ApiHistoryComponent,
  };

  ngOnInit(): void {
    this.generateSidebarAndColor();
  }
  ngOnDestroy(): void {}

  private getComponentForPath(path: string): Type<any> | null {
    const component = this.routeComponentMap[path];
    return component || null;
  }

  private getTypeFromPath(path: string): string {
    if (path.includes('/employee/n1')) return 'n1';
    if (path.includes('/employee/n2')) return 'n2';
    if (path.includes('/employee/all-my-collaborators')) return 'all-my-collaborators';
    if (path.includes('/employee/me')) return 'me';
    return '';
  }

  public  getIconForPath(path: string): string {
    const iconMap: { [key: string]: string } = {
      // API Déclinaison
      '/api-variations/sir-objectives': 'fas fa-bullseye',
      '/api-variations/employee/me': 'fas fa-user',
      '/api-variations/employee/n1': 'fas fa-users',
      '/api-variations/employee/n2': 'fas fa-users',
      '/api-variations/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // EIA Mi-Parcours
      '/halfway-campaign/eia/auto-evaluation': 'fas fa-clipboard-check',
      '/halfway-campaign/eia/me': 'fas fa-user',
      '/halfway-campaign/eia/me/view': 'fas fa-eye', // Ajout de l'icône pour MyEiaComponent
      '/halfway-campaign/eia/employee/n1': 'fas fa-users',
      '/halfway-campaign/eia/employee/n2': 'fas fa-users',
      '/halfway-campaign/eia/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // API Mi-Parcours
      '/halfway-campaign/api/auto-evaluation': 'fas fa-clipboard-check',
      '/halfway-campaign/api/employee/me': 'fas fa-user',
      '/halfway-campaign/api/employee/n1': 'fas fa-users',
      '/halfway-campaign/api/employee/n2': 'fas fa-users',
      '/halfway-campaign/api/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // EIA Finale
      '/final-campaign/eia/auto-evaluation': 'fas fa-clipboard-check',
      '/final-campaign/eia/me': 'fas fa-user',
      '/final-campaign/eia/me/view': 'fas fa-eye', // Ajout de l'icône pour MyEiaComponent
      '/final-campaign/eia/employee/n1': 'fas fa-users',
      '/final-campaign/eia/employee/n2': 'fas fa-users',
      '/final-campaign/eia/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // API Finale
      '/final-campaign/api/auto-evaluation': 'fas fa-clipboard-check',
      '/final-campaign/api/employee/me': 'fas fa-user',
      '/final-campaign/api/employee/n1': 'fas fa-users',
      '/final-campaign/api/employee/n2': 'fas fa-users',
      '/final-campaign/api/employee/all-my-collaborators': 'fas fa-network-wired',
      
      // Historiques
      '/databook/my-information': 'fas fa-info-circle',
      '/databook/my-career': 'fas fa-briefcase',
      '/databook/my-courses': 'fas fa-graduation-cap',
      '/history/eia': 'fas fa-history',
      '/history/api': 'fas fa-history',
      
      // Par défaut
      'default': 'fas fa-file'
    };
    
    return iconMap[path] || iconMap['default'];
  }

  private generateSidebarAndColor(): void {
    // Mapping des noms du dashboard vers MENUAGENT
    const titleMapping: { [key: string]: string } = {
      'API Déclinaison': 'Déclinaison API',
      'EIA Mi-Parcours': 'EIA Mi-Parcours',
      'EIA Annuelle': 'Evaluation EIA',
      'API Evaluation Mi-Parcours': 'API Mi-Parcours',
      'API Evaluation Annuelle': 'Evaluation API',
      'Mon DataBook': 'Mon Databook',
      'Mes EIA': 'Mes EIA',
      'Mes API': 'Mes API'
    };

    // Trouver le titre correspondant dans MENUAGENT
    const mappedTitle = titleMapping[this.config.title] || this.config.title;
    
    // Trouver le module dans MENUAGENT
    const module = MENUAGENT.find(m => m.title && m.title.toLowerCase() === mappedTitle.toLowerCase());
    
    if (module && Array.isArray(module.children)) {
      this.subMenus = module.children
        .filter(child => !!child.title && !!child.path)
        .map(child => {
          const path = child.path as string;
          return {
            title: child.title as string,
            path: path,
            component: this.getComponentForPath(path),
            type: this.getTypeFromPath(path)
          };
        });
      this.selectedMenu = this.subMenus[0] || null;
    } else {
      // Cas des liens simples (ex: Mes EIA, Mes API...)
      const link = MENUAGENT.find(m => m.path && this.config.basePath && m.path === this.config.basePath);
      if (link && link.title && link.path) {
        this.subMenus = [{ 
          title: link.title, 
          path: link.path, 
          component: this.getComponentForPath(link.path),
          type: this.getTypeFromPath(link.path)
        }];
        this.selectedMenu = this.subMenus[0];
      } else {
        this.subMenus = [];
        this.selectedMenu = null;
      }
    }
    
    // Maximiser la fenêtre par défaut
    this.config.isMaximized = true;
  }

  activateWindow(): void {
    this.windowActivated.emit(this.config.id);
  }
  closeWindow(): void {
    this.windowClosed.emit(this.config.id);
  }
  minimizeWindow(): void {
    this.windowMinimized.emit(this.config.id);
  }
  maximizeWindow(): void {
    this.windowMaximized.emit(this.config.id);
  }

  selectMenu(item: SubMenuItem): void {
    this.selectedMenu = item;
  }

  public createInjector(menuItem: SubMenuItem | null): Injector {
    if (!menuItem || !menuItem.type) {
      return this.injector;
    }

    // Créer un injector avec le type comme token
    return Injector.create({
      providers: [
        { provide: 'TYPE', useValue: menuItem.type },
        { provide: 'type', useValue: menuItem.type }
      ],
      parent: this.injector
    });
  }

  startDrag(event: MouseEvent): void {
    if ((event.target as HTMLElement).closest('.window-controls')) {
      return;
    }
    this.isDragging = true;
    this.dragOffset = {
      x: event.clientX - this.config.position.x,
      y: event.clientY - this.config.position.y
    };
    event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isDragging && !this.config.isMaximized) {
      this.config.position = {
        x: event.clientX - this.dragOffset.x,
        y: event.clientY - this.dragOffset.y
      };
    }
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.isDragging = false;
  }
} 