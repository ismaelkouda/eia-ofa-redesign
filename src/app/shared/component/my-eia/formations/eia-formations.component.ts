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
          [isViewOnly]="isViewOnly">
        </app-eia-formations-autres>
      } @else if (activeTab === 'historique') {
        <app-eia-formations-historique
          [eiaNumber]="eiaNumber"
          [typeSheet]="typeSheet"
          [isViewOnly]="isViewOnly">
        </app-eia-formations-historique>
      } @else if (activeTab === 'tableau') {
        <app-eia-formations-tableau
          [eiaNumber]="eiaNumber"
          [typeSheet]="typeSheet"
          [isViewOnly]="isViewOnly">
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
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  
  @Output() selectionChange = new EventEmitter<boolean>();
  @Output() refreshRequested = new EventEmitter<void>();
  
  activeTab: 'competences' | 'autres' | 'historique' | 'tableau' = 'competences';

  constructor() {}

  ngOnInit() {
    // Les données sont maintenant chargées par le parent
    console.log('EiaFormationsComponent: ngOnInit - formationsData:', this.formationsData);
    console.log('EiaFormationsComponent: isLoading:', this.isLoading);
  }

  onTabChange(tab: 'competences' | 'autres' | 'historique' | 'tableau') {
    this.activeTab = tab;
    
    // Si on clique sur l'onglet compétences et qu'il n'y a pas de données, déclencher le chargement
    if (tab === 'competences' && (!this.formationsData || this.formationsData.length === 0)) {
      console.log('EiaFormationsComponent: Tab compétences clicked, triggering data load');
      this.refreshRequested.emit();
    }
  }

  ngDoCheck() {
    this.selectionChange.emit(this.allSelected());
  }

  allSelected(): boolean {
    return this.formationsData.length > 0 && this.formationsData.every(f => f.statut === 'initié');
  }
} 