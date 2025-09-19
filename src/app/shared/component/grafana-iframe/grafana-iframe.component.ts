import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { StorageService } from '@core/services/storage.service';

@Component({
  selector: 'app-grafana-iframe',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './grafana-iframe.component.html',
  styleUrls: ['./grafana-iframe.component.scss']
})
export class GrafanaIframeComponent implements OnInit, OnDestroy {
  @Input() grafanaLinkKey: string = '';
  @Input() title: string = '';
  @Input() headerColor: string = '#007bff';

  grafanaUrl: string = '';
  safeGrafanaUrl: SafeResourceUrl | null = null;
  isFullscreen: boolean = false;
  isLoading: boolean = true;
  error: string = '';

  constructor(
    private storageService: StorageService,
    private sanitizer: DomSanitizer
  ) {}

  async ngOnInit() {
    await this.loadGrafanaUrl();
    this.setupKeyboardListeners();
  }

  private keydownListener = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.isFullscreen) {
      this.toggleFullscreen();
    }
  };

  private setupKeyboardListeners() {
    document.addEventListener('keydown', this.keydownListener);
  }

  private async loadGrafanaUrl() {
    try {
      this.isLoading = true;
      
      // Si grafanaLinkKey est une URL directe (commence par http), l'utiliser directement
      if (this.grafanaLinkKey && this.grafanaLinkKey.startsWith('http')) {
        this.grafanaUrl = this.grafanaLinkKey;
        this.safeGrafanaUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.grafanaUrl);
        console.log('Grafana URL directe chargée:', this.grafanaUrl);
      } else {
        // Sinon, chercher dans les données utilisateur (comportement original)
        const user = await this.storageService.getData('user');
        
        if (user && user.grafanaLinks && user.grafanaLinks[this.grafanaLinkKey]) {
          this.grafanaUrl = user.grafanaLinks[this.grafanaLinkKey];
          this.safeGrafanaUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.grafanaUrl);
          console.log('Grafana URL chargée depuis les données utilisateur:', this.grafanaUrl);
        } else {
          this.error = `Lien Grafana non disponible pour ${this.title}`;
          console.warn('Grafana URL not found in user data:', user);
        }
      }
    } catch (error) {
      console.error('Error loading Grafana URL:', error);
      this.error = 'Erreur lors du chargement du lien Grafana';
    } finally {
      this.isLoading = false;
    }
  }

  toggleFullscreen() {
    this.isFullscreen = !this.isFullscreen;
    
    if (this.isFullscreen) {
      // Empêcher le scroll du body en mode plein écran
      document.body.style.overflow = 'hidden';
    } else {
      // Restaurer le scroll du body
      document.body.style.overflow = 'auto';
    }
  }

  onIframeLoad() {
    console.log('Grafana iframe loaded successfully');
  }

  onIframeError() {
    console.error('Error loading Grafana iframe');
    this.error = 'Erreur lors du chargement de la page Grafana';
  }

  ngOnDestroy() {
    // Restaurer le scroll du body si le composant est détruit en mode plein écran
    if (this.isFullscreen) {
      document.body.style.overflow = 'auto';
    }
    // Nettoyer les listeners
    document.removeEventListener('keydown', this.keydownListener);
  }
}
