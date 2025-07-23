import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';

@Component({
  selector: 'app-eia-formations-competences',
  template: `
    <!-- Actions bar -->
    <div class="formations-actions">
      <div class="actions-left">
        <h3>INITIATION DES DEMANDES DE FORMATIONS [{{ formationsData.length }}]</h3>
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
          [pagination]="true"
          [hidePlannedLegend]="true">
        </app-table>
    }
  `,
  styleUrls: ['./eia-formations-competences.component.scss'],
  standalone: true,
  imports: [TableComponent]
})
export class EiaFormationsCompetencesComponent implements OnInit {
  @Input() formationsData: any[] = [];
  @Input() isLoading: boolean = false;
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  
  @Output() refreshRequested = new EventEmitter<void>();
  @Output() selectionChange = new EventEmitter<boolean>();
  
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
    // Les données sont chargées par le parent
    console.log('EiaFormationsCompetencesComponent: ngOnInit - formationsData:', this.formationsData);
    console.log('EiaFormationsCompetencesComponent: isLoading:', this.isLoading);
  }

  ngOnChanges(changes: any) {
    console.log('EiaFormationsCompetencesComponent: ngOnChanges - formationsData:', this.formationsData);
    console.log('EiaFormationsCompetencesComponent: isLoading:', this.isLoading);
  }

  onCurrentPageChanged(page: number) {
    this.pagination.currentPage = page;
    this.refreshRequested.emit();
  }

  refreshData() {
    this.refreshRequested.emit();
  }

  exportData() {
    console.log('Exporting competences formations data...');
  }

  allSelected(): boolean {
    return this.formationsData.length > 0 && this.formationsData.every(f => f.statut === 'initié');
  }
} 