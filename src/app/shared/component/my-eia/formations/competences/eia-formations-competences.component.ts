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
    } @else if (formationsData.length === 0) {
      <div class="no-data-message">
        <p>Aucune demande de formation de compétences à afficher.</p>
        <div class="subtitle">Les demandes de formation apparaîtront ici une fois créées</div>
      </div>
    } @else {
              <app-table
          [columns]="columns"
          [data]="processedFormationsData"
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
export class EiaFormationsCompetencesComponent {
  @Input() formationsData: any[] = [];
  @Input() isLoading: boolean = false;
  @Input() eiaNumber: string = '';
  @Input() typeSheet: string = 'normal';
  @Input() isViewOnly: boolean = false;
  
  @Output() refreshRequested = new EventEmitter<void>();
  @Output() selectionChange = new EventEmitter<boolean>();
  
  searchTerm = '';
  globalFilterFields = ['code', 'skillTitle', 'requiredLevel', 'actualLevel', 'status'];
  
  // Configuration du tableau
  columns: ColumnDefinition[] = [
    { field: 'index', header: '#' },
    { field: 'code', header: 'Code' },
    { field: 'skillTitle', header: 'Intitulé Compétence' },
    { field: 'requiredLevel', header: 'Niveau Réquis' },
    { field: 'actualLevel', header: 'Niveau Réel' },
    { field: 'status', header: 'Statut', isBadge: true },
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
    console.log('EiaFormationsCompetencesComponent - formationsData:', this.formationsData);
    console.log('EiaFormationsCompetencesComponent - isLoading:', this.isLoading);
    console.log('EiaFormationsCompetencesComponent - formationsData.length:', this.formationsData?.length);
  }

  // Getter pour traiter les données avec index et statuts traduits
  get processedFormationsData() {
    return this.formationsData.map((item, index) => ({
      ...item,
      index: index + 1,
      status: this.getStatusLabel(item.status)
    }));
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
    return this.formationsData.length > 0 && this.formationsData.every(f => f.status === 'initialized');
  }

  // Méthode pour traduire les statuts
  getStatusLabel(status: string): string {
    switch (status) {
      case 'initialized':
        return 'Initié';
      case 'not-initialized':
        return 'Non-initié';
      default:
        return status;
    }
  }

  // Méthode pour obtenir la classe CSS du badge selon le statut
  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'initialized':
        return 'badge-success';
      case 'not-initialized':
        return 'badge-warning';
      default:
        return 'badge-secondary';
    }
  }
} 