import { Component, Input, OnInit, OnChanges, SimpleChanges, HostListener } from '@angular/core';
import { SafePipe } from '@shared/pipes/safe.pipe';

@Component({
  selector: 'app-eia-formations-tableau',
  template: `
    <div class="tableau-formations-content" [class.fullscreen-mode]="isFullscreen">
      <div class="content-header">
        <h3>TABLEAU DE BORD DE LA MAÎTRISE DU POSTE</h3>
        <div class="header-actions">
          <button 
            class="btn btn-primary" 
            (click)="toggleFullscreen()"
            [title]="isFullscreen ? 'Quitter le plein écran (Échap)' : 'Plein écran'">
            <i class="pi" [class.pi-window-minimize]="isFullscreen" [class.pi-window-maximize]="!isFullscreen"></i>
            {{ isFullscreen ? 'Quitter (Échap)' : 'Plein écran' }}
          </button>
        </div>
      </div>
      
      <div class="content-body">
        @if (isFullscreen) {
          <div class="fullscreen-hint">
            <i class="pi pi-info-circle"></i>
            Appuyez sur <strong>Échap</strong> ou cliquez sur "Quitter" pour sortir du mode plein écran
          </div>
        }
        <div class="iframe-container">
          <iframe 
            [src]="dashboardUrl | safe"
            frameborder="0"
            width="100%"
            height="100%">
          </iframe>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./eia-formations-tableau.component.scss'],
  standalone: true,
  imports: [SafePipe]
})
export class EiaFormationsTableauComponent implements OnInit, OnChanges {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  @Input() employeeId: string = '';
  @Input() dashboardGrafanaUrl: string = '';

  isFullscreen = false;
  dashboardUrl: string = '';

  constructor() {}

  ngOnInit() {
    this.buildDashboardUrl();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['dashboardGrafanaUrl'] || changes['employeeId']) {
      this.buildDashboardUrl();
    }
  }

  private buildDashboardUrl(): void {
    // Utiliser l'URL fournie par l'API si disponible
    if (this.dashboardGrafanaUrl) {
      this.dashboardUrl = this.dashboardGrafanaUrl;
    } else if (this.employeeId) {
      // Fallback vers l'URL construite manuellement
      this.dashboardUrl = `http://10.10.50.50:23000/d/bdvaa95hlqwhsf/tb-analyse-de-la-maitrise-poste-am?kiosk&orgId=1&var-matricule=${this.employeeId}`;
    } else {
      console.warn('EmployeeId not provided for dashboard URL');
      this.dashboardUrl = 'http://10.10.50.50:23000/d/bdvaa95hlqwhsf/tb-analyse-de-la-maitrise-poste-am?kiosk&orgId=1';
    }
  }

  toggleFullscreen(): void {
    this.isFullscreen = !this.isFullscreen;
    
    if (this.isFullscreen) {
      // Entrer en mode plein écran
      document.body.style.overflow = 'hidden';
    } else {
      // Quitter le mode plein écran
      document.body.style.overflow = '';
    }
  }

  // Méthode pour quitter le mode plein écran avec la touche Escape
  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isFullscreen) {
      this.toggleFullscreen();
    }
  }
} 