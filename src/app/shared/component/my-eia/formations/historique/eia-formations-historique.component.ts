import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-eia-formations-historique',
  template: `
    <div class="historique-formations-content">
      <div class="content-header">
        <h3>HISTORIQUE FORMATIONS</h3>
        <p>Consultation de l'historique des formations suivies par l'agent</p>
      </div>
      
      <div class="content-body">
        <div class="placeholder-content">
          <div class="placeholder-icon">
            <i class="pi pi-history"></i>
          </div>
          <h4>Historique des formations</h4>
          <p>Cette section permettra de consulter l'historique complet des formations suivies par l'agent, avec les détails, dates et certifications obtenues.</p>
          
          <div class="features-list">
            <div class="feature-item">
              <i class="pi pi-calendar"></i>
              <span>Historique chronologique</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-certificate"></i>
              <span>Certifications obtenues</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-chart-line"></i>
              <span>Évolution des compétences</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-file-pdf"></i>
              <span>Rapports de formation</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./eia-formations-historique.component.scss'],
  standalone: true
})
export class EiaFormationsHistoriqueComponent implements OnInit {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;

  constructor() {}

  ngOnInit() {
    // Initialisation future
  }
} 