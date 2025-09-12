import { Component, Input, OnInit, Output, EventEmitter, DoCheck } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';
import { EiaFormationsCompetencesComponent } from './competences/eia-formations-competences.component';
import { EiaFormationsAutresComponent } from './autres/eia-formations-autres.component';
import { EiaFormationsHistoriqueComponent } from './historique/eia-formations-historique.component';
import { EiaFormationsTableauComponent } from './tableau/eia-formations-tableau.component';

@Component({
  selector: 'app-eia-formations',
  template: `
    <div class="category-tabs">
      <button 
        [class.active]="activeTab === 'competences'"
        (click)="onTabChange('competences')">
        COMPÉTENCES À COMBLER
      </button>
      <button 
        [class.active]="activeTab === 'autres'"
        (click)="onTabChange('autres')">
        DEMANDE AUTRES FORMATIONS
      </button>
      <button 
        [class.active]="activeTab === 'historique'"
        (click)="onTabChange('historique')">
        HISTORIQUE FORMATIONS
      </button>
      <button 
        [class.active]="activeTab === 'tableau'"
        (click)="onTabChange('tableau')">
        TABLEAU DE BORD DE LA MAITRISE
      </button>
    </div>

    <!-- Contenu des onglets -->
    <div class="formations-content">
      @if (activeTab === 'competences') {
        <app-eia-formations-competences
          [formationsData]="formationsData"
          [isLoading]="isLoading"
          [eiaNumber]="eiaNumber"
          [typeSheet]="typeSheet"
          [isViewOnly]="isViewOnly"
          (refreshRequested)="refreshRequested.emit()"
          (selectionChange)="selectionChange.emit($event)">
        </app-eia-formations-competences>
      } @else if (activeTab === 'autres') {
        <app-eia-formations-autres
          [eiaNumber]="eiaNumber"
          [typeSheet]="typeSheet"
          [isViewOnly]="isViewOnly"
          [autresFormationsData]="autresFormationsData"
          [isLoading]="isLoadingAutresFormations"
          [isSimulated]="isSimulated"
          [isSubmitted]="isSubmitted"
          [currentUser]="currentUser"
          [selectedAgent]="selectedAgent"
          [isAutoEvaluation]="isAutoEvaluation"
          (refreshRequested)="onAutresFormationsRefreshRequested()"
          (addFormationRequested)="onAutresFormationsAddRequested()"
          (exportRequested)="onAutresFormationsExportRequested()"
          (recoverDataRequested)="onAutresFormationsRecoverRequested()"
          (openRecoverModalRequested)="onAutresFormationsOpenRecoverModalRequested()">
        </app-eia-formations-autres>
      } @else if (activeTab === 'historique') {
        <app-eia-formations-historique
          [eiaNumber]="eiaNumber"
          [typeSheet]="typeSheet"
          [isViewOnly]="isViewOnly"
          [currentUser]="currentUser"
          [selectedAgent]="selectedAgent"
          [isAutoEvaluation]="isAutoEvaluation">
        </app-eia-formations-historique>
      } @else if (activeTab === 'tableau') {
        <app-eia-formations-tableau
          [eiaNumber]="eiaNumber"
          [typeSheet]="typeSheet"
          [isViewOnly]="isViewOnly"
          [employeeId]="employeeId"
          [dashboardGrafanaUrl]="dashboardGrafanaUrl">
        </app-eia-formations-tableau>
      }
    </div>
  `,
  styleUrls: ['./eia-formations.component.scss'],
  standalone: true,
  imports: [
    FormsModule, 
    EmptyDataComponent, 
    TableComponent,
    EiaFormationsCompetencesComponent,
    EiaFormationsAutresComponent,
    EiaFormationsHistoriqueComponent,
    EiaFormationsTableauComponent
  ]
})
export class EiaFormationsComponent implements OnInit, DoCheck {
  @Input() formationsData: any[] = [];
  @Input() isLoading: boolean = false;
  @Input() autresFormationsData: any[] = [];
  @Input() isLoadingAutresFormations: boolean = false;
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  @Input() isSimulated: boolean = false;
  @Input() isSubmitted: boolean = false;
  @Input() employeeId: string = '';
  @Input() currentUser: any = null; // Informations de l'utilisateur connecté
  @Input() selectedAgent: any = null; // Informations de l'agent sélectionné
  @Input() isAutoEvaluation: boolean = false; // Mode auto-évaluation
  @Input() dashboardGrafanaUrl: string = ''; // URL du dashboard Grafana
  
  @Output() selectionChange = new EventEmitter<boolean>();
  @Output() refreshRequested = new EventEmitter<void>();
  @Output() autresFormationsRefreshRequested = new EventEmitter<void>();
  @Output() autresFormationsOpenRecoverModalRequested = new EventEmitter<void>();
  
  activeTab: 'competences' | 'autres' | 'historique' | 'tableau' = 'competences';

  constructor() {}

  ngOnInit() {
    // Les données sont maintenant chargées par le parent
    console.log('EiaFormationsComponent: ngOnInit - formationsData:', this.formationsData);
    console.log('EiaFormationsComponent: isLoading:', this.isLoading);
  }

  onTabChange(tab: 'competences' | 'autres' | 'historique' | 'tableau') {
    this.activeTab = tab;
    
    if (tab === 'competences') {
      // Toujours rafraîchir les données pour l'onglet compétences
      this.refreshRequested.emit();
    }
    
    if (tab === 'autres' && (!this.autresFormationsData || this.autresFormationsData.length === 0)) {
      this.autresFormationsRefreshRequested.emit();
    }
  }

  ngDoCheck() {
    this.selectionChange.emit(this.allSelected());
  }

  allSelected(): boolean {
    return this.formationsData.length > 0 && this.formationsData.every(f => f.statut === 'initié');
  }

  onAutresFormationsRefreshRequested() {
    this.autresFormationsRefreshRequested.emit();
  }

  onAutresFormationsAddRequested() {
    console.log('Autres formations add requested');
    // TODO: Implémenter l'ajout de formation
  }

  onAutresFormationsExportRequested() {
    console.log('Autres formations export requested');
    // TODO: Implémenter l'export
  }

  onAutresFormationsRecoverRequested() {
    console.log('Autres formations recover requested');
    // TODO: Implémenter la récupération des données
  }

  onAutresFormationsOpenRecoverModalRequested() {
    console.log('=== EiaFormationsComponent: onAutresFormationsOpenRecoverModalRequested CALLED ===');
    console.log('Autres formations open recover modal requested');
    // Émettre l'événement vers le parent pour ouvrir le modal
    this.autresFormationsOpenRecoverModalRequested.emit();
  }
} 