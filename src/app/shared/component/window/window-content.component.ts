import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface WindowContent {
  type: 'api-declinaison' | 'eia-mi-parcours' | 'eia-annuelle' | 'api-eval-mi-parcours' | 'api-eval-annuelle' | 'mon-databook' | 'mes-eia' | 'mes-api';
  subType?: string;
}

@Component({
  selector: 'app-window-content',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="window-content-container">
      <!-- API Déclinaison -->
      <div *ngIf="currentContent.type === 'api-declinaison'">
        <div class="content-header">
          <h2>Déclinaison API</h2>
          <p>Gérez les déclinaisons API pour l'exercice en cours</p>
        </div>
        <div class="content-body">
          <div class="menu-section" *ngIf="!currentContent.subType">
            <h3>Sélectionnez une option :</h3>
            <div class="menu-grid">
              <div class="menu-item" (click)="selectSubType('sir-objectives')">
                <i class="fas fa-bullseye"></i>
                <span>Objectifs SIR 2025</span>
              </div>
              <div class="menu-item" (click)="selectSubType('me')">
                <i class="fas fa-user"></i>
                <span>Moi</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n1')">
                <i class="fas fa-users"></i>
                <span>Mes N-1</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n2')">
                <i class="fas fa-users"></i>
                <span>Mes N-2</span>
              </div>
              <div class="menu-item" (click)="selectSubType('all-collaborators')">
                <i class="fas fa-network-wired"></i>
                <span>Tous mes collaborateurs</span>
              </div>
            </div>
          </div>
          <div class="content-section" *ngIf="currentContent.subType">
            <h3>{{ getSubTypeTitle() }}</h3>
            <div class="content-placeholder">
              <p>Contenu pour : {{ getSubTypeTitle() }}</p>
              <button class="btn btn-secondary" (click)="backToMenu()">Retour au menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- EIA Mi-Parcours -->
      <div *ngIf="currentContent.type === 'eia-mi-parcours'">
        <div class="content-header">
          <h2>EIA Mi-Parcours</h2>
          <p>Entretiens individuels annuels mi-parcours</p>
        </div>
        <div class="content-body">
          <div class="menu-section" *ngIf="!currentContent.subType">
            <h3>Sélectionnez une option :</h3>
            <div class="menu-grid">
              <div class="menu-item" (click)="selectSubType('auto-evaluation')">
                <i class="fas fa-clipboard-check"></i>
                <span>Auto-Evaluation</span>
              </div>
              <div class="menu-item" (click)="selectSubType('me')">
                <i class="fas fa-user"></i>
                <span>Moi</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n1')">
                <i class="fas fa-users"></i>
                <span>Mes N-1</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n2')">
                <i class="fas fa-users"></i>
                <span>Mes N-2</span>
              </div>
              <div class="menu-item" (click)="selectSubType('all-collaborators')">
                <i class="fas fa-network-wired"></i>
                <span>Tous mes collaborateurs</span>
              </div>
            </div>
          </div>
          <div class="content-section" *ngIf="currentContent.subType">
            <h3>{{ getSubTypeTitle() }}</h3>
            <div class="content-placeholder">
              <p>Contenu pour : {{ getSubTypeTitle() }}</p>
              <button class="btn btn-secondary" (click)="backToMenu()">Retour au menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- EIA Annuelle -->
      <div *ngIf="currentContent.type === 'eia-annuelle'">
        <div class="content-header">
          <h2>Evaluation EIA</h2>
          <p>Entretiens individuels annuels</p>
        </div>
        <div class="content-body">
          <div class="menu-section" *ngIf="!currentContent.subType">
            <h3>Sélectionnez une option :</h3>
            <div class="menu-grid">
              <div class="menu-item" (click)="selectSubType('auto-evaluation')">
                <i class="fas fa-clipboard-check"></i>
                <span>Auto-Evaluation</span>
              </div>
              <div class="menu-item" (click)="selectSubType('me')">
                <i class="fas fa-user"></i>
                <span>Moi</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n1')">
                <i class="fas fa-users"></i>
                <span>Mes N-1</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n2')">
                <i class="fas fa-users"></i>
                <span>Mes N-2</span>
              </div>
              <div class="menu-item" (click)="selectSubType('all-collaborators')">
                <i class="fas fa-network-wired"></i>
                <span>Tous mes collaborateurs</span>
              </div>
            </div>
          </div>
          <div class="content-section" *ngIf="currentContent.subType">
            <h3>{{ getSubTypeTitle() }}</h3>
            <div class="content-placeholder">
              <p>Contenu pour : {{ getSubTypeTitle() }}</p>
              <button class="btn btn-secondary" (click)="backToMenu()">Retour au menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- API Evaluation Mi-Parcours -->
      <div *ngIf="currentContent.type === 'api-eval-mi-parcours'">
        <div class="content-header">
          <h2>API Evaluation Mi-Parcours</h2>
          <p>Évaluations API mi-parcours</p>
        </div>
        <div class="content-body">
          <div class="menu-section" *ngIf="!currentContent.subType">
            <h3>Sélectionnez une option :</h3>
            <div class="menu-grid">
              <div class="menu-item" (click)="selectSubType('auto-evaluation')">
                <i class="fas fa-clipboard-check"></i>
                <span>Auto-Evaluation</span>
              </div>
              <div class="menu-item" (click)="selectSubType('me')">
                <i class="fas fa-user"></i>
                <span>Moi</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n1')">
                <i class="fas fa-users"></i>
                <span>Mes N-1</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n2')">
                <i class="fas fa-users"></i>
                <span>Mes N-2</span>
              </div>
              <div class="menu-item" (click)="selectSubType('all-collaborators')">
                <i class="fas fa-network-wired"></i>
                <span>Tous mes collaborateurs</span>
              </div>
            </div>
          </div>
          <div class="content-section" *ngIf="currentContent.subType">
            <h3>{{ getSubTypeTitle() }}</h3>
            <div class="content-placeholder">
              <p>Contenu pour : {{ getSubTypeTitle() }}</p>
              <button class="btn btn-secondary" (click)="backToMenu()">Retour au menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- API Evaluation Annuelle -->
      <div *ngIf="currentContent.type === 'api-eval-annuelle'">
        <div class="content-header">
          <h2>API Evaluation Annuelle</h2>
          <p>Évaluations API annuelles</p>
        </div>
        <div class="content-body">
          <div class="menu-section" *ngIf="!currentContent.subType">
            <h3>Sélectionnez une option :</h3>
            <div class="menu-grid">
              <div class="menu-item" (click)="selectSubType('auto-evaluation')">
                <i class="fas fa-clipboard-check"></i>
                <span>Auto-Evaluation</span>
              </div>
              <div class="menu-item" (click)="selectSubType('me')">
                <i class="fas fa-user"></i>
                <span>Moi</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n1')">
                <i class="fas fa-users"></i>
                <span>Mes N-1</span>
              </div>
              <div class="menu-item" (click)="selectSubType('n2')">
                <i class="fas fa-users"></i>
                <span>Mes N-2</span>
              </div>
              <div class="menu-item" (click)="selectSubType('all-collaborators')">
                <i class="fas fa-network-wired"></i>
                <span>Tous mes collaborateurs</span>
              </div>
            </div>
          </div>
          <div class="content-section" *ngIf="currentContent.subType">
            <h3>{{ getSubTypeTitle() }}</h3>
            <div class="content-placeholder">
              <p>Contenu pour : {{ getSubTypeTitle() }}</p>
              <button class="btn btn-secondary" (click)="backToMenu()">Retour au menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Mon DataBook -->
      <div *ngIf="currentContent.type === 'mon-databook'">
        <div class="content-header">
          <h2>Mon DataBook</h2>
          <p>Consultez vos données personnelles et professionnelles</p>
        </div>
        <div class="content-body">
          <div class="menu-section" *ngIf="!currentContent.subType">
            <h3>Sélectionnez une option :</h3>
            <div class="menu-grid">
              <div class="menu-item" (click)="selectSubType('my-information')">
                <i class="fas fa-info-circle"></i>
                <span>Mes informations</span>
              </div>
              <div class="menu-item" (click)="selectSubType('my-career')">
                <i class="fas fa-briefcase"></i>
                <span>Mon parcours</span>
              </div>
              <div class="menu-item" (click)="selectSubType('my-courses')">
                <i class="fas fa-graduation-cap"></i>
                <span>Mes formations</span>
              </div>
            </div>
          </div>
          <div class="content-section" *ngIf="currentContent.subType">
            <h3>{{ getSubTypeTitle() }}</h3>
            <div class="content-placeholder">
              <p>Contenu pour : {{ getSubTypeTitle() }}</p>
              <button class="btn btn-secondary" (click)="backToMenu()">Retour au menu</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Mes EIA -->
      <div *ngIf="currentContent.type === 'mes-eia'">
        <div class="content-header">
          <h2>Mes EIA</h2>
          <p>Historique de vos entretiens individuels annuels</p>
        </div>
        <div class="content-body">
          <div class="content-placeholder">
            <p>Historique des EIA</p>
            <div class="history-list">
              <div class="history-item">
                <span class="date">2024</span>
                <span class="status completed">Terminé</span>
              </div>
              <div class="history-item">
                <span class="date">2023</span>
                <span class="status completed">Terminé</span>
              </div>
              <div class="history-item">
                <span class="date">2022</span>
                <span class="status completed">Terminé</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Mes API -->
      <div *ngIf="currentContent.type === 'mes-api'">
        <div class="content-header">
          <h2>Mes API</h2>
          <p>Historique de vos appréciations intermédiaires</p>
        </div>
        <div class="content-body">
          <div class="content-placeholder">
            <p>Historique des API</p>
            <div class="history-list">
              <div class="history-item">
                <span class="date">2024 - Mi-parcours</span>
                <span class="status completed">Terminé</span>
              </div>
              <div class="history-item">
                <span class="date">2024 - Final</span>
                <span class="status completed">Terminé</span>
              </div>
              <div class="history-item">
                <span class="date">2023 - Mi-parcours</span>
                <span class="status completed">Terminé</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .window-content-container {
      height: 100%;
      width: 100%;
      overflow: auto;
      padding: 20px;
      background: #f8fff8;
    }

    .content-header {
      margin-bottom: 30px;
      padding-bottom: 15px;
      border-bottom: 2px solid #e2e8f0;
    }

    .content-header h2 {
      color: #1e293b;
      margin: 0 0 10px 0;
      font-size: 24px;
      font-weight: 600;
    }

    .content-header p {
      color: #64748b;
      margin: 0;
      font-size: 16px;
    }

    .menu-section {
      margin-bottom: 30px;
    }

    .menu-section h3 {
      color: #1e293b;
      margin-bottom: 20px;
      font-size: 18px;
      font-weight: 500;
    }

    .menu-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
    }

    .menu-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      text-align: center;
    }

    .menu-item:hover {
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
      transform: translateY(-2px);
    }

    .menu-item i {
      font-size: 24px;
      color: #3b82f6;
      margin-bottom: 10px;
    }

    .menu-item span {
      color: #1e293b;
      font-weight: 500;
    }

    .content-section {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 20px;
    }

    .content-section h3 {
      color: #1e293b;
      margin-bottom: 20px;
      font-size: 18px;
      font-weight: 500;
    }

    .content-placeholder {
      text-align: center;
      padding: 40px 20px;
    }

    .content-placeholder p {
      color: #64748b;
      font-size: 16px;
      margin-bottom: 20px;
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .btn-secondary {
      background: #64748b;
      color: white;
    }

    .btn-secondary:hover {
      background: #475569;
    }

    .history-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .history-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
    }

    .history-item .date {
      font-weight: 500;
      color: #1e293b;
    }

    .history-item .status {
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }

    .status.completed {
      background: #dcfce7;
      color: #166534;
    }
  `]
})
export class WindowContentComponent implements OnInit {
  @Input() moduleId!: string;
  @Input() basePath!: string;
  @Output() contentChange = new EventEmitter<WindowContent>();

  currentContent: WindowContent = { type: 'api-declinaison' };

  ngOnInit(): void {
    // Initialiser le contenu selon le module
    this.currentContent.type = this.moduleId as any;
    this.contentChange.emit(this.currentContent);
  }



  selectSubType(subType: string): void {
    this.currentContent.subType = subType;
    this.contentChange.emit(this.currentContent);
  }

  backToMenu(): void {
    this.currentContent.subType = undefined;
    this.contentChange.emit(this.currentContent);
  }

  getSubTypeTitle(): string {
    if (!this.currentContent.subType) return '';

    const titles: { [key: string]: string } = {
      'sir-objectives': 'Objectifs SIR 2025',
      'me': 'Moi',
      'n1': 'Mes N-1',
      'n2': 'Mes N-2',
      'all-collaborators': 'Tous mes collaborateurs',
      'auto-evaluation': 'Auto-Evaluation',
      'my-information': 'Mes informations',
      'my-career': 'Mon parcours',
      'my-courses': 'Mes formations'
    };

    return titles[this.currentContent.subType] || this.currentContent.subType;
  }
} 