import { CommonModule, NgFor } from '@angular/common';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-databook',
  imports: [CommonModule, NgFor],
  standalone: true,
  template: `
    <div class="databook-container">
      <div class="databook-header">
        <div class="logo-container">
          <div class="logo">SiR</div>
        </div>
        <div class="title-container">
          <h1 class="main-title">DATABOOK DU PERSONNEL</h1>
        </div>
        <div class="year-container">
          <div class="year">2025</div>
        </div>
      </div>
      
      <div class="color-divider"></div>
      
      <!-- Info Blocks Section -->
      <div class="info-blocks">
        <div class="info-row">
          <div class="info-block">
            <div class="info-label">DIRECTION :</div>
            <div class="info-value">{{ employeeData.direction }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">STRUCTURE 1 :</div>
            <div class="info-value">{{ employeeData.structure1 }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">STRUCTURE 2 :</div>
            <div class="info-value">{{ employeeData.structure2 }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">STRUCTURE 3 :</div>
            <div class="info-value">{{ employeeData.structure3 }}</div>
          </div>
        </div>
        
        <div class="info-row">
          <div class="info-block">
            <div class="info-label">NOM ET PRENOMS :</div>
            <div class="info-value">{{ employeeData.fullName }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">DATE DE NAISSANCE :</div>
            <div class="info-value">{{ employeeData.birthDate }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">DATE D'EMBAUCHE :</div>
            <div class="info-value">{{ employeeData.hireDate }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">Mle :</div>
            <div class="info-value">{{ employeeData.employeeId }}</div>
          </div>
        </div>
        
        <div class="info-row">
          <div class="info-block">
            <div class="info-label">FONCTION ACTUELLE :</div>
            <div class="info-value">{{ employeeData.currentPosition }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">CATEGORIE ACTUELLE :</div>
            <div class="info-value">{{ employeeData.currentCategory }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">AGE :</div>
            <div class="info-value">{{ employeeData.age }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">ANCIENNETE :</div>
            <div class="info-value">{{ employeeData.seniority }}</div>
          </div>
        </div>
        
        <div class="info-row">
          <div class="info-block">
            <div class="info-label">DEPUIS LE :</div>
            <div class="info-value">{{ employeeData.positionSince }}</div>
          </div>
          <div class="info-block">
            <div class="info-label">DEPUIS LE :</div>
            <div class="info-value">{{ employeeData.categorySince }}</div>
          </div>
          <div class="info-block"></div>
          <div class="info-block"></div>
        </div>
      </div>
      
      <div class="color-divider"></div>
      
      <!-- Tabs for History -->
      <div class="history-tabs">
        <div class="tab" [class.active]="currentTab === 'historique-ofa'" (click)="currentTab = 'historique-ofa'">
          <span>HISTORIQUE OFA</span>
        </div>
        <div class="tab" [class.active]="currentTab === 'historique-hors-ofa'" (click)="currentTab = 'historique-hors-ofa'">
          <span>HISTORIQUE HORS OFA</span>
        </div>
      </div>
      <br>
      
      <!-- History Table -->
      <div class="history-table-container">
        <table class="history-table" *ngIf="currentTab === 'historique-ofa'">
          <thead>
            <tr>
              <th>#</th>
              <th>DATE EFFET PROM</th>
              <th>PROMOTION</th>
              <th>DATE EFFET AUG</th>
              <th>MONTANT AUGMENT.</th>
              <th>TRAITEMENT MENSUEL</th>
              <th>TRAITEMENT REEL</th>
              <th>DATE EFFET GRATIF</th>
              <th>TAUX GRATIF.</th>
              <th>APPRECIAT° EIA</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngIf="historyRecordsOFA.length === 0">
              <td colspan="10" class="no-records">Aucun historique trouvé</td>
            </tr>
            <tr *ngFor="let record of historyRecordsOFA; let i = index">
              <td>{{ i + 1 }}</td>
              <td>{{ record.promotionDate }}</td>
              <td>{{ record.promotion }}</td>
              <td>{{ record.increaseDate }}</td>
              <td>{{ record.increaseAmount }}</td>
              <td>{{ record.monthlySalary }}</td>
              <td>{{ record.actualSalary }}</td>
              <td>{{ record.bonusDate }}</td>
              <td>{{ record.bonusRate }}</td>
              <td [ngClass]="getAppreciationClass(record.eiaAppreciation)">{{ record.eiaAppreciation }}</td>
            </tr>
          </tbody>
        </table>

        <table class="history-table" *ngIf="currentTab === 'historique-hors-ofa'">
          <thead>
            <tr>
              <th>#</th>
              <th>DATE EFFET PROM</th>
              <th>PROMOTION</th>
              <th>DATE EFFET AUG</th>
              <th>MONTANT AUGMENT.</th>
              <th>TRAITEMENT MENSUEL</th>
              <th>TRAITEMENT REEL</th>
              <th>DATE EFFET GRATIF</th>
              <th>TAUX GRATIF.</th>
              <th>APPRECIAT° EIA</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngIf="historyRecordsHorsOFA.length === 0">
              <td colspan="10" class="no-records">Aucun historique trouvé</td>
            </tr>
            <tr *ngFor="let record of historyRecordsHorsOFA; let i = index">
              <td>{{ i + 1 }}</td>
              <td>{{ record.promotionDate }}</td>
              <td>{{ record.promotion }}</td>
              <td>{{ record.increaseDate }}</td>
              <td>{{ record.increaseAmount }}</td>
              <td>{{ record.monthlySalary }}</td>
              <td>{{ record.actualSalary }}</td>
              <td>{{ record.bonusDate }}</td>
              <td>{{ record.bonusRate }}</td>
              <td [ngClass]="getAppreciationClass(record.eiaAppreciation)">{{ record.eiaAppreciation }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .databook-container {
      height: 100%;
      display: flex;
      flex-direction: column;
      background-color: #f9f9f9;
      font-family: Arial, sans-serif;
      padding: 20px;
      overflow: auto;
    }
    
    .databook-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    
    .logo-container {
      width: 100px;
    }
    
    .logo {
      color: #00a651;
      font-weight: bold;
      font-size: 32px;
      font-style: italic;
    }
    
    .title-container {
      text-align: center;
    }
    
    .main-title {
      font-size: 24px;
      margin: 0;
      padding: 10px 20px;
      border: 2px solid #333;
      display: inline-block;
      letter-spacing: 1px;
    }
    
    .year-container {
      width: 100px;
      text-align: right;
    }
    
    .year {
      font-size: 24px;
      font-weight: bold;
    }
    
    .color-divider {
      height: 5px;
      background-color: #00a651;
      margin: 15px 0;
      border-radius: 2px;
    }
    
    .info-blocks {
      display: flex;
      flex-direction: column;
      gap: 15px;
      margin-bottom: 20px;
    }
    
    .info-row {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 15px;
    }
    
    .info-block {
      background-color: #e9ecef;
      border-radius: 5px;
      padding: 10px;
    }
    
    .info-label {
      font-size: 13px;
      font-weight: 900;
      color: #555;
      margin-bottom: 5px;
    }
    
    .info-value {
      font-size: 14px;
      font-weight: 500;
      color: #333;
    }
    
    /* Tabs d'historique améliorés */
    .history-tabs {
      display: flex;
      gap: 2px;
      margin-bottom: 0;
      border-bottom: 3px solid #f08c2e;
    }
    
    .history-tabs .tab {
      padding: 12px 24px;
      background-color: #f0ad4e;
      color: white;
      font-weight: bold;
      cursor: pointer;
      position: relative;
      transition: all 0.3s ease;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
      font-size: 15px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 -2px 3px rgba(0,0,0,0.1);
    }
    
    .history-tabs .tab span {
      position: relative;
      z-index: 2;
    }
    
    .history-tabs .tab::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 0;
      background-color: #f08c2e;
      transition: height 0.3s ease;
      z-index: 1;
    }
    
    .history-tabs .tab:hover {
      background-color: #f0994e;
    }
    
    .history-tabs .tab.active {
      background-color: #f08c2e;
      padding-bottom: 15px;
      margin-bottom: -3px;
    }
    
    .history-tabs .tab.active::after {
      height: 100%;
    }
    
    /* Table d'historique améliorée */
    .history-table-container {
      width: 100%;
      overflow-x: auto;
      margin-bottom: 20px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }
    
    .history-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      margin-top: 0;
      font-size: 14px;
    }
    
    .history-table th, .history-table td {
      padding: 12px 15px;
      border: 1px solid #e0e0e0;
    }
    
    .history-table th {
      background-color: #f5f5f5;
      font-weight: 600;
      color: #333;
      text-transform: uppercase;
      font-size: 13px;
      white-space: nowrap;
      position: sticky;
      top: 0;
      box-shadow: 0 1px 0 rgba(0,0,0,0.1);
    }
    
    .history-table tbody tr {
      transition: background-color 0.2s;
    }
    
    .history-table tbody tr:hover {
      background-color: #f0f7ff;
    }
    
    .history-table tbody tr:nth-child(even) {
      background-color: #f8f8f8;
    }
    
    .history-table tbody tr:nth-child(even):hover {
      background-color: #eff5ff;
    }
    
    .no-records {
      text-align: center;
      padding: 30px !important;
      color: #777;
      font-style: italic;
      background-color: #f9f9f9 !important;
    }
    
    /* Classes pour les appréciations EIA */
    .excellent {
      color: #00a651;
      font-weight: bold;
    }
    
    .tres-bon {
      color: #3498db;
      font-weight: bold;
    }
    
    .bon {
      color: #f39c12;
      font-weight: bold;
    }
    
    .moyen {
      color: #e67e22;
    }
    
    .insuffisant {
      color: #e74c3c;
    }

    .data-section {
      margin-bottom: 25px;
      
      h4 {
        margin: 0 0 15px 0;
        padding-bottom: 8px;
        border-bottom: 1px solid #eee;
        color: #444;
        font-size: 16px;
      }
    }
    
    .data-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 15px;
    }
    
    .data-row {
      display: flex;
      
      .data-label {
        width: 40%;
        color: #666;
        font-weight: 500;
        font-size: 14px;
      }
      
      .data-value {
        width: 60%;
        font-size: 14px;
      }
    }


    /* Responsive adjustments */
    @media (max-width: 992px) {
      .info-row {
        grid-template-columns: repeat(2, 1fr);
      }
    }
    
    @media (max-width: 576px) {
      .info-row {
        grid-template-columns: 1fr;
      }
      
      .databook-header {
        flex-direction: column;
        gap: 10px;
      }
      
      .logo-container, .year-container {
        width: auto;
        text-align: center;
      }
    }
  `]
})
export class DatabookComponent implements OnInit {
  currentTab: string = 'historique-ofa';
  additionalTab: string = 'personnel';
  showAdditionalInfo: boolean = false;
  
  // Données de l'employé correspondant à l'image
  employeeData = {
    direction: 'DG',
    structure1: 'DG',
    structure2: 'DG',
    structure3: 'DG',
    fullName: 'SORO TIOTIOMO',
    birthDate: '1964-03-04',
    hireDate: '1990-01-01',
    employeeId: '1561',
    currentPosition: 'DIRECTEUR GENERAL',
    currentCategory: 'N/A',
    age: '61 ans',
    seniority: '35 ans, 2 mois',
    positionSince: '3 ans, 7 mois',
    categorySince: '3 ans, 7 mois'
  };
  
  // Historique OFA
  historyRecordsOFA = [
    {
      promotionDate: '2020-01-01',
      promotion: 'Directeur Général',
      increaseDate: '2020-01-01',
      increaseAmount: '1 500 000 XOF',
      monthlySalary: '8 500 000 XOF',
      actualSalary: '8 500 000 XOF',
      bonusDate: '2020-12-25',
      bonusRate: '15%',
      eiaAppreciation: 'Excellent'
    },
    {
      promotionDate: '2022-01-01',
      promotion: 'Directeur Général',
      increaseDate: '2022-01-01',
      increaseAmount: '500 000 XOF',
      monthlySalary: '9 000 000 XOF',
      actualSalary: '9 000 000 XOF',
      bonusDate: '2022-12-25',
      bonusRate: '15%',
      eiaAppreciation: 'Très bon'
    },
    {
      promotionDate: '2024-01-01',
      promotion: 'Directeur Général',
      increaseDate: '2024-01-01',
      increaseAmount: '750 000 XOF',
      monthlySalary: '9 750 000 XOF',
      actualSalary: '9 750 000 XOF',
      bonusDate: '2024-12-25',
      bonusRate: '20%',
      eiaAppreciation: 'Excellent'
    }
  ];
  
  // Historique Hors OFA
  historyRecordsHorsOFA = [
    {
      promotionDate: '2015-06-01',
      promotion: 'Directeur Commercial',
      increaseDate: '2015-06-01',
      increaseAmount: '800 000 XOF',
      monthlySalary: '5 800 000 XOF',
      actualSalary: '5 800 000 XOF',
      bonusDate: '2015-12-25',
      bonusRate: '10%',
      eiaAppreciation: 'Très bon'
    },
    {
      promotionDate: '2017-03-15',
      promotion: 'Directeur des Opérations',
      increaseDate: '2017-03-15',
      increaseAmount: '700 000 XOF',
      monthlySalary: '6 500 000 XOF',
      actualSalary: '6 500 000 XOF',
      bonusDate: '2017-12-25',
      bonusRate: '12%',
      eiaAppreciation: 'Excellent'
    },
    {
      promotionDate: '2019-01-01',
      promotion: 'Directeur Général Adjoint',
      increaseDate: '2019-01-01',
      increaseAmount: '500 000 XOF',
      monthlySalary: '7 000 000 XOF',
      actualSalary: '7 000 000 XOF',
      bonusDate: '2019-12-25',
      bonusRate: '12%',
      eiaAppreciation: 'Excellent'
    }
  ];
  
  // Données personnelles complémentaires
  personalData = {
    firstName: 'TIOTIOMO',
    lastName: 'SORO',
    birthDate: '04/03/1964',
    ssn: '1 64 03 04 123 456',
    address: '23 Rue des Trois Frontières, Abidjan',
    email: 'soro.tiotiomo@example.com',
    phone: '+225 07 12 34 56 78',
    maritalStatus: 'Marié(e)',
    children: '3'
  };
  
  // Données professionnelles
  professionalData = {
    title: 'Directeur Général',
    department: 'Direction Générale',
    manager: 'Conseil d\'Administration',
    startDate: '01/01/2020',
    contractType: 'CDI',
    contractDuration: 'Indéterminée',
    status: 'Actif',
    experience: [
      {
        period: '2015 - 2019',
        title: 'Directeur Commercial puis Directeur des Opérations',
        company: 'SIR',
        description: 'Responsable de la stratégie commerciale puis de la supervision des opérations de l\'entreprise.'
      },
      {
        period: '2010 - 2015',
        title: 'Directeur Régional',
        company: 'SIR',
        description: 'Management des opérations régionales et développement commercial.'
      },
      {
        period: '1990 - 2010',
        title: 'Diverses fonctions',
        company: 'SIR',
        description: 'Progression au sein de l\'entreprise à travers différents postes de responsabilité.'
      }
    ]
  };
  
  constructor() { }

  ngOnInit(): void {
    // Les données sont déjà chargées
  }
  

  // Méthode pour styliser les appréciations EIA
  getAppreciationClass(appreciation: string): string {
    const normalized = appreciation.toLowerCase();
    if (normalized.includes('excellent')) {
      return 'excellent';
    } else if (normalized.includes('très bon') || normalized.includes('tres bon')) {
      return 'tres-bon';
    } else if (normalized.includes('bon')) {
      return 'bon';
    } else if (normalized.includes('moyen')) {
      return 'moyen';
    } else if (normalized.includes('insuffisant')) {
      return 'insuffisant';
    }
    return '';
  }
}