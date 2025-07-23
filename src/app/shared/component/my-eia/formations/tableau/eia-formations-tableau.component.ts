import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'app-eia-formations-tableau',
  template: `
    <div class="tableau-formations-content">
      <div class="content-header">
        <h3>TABLEAU DE BORD DE LA MAÎTRISE</h3>
        <p>Vue d'ensemble de la maîtrise des compétences et des formations</p>
      </div>
      
      <div class="content-body">
        <div class="placeholder-content">
          <div class="placeholder-icon">
            <i class="pi pi-chart-bar"></i>
          </div>
          <h4>Tableau de bord interactif</h4>
          <p>Cette section fournira un tableau de bord complet avec des indicateurs de performance, des graphiques et des métriques de maîtrise des compétences.</p>
          
          <div class="features-list">
            <div class="feature-item">
              <i class="pi pi-chart-pie"></i>
              <span>Indicateurs de performance</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-chart-line"></i>
              <span>Évolution des compétences</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-target"></i>
              <span>Objectifs de formation</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-trending-up"></i>
              <span>Progression globale</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./eia-formations-tableau.component.scss'],
  standalone: true
})
export class EiaFormationsTableauComponent implements OnInit {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;

  constructor() {}

  ngOnInit() {
    // Initialisation future
  }
} 