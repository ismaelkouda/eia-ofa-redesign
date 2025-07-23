import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { TableComponent } from '@presenter/components/table/table.component';
import { ColumnDefinition, ActionButton } from '@core/interfaces/table';
import { Pagination } from '@core/interfaces/pagination';

@Component({
  selector: 'app-eia-formations-autres',
  template: `
    <!-- Actions bar -->
    <div class="formations-actions">
      <div class="actions-left">
        <h3>DEMANDE AUTRES FORMATIONS [{{ autresFormationsData.length }}]</h3>
      </div>
      <div class="actions-right">
        <button class="btn btn-success" (click)="addFormation()">
          <i class="pi pi-plus"></i> Ajouter formation
        </button>
        <button class="btn btn-refresh" (click)="refreshData()">
          <i class="pi pi-refresh"></i> Rafraichir
        </button>
        <button class="btn btn-success" (click)="exportData()">
          <i class="pi pi-upload"></i> Exporter
        </button>
        @if (!isViewOnly && typeSheet !== 'simulated' && (isSimulated || isSubmitted)) {
          <button class="btn btn-primary" (click)="recoverData()">
            <i class="pi pi-refresh"></i> Recuperer les données
          </button>
        }
      </div>
    </div>

    @if (isLoading) {
      <div class="skeleton-loader">
        <table class="formations-table">
          <thead>
            <tr>
              <th>Date Demande</th>
              <th>Ref. Demande</th>
              <th>Code</th>
              <th>Intitulé Formation</th>
              <th>Durée (jours)</th>
              <th>Période</th>
              <th>Lieu Formation</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (item of [1,2,3,4,5]; track item) {
              <tr>
                <td><div class="skeleton-item skeleton-date"></div></td>
                <td><div class="skeleton-item skeleton-ref"></div></td>
                <td><div class="skeleton-item skeleton-code"></div></td>
                <td><div class="skeleton-item skeleton-text"></div></td>
                <td><div class="skeleton-item skeleton-duration"></div></td>
                <td><div class="skeleton-item skeleton-period"></div></td>
                <td><div class="skeleton-item skeleton-location"></div></td>
                <td><div class="skeleton-item skeleton-actions"></div></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <app-table
        [columns]="columns"
        [data]="autresFormationsData"
        [totalRecords]="autresFormationsData.length"
        [filterTerm]="searchTerm"
        [paginationItems]="pagination"
        (currentPageChange)="onCurrentPageChanged($event)"
        [globalFilterFields]="globalFilterFields"
        [pagination]="true"
        [hidePlannedLegend]="true">
      </app-table>
    }
  `,
  styleUrls: ['./eia-formations-autres.component.scss'],
  standalone: true,
  imports: [TableComponent]
})
export class EiaFormationsAutresComponent implements OnInit {
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  @Input() autresFormationsData: any[] = [];
  @Input() isLoading: boolean = false;
  @Input() isSimulated: boolean = false;
  @Input() isSubmitted: boolean = false;
  
  @Output() refreshRequested = new EventEmitter<void>();
  @Output() addFormationRequested = new EventEmitter<void>();
  @Output() exportRequested = new EventEmitter<void>();
  @Output() recoverDataRequested = new EventEmitter<void>();
  @Output() openRecoverModalRequested = new EventEmitter<void>();
  
  searchTerm = '';
  globalFilterFields = ['dateDemande', 'refDemande', 'code', 'intitule', 'duree', 'periode', 'lieu'];
  
  // Configuration du tableau
  columns: ColumnDefinition[] = [
    { field: 'dateDemande', header: 'DATE DEMANDE' },
    { field: 'refDemande', header: 'REF. DEMANDE' },
    { field: 'code', header: 'CODE' },
    { field: 'intitule', header: 'INTITULE FORMATION' },
    { field: 'duree', header: 'DUREE (jours)' },
    { field: 'periode', header: 'PERIODE' },
    { field: 'lieu', header: 'LIEU FORMATION' },
    { field: 'actions', header: 'ACTIONS' }
  ];
  
  actionButtons: ActionButton[] = [
    {
      label: 'Modifier',
      icon: 'pi pi-pencil',
      action: 'modifier',
      styleClass: 'btn-secondary'
    },
    {
      label: 'Supprimer',
      icon: 'pi pi-trash',
      action: 'supprimer',
      styleClass: 'btn-danger'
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
  }

  onCurrentPageChanged(page: number) {
    this.pagination.currentPage = page;
    this.refreshRequested.emit();
  }

  refreshData() {
    console.log('=== EiaFormationsAutresComponent: refreshData CALLED ===');
    console.log('EiaFormationsAutresComponent: Refresh requested');
    this.refreshRequested.emit();
  }

  addFormation() {
    this.addFormationRequested.emit();
  }

  exportData() {
    this.exportRequested.emit();
  }

  recoverData() {
    console.log('=== EiaFormationsAutresComponent: recoverData CALLED ===');
    console.log('EiaFormationsAutresComponent: Opening recover modal');
    this.openRecoverModalRequested.emit();
  }
} 