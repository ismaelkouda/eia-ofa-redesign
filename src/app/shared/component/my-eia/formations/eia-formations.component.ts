import { Component, Input, OnInit, Output, EventEmitter, DoCheck } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmptyDataComponent } from '@presenter/components/empty-data/empty-data.component';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';

@Component({
  selector: 'app-eia-formations',
  template: `
    <div class="formations-header">
      <div class="formations-title">INITIATION DES DEMANDES DE FORMATIONS</div>
    </div>
    
    <div class="category-tabs">
      <button 
        [class.active]="activeTab === 'competences'"
        (click)="activeTab = 'competences'">
        COMPÉTENCES À COMBLER
      </button>
      <button 
        [class.active]="activeTab === 'autres'"
        (click)="activeTab = 'autres'">
        DEMANDE AUTRES FORMATIONS
      </button>
      <button 
        [class.active]="activeTab === 'historique'"
        (click)="activeTab = 'historique'">
        HISTORIQUE FORMATIONS
      </button>
      <button 
        [class.active]="activeTab === 'tableau'"
        (click)="activeTab = 'tableau'">
        TABLEAU DE BORD DE LA MAITRISE
      </button>
    </div>

    <!-- Contenu des onglets -->
    <div class="formations-content">
      @if (activeTab === 'competences') {
        <!-- Actions bar -->
        <div class="formations-actions">
          <div class="actions-left">
            <h3>Initiation des demandes de formations [{{ formationsData.length }}]</h3>
          </div>
          <div class="actions-right">
            <button class="btn btn-refresh" (click)="refreshData()">
              <i class="pi pi-refresh"></i> Rafraichir
            </button>
            <button class="btn btn-success" (click)="exportData()">
              <i class="pi pi-upload"></i> Exporter
            </button>
          </div>
        </div>

        @if (isLoading) {
          <div class="skeleton-loader">
            <table class="formations-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Code</th>
                  <th>Intitulé Compétence</th>
                  <th>Niveau Réquis</th>
                  <th>Niveau Réel</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (item of [1,2,3,4,5]; track item) {
                  <tr>
                    <td><div class="skeleton-item skeleton-number"></div></td>
                    <td><div class="skeleton-item skeleton-code"></div></td>
                    <td><div class="skeleton-item skeleton-text"></div></td>
                    <td><div class="skeleton-item skeleton-level"></div></td>
                    <td><div class="skeleton-item skeleton-level"></div></td>
                    <td><div class="skeleton-item skeleton-status"></div></td>
                    <td><div class="skeleton-item skeleton-actions"></div></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <app-table
            [columns]="columns"
            [data]="formationsData"
            [totalRecords]="formationsData.length"
            [filterTerm]="searchTerm"
            [paginationItems]="pagination"
            (currentPageChange)="onCurrentPageChanged($event)"
            [globalFilterFields]="globalFilterFields"
            [pagination]="true">
          </app-table>
        }
      } @else if (activeTab === 'autres') {
        <div class="tab-content-placeholder">
          <h4>DEMANDE AUTRES FORMATIONS</h4>
          <p>Contenu à implémenter...</p>
        </div>
      } @else if (activeTab === 'historique') {
        <div class="tab-content-placeholder">
          <h4>HISTORIQUE FORMATIONS</h4>
          <p>Contenu à implémenter...</p>
        </div>
      } @else if (activeTab === 'tableau') {
        <div class="tab-content-placeholder">
          <h4>TABLEAU DE BORD DE LA MAITRISE</h4>
          <p>Contenu à implémenter...</p>
        </div>
      }
    </div>
  `,
  styleUrls: ['./eia-formations.component.scss'],
  standalone: true,
  imports: [FormsModule, EmptyDataComponent, TableComponent]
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
  searchTerm = '';
  globalFilterFields = ['code', 'intitule', 'niveauRequis', 'niveauReel', 'statut'];
  
  // Configuration du tableau
  columns: ColumnDefinition[] = [
    { field: 'index', header: '#' },
    { field: 'code', header: 'Code' },
    { field: 'intitule', header: 'Intitulé Compétence' },
    { field: 'niveauRequis', header: 'Niveau Réquis' },
    { field: 'niveauReel', header: 'Niveau Réel' },
    { field: 'statut', header: 'Statut', isBadge: true },
    { field: 'actions', header: 'Actions' }
  ];
  
  actionButtons: ActionButton[] = [
    {
      label: 'Choisir',
      icon: 'pi pi-check',
      action: 'choisir',
      styleClass: 'btn-secondary'
    }
  ];
  
  pagination: Pagination = {
    count: 10,
    currentPage: 1,
    lastPage: 0,
    perPage: 0,
    total: 0,
  };

  constructor() {}

  ngOnInit() {
    // Les données sont maintenant chargées par le parent
  }

  onCurrentPageChanged(page: number) {
    this.pagination.currentPage = page;
    this.refreshRequested.emit();
  }

  ngDoCheck() {
    this.selectionChange.emit(this.allSelected());
  }

  refreshData() {
    this.refreshRequested.emit();
  }

  exportData() {
    console.log('Exporting formations data...');
  }

  allSelected(): boolean {
    return this.formationsData.length > 0 && this.formationsData.every(f => f.statut === 'initié');
  }

  saveFormations() {
    console.log('Formations à enregistrer:', this.formationsData);
  }
} 