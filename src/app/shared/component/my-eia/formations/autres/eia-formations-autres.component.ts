import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-eia-formations-autres',
  template: `
    <div class="autres-formations-content">
      <div class="content-header">
        <h3>DEMANDE AUTRES FORMATIONS</h3>
        <p>Gestion des demandes de formations autres que les compétences à combler</p>
      </div>
      
      <div class="content-body">
        <div class="placeholder-content">
          <div class="placeholder-icon">
            <i class="pi pi-plus-circle"></i>
          </div>
          <h4>Fonctionnalité en cours de développement</h4>
          <p>Cette section permettra de gérer les demandes de formations spécifiques qui ne sont pas liées aux compétences à combler.</p>
          
          <div class="features-list">
            <div class="feature-item">
              <i class="pi pi-check"></i>
              <span>Demandes de formations spécialisées</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-check"></i>
              <span>Formations certifiantes</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-check"></i>
              <span>Formations continues</span>
            </div>
            <div class="feature-item">
              <i class="pi pi-check"></i>
              <span>Formations sur mesure</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./eia-formations-autres.component.scss'],
  standalone: true
})
export class EiaFormationsAutresComponent implements OnInit {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;

  constructor() {}

  ngOnInit() {
    // Initialisation future
  }
} 